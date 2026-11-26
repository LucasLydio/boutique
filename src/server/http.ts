import type { User } from '@supabase/supabase-js';
import { createClient } from '@supabase/supabase-js';

const headers = { 'content-type': 'application/json; charset=utf-8' };

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers });
}

export function methodNotAllowed(): Response {
  return json({ error: 'Método não permitido.' }, 405);
}

export async function authenticatedUser(
  request: Request,
): Promise<User | null> {
  const authorization = request.headers.get('authorization');
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!token || !supabaseUrl || !anonKey) return null;

  const supabase = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  return error ? null : data.user;
}

export async function requireConsultant(
  request: Request,
): Promise<Response | null> {
  const user = await authenticatedUser(request);
  if (!user) return json({ error: 'Autenticação necessária.' }, 401);
  const allowedEmails = (process.env.SUPABASE_ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return user.email && allowedEmails.includes(user.email.toLowerCase())
    ? null
    : json({ error: 'Acesso restrito à equipe da boutique.' }, 403);
}
