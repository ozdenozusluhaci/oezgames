// Unutmabeni Kulübü — üye kaydı (Cloudflare Pages Function + D1)
const EMAIL = /^[^\s@<>()",;:]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$/;
const LANGS = ['tr', 'en', 'de', 'es', 'fr', 'it', 'nl'];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (origin && !/^https:\/\/(www\.)?ozdenozuslu\.com$|^https:\/\/[a-z0-9-]+\.oezgames\.pages\.dev$|^http:\/\/localhost(:\d+)?$/.test(origin)) {
    return json({ ok: false, error: 'origin' }, 403);
  }
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_json' }, 400); }
  const email = String(body.email || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return json({ ok: false, error: 'email' }, 400);
  const news = body.news ? 1 : 0;
  const lang = LANGS.includes(body.lang) ? body.lang : 'en';
  const source = String(body.source || '').slice(0, 60).replace(/[^\w\-\/.]/g, '');
  const now = new Date().toISOString();
  if (!env.CLUB_DB) return json({ ok: false, error: 'db' }, 503);
  // Haber izni yalnızca açıkça verildiğinde 1 olur; sonradan işaretlerse yükselir.
  await env.CLUB_DB.prepare(
    `INSERT INTO members (email, news, lang, source, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?5)
     ON CONFLICT(email) DO UPDATE SET news = MAX(members.news, excluded.news), lang = excluded.lang, updated_at = excluded.updated_at`
  ).bind(email, news, lang, source, now).run();
  return json({ ok: true });
}

export function onRequestGet() {
  return json({ ok: true, club: 'unutmabeni' });
}
