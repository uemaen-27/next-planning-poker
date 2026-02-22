# Planning Poker

A real-time Planning Poker web application built with Next.js, TypeScript, TailwindCSS, Prisma, and Socket.io.

## Features

- Create and join Planning Poker rooms with unique codes
- Real-time voting with Socket.io
- Fibonacci card deck: 0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, ?, ☕
- Hidden votes until revealed
- Average calculation for revealed votes
- Moderator controls (reveal cards, start new round)
- Modern UI with dark mode support
- Responsive design

## Tech Stack

- Next.js 15+ (App Router)
- TypeScript
- TailwindCSS
- Prisma ORM
- SQLite (local file database)
- Socket.io for real-time updates

## Prerequisites

- Node.js 20+
- npm

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

```bash
npx prisma migrate dev
```

This creates the SQLite database at `prisma/dev.db`.

### 3. Run Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`.

## Usage

### Creating a Room

1. Open the home page at `http://localhost:3000`
2. Enter your name
3. Click "Create Room"
4. You'll be redirected to your room with a unique code (e.g., `ABC123`)

### Sharing the Room

1. Click "Copy Link" to copy the join URL
2. Share the link with your team members
3. Alternatively, share the room code and have them navigate to `/join?code=ROOMCODE`

### Joining a Room

1. Open the join page at `http://localhost:3000/join`
2. Enter the room code or use the shared link
3. Enter your name
4. Click "Join Room"

### Voting

1. Select a card from the Fibonacci deck
2. Your vote is automatically submitted
3. Wait for all participants to vote

### Revealing Cards

- Only the moderator (room creator) can reveal cards
- Once everyone has voted, a "Reveal Cards" button appears
- Click to reveal all votes and see the average

### Starting a New Round

- Only the moderator can start a new round
- After revealing, click "Start New Round" to clear all votes

## Project Structure

```
planning-poker/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── dev.db             # SQLite database
├── src/
│   ├── app/
│   │   ├── page.tsx       # Home page (create room)
│   │   ├── join/          # Join room page
│   │   └── room/[code]/  # Room page
│   ├── components/        # React components
│   ├── context/           # Room context (state management)
│   ├── hooks/            # Custom hooks
│   ├── lib/              # Utilities (prisma, socket, actions)
│   └── types/            # TypeScript types
├── server.ts             # Custom server with Socket.io
└── package.json
```

## Environment Variables

The following environment variables are used (defined in `.env`):

```
DATABASE_URL="file:./dev.db"
```

## Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## License

MIT
