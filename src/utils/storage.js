const KEYS = {
  CUSTOM_PLACES: "chotkeo_custom_places",
  HISTORY: "chotkeo_history",
  THEME: "chotkeo_theme",
  SOUND: "chotkeo_sound",
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadCustomPlaces() {
  const data = safeRead(KEYS.CUSTOM_PLACES, []);
  return Array.isArray(data) ? data : [];
}

export function saveCustomPlaces(places) {
  safeWrite(KEYS.CUSTOM_PLACES, places);
}

export function loadHistory() {
  const data = safeRead(KEYS.HISTORY, []);
  return Array.isArray(data) ? data : [];
}

export function saveHistory(items) {
  safeWrite(KEYS.HISTORY, items);
}

export function loadTheme() {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === "dark" || saved === "light") return saved;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }
  } catch {
    // ignore
  }
  return "light";
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

export function loadSoundEnabled() {
  const saved = safeRead(KEYS.SOUND, true);
  return typeof saved === "boolean" ? saved : true;
}

export function saveSoundEnabled(enabled) {
  safeWrite(KEYS.SOUND, Boolean(enabled));
}
