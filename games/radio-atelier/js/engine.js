/* Radio Atelier — repair rules, fault procedures and economy.
   A direct port of the iOS game's RepairEngine, RepairProcedures and Economy (Swift).
   No rendering, audio or DOM here. © Özden Öz Uslu */
(function () {
  'use strict';
  const I18N = { lang: 'en' };
  // Turkish and English live in the code; de/fr/it/es/nl come from i18n.js, keyed by the English text.
  // Texts with values inside ("{0} fitted.") are matched as patterns; the values are already translated.
  const LANGS = ['tr', 'en', 'de', 'fr', 'it', 'es', 'nl'];
  const DICT = {}, PATS = {}, CACHE = {};
  function table(l) {
    if (DICT[l] !== undefined) return DICT[l];
    const src = window.RA_I18N; DICT[l] = null;
    if (!src || !src[l]) return null;
    const m = new Map(), pats = [];
    src.keys.forEach((k, i) => {
      const v = src[l][i]; if (!v) return;
      m.set(k, v);
      if (/\{\d\}/.test(k)) {
        const order = [];
        const rx = k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(\d)\\?\}/g, (_, d) => { order.push(+d); return '([\\s\\S]+?)'; });
        pats.push({ rx: new RegExp('^' + rx + '$'), order, v });
      }
    });
    DICT[l] = m; PATS[l] = pats; CACHE[l] = new Map();
    return m;
  }
  function tx(en) {
    const l = I18N.lang;
    if (l === 'en' || typeof en !== 'string') return en;
    const m = table(l); if (!m) return en;
    const hit = m.get(en); if (hit !== undefined) return hit;
    const c = CACHE[l]; if (c.has(en)) return c.get(en);
    let out = en;
    for (const p of PATS[l]) {
      const g = en.match(p.rx); if (!g) continue;
      const vals = {}; p.order.forEach((d, j) => { vals[d] = g[j + 1]; });
      out = p.v.replace(/\{(\d)\}/g, (_, d) => (vals[d] !== undefined ? vals[d] : ''));
      break;
    }
    c.set(en, out);
    return out;
  }
  const T = (tr, en) => (I18N.lang === 'tr' ? tr : tx(en));
  const pick = (pair) => (Array.isArray(pair) ? (I18N.lang === 'tr' ? pair[0] : tx(pair[1])) : pair);

  // ---------- Tools ----------
  const TOOLS = [
    ['inspect', 'İncele', 'Inspect', 'İncele', 'Inspect', '🔍'],
    ['driver', 'Yıldız tornavida', 'Phillips screwdriver', 'Yıldız', 'Phillips', '✚'],
    ['flat', 'Düz tornavida', 'Flat screwdriver', 'Düz', 'Flat', '▬'],
    ['brush', 'İnce detay fırçası', 'Fine detail brush', 'İnce fırça', 'Fine brush', '🖌'],
    ['softBrush', 'Geniş yumuşak fırça', 'Wide soft brush', 'Geniş fırça', 'Soft brush', '🧹'],
    ['cloth', 'Hafif nemli bez', 'Damp cloth', 'Nemli bez', 'Damp cloth', '💧'],
    ['dryCloth', 'Kuru mikrofiber bez', 'Dry microfiber cloth', 'Kuru bez', 'Dry cloth', '☀'],
    ['swab', 'Kuru pamuklu çubuk', 'Dry cotton swab', 'Çubuk', 'Swab', '│'],
    ['blower', 'El tipi hava pompası', 'Hand air blower', 'Pompa', 'Blower', '💨'],
    ['solderIron', 'Sanal havya', 'Virtual soldering iron', 'Havya', 'Iron', '🔥'],
    ['solderPump', 'Lehim pompası', 'Solder pump', 'Lehim p.', 'Pump', '⇡'],
    ['meter', 'Test cihazı', 'Tester', 'Test', 'Tester', '〰'],
    ['tweezers', 'Cımbız / soket', 'Tweezers / socket', 'Cımbız', 'Tweezers', '⟟'],
    ['hand', 'El / yerleştir', 'Hand / place', 'El', 'Hand', '✋']
  ];
  const TOOL_DETAIL = {
    inspect: ['Parçanın adını, görevini ve mevcut durumunu öğren.', "Learn a part's name, its job and its current condition."],
    driver: ['Yıldız başlı vidaları ve modül bağlantılarını açar veya sıkar. Vidayı sökmek için parmağınla vidanın çevresinde daire çiz.', 'Opens or tightens Phillips screws and module fixings. Draw circles around a screw to undo it.'],
    flat: ['Düz başlı vidalara uygun uçtur. Vidayı sökmek için parmağınla vidanın çevresinde daire çiz.', 'Fits slotted screws. Draw circles around a screw to undo it.'],
    brush: ['Toz bölgelerini ve dışarı alınan modülleri sürterek temizler. Arızayı tek başına onarmaz.', 'Rub dusty patches and removed modules clean. It does not fix a fault on its own.'],
    softBrush: ['Kasadaki gevşek tozu alır. Kasada sürükle.', 'Sweeps loose dust off the case. Drag over the case.'],
    cloth: ['Kapalı dış kasayı sürterek kirden arındır. İç devreye uygulanmaz.', 'Rub the closed outer case to lift the grime. Never used inside.'],
    dryCloth: ['Silinen kasayı sürterek kurula.', 'Rub the wiped case dry.'],
    swab: ['Kasa aralıkları ile çıkarılmış kart, pil yuvası veya ayar modülünün dar bölgeleri için.', 'For the case seams and the tight spots of a removed board, battery holder or tuner.'],
    blower: ['Kısa hava üflemesi gevşek tozu uzaklaştırır.', 'A short puff moves loose dust.'],
    solderIron: ['Sanal bağlantı noktasını hazırlar veya tamamlar. Oyunda gerçek ısı ve elektrik yoktur.', 'Prepares or completes a virtual joint. There is no real heat or electricity in the game.'],
    solderPump: ['Eski bağlantı malzemesini oyun içinde toplar.', 'Collects the old joint material in the game.'],
    meter: ['Bu sanal düzenekte modülün test sonucunu karşılaştırır.', "Compares a module's test result on this virtual bench."],
    tweezers: ['Sanal soket bağlantısını ayırır veya tekrar bağlar.', 'Unplugs or reconnects a virtual socket.'],
    hand: ['Bağları açılmış parçayı tepsiye alır veya yerine koyar; kapağı açıp kapatır.', 'Lifts a freed part onto the tray or puts it back; opens and closes the cover.']
  };
  const tool = (id) => TOOLS.find((t) => t[0] === id);
  const toolTitle = (id) => { const t = tool(id); return t ? T(t[1], t[2]) : id; };
  const toolShort = (id) => { const t = tool(id); return t ? T(t[3], t[4]) : id; };
  const toolDetail = (id) => pick(TOOL_DETAIL[id] || ['', '']);
  const RUBS = new Set(['cloth', 'dryCloth', 'softBrush', 'brush', 'swab', 'blower']);

  // ---------- State ----------
  function newState() {
    return { removedScrews: new Set(), coverOpen: false, dust: 4, tested: new Set(), loose: new Set(), disconnected: new Set(),
      removed: new Set(), cleaned: {}, spares: new Set(), repaired: new Set(), removedKnobs: new Set(), credits: 160,
      completed: false, services: {} };
  }
  const SETS = ['removedScrews', 'tested', 'loose', 'disconnected', 'removed', 'spares', 'repaired', 'removedKnobs'];
  function serialize(s) {
    const o = Object.assign({}, s);
    SETS.forEach((k) => { o[k] = Array.from(s[k]); });
    o.services = {};
    Object.keys(s.services).forEach((p) => { const v = s.services[p]; o.services[p] = { points: Array.from(v.points), step: v.step, verified: v.verified }; });
    return o;
  }
  function deserialize(o) {
    const s = newState();
    if (!o) return s;
    Object.keys(s).forEach((k) => { if (o[k] !== undefined && !SETS.includes(k) && k !== 'services') s[k] = o[k]; });
    SETS.forEach((k) => { s[k] = new Set(o[k] || []); });
    Object.keys(o.services || {}).forEach((p) => { const v = o.services[p]; s.services[p] = { points: new Set(v.points || []), step: v.step || 0, verified: !!v.verified }; });
    return s;
  }
  function svc(s, part) { if (!s.services[part]) s.services[part] = { points: new Set(), step: 0, verified: false }; return s.services[part]; }
  const subset = (arr, set) => arr.every((x) => set.has(x));

  // ---------- Names and cards ----------
  const NAMES = { case: ['Dış kasa', 'Outer case'], seams: ['Kasa aralıkları', 'Case seams'], cover: ['Arka kapak', 'Back cover'],
    speaker: ['Hoparlör grubu', 'Speaker assembly'], board: ['Devre kartı', 'Circuit board'], battery: ['Pil yuvası', 'Battery holder'],
    antenna: ['Anten grubu', 'Antenna assembly'], tuner: ['Ayar mekanizması', 'Tuning mechanism'], clock: ['Saat mekanizması', 'Clock movement'],
    knob0: ['Sol düğme', 'Left knob'], knob1: ['Sağ düğme', 'Right knob'], dust: ['Yüzey tozu', 'Surface dust'] };
  function name(id, r) {
    if (id === 'battery' && r && r.mains) return T('Güç ünitesi', 'Power supply');
    if (/^screw\d+$/.test(id)) { const n = +id.slice(5); return T('Kapak vidası ' + (n + 1), 'Cover screw ' + (n + 1)); }
    if (/^dust\d$/.test(id)) return pick(NAMES.dust);
    return NAMES[id] ? pick(NAMES[id]) : id;
  }
  const lower = (x) => (I18N.lang === 'tr' ? x.toLocaleLowerCase('tr') : I18N.lang === 'de' ? x : x.toLocaleLowerCase(I18N.lang));
  function card(id, r) {
    if (id === 'battery' && r && r.mains) return T('Güç ünitesi lambalara ve devreye gereken gerilimi sağlar. Gerçek lambalı cihazlarda yüksek gerilim vardır; bu oyun gerçek cihaz için talimat vermez.', 'The power supply feeds the valves and circuit. Real valve sets carry high voltage; this game gives no instructions for real devices.');
    if (/^screw/.test(id)) return T('Kapak vidası gövdeyi kapalı tutar. Vida başına uygun tornavida gerekir; çıkarılan vida tepside bekler.', 'A cover screw keeps the cabinet closed. Each head needs the matching screwdriver; removed screws wait on the tray.');
    if (/^knob/.test(id)) return T('Düğme, ayar milini çevirir. El aracıyla çıkarılır ve aynı yuvaya takılır.', 'A knob turns the control shaft. It comes off with the hand tool and goes back on the same shaft.');
    const parts = window.RA_DATA && window.RA_DATA.parts;
    const key = /^dust/.test(id) ? 'dust' : id;
    const fixed = {
      case: ['Önce gevşek tozu geniş fırçayla alabilirsin. Kapak kapalıyken nemli bezle kiri silersin, ardından kuru bezle kurularsın. Bu, kurmaca malzemeler için bir oyun kuralıdır.', 'You can sweep loose dust with the wide brush first. With the cover closed you wipe the grime off with a damp cloth, then dry it. This is a game rule for fictional materials.'],
      seams: ['Düğme çevresi ve kasa aralıkları. Kuru pamuklu çubukla iki geçiş yapılabilir. İsteğe bağlıdır ama müşteriden yıldız kazandırır.', 'The gaps around the knobs and joints. Two passes with a dry cotton swab. Optional, but it earns a star from the customer.'],
      cover: ['İç parçaları korur. Tüm kapak vidaları çıkınca kaldırılır. Kapatmadan önce modüller yerinde ve bağlı olmalı.', 'Protects the inside. It lifts off once every cover screw is out. Before closing, every module must be fitted and connected.'],
      dust: ['Fırçalama bakım işlemidir. Tozun kalkması, elektriksel arızanın giderildiğini göstermez.', 'Brushing is maintenance. Removing dust does not mean an electrical fault is fixed.']
    };
    if (fixed[key]) return pick(fixed[key]);
    if (parts && parts[key]) { const p = parts[key]; return pick(p.summary) + ' ' + pick(p.body) + (pick(p.tip) ? ' ' + pick(p.tip) : ''); }
    return T('Özgün kurmaca radyo parçası.', 'An original fictional radio part.');
  }

  // ---------- Fault procedures ----------
  function step(tr, en, toolId, cue) { return { title: T(tr, en), tool: toolId, cue }; }
  function procedure(part, r) {
    const connection = { title: T('Bağlantı yolu', 'Connection path'), normal: T('Bağlantı kesintisiz', 'Continuous connection'), faulty: T('Bağlantı kesik veya kararsız', 'Broken or unstable connection') };
    const movement = { title: T('Hareket kontrolü', 'Movement check'), normal: T('Serbest ve düzenli', 'Free and even'), faulty: T('Takılıyor veya hizası bozuk', 'Sticking or misaligned') };
    if (part === 'board') {
      const cap = r.id === 5;
      return { title: cap ? T('Bozuk kondansatör', 'Failed capacitor') : T('Bozuk direnç', 'Failed resistor'),
        component: cap ? T('Uyumlu kondansatör', 'Compatible capacitor') : T('Uyumlu direnç', 'Compatible resistor'),
        readings: [connection, { title: T('Bileşen karşılaştırması', 'Component comparison'), normal: T('Referans aralığında', 'Within reference range'), faulty: T('Referans aralığı dışında', 'Outside reference range') }],
        steps: [step('Eski bağlantıları sanal havya ile hazırla', 'Prepare the old joints with the virtual iron', 'solderIron', 'solderTouch'),
          step('Eski lehimi pompayla al', 'Lift the old solder with the pump', 'solderPump', 'pumpClick'),
          step('Arızalı bileşeni cımbızla çıkar', 'Remove the faulty part with the tweezers', 'tweezers', 'partLift'),
          step('Uyumlu yedeği doğru yönde yerleştir', 'Place the compatible spare the right way round', 'tweezers', 'partPlace'),
          step('Yeni bağlantıları tamamla', 'Complete the new joints', 'solderIron', 'solderTouch')],
        needsSpare: true, explanation: T('Kartın tamamı yerine arızalı bileşen değiştirilir.', 'Only the faulty component is replaced, not the whole board.') };
    }
    if (part === 'speaker' && r.id === 8) {
      return { title: T('Hasarlı hoparlör sürücüsü', 'Damaged speaker driver'), component: T('Uyumlu hoparlör sürücüsü', 'Compatible speaker driver'),
        readings: [connection, { title: T('Sürücü karşılaştırması', 'Driver comparison'), normal: T('Titreşim düzenli', 'Even vibration'), faulty: T('Titreşim bozuk', 'Distorted vibration') }],
        steps: [step('Sürücü sabitlemesini aç', 'Undo the driver fixing', 'driver', 'screwOut'), step('Eski sürücüyü kaldır', 'Lift out the old driver', 'hand', 'partLift'),
          step('Yeni sürücüyü yerleştir', 'Seat the new driver', 'hand', 'partPlace'), step('Sürücüyü sabitle', 'Fix the driver', 'driver', 'screwIn')],
        needsSpare: true, explanation: T('Hoparlör grubu korunur; hasarlı sürücü yedeğiyle değiştirilir.', 'The speaker assembly stays; only the damaged driver is swapped.') };
    }
    if (part === 'antenna' || part === 'speaker') {
      const cold = r.id === 7;
      return { title: cold ? T('Kararsız bağlantı noktası', 'Unstable joint') : T('Kopuk bağlantı teli', 'Broken lead wire'), component: T('Uyumlu bağlantı teli', 'Compatible lead wire'),
        readings: [connection, { title: T('Temas kararlılığı', 'Contact stability'), normal: T('Test boyunca sabit', 'Steady throughout the test'), faulty: T('Temas kayboluyor', 'Contact drops out') }],
        steps: [step('Bağlantı bölgesini ince fırçayla hazırla', 'Prepare the joint area with the fine brush', 'brush', 'brushMetal'),
          step('Bağlantı ucunu cımbızla hizala', 'Align the lead with the tweezers', 'tweezers', 'socketIn'),
          step('Sanal bağlantı noktasını yenile', 'Renew the virtual joint', 'solderIron', 'solderTouch')],
        needsSpare: false, explanation: T('Arıza bağlantıdadır; modül satın almak gerekmez.', "The fault is in the connection; no module needs buying.") };
    }
    if (part === 'battery') {
      if (r.id === 4) {
        return { title: T('Kirli pil temas yüzeyi', 'Dirty battery contact'), component: T('Pil temas yüzeyi', 'Battery contact'),
          readings: [connection, { title: T('Temas yüzeyi kontrolü', 'Contact surface check'), normal: T('Yüzey temiz', 'Surface clean'), faulty: T('Temas yüzeyi kirli', 'Contact surface dirty') }],
          steps: [step('Gevşek kiri ince fırçayla al', 'Brush off the loose dirt', 'brush', 'brushMetal'), step('Temas yüzeyini kuru çubukla temizle', 'Clean the contact with a dry swab', 'swab', 'swabRub'),
            step('Kalan parçacıkları hava pompasıyla al', 'Puff away the last specks', 'blower', 'airPuff')],
          needsSpare: false, explanation: T('Bu senaryoda temas kirliliği giderilir.', 'Here the dirt on the contact is removed.') };
      }
      const m = r.mains;
      const title = r.id === 10 ? (m ? T('Kırık güç klipsi', 'Broken power clip') : T('Kırık pil klipsi', 'Broken battery clip'))
        : (m ? T('Yerinden çıkmış güç kontağı yayı', 'Dislodged power contact spring') : T('Yerinden çıkmış pil yayı', 'Dislodged battery spring'));
      return { title, component: m ? T('Uyumlu güç klipsi', 'Compatible power clip') : T('Uyumlu pil klipsi', 'Compatible battery clip'), readings: [connection, movement],
        steps: [step('Temas parçasını cımbızla çıkar', 'Lift the contact out with the tweezers', 'tweezers', 'partLift'), step('Temas parçasını yuvasına hizala', 'Align the contact in its slot', 'tweezers', 'partPlace'),
          step('Sabitlemesini tamamla', 'Fix it in place', 'driver', 'screwIn')],
        needsSpare: r.id === 10, explanation: T('Kırık klips değiştirilir; yerinden çıkmış yay aynı parça ile düzeltilir.', 'A broken clip is replaced; a dislodged spring is simply refitted.') };
    }
    if (part === 'clock') {
      return { title: T('Yerinden çıkmış saat dişlisi', 'Dislodged clock gear'), component: T('Saat dişlisi', 'Clock gear'),
        readings: [movement, { title: T('Dişli eşleşmesi', 'Gear mesh'), normal: T('Dişler karşılıklı oturuyor', 'Teeth mesh cleanly'), faulty: T('Dişler birbirinden kaçıyor', 'Teeth slip apart') }],
        steps: [step('Dişli sabitlemesini aç', 'Undo the gear fixing', 'driver', 'screwOut'), step('Dişliyi cımbızla hizala', 'Align the gear with the tweezers', 'tweezers', 'partPlace'),
          step('Sabitlemesini yeniden kapat', 'Refit the fixing', 'driver', 'screwIn')],
        needsSpare: false, explanation: T('Saat mekanizması aynı dişli yeniden yerleştirilerek onarılır.', 'The clock is fixed by reseating the same gear.') };
    }
    return { title: r.id === 9 ? T('Takılan ayar mekanizması', 'Sticking tuning mechanism') : T('Kirli ayar teması', 'Dirty tuning contact'), component: T('Ayar mekanizması', 'Tuning mechanism'),
      readings: [movement, connection],
      steps: [step('Ayar bölgesini ince fırçayla temizle', 'Clean the tuning area with the fine brush', 'brush', 'brushMetal'), step('Dar temas bölgesini kuru çubukla temizle', 'Clean the tight contact with a dry swab', 'swab', 'swabRub'),
        step('Mekanizmayı cımbızla hizala', 'Align the mechanism with the tweezers', 'tweezers', 'partPlace')],
      needsSpare: false, explanation: T('Temizlik ve hizalama bu kurmaca ayar modülündeki arızayı giderir.', 'Cleaning and aligning fixes this fictional tuner.') };
  }
  const stage = (part, s) => (s.services[part] ? s.services[part].step : 0);
  const diagnosed = (part, s) => !!s.services[part] && s.services[part].points.has(0) && s.services[part].points.has(1);
  const componentPrice = (r) => Math.max(8, Math.floor(r.price / 2));
  const spareKey = (part) => 'component.' + part;

  function res(message, effect) { return { message, effect: effect || null }; }

  function diagnose(part, index, toolId, s, r) {
    if (!r.faults.includes(part) || !r.modules.includes(part)) return res(T('Bu modülde ayrıntılı arıza kaydı yok.', 'This module has no detailed fault record.'));
    if (toolId !== 'meter') return res(T('Tanı noktası için Test cihazını seç.', 'Pick the tester for a test point.'));
    if (!s.coverOpen || s.removed.has(part) || s.loose.has(part) || s.disconnected.has(part)) return res(T('Tanı testi için modül yerinde, bağlı ve sabit olmalı.', 'For diagnosis the module must be in place, connected and fixed.'));
    const p = procedure(part, r); const rd = p.readings[index];
    if (!rd) return res(T('Bu tanı noktası bulunamadı.', 'Test point not found.'));
    s.tested.add(part); svc(s, part).points.add(index);
    const ok = s.repaired.has(part);
    return res(T(`${rd.title}: ${ok ? rd.normal : rd.faulty}. Beklenen: ${rd.normal}.`, `${rd.title}: ${ok ? rd.normal : rd.faulty}. Expected: ${rd.normal}.`), ok ? 'meterGood' : 'meterBad');
  }
  function buyComponent(part, s, r) {
    if (!r.faults.includes(part) || !diagnosed(part, s) || s.repaired.has(part)) return res(T('Önce iki tanı noktasını kontrol et.', 'Check both test points first.'));
    if (!procedure(part, r).needsSpare) return res(T('Bu arıza mevcut parça onarılarak giderilir; yedek gerekmez.', 'This fault is fixed by repairing the existing part; no spare needed.'));
    const key = spareKey(part), cost = componentPrice(r);
    if (s.spares.has(key)) return res(T('Bileşen yedeği zaten var.', 'You already have the spare component.'));
    if (s.credits < cost) return res(T('Bileşen için yeterli oyun parası yok.', 'Not enough coins for the component.'));
    s.credits -= cost; s.spares.add(key);
    return res(T(`Uyumlu bileşen alındı: ${cost} oyun parası.`, `Compatible component bought: ${cost} coins.`), 'unwrap');
  }
  function service(part, toolId, s, r) {
    if (!r.faults.includes(part) || s.repaired.has(part) || !diagnosed(part, s)) return res(T('Onarım öncesinde iki tanı noktasını tamamla.', 'Complete both test points before repairing.'));
    if (!s.coverOpen || !s.removed.has(part) || !s.disconnected.has(part) || !s.loose.has(part)) return res(T('Modül soketini ayır, vidasını aç ve modülü dışarı al.', 'Unplug the module, undo its screw and take it out.'));
    if ((s.cleaned[part] || 0) < 2) return res(T('Bileşen onarımından önce modülün iki aşamalı temizliğini tamamla.', 'Finish both cleaning passes on the module before the component repair.'));
    const p = procedure(part, r), n = stage(part, s);
    if (!p.steps[n]) return res(T('Bu onarımın adımları tamamlanmış.', 'All steps of this repair are done.'));
    if (p.needsSpare && !s.spares.has(spareKey(part))) return res(T('Başlamadan uyumlu bileşen yedeğini al.', 'Buy the compatible spare component before you start.'));
    const st = p.steps[n];
    if (toolId !== st.tool) return res(T(`Bu adım için ${toolTitle(st.tool)} seç: ${st.title}.`, `Pick the ${lower(toolTitle(st.tool))} for this step: ${st.title}.`));
    svc(s, part).step = n + 1;
    if (n + 1 === p.steps.length) {
      s.repaired.add(part); s.tested.delete(part); svc(s, part).verified = false;
      if (p.needsSpare) s.spares.delete(spareKey(part));
      return res(T(`${p.title} onarımı tamamlandı. Modülü tak, soketi bağla, vidasını sık ve yeniden test et.`, `${p.title} repaired. Refit the module, connect it, tighten it and test it again.`), st.cue);
    }
    return res(T(`${st.title} tamamlandı. Sıradaki: ${p.steps[n + 1].title}.`, `${st.title}: done. Next: ${p.steps[n + 1].title}.`), st.cue);
  }

  // ---------- Main rules ----------
  function apply(action, s, r) {
    const nm = (id) => name(id, r);
    if (action.type === 'use' && action.tool === 'inspect') return res(card(action.id, r));
    if (s.completed) return res(T('Bu radyo tamamlandı. Yeniden oynamak için tamiri sıfırlayabilirsin.', 'This radio is finished. Reset the repair to play it again.'));
    switch (action.type) {
      case 'diagnose': return diagnose(action.id, action.index, action.tool, s, r);
      case 'buyComponent': return buyComponent(action.id, s, r);
      case 'service': return service(action.id, action.tool, s, r);
      case 'buy': {
        const part = action.id;
        if (!r.modules.includes(part) || !s.tested.has(part)) return res(T('Önce bu modülü test et.', 'Test this module first.'));
        if (!r.faults.includes(part) || s.repaired.has(part)) return res(T('Bu modül için değişim gerekmiyor.', 'This module does not need replacing.'));
        if (s.spares.has(part)) return res(T('Bu yedek parça zaten tepside.', 'This spare is already on the tray.'));
        if (s.credits < r.price) return res(T('Yeterli oyun parası yok.', 'Not enough game coins.'));
        s.credits -= r.price; s.spares.add(part);
        return res(T(`${nm(part)} yedeği alındı. ${r.price} oyun parası.`, `Bought a spare ${lower(nm(part))}. ${r.price} coins.`), 'click');
      }
      case 'replace': {
        const part = action.id;
        if (!s.coverOpen || !s.removed.has(part) || !s.spares.has(part) || s.repaired.has(part)) return res(T('Değişim için arızalı modülü dışarı al ve uyumlu yedeği edin.', 'To swap it, take the faulty module out and get a compatible spare.'));
        s.spares.delete(part); s.repaired.add(part); s.cleaned[part] = 2; s.tested.delete(part); svc(s, part).verified = false;
        return res(T(`Yedek ${nm(part)} hazır. El aracıyla yerine tak; bağlantıyı ve vidasını tamamla.`, `Spare ${lower(nm(part))} ready. Put it in by hand, then reconnect and tighten it.`), 'click');
      }
      case 'finalTest': {
        if (s.coverOpen || s.removedScrews.size || s.removed.size || s.loose.size || s.disconnected.size || s.removedKnobs.size) return res(T('Son test için tüm parçaları, bağlantıları, kapağı ve vidaları tamamla.', 'Before the final test, put back every part, connection, the cover and its screws.'));
        if (!subset(r.faults, s.repaired)) return res(T('Arıza hâlâ var: ', 'Still faulty: ') + pick(r.symptom), 'static');
        if (!r.faults.every((f) => s.services[f] && s.services[f].verified)) return res(T('Onarılan modülleri kapak açıkken, bağlı ve sabit halde yeniden test et.', 'Retest the repaired modules with the cover open, connected and fixed in place.'));
        if ((s.cleaned.caseWipe || 0) < 2 || (s.cleaned.caseWet || 0) !== 0) return res(T('Teslimden önce dış kasayı nemli bezle sil ve kuru bezle kurula.', 'Before handing it back, wipe the case with the damp cloth and dry it.'));
        if (s.dust !== 0 || !r.modules.every((m) => (s.cleaned[m] || 0) >= 2)) return res(T('İşlev düzeldi; teslim için yüzey ve modül temizliğini tamamla.', 'It works again. Finish cleaning the surfaces and modules before handing it back.'), 'success');
        s.completed = true;
        return res(T(`${pick(r.title)} tamamlandı! Temiz ses, sağlam bağlantılar.`, `${pick(r.title)} restored! Clean sound, solid connections.`), 'success');
      }
    }
    // use(id, tool)
    const id = action.id, t = action.tool;
    if ((t === 'cloth' || t === 'dryCloth') && id !== 'case') return res(T('Bu bez yalnız dış kasa için. İç parçalarda kuru detay araçlarını kullan.', 'This cloth is for the outer case only. Use dry detail tools inside.'));
    if (id === 'case' || id === 'seams') {
      if (s.coverOpen || s.removedScrews.size) return res(T('Dış bakım için önce kapağı kapat ve kapak vidalarını tak.', 'Close the cover and fit its screws before cleaning the outside.'));
      if (id === 'case') {
        if (t === 'cloth') {
          if ((s.cleaned.caseWipe || 0) >= 2) return res(T('Silme tamam. Nem kaldıysa kuru bezle kurula.', 'Wiping is done. Dry off any moisture with the dry cloth.'));
          s.cleaned.caseWipe = (s.cleaned.caseWipe || 0) + 1; s.cleaned.caseWet = 1;
          return res(T(`Dış kasa silindi: ${s.cleaned.caseWipe}/2. Sonra kuru bez kullan.`, `Case wiped: ${s.cleaned.caseWipe}/2. Use the dry cloth next.`), 'clothWipe');
        }
        if (t === 'dryCloth') {
          if (s.cleaned.caseWet !== 1) return res(T('Dış kasada alınacak nem yok.', 'There is no moisture on the case.'));
          s.cleaned.caseWet = 0; return res(T('Dış kasa kurulandı.', 'Case dried.'), 'clothDry');
        }
        if (t === 'softBrush' || t === 'brush' || t === 'blower') {
          if (s.cleaned.caseDust === 1) return res(T('Dış kasadaki gevşek toz alındı.', 'Loose dust is already off the case.'));
          s.cleaned.caseDust = 1; return res(T('Gevşek toz alındı. Nemli bezle silebilirsin.', 'Loose dust swept off. Now wipe with the damp cloth.'), 'brush');
        }
        return res(T('Dış kasa için geniş fırça, nemli bez veya kuru bez seç.', 'For the case, pick the wide brush, damp cloth or dry cloth.'));
      }
      if (t !== 'swab') return res(T('Kasa aralıkları için kuru pamuklu çubuk seç.', 'Pick the dry cotton swab for the seams.'));
      if ((s.cleaned.seams || 0) >= 2) return res(T('Kasa aralıkları temiz.', 'The seams are clean.'));
      s.cleaned.seams = (s.cleaned.seams || 0) + 1;
      return res(T(`Dar aralık temizliği: ${s.cleaned.seams}/2.`, `Seam cleaning: ${s.cleaned.seams}/2.`), 'swabRub');
    }
    if (/^screw\d+$/.test(id)) {
      const n = +id.slice(5);
      if (n >= r.screwCount) return res(T('Bu vida bulunamadı.', 'Screw not found.'));
      if (s.cleaned.caseWet === 1) return res(T('Kasa nemliyken söküme geçme. Önce kuru bezle kurula.', 'Do not open a damp case. Dry it with the dry cloth first.'));
      if (t !== r.screwTool) return res(T(`Bu vida için ${lower(toolTitle(r.screwTool))} gerekir.`, `This screw needs the ${lower(toolTitle(r.screwTool))}.`));
      if (s.coverOpen) return res(T('Kapak vidalarını takmak için önce kapağı yerine getir.', 'Put the cover back before fitting its screws.'));
      if (s.removedScrews.has(n)) s.removedScrews.delete(n); else s.removedScrews.add(n);
      return res(s.removedScrews.has(n) ? T(`${nm(id)} tepsiye alındı.`, `${nm(id)} is on the tray.`) : T(`${nm(id)} takıldı.`, `${nm(id)} fitted.`), 'screw');
    }
    if (id === 'cover') {
      if (t !== 'hand') return res(T('Kapağı el aracıyla kaldır.', 'Lift the cover with the hand tool.'));
      if (s.removedScrews.size !== r.screwCount) return res(T(`Önce ${r.screwCount} kapak vidasını çıkar.`, `Remove all ${r.screwCount} cover screws first.`));
      if (s.coverOpen && (s.removed.size || s.loose.size || s.disconnected.size)) return res(T('Kapağı kapatmadan önce tüm modülleri tak, soketleri bağla ve vidalarını sık.', 'Before closing, fit every module, reconnect the sockets and tighten the module screws.'));
      if (s.coverOpen && r.faults.some((f) => s.repaired.has(f) && !(s.services[f] && s.services[f].verified))) return res(T('Kapağı kapatmadan önce onarılan modülleri test cihazıyla yeniden kontrol et.', 'Retest the repaired modules with the tester before closing the cover.'));
      s.coverOpen = !s.coverOpen;
      return res(s.coverOpen ? T('Kapak açıldı. İç parçalar erişilebilir.', 'Cover off. The inside is open.') : T('Kapak yerinde. Kapak vidalarını tak.', 'Cover on. Fit the cover screws.'), 'click');
    }
    if (id === 'knob0' || id === 'knob1') {
      if (t !== 'hand') return res(T('Düğmeyi el aracıyla çıkarıp takabilirsin.', 'Use the hand tool to pull off or refit a knob.'));
      if (s.removedKnobs.has(id)) s.removedKnobs.delete(id); else s.removedKnobs.add(id);
      return res(s.removedKnobs.has(id) ? T(`${nm(id)} tepside.`, `${nm(id)} is on the tray.`) : T(`${nm(id)} yerinde.`, `${nm(id)} is back on.`), 'click');
    }
    if (!s.coverOpen) return res(T('İç işlemler için arka kapağı aç.', 'Open the back cover to work inside.'));
    if (id === 'dust' && ['brush', 'softBrush', 'blower'].includes(t)) {
      if (s.dust <= 0) return res(T('Yüzey temiz.', 'The surface is clean.'));
      s.dust -= 1; return res(T(`Bir toz bölgesi temizlendi. Kalan: ${s.dust}.`, `One dusty patch cleaned. Left: ${s.dust}.`), 'brush');
    }
    if (!r.modules.includes(id)) return res(T('Bu parça için İncele aracını kullan.', 'Use Inspect on this part.'));
    switch (t) {
      case 'meter': {
        if (s.removed.has(id) || s.disconnected.has(id) || s.loose.has(id)) return res(T('Test için modülü tak, soketi bağla ve sabitle.', 'To test it, fit the module, connect its socket and fix it in place.'));
        s.tested.add(id); if (s.repaired.has(id)) svc(s, id).verified = true;
        const bad = r.faults.includes(id) && !s.repaired.has(id);
        return res(bad ? T(`${nm(id)}: test başarısız; arıza kartı açıldı.`, `${nm(id)}: test failed. The fault card is open.`) : T(`${nm(id)}: test normal.`, `${nm(id)}: test normal.`), 'click');
      }
      case 'tweezers': {
        if (s.removed.has(id)) return res(T('Soketi bağlamadan önce modülü yerine tak.', 'Put the module back before connecting its socket.'));
        if (s.disconnected.has(id)) s.disconnected.delete(id); else s.disconnected.add(id);
        return res(s.disconnected.has(id) ? T(`${nm(id)} soketi ayrıldı.`, `${nm(id)} unplugged.`) : T(`${nm(id)} soketi bağlandı.`, `${nm(id)} plugged in.`), 'click');
      }
      case 'driver': {
        if (s.removed.has(id)) return res(T('Vidayı sıkmak için önce modülü yerine tak.', 'Put the module back before tightening its screw.'));
        if (s.loose.has(id)) s.loose.delete(id); else s.loose.add(id);
        return res(s.loose.has(id) ? T(`${nm(id)} bağlantı vidası gevşetildi.`, `${nm(id)} fixing screw loosened.`) : T(`${nm(id)} bağlantı vidası sıkıldı.`, `${nm(id)} fixing screw tightened.`), 'screw');
      }
      case 'hand': {
        if (s.removed.has(id)) { s.removed.delete(id); return res(T(`${nm(id)} yerleştirildi. Soketi bağla ve vidasını sık.`, `${nm(id)} is back in. Connect its socket and tighten its screw.`), 'click'); }
        if (!s.disconnected.has(id) || !s.loose.has(id)) return res(T('Önce cımbızla soketi ayır ve yıldız tornavidayla modül vidasını gevşet.', 'First unplug the socket with the tweezers and loosen the module screw with the Phillips screwdriver.'));
        s.removed.add(id);
        return res(T(`${nm(id)} dışarı alındı. Fırçayla temizleyebilir veya yedeğiyle değiştirebilirsin.`, `${nm(id)} is out. Clean it with a brush or swap in a spare.`), 'click');
      }
      case 'brush': case 'softBrush': case 'blower': case 'swab': {
        if (!s.removed.has(id)) return res(T('Bu modülün temizliği için önce modülü dışarı al.', 'Take this module out before cleaning it.'));
        if (t === 'swab' && !['board', 'battery', 'tuner'].includes(id)) return res(T('Bu modülde ince fırça kullan.', 'Use the fine brush on this module.'));
        const limit = (t === 'blower' || t === 'softBrush') ? 1 : 2;
        if ((s.cleaned[id] || 0) >= limit) return res(limit === 1 ? T('Gevşek toz alındı. Detay için ince fırçayı seç.', 'Loose dust is gone. Pick the fine brush for detail cleaning.') : T('Bu modül zaten temiz.', 'This module is already clean.'));
        s.cleaned[id] = Math.min(limit, (s.cleaned[id] || 0) + 1);
        return res(T(`${nm(id)} temizliği: ${s.cleaned[id]}/2.`, `${nm(id)} cleaning: ${s.cleaned[id]}/2.`), 'brush');
      }
      default: return res(T('Bu işlem için uygun aracı seç veya İncele ile bilgi al.', 'Pick the right tool for this, or use Inspect to learn more.'));
    }
  }

  // Sound for a successful action (rejections are silent).
  function cueFor(action, after, r, result) {
    if (!result.effect) return null;
    switch (action.type) {
      case 'diagnose': case 'service': return result.effect;
      case 'buyComponent': case 'buy': return 'unwrap';
      case 'replace': return 'partPlace';
      case 'finalTest': return subset(r.faults, after.repaired) ? 'radioWarm' : 'radioStatic';
    }
    const id = action.id;
    switch (action.tool) {
      case 'cloth': return 'clothWipe';
      case 'dryCloth': return 'clothDry';
      case 'softBrush': return 'brushWide';
      case 'swab': return 'swabRub';
      case 'blower': return 'airPuff';
      case 'brush': return (id === 'dust' || id === 'case') ? 'brushDust' : 'brushMetal';
      case 'meter': return r.faults.includes(id) && !after.repaired.has(id) ? 'meterBad' : 'meterGood';
      case 'tweezers': return after.disconnected.has(id) ? 'socketOut' : 'socketIn';
      case 'driver': case 'flat':
        if (/^screw/.test(id)) return after.removedScrews.has(+id.slice(5)) ? 'screwOut' : 'screwIn';
        return after.loose.has(id) ? 'screwOut' : 'screwIn';
      case 'hand':
        if (id === 'cover') return after.coverOpen ? 'coverOpen' : 'coverClose';
        if (/^knob/.test(id)) return after.removedKnobs.has(id) ? 'partLift' : 'partPlace';
        return after.removed.has(id) ? 'partLift' : 'partPlace';
    }
    return null;
  }

  // ---------- Economy ----------
  const UPGRADES = [
    { id: 'radioLamp', price: 90, icon: '💡', title: ['Sıcak tezgâh lambası', 'Warm bench lamp'], detail: ['Atölyeye sıcak bir ışık ekler.', 'Adds a warm light to the workshop.'] },
    { id: 'magnifier', price: 140, icon: '🔎', title: ['Büyüteç', 'Magnifier'], detail: ['Sıradaki parçayı 3D sahnede gösterir.', 'Shows the next part to work on in the 3D scene.'] },
    { id: 'powerDriver', price: 180, icon: '⚡', title: ['Akülü tornavida', 'Power screwdriver'], detail: ['Vidalar yarı tur sayısıyla çıkar.', 'Screws come out with half the turns.'] },
    { id: 'probeSet', price: 220, icon: '⟁', title: ['Çift uçlu test probu', 'Dual test probe'], detail: ['İki tanı noktası tek dokunuşla ölçülür.', 'Reads both test points in one tap.'] }
  ];
  function newWallet() { return { coins: 120, earned: 0, upgrades: [], stars: {} }; }
  function repairedByComponent(r, s) { return r.faults.every((p) => stage(p, s) >= procedure(p, r).steps.length); }
  function payout(r, s) {
    const comp = repairedByComponent(r, s), detail = (s.cleaned.seams || 0) >= 2;
    const base = 50 + r.id * 10, compBonus = comp ? 25 * r.faults.length : 0, detailBonus = detail ? 20 : 0;
    return { base, compBonus, detailBonus, total: base + compBonus + detailBonus, stars: 1 + (comp ? 1 : 0) + (detail ? 1 : 0) };
  }
  function run(action, s, w, r) {
    const was = s.completed;
    s.credits = w.coins;
    const result = apply(action, s, r);
    w.coins = Math.max(0, s.credits);
    if (!s.completed || was) return { result, payout: null };
    const pay = payout(r, s);
    w.coins += pay.total; w.earned += pay.total; s.credits = w.coins;
    w.stars[r.id] = Math.max(w.stars[r.id] || 0, pay.stars);
    return { result, payout: pay };
  }

  window.RA_ENGINE = { I18N, LANGS, T, pick, TOOLS, RUBS, toolTitle, toolShort, toolDetail, newState, serialize, deserialize, name, card,
    procedure, stage, diagnosed, componentPrice, spareKey, apply, cueFor, UPGRADES, newWallet, payout, run, lower };
})();
