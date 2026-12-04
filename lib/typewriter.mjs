export const WELCOME_HEADING = 'Welcome To Konexn Afrika Business Marketplace';

// Each transition adds or removes exactly one character, with a pause at both ends.
export function nextTypewriterStep({ length, deleting }, total) {
  if (deleting && length === 0) return { length: 0, deleting: false };
  if (!deleting && length === total) return { length: total, deleting: true };
  return { length: length + (deleting ? -1 : 1), deleting };
}

export function typewriterDelay({ length, deleting }, total) {
  if (!deleting && length === total) return 2000;
  if (deleting && length === 0) return 700;
  if (!deleting && length === 0) return 400;
  return deleting ? 45 : 80;
}
