"use client";
export default function PrivacySettingsButton() {
  return <button type="button" className="privacy-settings-link" onClick={() => window.dispatchEvent(new Event('konexn:privacy-settings'))}>Analytics preferences</button>;
}
