import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';
import { PrismaClient } from '@prisma/client';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

const roomSockets: Map<string, Set<string>> = new Map();

async function getRoomData(roomCode: string) {
  const prisma = new PrismaClient();
  
  const room = await prisma.room.findUnique({
    where: { code: roomCode.toUpperCase() },
    include: {
      users: true,
      votes: {
        include: {
          user: true,
        },
      },
    },
  });
  
  await prisma.$disconnect();
  return room;
}

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new SocketIOServer(httpServer, {
    path: '/api/socket',
    addTrailingSlash: false,
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join-room', async (data: { roomCode: string; userId: string }) => {
      const { roomCode, userId } = data;
      socket.join(roomCode);
      socket.data.roomCode = roomCode;
      socket.data.userId = userId;

      if (!roomSockets.has(roomCode)) {
        roomSockets.set(roomCode, new Set());
      }
      roomSockets.get(roomCode)?.add(socket.id);

      try {
        const room = await getRoomData(roomCode);
        if (room) {
          socket.emit('room-state', room);
          socket.to(roomCode).emit('user-joined', {
            id: userId,
            roomId: room.id,
            isModerator: false,
            createdAt: new Date(),
          });
        }
      } catch (error) {
        console.error('Error fetching room data:', error);
      }
    });

    socket.on('leave-room', async (data: { roomCode: string; userId: string }) => {
      const { roomCode, userId } = data;
      socket.leave(roomCode);
      roomSockets.get(roomCode)?.delete(socket.id);

      socket.to(roomCode).emit('user-left', userId);
    });

    socket.on('vote', (data: { roomCode: string; userId: string; value: string }) => {
      const { roomCode, userId, value } = data;
      socket.to(roomCode).emit('vote-cast', { userId, value });
    });

    socket.on('reveal', async (data: { roomCode: string }) => {
      const { roomCode } = data;
      
      try {
        const room = await getRoomData(roomCode);
        if (room) {
          io.to(roomCode).emit('votes-revealed', room.votes);
        }
      } catch (error) {
        console.error('Error revealing votes:', error);
      }
    });

    socket.on('new-round', (data: { roomCode: string }) => {
      const { roomCode } = data;
      io.to(roomCode).emit('round-reset');
    });

    socket.on('disconnect', async () => {
      const roomCode = socket.data?.roomCode;
      const userId = socket.data?.userId;

      if (roomCode && userId) {
        roomSockets.get(roomCode)?.delete(socket.id);
        
        socket.to(roomCode).emit('user-left', userId);
      }
      
      console.log('Client disconnected:', socket.id);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
