// Öz Club — üye kaydı (Cloudflare Pages Function + D1)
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
  // code: e-posta onayı için kısa kod. Üye kulup@ozdenozuslu.com adresine bu kodla bir e-posta gönderince
  // (Email Routing → ozclub-mail Worker) adres "onaylı" olur. Ücretsiz: dışarıya e-posta göndermiyoruz.
  const fresh = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  await env.CLUB_DB.prepare(
    `INSERT INTO members (email, news, lang, source, created_at, updated_at, code) VALUES (?1, ?2, ?3, ?4, ?5, ?5, ?6)
     ON CONFLICT(email) DO UPDATE SET news = MAX(members.news, excluded.news), lang = excluded.lang, updated_at = excluded.updated_at,
       code = COALESCE(members.code, excluded.code)`
  ).bind(email, news, lang, source, now, fresh).run();
  const row = await env.CLUB_DB.prepare('SELECT code, confirmed FROM members WHERE email = ?1').bind(email).first();
  return json({ ok: true, code: row ? row.code : fresh, confirmed: !!(row && row.confirmed), to: 'kulup@ozdenozuslu.com' });
}

export function onRequestGet() {
  return json({ ok: true, club: 'unutmabeni' });
}
