// Expense categories, each drawn with an icon. Keep in sync with
// EXPENSE_CATEGORIES in api/helpers.php.
export const CATEGORIES = ['food', 'stay', 'transport', 'fuel', 'activity', 'shopping', 'other'];

export function normalizeCategory(value) {
  return CATEGORIES.includes(value) ? value : 'other';
}
