'use server';

import { prisma } from '@/lib/prisma';
import { User, Room, Vote } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

async function generateUniqueRoomCode(): Promise<string> {
  let code: string;
  let exists = true;
  
  do {
    code = generateRoomCode();
    const existing = await prisma.room.findUnique({
      where: { code },
    });
    exists = !!existing;
  } while (exists);
  
  return code;
}

export async function createRoom(name: string): Promise<{ code: string; userId: string }> {
  if (!name || name.trim().length === 0) {
    throw new Error('Name is required');
  }

  const code = await generateUniqueRoomCode();
  
  const room = await prisma.room.create({
    data: {
      code,
      isRevealed: false,
    },
  });

  const user = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: name.trim(),
      roomId: room.id,
      isModerator: true,
    },
  });

  return { code, userId: user.id };
}

export async function joinRoom(
  code: string,
  name: string
): Promise<{ userId: string; roomId: string; isModerator: boolean }> {
  if (!name || name.trim().length === 0) {
    throw new Error('Name is required');
  }

  if (!code || code.trim().length === 0) {
    throw new Error('Room code is required');
  }

  const normalizedCode = code.trim().toUpperCase();
  
  const room = await prisma.room.findUnique({
    where: { code: normalizedCode },
  });

  if (!room) {
    throw new Error('Room not found');
  }

  const user = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: name.trim(),
      roomId: room.id,
      isModerator: false,
    },
  });

  return {
    userId: user.id,
    roomId: room.id,
    isModerator: user.isModerator,
  };
}

export async function getRoomByCode(code: string): Promise<
  (Room & { users: User[]; votes: (Vote & { user: User })[] }) | null
> {
  const room = await prisma.room.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      users: true,
      votes: {
        include: {
          user: true,
        },
      },
    },
  });

  return room;
}

export async function getUserById(userId: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { id: userId },
  });
}

export async function submitVote(
  roomId: string,
  userId: string,
  value: string
): Promise<Vote> {
  const existingVote = await prisma.vote.findFirst({
    where: {
      roomId,
      userId,
    },
  });

  if (existingVote) {
    return prisma.vote.update({
      where: { id: existingVote.id },
      data: { value },
    });
  }

  return prisma.vote.create({
    data: {
      id: uuidv4(),
      value,
      roomId,
      userId,
    },
  });
}

export async function revealVotes(roomId: string): Promise<void> {
  await prisma.room.update({
    where: { id: roomId },
    data: { isRevealed: true },
  });
}

export async function startNewRound(roomId: string): Promise<void> {
  await prisma.vote.deleteMany({
    where: { roomId },
  });

  await prisma.room.update({
    where: { id: roomId },
    data: { isRevealed: false },
  });
}

export async function removeUser(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      room: {
        include: {
          users: true,
        },
      },
    },
  });

  if (!user) return;

  await prisma.user.delete({
    where: { id: userId },
  });

  const remainingUsers = await prisma.user.findMany({
    where: { roomId: user.roomId },
  });

  if (remainingUsers.length === 0) {
    await prisma.room.delete({
      where: { id: user.roomId },
    });
  }
}

export async function isUserInRoom(userId: string, roomCode: string): Promise<boolean> {
  const room = await prisma.room.findUnique({
    where: { code: roomCode.toUpperCase() },
    include: {
      users: {
        where: { id: userId },
      },
    },
  });

  return room?.users.length === 1;
}
