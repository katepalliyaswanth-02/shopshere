/**
 * Normalize search keywords into a consistent format.
 *
 * Runtime length validation is handled separately
 * by the existing catalog validation layer.
 */
export function normalizeSearchKeyword(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}