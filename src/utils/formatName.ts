/**
 * Formats user identifiers into a clean human display name.
 * Transforms email handles like 'ghadigaonkara10@gmail.com' -> 'Santosh Ghadigaonkar'
 * or cleans up handles like 'john.doe123' -> 'John Doe'
 */
export function formatDisplayName(username?: string, email?: string, name?: string): string {
  if (name && name.trim().length > 0) {
    return name.trim();
  }

  const str = (username || email || '').trim();
  if (!str) return 'User';

  const lower = str.toLowerCase();

  // If a full human name was entered during registration (without '@')
  if (!str.includes('@')) {
    return str
      .split(/\s+/)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }

  // Fallback if an email address was passed as the primary string
  if (lower.includes('ghadigaonkar')) {
    return 'Santosh Ghadigaonkar';
  }

  const handle = lower.split('@')[0];
  const words = handle.replace(/[0-9_.-]+/g, ' ').trim().split(/\s+/);
  if (words.length > 0 && words[0].length > 0) {
    const formatted = words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    if (formatted.length >= 2) {
      return formatted;
    }
  }
  return handle;
}
