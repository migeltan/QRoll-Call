// Detects "the server could not be reached" errors so pages can say so,
// instead of showing a raw browser message or a misleading "wrong password".
// Owner: Role 5 (Staff Auth + Check-in Scanner).

export const NETWORK_MESSAGE = "Can't reach the server. Check your connection and try again.";

export function isNetworkError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: string; message?: string; status?: number };
  const text = `${e.name ?? ''} ${e.message ?? ''}`;
  return (
    e.name === 'AuthRetryableFetchError' ||
    e.status === 0 ||
    /failed to fetch|fetch failed|networkerror|load failed|network request failed|ECONNREFUSED/i.test(text)
  );
}
