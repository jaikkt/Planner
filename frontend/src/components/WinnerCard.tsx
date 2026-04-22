import { Suggestion } from '../api/types';
import { getCategoryEmoji } from '../utils/categories';

interface WinnerCardProps {
  suggestion: Suggestion;
  roomCode: string;
}

export default function WinnerCard({ suggestion, roomCode }: WinnerCardProps) {
  const shareMessage = `Tonight's plan: ${suggestion.title} ${suggestion.link}`;

  const copyShareMessage = () => {
    navigator.clipboard.writeText(shareMessage);
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center">
      <div className="text-6xl mb-4">🎉</div>
      <h2 className="text-3xl font-bold text-gray-800 mb-2">
        {suggestion.title}
      </h2>
      <div className="flex items-center justify-center gap-2 mb-4">
        <span className="text-3xl">{getCategoryEmoji(suggestion.category)}</span>
        <span className="text-gray-600">Suggested by {suggestion.userName}</span>
      </div>

      {suggestion.note && (
        <p className="text-gray-700 mb-6 max-w-md mx-auto">{suggestion.note}</p>
      )}

      <div className="space-y-3 max-w-md mx-auto">
        <a
          href={suggestion.link}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105"
        >
          🔗 Open Link
        </a>

        <button
          onClick={copyShareMessage}
          className="w-full bg-gray-100 text-gray-700 font-semibold py-4 rounded-xl hover:bg-gray-200 transition-all"
        >
          📋 Copy Share Message
        </button>
      </div>

      <div className="mt-8 pt-8 border-t border-gray-200">
        <p className="text-sm text-gray-500">
          Share room code <span className="font-bold text-purple-600">{roomCode}</span> with
          others
        </p>
      </div>
    </div>
  );
}
