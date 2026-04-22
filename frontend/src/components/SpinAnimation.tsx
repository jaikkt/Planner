import { useState, useEffect } from 'react';
import { Suggestion } from '../api/types';
import { getCategoryEmoji } from '../utils/categories';

interface SpinAnimationProps {
  suggestions: Suggestion[];
}

export default function SpinAnimation({ suggestions }: SpinAnimationProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % suggestions.length);
    }, 100);

    return () => clearInterval(interval);
  }, [suggestions.length]);

  const current = suggestions[currentIndex];

  return (
    <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
      <div className="text-6xl mb-8 animate-pulse">🎰</div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Spinning...</h2>

      <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-8 min-h-[200px] flex flex-col items-center justify-center">
        <div className="text-5xl mb-4">{getCategoryEmoji(current.category)}</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">{current.title}</h3>
        <p className="text-gray-600">by {current.userName}</p>
      </div>
    </div>
  );
}
