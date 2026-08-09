export const storageKeys = {
  checkoutTicket: 'greenticket-checkout-ticket',
  authSession: 'greenticket-auth-session-v1',
  authIntendedPath: 'greenticket-auth-intended-path-v1',
  authSessionExpired: 'greenticket-auth-session-expired-v1',
  authAccounts: 'greenticket-auth-accounts-v1',
  sellDraft: 'greenticket-sell-draft-v1',
  accountListings: 'greenticket-account-listings-v1',
  accountTickets: 'greenticket-account-tickets-v1',
  sellCorrection: 'greenticket-sell-correction-v1',
  accountPreferredTab: 'greenticket-account-preferred-tab-v1',
  accountForceError: 'greenticket-account-force-error-v1',
  accountShowSamples: 'greenticket-account-show-samples-v1',
  purchaseRecords: 'greenticket-purchase-records-v1',
};

function safeStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readText(key, fallback = '') {
  try {
    return safeStorage()?.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeText(key, value) {
  try {
    safeStorage()?.setItem(key, value);
  } catch {
    // Persistence is best-effort in the frontend prototype.
  }
}

export function removeItem(key) {
  try {
    safeStorage()?.removeItem(key);
  } catch {
    // Ignore unavailable storage.
  }
}

export function readJson(key, fallback = null) {
  const raw = readText(key, '');
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  writeText(key, JSON.stringify(value));
}

export function readList(key) {
  const value = readJson(key, []);
  return Array.isArray(value) ? value : [];
}

export function writeList(key, records) {
  writeJson(key, Array.isArray(records) ? records : []);
}
