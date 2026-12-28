// Mektup Kutusu: adadaki atölyeden gönderilen mesajları Özden Öz Uslu'nun e-postasına iletir.
// Ücretsiz: Cloudflare Email Routing ile yalnızca doğrulanmış kendi adresine gönderim.
import { EmailMessage } from 'cloudflare:email';

const ORIGIN = /^https:\/\/(www\.)?ozdenozuslu\.com$|^https:\/\/[a-z0-9-]+\.oezgames\.pages\.dev$/;
const EMAIL = /^[^\s@<>()",;:]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$/;
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const wrap = (s) => (s.match(/.{1,76}/g) || ['']).join('\r\n');
const clean = (s, n) => String(s || '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);

function cors(origin) {
  return { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'vary': 'origin' };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('origin') || '';
    if (!ORIGIN.test(origin)) return new Response('forbidden', { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== 'POST') return new Response('method', { status: 405, headers: cors(origin) });
    let d; try { d = await request.json(); } catch { return new Response('bad', { status: 400, headers: cors(origin) }); }
    if (d.website) return new Response('{"ok":true}', { headers: { ...cors(origin), 'content-type': 'application/json' } }); // bot tuzağı
    const msg = String(d.message || '').trim().slice(0, 4000);
    if (!msg) return new Response('empty', { status: 400, headers: cors(origin) });
    const name = clean(d.name, 80), lang = clean(d.lang, 5);
    const mail = EMAIL.test(clean(d.email, 254)) ? clean(d.email, 254) : '';
    const body = `Mektup Kutusu · ozdenozuslu.com\n\nAd: ${name || '-'}\nE-posta: ${mail || '-'}\nDil: ${lang || '-'}\nTarih: ${new Date().toISOString()}\n\n${msg}\n`;
    const subj = 'Mektup Kutusu: ' + (name || mail || 'ziyaretçi');
    const raw = [
      `From: =?UTF-8?B?${b64('Özden Studio · Mektup Kutusu')}?= <mektup@ozdenozuslu.com>`,
      `To: <${env.TO}>`,
      ...(mail ? [`Reply-To: <${mail}>`] : []),
      `Subject: =?UTF-8?B?${b64(subj)}?=`,
      `Message-ID: <${crypto.randomUUID()}@ozdenozuslu.com>`,
      `Date: ${new Date().toUTCString()}`,
      'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '',
      wrap(b64(body)), '',
    ].join('\r\n');
    try { await env.MAIL.send(new EmailMessage('mektup@ozdenozuslu.com', env.TO, raw)); }
    catch (e) { return new Response(JSON.stringify({ ok: false, error: String(e && e.message || e).slice(0, 120) }), { status: 502, headers: { ...cors(origin), 'content-type': 'application/json' } }); }
    return new Response('{"ok":true}', { headers: { ...cors(origin), 'content-type': 'application/json' } });
  },
};
