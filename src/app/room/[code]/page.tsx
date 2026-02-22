import { Room } from "@/components/Room";

interface RoomPageProps {
  params: Promise<{
    code: string;
  }>;
}

export default async function RoomPage({ params }: RoomPageProps) {
  const resolvedParams = await params;
  const roomCode = resolvedParams.code.toUpperCase();
  
  const userId = typeof window !== 'undefined' 
    ? sessionStorage.getItem(`user-${roomCode}`)
    : null;

  return <Room roomCode={roomCode} userId={userId || ''} />;
}
