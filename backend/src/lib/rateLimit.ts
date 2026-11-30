/** Small in-process rate limiter. For multi-instance deployments use Redis. */
const windows = new Map<string, { count: number; reset: number }>();

export function allow(key: string, limit: number, windowMs = 60_000) {
  const now = Date.now();
  const entry = windows.get(key);
  if (!entry || now > entry.reset) {
    windows.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

// Keep the map from growing forever in a long-running server.
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of Array.from(windows.entries())) if (now > value.reset) windows.delete(key);
}, 5 * 60_000).unref?.();
