export const ANALYTICS_KEY = 'konexn_analytics_choice';
export function readAnalyticsChoice(storage) {
  try {
    const saved = storage.getItem(ANALYTICS_KEY);
    return saved === 'allow' || saved === 'deny' ? saved : null;
  } catch { return 'deny'; }
}
export function analyticsAllowed(choice, signals) {
  return choice === 'allow' && signals.globalPrivacyControl !== true && signals.doNotTrack !== '1' && signals.windowDoNotTrack !== '1';
}
