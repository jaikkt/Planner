import { Suggestion } from '../api/types';
import { getCategoryEmoji } from '../utils/categories';

interface SuggestionListProps {
  suggestions: Suggestion[];
}

export default function SuggestionList({ suggestions }: SuggestionListProps) {
  if (suggestions.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p className="text-lg">No suggestions yet</p>
        <p className="text-sm mt-2">Be the first to add one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {suggestions.map((suggestion) => (
        <div
          key={suggestion.id}
          className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors"
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">{suggestion.title}</h3>
              <p className="text-sm text-gray-500">by {suggestion.userName}</p>
            </div>
            <span className="text-2xl ml-2">
              {getCategoryEmoji(suggestion.category)}
            </span>
          </div>

          {suggestion.note && (
            <p className="text-sm text-gray-600 mb-2">{suggestion.note}</p>
          )}

          <a
            href={suggestion.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-purple-600 hover:text-purple-700 hover:underline"
          >
            View link →
          </a>
        </div>
      ))}
    </div>
  );
}
