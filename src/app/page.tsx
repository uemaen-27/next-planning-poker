import { CreateRoomForm } from "@/components/CreateRoomForm";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Planning Poker
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Create a room to start your agile estimation session
          </p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
          <CreateRoomForm />
        </div>

        <div className="mt-6 text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            Have a room code?
          </p>
          <Link
            href="/join"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
          >
            Join existing room →
          </Link>
        </div>
      </div>
    </div>
  );
}
