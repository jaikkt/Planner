import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { Suggestion } from '../api/types';
import { CATEGORIES } from '../utils/categories';

interface SuggestionFormProps {
  roomCode: string;
  userName: string;
  existingSuggestion?: Suggestion;
  onSuccess: () => void;
}

export default function SuggestionForm({
  roomCode,
  userName,
  existingSuggestion,
  onSuccess,
}: SuggestionFormProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Movie');
  const [link, setLink] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (existingSuggestion) {
      setTitle(existingSuggestion.title);
      setCategory(existingSuggestion.category);
      setLink(existingSuggestion.link);
      setNote(existingSuggestion.note || '');
    }
  }, [existingSuggestion]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please enter a title');
      return;
    }

    if (!link.trim()) {
      setError('Please enter a link');
      return;
    }

    if (!link.startsWith('http://') && !link.startsWith('https://')) {
      setError('Link must start with http:// or https://');
      return;
    }

    setLoading(true);

    try {
      await api.createSuggestion(roomCode, {
        userName,
        title: title.trim(),
        category,
        link: link.trim(),
        note: note.trim() || undefined,
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit suggestion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Dune Part 2"
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition-colors"
          disabled={loading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Category
        </label>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(cat.value)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                category === cat.value
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              disabled={loading}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Link
        </label>
        <input
          type="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://..."
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition-colors"
          disabled={loading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Note (optional)
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Any additional details..."
          rows={2}
          className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none transition-colors resize-none"
          disabled={loading}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-purple-600 text-white font-semibold py-3 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Submitting...' : existingSuggestion ? 'Update' : 'Submit'}
      </button>
    </form>
  );
}
