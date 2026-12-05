export function readStorageJson<T>(key: string, storage: Storage = window.localStorage): T | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeStorageJson<T>(
  key: string,
  value: T,
  storage: Storage = window.localStorage,
): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function removeStorageKey(key: string, storage: Storage = window.localStorage): void {
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage errors gracefully
  }
}
