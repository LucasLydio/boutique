const config = window.APP_CONFIG ?? {};

export const supabaseClient =
  config.supabaseUrl && config.supabaseAnonKey && window.supabase
    ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey)
    : null;

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers ?? {});
  if (!(options.body instanceof FormData))
    headers.set('content-type', 'application/json');

  const sessionResult = await supabaseClient?.auth.getSession();
  const accessToken = sessionResult?.data.session?.access_token;
  if (accessToken) headers.set('authorization', `Bearer ${accessToken}`);

  const response = await fetch(path, { ...options, headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(payload.error ?? `Request failed (${response.status})`);
  return payload;
}
