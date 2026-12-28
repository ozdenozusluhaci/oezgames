// Öz Club e-posta onayı (Cloudflare Email Routing → Email Worker, ücretsiz).
// Üye kulup@ozdenozuslu.com adresine e-posta gönderir; gönderen adres D1'deki üyeyle eşleşirse "onaylı" olur.
// Onaydan sonra gönderene kısa bir teşekkür yanıtı gider (gelen postaya yanıt vermek ücretsizdir).
import { EmailMessage } from 'cloudflare:email';

const TXT = {
  tr: ['Öz Club üyeliğiniz onaylandı', 'Merhaba,\n\nÖz Club üyeliğiniz onaylandı. Teşekkür ederim!\nKitaplar, oyunlar ve yenilikler için: https://ozdenozuslu.com\n\nSevgiyle,\nÖzden Öz Uslu\n\nBu e-postaları artık istemezseniz bu iletiye "ayrıl" yazarak yanıt verin.'],
  en: ['Your Öz Club membership is confirmed', 'Hello,\n\nYour Öz Club membership is confirmed. Thank you!\nBooks, games and news: https://ozdenozuslu.com\n\nWarmly,\nÖzden Öz Uslu\n\nIf you no longer want these emails, reply to this message with "leave".'],
};
const LEAVE = /\b(ayr[ıi]l|leave|unsubscribe|abmelden|darse de baja|désinscri|cancella|afmelden)\b/i;

function b64(str) { return btoa(String.fromCharCode(...new TextEncoder().encode(str))); }
function wrap(s) { return s.match(/.{1,76}/g).join('\r\n'); }

export default {
  async email(message, env) {
    const from = String(message.from || '').trim().toLowerCase();
    const subject = String(message.headers.get('subject') || '');
    const now = new Date().toISOString();
    const row = await env.CLUB_DB.prepare('SELECT email, lang, confirmed, code FROM members WHERE email = ?1').bind(from).first();
    if (!row) { message.setReject('Unknown member'); return; }
    if (LEAVE.test(subject)) {
      await env.CLUB_DB.prepare('UPDATE members SET news = 0, updated_at = ?2 WHERE email = ?1').bind(from, now).run();
      return;
    }
    if (!row.confirmed) {
      await env.CLUB_DB.prepare('UPDATE members SET confirmed = 1, confirmed_at = ?2, updated_at = ?2 WHERE email = ?1').bind(from, now).run();
      const [subj, body] = TXT[row.lang === 'tr' ? 'tr' : 'en'];
      const mid = message.headers.get('message-id');
      const raw = [
        `From: =?UTF-8?B?${b64('Özden Öz Uslu')}?= <${message.to}>`,
        `To: <${message.from}>`,
        `Subject: =?UTF-8?B?${b64(subj)}?=`,
        mid ? `In-Reply-To: ${mid}` : '', mid ? `References: ${mid}` : '',
        `Message-ID: <${crypto.randomUUID()}@ozdenozuslu.com>`,
        `Date: ${new Date().toUTCString()}`,
        'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '',
        wrap(b64(body)), '',
      ].filter((l, i) => l !== '' || i > 8).join('\r\n');
      try { await message.reply(new EmailMessage(message.to, message.from, raw)); } catch (e) { /* the confirmation itself is saved */ }
    }
  },
};
