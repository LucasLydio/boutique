import { supabaseClient } from './supabase-client.js';

const form = document.querySelector('#login-form');
const errorMessage = document.querySelector('#login-error');

if (!supabaseClient) {
  errorMessage.hidden = false;
  errorMessage.textContent =
    'Configure a URL e a chave pública do Supabase em components/config.js.';
  form.querySelector('button').disabled = true;
} else {
  const {
    data: { session },
  } = await supabaseClient.auth.getSession();
  if (session) location.replace('/pedidos');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorMessage.hidden = true;
    const data = new FormData(form);
    const { error } = await supabaseClient.auth.signInWithPassword({
      email: String(data.get('email')).trim(),
      password: String(data.get('password')),
    });
    if (error) {
      errorMessage.textContent =
        'Não foi possível entrar. Verifique suas credenciais.';
      errorMessage.hidden = false;
      return;
    }
    location.replace('/pedidos');
  });
}
