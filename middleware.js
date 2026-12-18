// Protege todo el sitio con una contraseña.
// La contraseña NO está en el código: se lee de la variable de entorno SITE_PASSWORD (en Vercel).
import { next } from '@vercel/functions';

export const config = {
  // Corre en todas las rutas excepto el logo y el favicon (los necesita la página de acceso)
  matcher: ['/((?!assets/|favicon.ico).*)'],
};

const COOKIE = 'carhi_auth';
const DAYS = 30;

async function tokenFor(password) {
  const secret = process.env.AUTH_SECRET || 'carhi-videoteca';
  const data = new TextEncoder().encode(`${secret}:${password}`);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function readCookie(request, name) {
  const raw = request.headers.get('cookie') || '';
  const hit = raw.split(';').map(c => c.trim()).find(c => c.startsWith(name + '='));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : '';
}

function redirect(url, extraHeaders = {}) {
  return new Response(null, { status: 303, headers: { Location: url, ...extraHeaders } });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname;
  const password = process.env.SITE_PASSWORD;

  if (!password) {
    return new Response('Falta configurar la variable SITE_PASSWORD en Vercel.', { status: 500 });
  }
  const valid = await tokenFor(password);

  // Enviar contraseña
  if (path === '/api/login' && request.method === 'POST') {
    const form = await request.formData();
    const typed = String(form.get('password') || '');
    let dest = String(form.get('next') || '/');
    if (!dest.startsWith('/') || dest.startsWith('//')) dest = '/';
    if (typed === password) {
      return redirect(dest, {
        'Set-Cookie': `${COOKIE}=${valid}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
      });
    }
    return redirect('/login?error=1&next=' + encodeURIComponent(dest));
  }

  // Cerrar sesión
  if (path === '/logout') {
    return redirect('/login', { 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` });
  }

  const authed = readCookie(request, COOKIE) === valid;

  // Página de acceso: siempre visible (si ya entró, lo manda al inicio)
  if (path === '/login' || path === '/login.html') {
    return authed ? redirect('/') : next();
  }

  if (!authed) {
    return redirect('/login?next=' + encodeURIComponent(path + url.search));
  }
  return next();
}
