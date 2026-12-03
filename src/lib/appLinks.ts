// Links, die auf dem Handy die native App öffnen statt der Webseite.
//
// Die Workmate-App reagiert seit 18.11.2026 auf den Deep Link workmate://open
// (VIEW/BROWSABLE-Filter an der MainActivity). Browser starten Apps nur über
// solche BROWSABLE-Einträge — ein reiner Paket-Intent wurde von Brave ignoriert.
// Der intent:-Link nennt zusätzlich das Paket und eine Fallback-URL: ist die
// App nicht installiert, öffnet sich die Web-Oberfläche. Auf allen anderen
// Geräten bleibt es die Webseite.

const WORKMATE_WEB = "https://workmate-private.phudevelopement.xyz";
const WORKMATE_PACKAGE = "xyz.phudevelopement.workmate_private";

export function isAndroid(): boolean {
  return typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);
}

// Ziel: Dashboard „Home“ (dashboard-lichter), nicht die Standard-Übersicht.
const HA_DASHBOARD = "dashboard-lichter";
const HA_WEB = `https://home.phudevelopement.xyz/${HA_DASHBOARD}/0`;
const HA_PACKAGE = "io.homeassistant.companion.android";

/**
 * Link zu Home Assistant: auf Android die Companion-App über deren Deep Link
 * homeassistant://navigate/… (öffnet das Dashboard „Home“), sonst die Webseite.
 */
export function homeAssistantLink(): { href: string; isApp: boolean } {
  if (!isAndroid()) return { href: HA_WEB, isApp: false };
  const fallback = encodeURIComponent(HA_WEB);
  return {
    href:
      `intent://navigate/${HA_DASHBOARD}/0#Intent;scheme=homeassistant;package=${HA_PACKAGE};` +
      `category=android.intent.category.BROWSABLE;` +
      `S.browser_fallback_url=${fallback};end`,
    isApp: true,
  };
}

// Music Assistant: die App hat einen BROWSABLE-Filter für musicassistant://app
// (per ADB getestet 21.11.2026). Paperless Mobile und Symfonium haben keinen
// Deep Link zum Öffnen — die bleiben Web-Links.
const MA_WEB = "https://ma.phudevelopement.xyz";
const MA_PACKAGE = "io.music_assistant.client";

/** Link zu Music Assistant: auf Android die App, sonst die Web-Oberfläche. */
export function musicAssistantLink(): { href: string; isApp: boolean } {
  if (!isAndroid()) return { href: MA_WEB, isApp: false };
  const fallback = encodeURIComponent(MA_WEB);
  return {
    href:
      `intent://app#Intent;scheme=musicassistant;package=${MA_PACKAGE};` +
      `category=android.intent.category.BROWSABLE;` +
      `S.browser_fallback_url=${fallback};end`,
    isApp: true,
  };
}

/** Link zu Workmate: auf Android die App, sonst die Web-Oberfläche. */
export function workmateLink(): { href: string; isApp: boolean } {
  if (!isAndroid()) return { href: WORKMATE_WEB, isApp: false };
  const fallback = encodeURIComponent(WORKMATE_WEB);
  return {
    href:
      `intent://open#Intent;scheme=workmate;package=${WORKMATE_PACKAGE};` +
      `category=android.intent.category.BROWSABLE;` +
      `S.browser_fallback_url=${fallback};end`,
    isApp: true,
  };
}
