/* Öz Club — Özden Studio by Özden Öz Uslu
   Kullanım:
   <script src="/club/club.js" defer></script>                       → data-club bağlantılarını kilitler
   <script src="/club/club.js" defer data-book="2"></script>          → kitapta ilk 2 bölüm açık, devamı üyelere
   <script src="/club/club.js" defer data-game="arkeon"></script>     → yetişkin oyunu: ilk oyun serbest, sonrakiler üyelere
   Bağlantıya data-club="kaynak" eklemek yeter. */
(function () {
  'use strict';
  if (window.OEZClub) return;
  var KEY = 'oez.club', PLAYED = 'oez.club.played';
  var me = document.currentScript;

  var T = {
    tr: { club: 'Öz Club', about: 'Öz Club, Özden Studio’nun ücretsiz okur ve oyuncu topluluğu.', perks: 'Ücretsiz kitapların tamamı|Boyama ve aktivite sayfaları|Tüm oyunlar|Yeni çalışmalardan ilk siz haberdar olursunuz (isterseniz)', member: 'Öz Club üyesisiniz', active: 'Bu cihazda üyeliğiniz açık:', joinBtn: 'Kulübe katıl', clubX: 'Öz Club', title: 'Öz Club’a katılın',
      lead: 'Ücretsiz kitaplar, boyama sayfaları ve oyunların tamamı kulüp üyelerine açık. Üyelik ücretsiz; yalnızca e-posta adresiniz yeterli.',
      email: 'E-posta adresiniz', news: 'Yeni kitap, oyun ve etkinliklerden e-postayla haberdar olmak istiyorum. (İsteğe bağlı)',
      join: 'Katıl ve devam et', later: 'Şimdi değil', back: 'Siteye dön',
      priv: 'Adresiniz yalnızca kulüp için saklanır, kimseyle paylaşılmaz. Ayrıntılar:', privLink: 'Gizlilik ve KVKK',
      bad: 'Lütfen geçerli bir e-posta adresi yazın.', ok: 'Hoş geldiniz! Kulüp üyesisiniz.',
      bookLock: 'Devamı kulüp üyelerine açık', bookLead: 'Kitabın tamamını ücretsiz okumak için Öz Club’a katılın. Yalnızca e-posta adresiniz yeterli.',
      bookBtn: 'Kulübe katıl, okumaya devam et', gameLead: 'İlk oyununuzu oynadınız. Diğer oyunlar Öz Club üyelerine ücretsiz açık.',
      gameLock: "Oyunun devamı Öz Club üyelerine açık. Üyelik ücretsiz; yalnızca e-posta adresiniz yeterli.", kidsLead: "Oyunun devamı Öz Club üyelerine açık. Üyelik ücretsiz; ebeveynin e-posta adresi yeterli.", parT: "Bu kısım ebeveynler için", parP: "Lütfen bir yetişkin devam etsin. Bu toplamanın sonucunu yazın:", parBad: "Yanıt doğru değil, lütfen tekrar deneyin.", parOk: "Devam", backGames: "Oyun salonuna dön", parAns: "Yanıt", close: 'Kapat' },
    en: { club: 'Öz Club', about: 'Öz Club is Özden Studio’s free community of readers and players.', perks: 'All free books in full|Colouring and activity pages|Every game|Hear about new work first (if you wish)', member: 'You are an Öz Club member', active: 'Membership is active on this device:', joinBtn: 'Join the club', clubX: 'Öz Club', title: 'Join the Öz Club',
      lead: 'Free books, colouring pages and all games are open to club members. Membership is free; your email address is all we need.',
      email: 'Your email address', news: 'I would like to hear about new books, games and events by email. (Optional)',
      join: 'Join and continue', later: 'Not now', back: 'Back to the site',
      priv: 'Your address is kept only for the club and never shared. Details:', privLink: 'Privacy',
      bad: 'Please enter a valid email address.', ok: 'Welcome! You are now a club member.',
      bookLock: 'The rest is for club members', bookLead: 'Join the Öz Club to read the whole book for free. Your email address is all we need.',
      bookBtn: 'Join the club and keep reading', gameLead: 'You have played your first game. The other games are free for Öz Club members.',
      gameLock: "The rest of this game is for Öz Club members. Membership is free; your email address is all we need.", kidsLead: "The rest of this game is for Öz Club members. Membership is free; a parent’s email address is all we need.", parT: "This part is for parents", parP: "Please ask a grown-up to continue. Type the answer to this sum:", parBad: "That is not right, please try again.", parOk: "Continue", backGames: "Back to the games", parAns: "Answer", close: 'Close' },
    de: { club: 'Öz Club', about: 'Der Öz Club ist die kostenlose Gemeinschaft von Özden Studio für Lesende und Spielende.', perks: 'Alle kostenlosen Bücher vollständig|Mal- und Aktivitätsseiten|Alle Spiele|Als Erste von neuen Arbeiten erfahren (wenn Sie möchten)', member: 'Sie sind Mitglied im Öz Club', active: 'Mitgliedschaft auf diesem Gerät aktiv:', joinBtn: 'Dem Club beitreten', clubX: 'Öz Club', title: 'Treten Sie dem Öz Club bei',
      lead: 'Kostenlose Bücher, Malvorlagen und alle Spiele stehen Clubmitgliedern offen. Die Mitgliedschaft ist kostenlos; Ihre E-Mail-Adresse genügt.',
      email: 'Ihre E-Mail-Adresse', news: 'Ich möchte per E-Mail über neue Bücher, Spiele und Veranstaltungen informiert werden. (Freiwillig)',
      join: 'Beitreten und weiter', later: 'Nicht jetzt', back: 'Zurück zur Website',
      priv: 'Ihre Adresse wird nur für den Club gespeichert und nicht weitergegeben. Details:', privLink: 'Datenschutz',
      bad: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.', ok: 'Willkommen! Sie sind jetzt Clubmitglied.',
      bookLock: 'Der Rest ist für Clubmitglieder', bookLead: 'Treten Sie dem Öz Club bei, um das ganze Buch kostenlos zu lesen. Ihre E-Mail-Adresse genügt.',
      bookBtn: 'Beitreten und weiterlesen', gameLead: 'Sie haben Ihr erstes Spiel gespielt. Die weiteren Spiele sind für Mitglieder des Öz Club kostenlos.',
      gameLock: "Der Rest dieses Spiels ist für Mitglieder des Öz Club. Die Mitgliedschaft ist kostenlos; Ihre E-Mail-Adresse genügt.", kidsLead: "Der Rest dieses Spiels ist für Mitglieder des Öz Club. Die Mitgliedschaft ist kostenlos; die E-Mail-Adresse eines Elternteils genügt.", parT: "Dieser Teil ist für Eltern", parP: "Bitte lass eine erwachsene Person weitermachen. Geben Sie das Ergebnis ein:", parBad: "Das stimmt nicht, bitte noch einmal.", parOk: "Weiter", backGames: "Zurück zu den Spielen", parAns: "Antwort", close: 'Schließen' },
    es: { club: 'Öz Club', about: 'El Öz Club es la comunidad gratuita de lectores y jugadores de Özden Studio.', perks: 'Todos los libros gratuitos completos|Páginas para colorear y de actividades|Todos los juegos|Entérese primero de las novedades (si lo desea)', member: 'Es miembro del Öz Club', active: 'Membresía activa en este dispositivo:', joinBtn: 'Unirme al club', clubX: 'Öz Club', title: 'Únase al Öz Club',
      lead: 'Los libros gratuitos, las páginas para colorear y todos los juegos están abiertos a los miembros. La membresía es gratuita; solo necesitamos su correo.',
      email: 'Su correo electrónico', news: 'Quiero recibir por correo noticias de nuevos libros, juegos y eventos. (Opcional)',
      join: 'Unirme y continuar', later: 'Ahora no', back: 'Volver al sitio',
      priv: 'Su dirección se guarda solo para el club y nunca se comparte. Detalles:', privLink: 'Privacidad',
      bad: 'Escriba un correo electrónico válido.', ok: '¡Bienvenido! Ya es miembro del club.',
      bookLock: 'El resto es para miembros del club', bookLead: 'Únase al Öz Club para leer el libro completo gratis. Solo necesitamos su correo.',
      bookBtn: 'Unirme y seguir leyendo', gameLead: 'Ya ha jugado su primer juego. Los demás juegos son gratuitos para los miembros del Öz Club.',
      gameLock: "El resto de este juego es para miembros de Öz Club. La membresía es gratis; solo necesitamos tu correo.", kidsLead: "El resto de este juego es para miembros de Öz Club. La membresía es gratis; basta el correo de un adulto.", parT: "Esta parte es para madres y padres", parP: "Pide a una persona adulta que continúe. Escribe el resultado de esta suma:", parBad: "No es correcto, inténtalo de nuevo.", parOk: "Continuar", backGames: "Volver a los juegos", parAns: "Respuesta", close: 'Cerrar' },
    fr: { club: 'Öz Club', about: 'L’Öz Club est la communauté gratuite de lecteurs et de joueurs d’Özden Studio.', perks: 'Tous les livres gratuits en entier|Coloriages et activités|Tous les jeux|Être informé(e) en premier (si vous le souhaitez)', member: 'Vous êtes membre de l’Öz Club', active: 'Adhésion active sur cet appareil :', joinBtn: 'Rejoindre le club', clubX: 'Öz Club', title: 'Rejoignez l’Öz Club',
      lead: 'Les livres gratuits, les coloriages et tous les jeux sont ouverts aux membres. L’adhésion est gratuite ; votre adresse e-mail suffit.',
      email: 'Votre adresse e-mail', news: 'Je souhaite être informé(e) par e-mail des nouveaux livres, jeux et événements. (Facultatif)',
      join: 'Rejoindre et continuer', later: 'Pas maintenant', back: 'Retour au site',
      priv: 'Votre adresse est conservée uniquement pour le club et jamais partagée. Détails :', privLink: 'Confidentialité',
      bad: 'Veuillez saisir une adresse e-mail valide.', ok: 'Bienvenue ! Vous êtes membre du club.',
      bookLock: 'La suite est réservée aux membres', bookLead: 'Rejoignez l’Öz Club pour lire tout le livre gratuitement. Votre adresse e-mail suffit.',
      bookBtn: 'Rejoindre et continuer la lecture', gameLead: 'Vous avez joué à votre premier jeu. Les autres jeux sont gratuits pour les membres de l’Öz Club.',
      gameLock: "La suite de ce jeu est réservée aux membres de l’Öz Club. L’adhésion est gratuite ; votre e-mail suffit.", kidsLead: "La suite de ce jeu est réservée aux membres de l’Öz Club. L’adhésion est gratuite ; l’e-mail d’un parent suffit.", parT: "Cette partie est pour les parents", parP: "Demande à un adulte de continuer. Écrivez le résultat de cette addition :", parBad: "Ce n’est pas juste, réessayez.", parOk: "Continuer", backGames: "Retour aux jeux", parAns: "Réponse", close: 'Fermer' },
    it: { club: 'Öz Club', about: 'L’Öz Club è la comunità gratuita di lettori e giocatori di Özden Studio.', perks: 'Tutti i libri gratuiti completi|Disegni da colorare e attività|Tutti i giochi|Notizie in anteprima sui nuovi lavori (se vuoi)', member: 'Sei membro dell’Öz Club', active: 'Iscrizione attiva su questo dispositivo:', joinBtn: 'Iscriviti al club', clubX: 'Öz Club', title: 'Unisciti all’Öz Club',
      lead: 'Libri gratuiti, disegni da colorare e tutti i giochi sono aperti ai membri. L’iscrizione è gratuita; basta il tuo indirizzo e-mail.',
      email: 'Il tuo indirizzo e-mail', news: 'Desidero ricevere per e-mail notizie su nuovi libri, giochi ed eventi. (Facoltativo)',
      join: 'Iscriviti e continua', later: 'Non ora', back: 'Torna al sito',
      priv: 'Il tuo indirizzo è conservato solo per il club e mai condiviso. Dettagli:', privLink: 'Privacy',
      bad: 'Inserisci un indirizzo e-mail valido.', ok: 'Benvenuto! Ora sei membro del club.',
      bookLock: 'Il resto è per i membri del club', bookLead: 'Unisciti all’Öz Club per leggere tutto il libro gratis. Basta il tuo indirizzo e-mail.',
      bookBtn: 'Iscriviti e continua a leggere', gameLead: 'Hai giocato il tuo primo gioco. Gli altri giochi sono gratuiti per i membri dell’Öz Club.',
      gameLock: "Il resto di questo gioco è per i membri di Öz Club. L’iscrizione è gratuita; basta il tuo indirizzo e-mail.", kidsLead: "Il resto di questo gioco è per i membri di Öz Club. L’iscrizione è gratuita; basta l’e-mail di un genitore.", parT: "Questa parte è per i genitori", parP: "Chiedi a un adulto di continuare. Scrivi il risultato di questa somma:", parBad: "Non è corretto, riprova.", parOk: "Continua", backGames: "Torna ai giochi", parAns: "Risposta", close: 'Chiudi' },
    nl: { club: 'Öz Club', about: 'De Öz Club is de gratis gemeenschap van lezers en spelers van Özden Studio.', perks: 'Alle gratis boeken volledig|Kleur- en activiteitenpagina’s|Alle spellen|Als eerste horen over nieuw werk (als je wilt)', member: 'Je bent lid van de Öz Club', active: 'Lidmaatschap actief op dit apparaat:', joinBtn: 'Word lid', clubX: 'Öz Club', title: 'Word lid van de Öz Club',
      lead: 'Gratis boeken, kleurplaten en alle spellen zijn open voor clubleden. Lidmaatschap is gratis; alleen je e-mailadres is nodig.',
      email: 'Je e-mailadres', news: 'Ik wil per e-mail horen over nieuwe boeken, spellen en evenementen. (Optioneel)',
      join: 'Word lid en ga verder', later: 'Niet nu', back: 'Terug naar de site',
      priv: 'Je adres wordt alleen voor de club bewaard en nooit gedeeld. Details:', privLink: 'Privacy',
      bad: 'Vul een geldig e-mailadres in.', ok: 'Welkom! Je bent nu clublid.',
      bookLock: 'De rest is voor clubleden', bookLead: 'Word lid van de Öz Club om het hele boek gratis te lezen. Alleen je e-mailadres is nodig.',
      bookBtn: 'Word lid en lees verder', gameLead: 'Je hebt je eerste spel gespeeld. De andere spellen zijn gratis voor leden van de Öz Club.',
      gameLock: "De rest van dit spel is voor leden van Öz Club. Lid worden is gratis; je e-mailadres is genoeg.", kidsLead: "De rest van dit spel is voor leden van Öz Club. Lid worden is gratis; het e-mailadres van een ouder is genoeg.", parT: "Dit deel is voor ouders", parP: "Vraag een volwassene om verder te gaan. Typ de uitkomst van deze som:", parBad: "Dat klopt niet, probeer het opnieuw.", parOk: "Verder", backGames: "Terug naar de spellen", parAns: "Antwoord", close: 'Sluiten' }
  };

  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  function lang() {
    var c = [], q = /[?&]lang=([a-z]{2})/.exec(location.search);
    if (q) c.push(q[1]);
    c.push(ls('oez.lang') || '', document.documentElement.getAttribute('data-page-lang') || '', document.documentElement.lang || '');
    (navigator.languages || [navigator.language || '']).forEach(function (l) { c.push(l); });
    for (var i = 0; i < c.length; i++) { var l = String(c[i]).slice(0, 2).toLowerCase(); if (T[l]) return l; }
    return 'en';
  }
  var L = lang(), t = T[L];

  function state() { try { return JSON.parse(ls(KEY) || 'null'); } catch (e) { return null; } }
  function isMember() { var s = state(); return !!(s && s.email); }
  // Davet bağlantısı: ...#kulup=ad@ornek.com bu cihazda üyeliği açar ve kaydı sunucuya gönderir.
  (function () {
    var m = /[#&]kulup=([^&]+)/.exec(location.hash);
    if (!m) return;
    var e = decodeURIComponent(m[1]).trim();
    if (/^[^\s@<>()",;:]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$/.test(e) && !isMember()) {
      var s = { email: e.toLowerCase(), news: false, lang: L, source: 'link', at: new Date().toISOString(), synced: false }; ls(KEY, JSON.stringify(s));
      setTimeout(function () { sync(s); }, 0);
    }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {}
  })();

  function sync(s) {
    if (!s || s.synced || !window.fetch) return Promise.resolve(false);
    return fetch('/api/club', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: s.email, news: !!s.news, lang: s.lang || L, source: s.source || '' }) })
      .then(function (r) { if (r.ok) { s.synced = true; ls(KEY, JSON.stringify(s)); return true; } return false; })
      .catch(function () { return false; });
  }

  var EMAIL = /^[^\s@<>()",;:]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$/;

  function css() {
    if (document.getElementById('oez-club-css')) return;
    var st = document.createElement('style'); st.id = 'oez-club-css';
    st.textContent =
      '.oezc-back{position:fixed;inset:0;z-index:2147483000;background:rgba(14,26,44,.62);display:flex;align-items:center;justify-content:center;padding:1rem;overflow:auto}' +
      '.oezc{color-scheme:light;position:relative;background:#FBF7EE;color:#14233B;max-width:27rem;width:100%;border-radius:18px;padding:1.6rem 1.4rem 1.3rem;box-shadow:0 20px 60px rgba(0,0,0,.35);border:1px solid #C9A24A;font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}' +
      '.oezc::before{content:"";position:absolute;inset:6px;border:1px solid rgba(201,162,74,.55);border-radius:13px;pointer-events:none}' +
      '.oezc .fl,.oezc-lock .fl,.oezc-card .fl{display:block;margin:0 auto;width:110px;height:58px}' +
      '.oezc-mark{margin:.1rem 0 .2rem!important;text-align:center;font:600 1.05rem/1 Georgia,serif;letter-spacing:.14em;color:#14233B}.oezc-mark span{color:#A8842F}' +
      '.oezc-mark::after{content:"";display:block;width:46px;height:1px;background:#C9A24A;margin:.45rem auto 0}' +
      '.oezc-sprig{position:absolute;width:84px;height:56px;pointer-events:none}.oezc-sprig.tl{top:-9px;left:-9px}.oezc-sprig.br{bottom:-9px;right:-9px;transform:rotate(180deg)}' +
      '.oezc-lock,.oezc-card{position:relative}' +
      '.oezc-card{margin:.4rem 0;padding:1.3rem 1.1rem 1rem;border:1px solid #C9A24A;border-radius:16px;background:#FBF7EE;color:#14233B;text-align:center}' +
      '.oezc-card h3{font:600 1.2rem/1.3 Georgia,serif;margin:.3rem 0 .4rem;color:#14233B}.oezc-card p{margin:.3rem 0}' +
      '.oezc-perks{list-style:none;padding:0;margin:.7rem auto;max-width:22rem;text-align:left}.oezc-perks li{padding:.25rem 0 .25rem 1.5rem;position:relative}.oezc-perks li::before{content:"";position:absolute;left:.2rem;top:.65rem;width:.6rem;height:.6rem;border-radius:50%;background:#1F3A6B;box-shadow:0 0 0 2px #F6EBC4 inset}' +
      '.oezc-perks li:nth-child(even)::before{background:#C9A24A}' +
      '.oezc-join{font:inherit;font-weight:600;border-radius:999px;padding:.75rem 1.4rem;background:#14233B;color:#FBF7EE;border:0;cursor:pointer;margin:.3rem 0 .2rem}' +
      '.oezc-join:focus-visible,.oezc-card a:focus-visible{outline:3px solid #C9A24A;outline-offset:3px}.oezc-small{font-size:.82rem;color:#3c4a60}.oezc-card a{color:#14233B}' +
      '.oezc h2{font:600 1.35rem/1.25 Georgia,"Times New Roman",serif;margin:.1rem 0 .55rem;text-align:center;color:#14233B}' +
      '.oezc p{margin:.3rem 0 .8rem}.oezc label{display:block;font-weight:600;margin:.6rem 0 .3rem}' +
      '.oezc input[type=email]{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:.7rem .8rem;border:2px solid #14233B;border-radius:10px;background:#fff;color:#14233B}' +
      '.oezc .ck{display:flex;gap:.6rem;align-items:flex-start;font-weight:400;margin:.8rem 0;font-size:.95rem}.oezc .ck input{width:1.3rem;height:1.3rem;margin-top:.15rem;flex:none;accent-color:#14233B}' +
      '.oezc .row{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.9rem}.oezc-back .oezc a.bt{display:inline-flex!important;align-items:center;justify-content:center;min-height:44px;padding:.7rem 1.2rem!important;box-sizing:border-box;line-height:1.2}.oezc button,.oezc a.bt{font:inherit;font-weight:600;border-radius:999px;padding:.7rem 1.2rem;cursor:pointer;text-decoration:none;text-align:center}' +
      '.oezc .pri{flex:1 1 12rem;background:#14233B;color:#FBF7EE;border:2px solid #14233B}.oezc .sec{background:transparent;color:#14233B;border:2px solid #14233B}' +
      '.oezc .small{font-size:.85rem;color:#3c4a60;margin:.9rem 0 0}.oezc .small a{color:#14233B}.oezc .err{color:#A3261B;font-weight:600;min-height:1.2em;margin:.35rem 0 0}' +
      '.oezc h2:focus{outline:none}.oezc input[type=checkbox]{background:#fff;width:24px;height:24px;min-width:24px}' +
      '.oezc a,.oezc-card a{background:none!important;padding:0!important;box-shadow:none!important;font-weight:600;text-decoration:underline}' +
      '.oezc :focus-visible{outline:3px solid #C9A24A;outline-offset:3px}' +
      '.oezc-lock{margin:1.5rem 0;padding:1.4rem 1.2rem;border:1px solid #C9A24A;border-radius:14px;background:#FBF7EE;color:#14233B;text-align:center;font-family:system-ui,sans-serif}' +
      '.oezc-lock h2{margin:.2rem 0 .5rem;font-family:Georgia,serif}.oezc-lock button{font:inherit;font-weight:600;border-radius:999px;padding:.75rem 1.3rem;background:#14233B;color:#FBF7EE;border:0;cursor:pointer;margin-top:.4rem}' +
      '.oezc-lock button:focus-visible{outline:3px solid #C9A24A;outline-offset:3px}' +
      '@media (prefers-color-scheme:dark){.oezc-lock{background:#1d2433;color:#f5f0e8}.oezc-lock button{background:#C9A24A;color:#14233B}}';
    document.head.appendChild(st);
  }

  // Unutmabeni süsleri (dekoratif, ekran okuyucudan gizli): lacivert taç yapraklar, kimi kırmızı kimi altın göz
  function fmn(x, y, r, eye, rot) {
    var p = '';
    for (var i = 0; i < 5; i++) p += '<ellipse rx="' + (r * .52) + '" ry="' + (r * .62) + '" cy="' + (-r * .6) + '" transform="rotate(' + (i * 72 + (rot || 0)) + ')" fill="#1F3A6B"/>';
    return '<g transform="translate(' + x + ' ' + y + ')">' + p + '<circle r="' + (r * .34) + '" fill="#F6EBC4"/><circle r="' + (r * .17) + '" fill="' + (eye === 'g' ? '#C9A24A' : '#C8463A') + '"/></g>';
  }
  function leaf(x, y, a) { return '<path d="M0 0 C4 -6 12 -6 16 0 C12 6 4 6 0 0Z" fill="#C9A24A" opacity=".9" transform="translate(' + x + ' ' + y + ') rotate(' + a + ')"/>'; }
  var STEM = 'stroke="#C9A24A" stroke-width="1.6" fill="none" stroke-linecap="round"';
  // Başlık: küçük bir demet + altın çizgili "Öz Club"
  var FLOWER = '<svg class="fl" viewBox="0 0 120 64" aria-hidden="true" focusable="false">' +
    '<path d="M60 63 C56 52 44 44 31 34 M60 63 C61 48 61 32 60 20 M60 63 C64 52 76 44 89 34" ' + STEM + '/>' +
    leaf(47, 47, -150) + leaf(63, 44, -25) +
    fmn(30, 32, 12, 'r', 10) + fmn(60, 17, 13, 'g', 0) + fmn(90, 32, 12, 'r', 25) +
    '<circle cx="15" cy="44" r="2.8" fill="#E7A9B8"/><circle cx="105" cy="44" r="2.8" fill="#E7A9B8"/><circle cx="44" cy="12" r="2.2" fill="#E7A9B8"/></svg>' +
    '<p class="oezc-mark" aria-hidden="true">Öz <span>Club</span></p>';
  // Köşe dalları: çiçekler köşede, sap çerçeve boyunca uzanır
  var CORNER = function (cls) {
    return '<svg class="oezc-sprig ' + cls + '" viewBox="0 0 90 60" aria-hidden="true" focusable="false">' +
      '<path d="M14 14 C34 12 54 13 86 14 M14 14 C13 26 13 36 14 56" ' + STEM + '/>' + leaf(44, 13, -18) + leaf(14, 38, 70) +
      fmn(14, 14, 9, 'g', 15) + fmn(31, 9, 6, 'r', 0) + fmn(9, 31, 6, 'r', 30) + '</svg>';
  };

  var open = null;
  function show(opts) {
    opts = opts || {};
    if (open) return;
    css();
    var prev = document.activeElement;
    var back = document.createElement('div'); back.className = 'oezc-back';
    var id = 'oezc' + Math.random().toString(36).slice(2, 7);
    back.innerHTML =
      '<div class="oezc" role="dialog" aria-modal="true" aria-labelledby="' + id + 't" aria-describedby="' + id + 'd">' + CORNER('tl') + CORNER('br') + FLOWER +
      '<h2 id="' + id + 't" tabindex="-1">' + t.title + '</h2>' +
      '<p id="' + id + 'd">' + (opts.lead || t.lead) + '</p>' +
      '<form novalidate><label for="' + id + 'e">' + t.email + '</label>' +
      '<input id="' + id + 'e" type="email" name="email" autocomplete="email" inputmode="email" required aria-describedby="' + id + 'x">' +
      '<p class="err" id="' + id + 'x" role="alert"></p>' +
      '<label class="ck"><input type="checkbox" name="news"><span>' + t.news + '</span></label>' +
      '<div class="row"><button type="submit" class="pri">' + t.join + '</button>' +
      (opts.blocking ? '<a class="bt sec" href="' + (opts.backHref || '/') + '">' + (opts.backLabel || t.back) + '</a>' : '<button type="button" class="sec" data-x>' + (opts.closeLabel || t.later) + '</button>') +
      '</div></form>' +
      '<p class="small">' + t.priv + ' <a href="/gizlilik/' + (L === 'tr' ? '#kulup' : '#club') + '" target="_blank" rel="noopener">' + t.privLink + '</a></p></div>';
    document.body.appendChild(back);
    open = back;
    var dlg = back.firstChild, form = back.querySelector('form'), inp = form.email, err = back.querySelector('.err');
    var hideRest = [];
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el !== back && !el.hasAttribute('aria-hidden')) { el.setAttribute('aria-hidden', 'true'); hideRest.push(el); }
    });
    var oldOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    function close(done) {
      hideRest.forEach(function (el) { el.removeAttribute('aria-hidden'); });
      document.documentElement.style.overflow = oldOverflow;
      back.remove(); open = null;
      if (!done && opts.onCancel) { try { opts.onCancel(); } catch (e) {} return; }
      if (!done && prev && prev.focus) try { prev.focus(); } catch (e) {}
    }
    back.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !opts.blocking) { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        var f = dlg.querySelectorAll('input,button,a[href]'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var x = back.querySelector('[data-x]'); if (x) x.addEventListener('click', function () { close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = inp.value.trim();
      if (!EMAIL.test(v) || v.length > 254) { err.textContent = t.bad; inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; }
      var s = { email: v.toLowerCase(), news: form.news.checked, lang: L, source: opts.source || '', at: new Date().toISOString(), synced: false };
      ls(KEY, JSON.stringify(s));
      sync(s);
      close(true);
      announce(t.ok);
      if (opts.onJoin) opts.onJoin();
    });
    setTimeout(function () { dlg.querySelector('h2').focus(); }, 30);
  }

  function announce(msg) {
    var a = document.createElement('div');
    a.setAttribute('role', 'status');
    a.style.cssText = 'position:fixed;left:50%;bottom:1.2rem;transform:translateX(-50%);z-index:2147483001;background:#14233B;color:#FBF7EE;padding:.7rem 1.1rem;border-radius:999px;font:600 15px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3)';
    document.body.appendChild(a);
    setTimeout(function () { a.textContent = msg; }, 50);
    setTimeout(function () { a.remove(); }, 4200);
  }

  function require(source, then, extra) {
    if (isMember()) { then && then(); return true; }
    var o = extra || {}; o.source = source; o.onJoin = then; show(o);
    return false;
  }

  // data-club bağlantıları (PDF indirme, kitap bağlantıları vb.)
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('[data-club]');
    if (!a || isMember()) return;
    e.preventDefault(); e.stopPropagation();
    require(a.getAttribute('data-club') || 'link', function () {
      var href = a.getAttribute('href');
      if (!href) { a.click(); return; }
      var n = document.createElement('a'); n.href = href;
      if (a.hasAttribute('download')) n.setAttribute('download', a.getAttribute('download') || '');
      if (a.target) { n.target = a.target; n.rel = 'noopener'; }
      document.body.appendChild(n); n.click(); n.remove();
    });
  }, true);

  // Kitap: ilk N bölüm açık, devamı üyelere
  function book(n) {
    if (isMember()) return;
    var main = document.querySelector('main') || document.body;
    var secs = Array.prototype.filter.call(main.querySelectorAll('section'), function (s) { return !s.closest('nav') && !s.parentElement.closest('section'); });
    if (secs.length <= n) return;
    var locked = secs.slice(n);
    locked.forEach(function (s) { s.hidden = true; });
    css();
    var box = document.createElement('div'); box.className = 'oezc-lock';
    box.innerHTML = CORNER('tl') + CORNER('br') + FLOWER + '<h2>' + t.bookLock + '</h2><p>' + t.bookLead + '</p><button type="button">' + t.bookBtn + '</button>';
    locked[0].parentNode.insertBefore(box, locked[0]);
    function unlock() {
      locked.forEach(function (s) { s.hidden = false; }); box.remove();
      var h = locked[0].querySelector('h2,h3'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
    }
    box.querySelector('button').addEventListener('click', function () { require('book:' + location.pathname, unlock); });
    // Okur kilit noktasına gelince kayıt penceresi kendiliğinden açılır (sayfa başına bir kez)
    if ('IntersectionObserver' in window) {
      var asked = false, io = new IntersectionObserver(function (en) {
        if (asked || !en.some(function (x) { return x.isIntersecting; })) return;
        asked = true; io.disconnect();
        var AK = 'oez.club.asked:' + location.pathname;
        if (isMember() || document.querySelector('.oezc-back') || ls(AK)) return;
        ls(AK, '1');
        require('book:' + location.pathname, unlock, { closeLabel: t.close, onCancel: function () {
          // Kapatınca kitabın başına dön
          var start = document.querySelector('main header h1, main h1') || main;
          window.scrollTo({ top: 0 });
          if (start) { start.setAttribute('tabindex', '-1'); start.focus({ preventScroll: true }); }
        } });
      }, { threshold: 0.6 });
      io.observe(box);
    }
    // İçindekilerden kilitli bölüme gidilirse
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || isMember()) return;
      var el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
      var sec = el.closest('section');
      if (sec && sec.hidden) {
        e.preventDefault();
        require('book:' + location.pathname, function () { unlock(); setTimeout(function () { el.scrollIntoView(); var h = el.matches('h2,h3') ? el : el.querySelector('h2,h3'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }, 50); });
      }
    });
  }

  // Oyunlar: ilk 10 dakika serbest; sonra devamı Öz Club üyelerine.
  // Çocuk oyunlarında (data-kids) kayıt penceresinden önce ebeveyn sorusu gelir.
  var FREE_MS = 10 * 60 * 1000;
  function game(slug, kids) {
    if (isMember()) return;
    var KP = 'oez.play.' + slug, used = +(ls(KP) || 0), last = Date.now(), timer = null, shown = false;
    var backHref = { tr: '/?stay=1', en: '/en/', de: '/de/', es: '/es/', fr: '/fr/', it: '/it/', nl: '/nl/' }[L] + '#oyunlar';
    function lock() {
      if (shown || isMember()) return; shown = true; if (timer) clearInterval(timer);
      var join = function () { show({ blocking: true, backLabel: t.backGames, lead: kids ? t.kidsLead : t.gameLock, source: 'game:' + slug, backHref: backHref, onJoin: function () {} }); };
      if (kids) parentGate(join, backHref); else join();
    }
    function tick() {
      var now = Date.now();
      if (!document.hidden) { used += Math.min(now - last, 15000); ls(KP, String(used)); }
      last = now;
      if (used >= FREE_MS) lock();
    }
    var startIt = function () {
      if (used >= FREE_MS) { lock(); return; }
      timer = setInterval(tick, 5000);
      document.addEventListener('visibilitychange', function () { last = Date.now(); });
    };
    if (document.body) startIt(); else document.addEventListener('DOMContentLoaded', startIt);
  }

  // Ebeveyn sorusu: basit bir toplama; doğruysa kulüp penceresi açılır
  function parentGate(then, backHref) {
    if (open) return;
    css();
    var a = 11 + Math.floor(Math.random() * 20), b = 7 + Math.floor(Math.random() * 12), id = 'oezp' + Math.random().toString(36).slice(2, 7);
    var back = document.createElement('div'); back.className = 'oezc-back';
    back.innerHTML = '<div class="oezc" role="dialog" aria-modal="true" aria-labelledby="' + id + 't" aria-describedby="' + id + 'd">' + CORNER('tl') + CORNER('br') + FLOWER +
      '<h2 id="' + id + 't" tabindex="-1">' + t.parT + '</h2><p id="' + id + 'd">' + t.parP + '</p>' +
      '<form novalidate><label for="' + id + 'a"><span style="font-size:1.4em;font-weight:800">' + a + ' + ' + b + ' = ?</span></label>' +
      '<input id="' + id + 'a" type="text" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="' + a + ' + ' + b + ', ' + t.parAns + '" aria-describedby="' + id + 'x">' +
      '<p class="err" id="' + id + 'x" role="alert"></p>' +
      '<div class="row"><button type="submit" class="pri">' + t.parOk + '</button><a class="bt sec" href="' + backHref + '">' + t.backGames + '</a></div></form></div>';
    document.body.appendChild(back); open = back;
    var hideRest = [];
    Array.prototype.forEach.call(document.body.children, function (el) { if (el !== back && !el.hasAttribute('aria-hidden')) { el.setAttribute('aria-hidden', 'true'); hideRest.push(el); } });
    var dlg = back.firstChild, f = back.querySelector('form'), inp = f.querySelector('input'), err = back.querySelector('.err');
    back.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') { var q = dlg.querySelectorAll('input,button,a[href]'), first = q[0], lastEl = q[q.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); } else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); } }
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (parseInt(inp.value, 10) === a + b) { hideRest.forEach(function (el) { el.removeAttribute('aria-hidden'); }); back.remove(); open = null; then(); }
      else { err.textContent = t.parBad; inp.value = ''; inp.focus(); }
    });
    setTimeout(function () { dlg.querySelector('h2').focus(); }, 30);
  }

  // Atölye vb. için satır içi kulüp kartı
  function card(el) {
    css();
    var s = state();
    function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    var perks = '<ul class="oezc-perks">' + t.perks.split('|').map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>';
    var body;
    if (s && s.email) {
      var m = s.email.replace(/^(.)(.*)(@.*)$/, function (_, a, b, c) { return a + b.replace(/./g, '•').slice(0, 6) + c; });
      body = '<h3>' + t.member + '<span aria-hidden="true"> ✓</span></h3><p>' + t.active + ' <strong>' + esc(m) + '</strong></p>' + perks;
    } else {
      body = '<h3>' + t.title + '</h3><p>' + t.about + '</p>' + perks + '<button type="button" class="oezc-join">' + t.joinBtn + '</button>';
    }
    el.innerHTML = '<div class="oezc-card">' + CORNER('tl') + CORNER('br') + FLOWER + body +
      '<p class="oezc-small">' + t.priv + ' <a href="/gizlilik/' + (L === 'tr' ? '#kulup' : '#club') + '" target="_blank" rel="noopener">' + t.privLink + '</a></p></div>';
    var b = el.querySelector('.oezc-join');
    if (b) b.addEventListener('click', function () { require('atelier', function () { card(el); var h = el.querySelector('h3'); if (h) { h.tabIndex = -1; h.focus(); } }); });
  }

  window.OEZClub = { card: card, isMember: isMember, require: require, show: show, lang: L, texts: t };

  function boot() {
    sync(state());
    if (!me) return;
    var b = me.getAttribute('data-book'); if (b) book(parseInt(b, 10) || 2);
    var g = me.getAttribute('data-game'); if (g) game(g, me.hasAttribute('data-kids'));
    var c = me.getAttribute('data-card'); if (c && document.getElementById(c)) card(document.getElementById(c));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
