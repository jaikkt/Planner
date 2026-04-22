export const CATEGORIES = [
  { value: 'Movie', emoji: '🍿', label: 'Movie' },
  { value: 'Food', emoji: '🍜', label: 'Food' },
  { value: 'Bar', emoji: '🍸', label: 'Bar' },
  { value: 'Activity', emoji: '🎳', label: 'Activity' },
];

export function getCategoryEmoji(category: string): string {
  const found = CATEGORIES.find((c) => c.value === category);
  return found ? found.emoji : '📌';
}
