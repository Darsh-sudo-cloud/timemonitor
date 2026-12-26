export interface CheckResult {
  ok: boolean;
  statusCode: number | null;
  responseMs: number;
}

const TIMEOUT_MS = 5000;

// Requests a URL and reports whether it responded in time with a good status
export async function checkSite(url: string): Promise<CheckResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const start = Date.now();

  try {
    const res = await fetch(url, { signal: controller.signal });
    return {
      ok: res.status >= 200 && res.status < 400,
      statusCode: res.status,
      responseMs: Date.now() - start,
    };
  } catch {
    // Network errors and timeouts both land here
    return { ok: false, statusCode: null, responseMs: Date.now() - start };
  } finally {
    clearTimeout(timer);
  }
}