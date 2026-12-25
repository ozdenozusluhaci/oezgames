// app.js — OEZ Nail & Spa Salon: game flow, UI and rules.
import { LOCALES, LANG_NAMES, RTL, detectLanguage, makeT } from "./i18n.js";
import { makeCustomer, POLISHES, PATTERNS, levelFromXp, levelBounds } from "./customers.js";
import { avatarSVG, icon, decorIcon, receptionSVG, DECOR } from "./avatars.js";
import { applyDeviceClass, store, speech, haptic, sfx, sound, setMusic, pauseAudio } from "./platform.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const FAM_COLOR = {
  red: "#c8102e", pink: "#e75480", coral: "#ff6f61", nude: "#d6ae98", purple: "#9a71cf", blue: "#5aa9e6",
  green: "#6cc3a0", white: "#f5f1ea", yellow: "#f3dd7a", dark: "#1c1c24", gold: "#d4af37", silver: "#c9ced6",
};
const PRICE = { hands: 8, feet: 8, spa: 15 };
const HYG_COST = { hands: 12, feet: 12, spa: 16 };
const CLEAN = [
  { id: "wipe", ico: "spray", cost: 2, gain: 20 },
  { id: "sterilize", ico: "sterilize", cost: 3, gain: 30 },
  { id: "towels", ico: "towel", cost: 2, gain: 25 },
];
const SPA_LEVEL = 2,
  DECOR_LEVEL = 3;
const BOMBS = ["#f7a8c8", "#b69ae0", "#8fd6e2", "#a7e0c3", "#ffd27f", "#ff9f80"];

// ------------------------------------------------------------ state
const DEFAULTS = {
  v: 3, salon: "GLORY", lang: null, coins: 25, xp: 0, hygiene: 100, served: 0, income: 0, spent: 0,
  index: 0, owned: [], records: [], sound: true, music: false, musicStyle: "yoga", voice: true,
  easy: false, calm: false, started: false,
};
let S = { ...DEFAULTS };
let t = makeT("en");
const lang = () => S.lang || detectLanguage();
const level = () => levelFromXp(S.xp);
const comfort = () => S.owned.reduce((s, id) => s + (DECOR.find((d) => d.id === id)?.comfort || 0), 0);
const save = () => store.save(S);
let guest = null;

// ------------------------------------------------------------ helpers
function toast(msg, kind = "") {
  const el = $("#toast");
  el.textContent = msg;
  el.className = "toast show " + kind;
  clearTimeout(toast.tm);
  toast.tm = setTimeout(() => (el.className = "toast " + kind), 2300);
}
function say(text) {
  if (S.voice && text) speech.say(text, LOCALES[lang()] || "en-US");
}
function fxText(msg) {
  const el = $("#fxText");
  el.textContent = msg;
  el.classList.remove("play");
  void el.offsetWidth;
  el.classList.add("play");
}
function bump(el) {
  el?.classList.remove("bump");
  void el?.offsetWidth;
  el?.classList.add("bump");
}
function fillIcons(root = document) {
  $$("[data-ico]", root).forEach((el) => {
    if (!el.firstElementChild) el.innerHTML = icon(el.dataset.ico);
  });
}
function showScreen(id) {
  $$(".screen").forEach((s) => (s.hidden = s.id !== id));
  if (id !== "studio") studio?.stop();
}
function openDlg(id) {
  const d = $("#" + id);
  if (!d || d.open) return;
  renderDialog(id);
  d.showModal();
  sfx.tap();
}
function closeDlg(id) {
  const d = typeof id === "string" ? $("#" + id) : id;
  if (d?.open) d.close();
}
function confirmAsk(text) {
  return new Promise((res) => {
    $("#confirmText").textContent = text;
    const d = $("#confirmDlg");
    const done = (v) => {
      d.close();
      res(v);
    };
    $("#confirmYes").onclick = () => done(true);
    $("#confirmNo").onclick = () => done(false);
    d.oncancel = (e) => {
      e.preventDefault();
      done(false);
    };
    d.showModal();
  });
}
function svcParts(v) {
  return String(v).split("+").filter((p) => ["hands", "feet", "spa"].includes(p));
}
function priceOf(part) {
  return Math.round(PRICE[part] * (1 + 0.1 * (level() - 1)));
}

// ------------------------------------------------------------ language
function translate() {
  t = makeT(lang());
  const l = lang();
  document.documentElement.lang = l;
  document.documentElement.dir = RTL.has(l) ? "rtl" : "ltr";
  $$("[data-i]").forEach((el) => (el.textContent = t(el.dataset.i)));
  $$("[data-i-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.iAria)));
  for (const sel of [$("#welcomeLang"), $("#setLang")]) {
    sel.innerHTML = `<option value="auto">${t("auto")} · ${LANG_NAMES[detectLanguage()]}</option>` + Object.entries(LANG_NAMES).map(([k, n]) => `<option value="${k}">${n}</option>`).join("");
    sel.value = S.lang || "auto";
  }
  renderReception();
  if (!$("#studio").hidden) renderStep(true);
}

// ------------------------------------------------------------ welcome
function initWelcome() {
  const inp = $("#salonNameInput");
  inp.value = S.salon;
  inp.addEventListener("input", () => {
    const pos = inp.selectionStart;
    inp.value = inp.value.replace(/\s+/g, "").toLocaleUpperCase(LOCALES[lang()]);
    inp.setSelectionRange(pos, pos);
  });
  inp.addEventListener("keydown", (e) => e.key === "Enter" && inp.blur());
  $("#welcomeLang").addEventListener("change", (e) => {
    S.lang = e.target.value === "auto" ? null : e.target.value;
    save();
    translate();
  });
  $("#openSalon").addEventListener("click", () => {
    sfx.unlock();
    const name = inp.value.replace(/[^\p{L}\p{N}-]/gu, "").slice(0, 12);
    S.salon = (name || "GLORY").toLocaleUpperCase(LOCALES[lang()]);
    S.started = true;
    save();
    goReception(true);
    say(t("welcomeVoice"));
  });
}

// ------------------------------------------------------------ reception
function goReception(ring) {
  showScreen("reception");
  guest = makeCustomer(S.index, level());
  renderReception();
  if (ring) {
    const c = $("#guestCard");
    c.classList.remove("arrive");
    void c.offsetWidth;
    c.classList.add("arrive");
    setTimeout(() => {
      sfx.bell();
      toast(t("newGuest"));
    }, 350);
  }
}
function hygieneState() {
  return S.hygiene < 35 ? "bad" : S.hygiene < 60 ? "warn" : "ok";
}
function renderHud() {
  const lvl = level();
  const [a, b] = levelBounds(lvl);
  $("#coins").textContent = Math.round(S.coins);
  $("#coins2").textContent = Math.round(S.coins);
  $("#levelNum").textContent = lvl;
  $("#levelChip").title = t("level", { n: lvl });
  $("#xpFill").style.width = clamp(((S.xp - a) / (b - a)) * 100, 0, 100) + "%";
  const hs = hygieneState();
  $("#hygVal").textContent = Math.round(S.hygiene);
  $("#hygMood").textContent = hs === "bad" ? "🧽" : hs === "warn" ? "🫧" : "✨";
  $("#hygieneChip").className = "chip hygiene " + hs;
}
function wishHTML(w) {
  const pat = w.pattern ? `<span>${t(w.pattern)}</span>` : "";
  return `<span class="swatch" style="background:${FAM_COLOR[w.fam] || "#e75480"}"></span>${pat || "&nbsp;"}`;
}
function svcIcons(v) {
  return svcParts(v).map((p) => icon(p === "hands" ? "hand" : p === "feet" ? "foot" : "spa")).join("");
}
function renderReception() {
  if (!guest) guest = makeCustomer(S.index, level());
  $("#brandName").textContent = S.salon;
  $("#suffixPreview").textContent = t("salonSuffix");
  renderHud();
  $("#receptionScene").innerHTML = receptionSVG(S.owned, S.salon, S.hygiene, document.documentElement.dataset.orient === "portrait");
  $("#guestAvatar").innerHTML = avatarSVG(guest, "neutral");
  $("#guestName").textContent = guest.name;
  $("#guestCity").textContent = t("from", { city: guest.city });
  $("#guestWish").innerHTML = wishHTML(guest.wish);
  $("#guestSvc").innerHTML = svcIcons(guest.service);
  const hs = hygieneState();
  const msg = $("#hygMsg");
  msg.textContent = hs === "bad" ? t("tooDirty") : hs === "warn" ? t("cleanSoon") : "";
  msg.className = "hyg-msg " + (hs === "bad" ? "bad" : "");
  const rb = $("#receiveBtn");
  rb.disabled = hs === "bad";
  rb.classList.toggle("pulse", hs === "ok");
}

// ------------------------------------------------------------ dialogs
function renderDialog(id) {
  if (id === "serviceDlg") renderService();
  if (id === "cleanDlg") renderClean();
  if (id === "shopDlg") renderShop();
  if (id === "galleryDlg") renderGallery();
  if (id === "ledgerDlg") renderLedger();
  if (id === "settingsDlg") renderSettings();
}
function renderService() {
  const g = guest;
  $("#svcAvatar").innerHTML = avatarSVG(g, "happy");
  $("#svcName").textContent = g.name;
  const visits = S.records.filter((r) => r.id === g.id).length;
  $("#svcVisits").textContent = visits ? t("visits", { n: visits }) : t("firstVisit");
  const want = svcParts(g.service);
  const lvl = level();
  $("#svcGrid").innerHTML = ["hands", "feet", "spa"]
    .map((p) => {
      const locked = p === "spa" && lvl < SPA_LEVEL;
      const on = !locked && want.includes(p);
      return `<label class="svc ${on ? "on" : ""} ${locked ? "locked" : ""}">
        <input type="checkbox" value="${p}" ${on ? "checked" : ""} ${locked ? "disabled" : ""}/>
        ${icon(p === "hands" ? "hand" : p === "feet" ? "foot" : "spa")}
        <span>${t(p === "hands" ? "manicure" : p === "feet" ? "pedicure" : "spa")}</span>
        <span class="price">${locked ? icon("lock") + " " + t("level", { n: SPA_LEVEL }) : icon("coin") + priceOf(p)}</span></label>`;
    })
    .join("");
  const upd = () => {
    const sel = $$("#svcGrid input:checked").map((i) => i.value);
    $$("#svcGrid .svc").forEach((l) => l.classList.toggle("on", l.querySelector("input").checked));
    $("#svcTotal").innerHTML = icon("coin") + " " + sel.reduce((s, p) => s + priceOf(p), 0);
    $("#startBtn").disabled = !sel.length;
  };
  $$("#svcGrid input").forEach((i) => (i.onchange = () => (sfx.tap(), upd())));
  upd();
}
function renderClean() {
  $("#cleanBar").style.width = S.hygiene + "%";
  $("#cleanVal").textContent = Math.round(S.hygiene) + "%";
  $("#cleanGrid").innerHTML = CLEAN.map((c) => `<button class="clean-btn" data-clean="${c.id}" type="button">${icon(c.ico)}<span>${t(c.id)}</span><small>${icon("coin")}${c.cost} · +${c.gain}%</small></button>`).join("");
  $$("#cleanGrid .clean-btn").forEach((b) =>
    b.addEventListener("click", () => {
      const c = CLEAN.find((x) => x.id === b.dataset.clean);
      if (S.hygiene >= 99) return toast(t("alreadyClean"), "good");
      if (S.coins < c.cost) return toast(t("noCoins"), "bad"), sfx.bad();
      S.coins -= c.cost;
      S.spent += c.cost;
      S.hygiene = Math.min(100, S.hygiene + c.gain);
      save();
      sfx.sparkle();
      haptic();
      renderClean();
      renderReception();
      if (S.hygiene >= 99) toast(t("sparkling"), "good");
    }),
  );
}
function renderShop() {
  $("#comfortVal").textContent = comfort();
  $("#shopGrid").innerHTML = DECOR.map((d) => {
    const own = S.owned.includes(d.id);
    return `<div class="shop-item ${own ? "owned" : ""}">${decorIcon(d.id)}<span>${t("d_" + d.id)}</span><small class="muted">♥ +${d.comfort}</small>
      ${own ? `<span class="muted">${icon("check")} ${t("owned")}</span>` : `<button class="btn primary" data-buy="${d.id}" type="button">${icon("coin")} ${d.price}</button>`}</div>`;
  }).join("");
  $$("[data-buy]").forEach((b) =>
    b.addEventListener("click", () => {
      const d = DECOR.find((x) => x.id === b.dataset.buy);
      if (S.coins < d.price) return toast(t("noCoins"), "bad"), sfx.bad();
      S.coins -= d.price;
      S.spent += d.price;
      S.owned.push(d.id);
      save();
      sfx.cash();
      haptic("medium");
      renderShop();
      renderReception();
    }),
  );
}
function renderGallery() {
  const list = store.loadGallery();
  const grid = $("#galleryGrid");
  if (!list.length) {
    grid.innerHTML = `<p class="empty">${t("galleryEmpty")}</p>`;
    return;
  }
  grid.innerHTML = list.map((g, i) => `<div class="gal-item" data-view="${i}"><img src="${g.img}" alt=""/><span>${escapeHtml(g.name)} ${"★".repeat(g.stars || 0)}</span><button class="gal-del" data-del="${i}" type="button">${icon("close")}</button></div>`).join("");
  $$("[data-view]", grid).forEach((el) =>
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-del]")) return;
      const g = list[+el.dataset.view];
      $("#viewerImg").src = g.img;
      $("#viewerCap").textContent = `${g.name} · ${new Date(g.date).toLocaleDateString(LOCALES[lang()])}`;
      $("#viewerDlg").showModal();
    }),
  );
  $$("[data-del]", grid).forEach((b) =>
    b.addEventListener("click", async () => {
      list.splice(+b.dataset.del, 1);
      store.saveGallery(list);
      renderGallery();
    }),
  );
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
function renderLedger() {
  const fmt = (n) => Math.round(n).toLocaleString(LOCALES[lang()]);
  $("#statsRow").innerHTML = `<div class="stat"><b>${fmt(S.served)}</b><span>${t("served")}</span></div><div class="stat"><b>${fmt(S.income)}</b><span>${t("income")}</span></div><div class="stat"><b>${fmt(S.spent)}</b><span>${t("spent")}</span></div>`;
  const recs = S.records.slice(-30).reverse();
  $("#ledgerList").innerHTML = recs.length
    ? recs
        .map((r) => {
          const g = makeCustomer(r.index ?? r.id - 1, 1);
          return `<li><div class="mini-avatar">${avatarSVG(g, r.stars >= 3 ? "happy" : "neutral")}</div><div class="who"><b>${escapeHtml(r.name)}</b><small>${svcParts(r.service).map((p) => t(p === "hands" ? "manicure" : p === "feet" ? "pedicure" : "spa")).join(" + ")}</small></div><span class="st">${Array.from({ length: 3 }, (_, i) => icon("star", i < r.stars ? "" : "off")).join("")}</span><span class="amt">${icon("coin")}${r.total}</span></li>`;
        })
        .join("")
    : `<p class="empty">${t("noGuests")}</p>`;
}
function renderSettings() {
  $("#setLang").value = S.lang || "auto";
  $("#setSound").checked = S.sound;
  $("#setMusic").checked = S.music;
  $("#setStyle").value = S.musicStyle;
  $("#setVoice").checked = S.voice;
  $("#voiceRow").hidden = !speech.supported();
  $("#setEasy").checked = S.easy;
  $("#setMotion").checked = S.calm;
}
function initSettings() {
  $("#setLang").addEventListener("change", (e) => {
    S.lang = e.target.value === "auto" ? null : e.target.value;
    save();
    translate();
  });
  $("#setSound").addEventListener("change", (e) => ((S.sound = sound.enabled = e.target.checked), save(), sfx.tap()));
  $("#setMusic").addEventListener("change", (e) => {
    S.music = e.target.checked;
    save();
    setMusic(S.music, S.musicStyle);
  });
  $("#setStyle").addEventListener("change", (e) => {
    S.musicStyle = e.target.value;
    save();
    if (S.music) setMusic(true, S.musicStyle);
  });
  $("#setVoice").addEventListener("change", (e) => {
    S.voice = e.target.checked;
    save();
    if (!S.voice) speech.stop();
  });
  $("#setEasy").addEventListener("change", (e) => {
    S.easy = e.target.checked;
    document.body.classList.toggle("easy", S.easy);
    save();
  });
  $("#setMotion").addEventListener("change", (e) => {
    S.calm = e.target.checked;
    document.body.classList.toggle("calm", S.calm);
    save();
  });
  $("#resetBtn").addEventListener("click", async () => {
    if (!(await confirmAsk(t("resetAsk")))) return;
    store.clear();
    S = { ...DEFAULTS };
    save();
    closeDlg("settingsDlg");
    $("#salonNameInput").value = S.salon;
    translate();
    showScreen("welcome");
  });
}

// ------------------------------------------------------------ studio core
let studio = null,
  use3D = null,
  sess = null,
  holdRaf = 0;
const fb = { nails: [], level: 0, bath: false }; // 2D fallback model

function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
async function ensure3D() {
  if (use3D !== null) return use3D;
  if (!webglOK()) return (use3D = false);
  try {
    const mod = await import("./scene3d.js");
    studio = new mod.Studio($("#c3d"), {
      onRub: (e) => onRub(e),
      onBubble: (b) => onBubblePop(b),
      onEye: (i) => onEye(i),
    });
    studio.init();
    use3D = true;
  } catch (err) {
    console.warn("3D unavailable", err);
    studio = null;
    use3D = false;
  }
  return use3D;
}

const NAIL_STEPS = [
  { id: "soak", type: "temp" },
  { id: "remove", type: "nails", tool: "cotton", metric: "old", cond: (g) => !!g.oldPolish },
  { id: "soap", type: "skin", tool: "sponge" },
  { id: "rinse", type: "skin", tool: "towel" },
  { id: "file", type: "nails", tool: "file", metric: "file" },
  { id: "cuticle", type: "nails", tool: "pusher", metric: "cuticle" },
  { id: "cream", type: "skin", tool: "cream" },
  { id: "polish", type: "polish", tool: "brush" },
  { id: "decor", type: "decor", cond: () => level() >= DECOR_LEVEL },
  { id: "dry", type: "hold" },
];
const SPA_STEPS = [
  { id: "fill", type: "fill" },
  { id: "bomb", type: "bomb" },
  { id: "jets", type: "hold" },
  { id: "relax", type: "face" },
  { id: "pop", type: "pop" },
  { id: "robe", type: "tap" },
];

async function startCare(parts) {
  closeDlg("serviceDlg");
  sfx.unlock();
  sess = {
    guest,
    parts,
    partIdx: 0,
    sat: clamp(58 + comfort() * 0.8 + (S.hygiene - 60) / 4, 40, 88),
    extras: 0,
    wish: { fam: false, pat: false, checked: false },
    photo: null,
    gems: false,
    glitterTop: false,
  };
  showScreen("studio");
  $("#studioAvatar").innerHTML = avatarSVG(guest, "happy");
  $("#studioName").textContent = guest.name;
  updateSat(0);
  await startPart();
}
async function startPart() {
  const part = sess.parts[sess.partIdx];
  sess.part = part;
  sess.steps = (part === "spa" ? SPA_STEPS : NAIL_STEPS).filter((s) => !s.cond || s.cond(sess.guest));
  sess.stepIdx = 0;
  sess.polish = { ...POLISHES[1], pattern: "solid" };
  $("#studioPart").textContent = t(part === "hands" ? "manicure" : part === "feet" ? "pedicure" : "spa");
  $("#loading3d").hidden = false;
  $("#controls").innerHTML = "";
  const ok = await ensure3D();
  $("#fallback2d").hidden = ok;
  $("#c3d").hidden = !ok;
  $(".view-ctl").hidden = !ok;
  if (ok) {
    try {
      studio.start();
      await studio.prepare(sess.guest, part);
    } catch (err) {
      console.warn(err);
      use3D = false;
      studio?.stop();
      $("#fallback2d").hidden = false;
      $("#c3d").hidden = true;
      toast(t("noWebgl"));
    }
  } else if (!sess.warned) {
    sess.warned = true;
    toast(t("noWebgl"));
  }
  fb.nails = Array.from({ length: 10 }, () => ({ old: sess.guest.oldPolish ? 1 : 0, file: 0, cuticle: 0, polish: null, gem: false }));
  fb.level = 0;
  fb.bath = false;
  $("#loading3d").hidden = true;
  enterStep();
}
const step = () => sess?.steps[sess.stepIdx];
function enterStep() {
  const s = step();
  sess.prog = 0;
  sess.busy = false;
  if (use3D) {
    studio.setTool(s.tool || null, sess.polish.hex);
    studio.setMode(s.type === "skin" ? "skin" : ["nails", "polish", "decor"].includes(s.type) ? "nails" : s.type === "pop" ? "bubbles" : s.type === "face" ? "face" : "rotate");
    if (s.id === "soak") studio.setBasin(false);
    if (s.id === "soap") studio.setBasin(true);
    if (s.id === "cream") studio.setBasin(false);
    if (s.id === "polish") studio.setBottleColor(sess.polish.hex);
    if (s.id === "jets") studio.showBather(true);
    if (s.id === "pop") studio.spawnPopBubbles(6);
  }
  renderStep();
  say(t("i_" + s.id));
}
function renderStep(keep) {
  const s = step();
  if (!s) return;
  $("#stepCount").textContent = t("step", { a: sess.stepIdx + 1, b: sess.steps.length });
  $("#stepProg").style.width = (sess.stepIdx / sess.steps.length) * 100 + "%";
  $("#stepTitle").textContent = t("s_" + s.id);
  $("#stepText").textContent = t("i_" + s.id);
  $("#studioPart").textContent = t(sess.part === "hands" ? "manicure" : sess.part === "feet" ? "pedicure" : "spa");
  if (!keep || !$("#controls").children.length) buildControls(s);
  else buildControls(s);
  renderFallback();
}
function stepDone(bonus = 3) {
  if (sess.busy) return;
  sess.busy = true;
  updateSat(bonus);
  sfx.good();
  haptic("medium");
  fxText("✓");
  stopHold();
  if (use3D) studio.setTool(null);
  setTimeout(() => {
    sess.busy = false;
    if (sess.stepIdx < sess.steps.length - 1) {
      sess.stepIdx++;
      enterStep();
    } else finishPart();
  }, 650);
}
function updateSat(d) {
  sess.sat = clamp(sess.sat + d, 0, 100);
  $("#satVal").textContent = Math.round(sess.sat);
  if (d > 0) bump($(".chip.mood"));
}
function speak(msg, mood = "happy", ms = 2200, html = false) {
  const b = $("#speech");
  if (html) $("#speechText").innerHTML = msg;
  else $("#speechText").textContent = msg;
  b.hidden = false;
  $("#studioAvatar").innerHTML = avatarSVG(sess.guest, mood);
  clearTimeout(speak.tm);
  speak.tm = setTimeout(() => (b.hidden = true), ms);
}

// ------------------------------------------------------------ nail model (3D or 2D)
const nailCount = () => (use3D ? studio.nails.length : 10);
function nailGet(i) {
  if (use3D) {
    const n = studio.nailAt(i);
    return n ? { old: n.oldPolish, file: n.filed, cuticle: n.cuticle, polish: n.polish, gem: !!n.gem } : null;
  }
  return fb.nails[i];
}
function nailApply(i, metric, amt) {
  if (use3D) {
    const n = studio.nailAt(i);
    if (!n) return;
    if (metric === "old") studio.removeOld(n, amt);
    if (metric === "file") studio.file(n, amt);
    if (metric === "cuticle") studio.pushCuticle(n, amt);
  } else {
    const n = fb.nails[i];
    if (metric === "old") n.old = clamp(n.old - amt, 0, 1);
    if (metric === "file") n.file = clamp(n.file + amt, 0, 1);
    if (metric === "cuticle") n.cuticle = clamp(n.cuticle + amt, 0, 1);
  }
}
function nailProgress(i, metric) {
  const n = nailGet(i);
  if (!n) return 1;
  return metric === "old" ? 1 - n.old : metric === "file" ? n.file : n.cuticle;
}
function nailPaint(i) {
  const p = { ...sess.polish };
  if (use3D) {
    const n = studio.nailAt(i);
    if (n) studio.paint(n, p);
  } else fb.nails[i].polish = p;
}
function nailGem(i) {
  if (use3D) {
    const n = studio.nailAt(i);
    return n ? studio.toggleGem(n) : false;
  }
  fb.nails[i].gem = !fb.nails[i].gem;
  return fb.nails[i].gem;
}

// ------------------------------------------------------------ interaction handlers
let lastRubSound = 0;
function onRub(e) {
  const s = step();
  if (!s || sess.busy) return;
  const now = performance.now();
  if (s.type === "skin" && e.kind === "skin") {
    skinProgress(e.dist / (S.easy ? 650 : 1300), e);
  } else if (s.type === "nails" && e.kind === "nail") {
    const amt = e.dist / (S.easy ? 55 : 140);
    rubNail(e.index, amt);
    if (s.metric === "file" && now - lastRubSound > 90) {
      studio?.nailDust(e.nail);
    }
  } else if (s.type === "polish" && e.kind === "nail") {
    paintNail(e.index);
  } else if (s.type === "decor" && e.kind === "nail" && e.first) {
    toggleGem(e.index);
  }
  if (now - lastRubSound > 110 && (s.type === "skin" || s.type === "nails")) {
    lastRubSound = now;
    s.metric === "file" ? sfx.file() : sfx.rub();
  }
}
function skinProgress(amt, e) {
  const s = step();
  sess.prog = clamp(sess.prog + amt, 0, 1);
  if (use3D) {
    if (s.id === "soap" && e?.point && Math.random() < 0.6) studio.addFoam(e.point, e.normal, 2);
    if (s.id === "soap" && !e && Math.random() < 0.5) studio.addFoamRandom(2);
    if (s.id === "rinse") {
      studio.setFoamLevel(1 - sess.prog);
      if (sess.prog > 0.55) studio.setBasin(false);
    }
    if (s.id === "cream") {
      studio.setSkinGloss(sess.prog);
      if (Math.random() < 0.03) studio.hearts(2);
    }
  }
  const m = $("#skinMeter");
  if (m) m.style.width = sess.prog * 100 + "%";
  if (sess.prog >= 1) {
    if (s.id === "rinse" && use3D) studio.setFoamLevel(0);
    stepDone();
  }
}
function rubNail(i, amt) {
  const s = step();
  if (!s || s.type !== "nails" || nailProgress(i, s.metric) >= 1) return;
  nailApply(i, s.metric, amt);
  if (nailProgress(i, s.metric) >= 1) {
    sfx.pop();
    haptic();
  }
  refreshNailRow();
  renderFallback();
  let all = true;
  for (let k = 0; k < nailCount(); k++) if (nailProgress(k, s.metric) < 1) all = false;
  if (all) stepDone();
}
function samePolish(a, b) {
  return a && b && a.id === b.id && a.pattern === b.pattern;
}
function paintNail(i) {
  const cur = nailGet(i);
  if (!cur || samePolish(cur.polish, sess.polish)) return;
  nailPaint(i);
  sfx.sparkle();
  haptic();
  refreshNailRow();
  renderFallback();
  checkPolished();
}
function allPainted() {
  for (let k = 0; k < nailCount(); k++) if (!nailGet(k)?.polish) return false;
  return true;
}
function checkPolished() {
  const next = $("#polishNext");
  const left = [...Array(nailCount()).keys()].filter((k) => !nailGet(k)?.polish).length;
  if (next) {
    next.disabled = left > 0;
    $("#polishLeft").textContent = left ? t("nailsLeft", { n: left }) : "";
  }
}
function toggleGem(i) {
  const on = nailGem(i);
  if (on) sess.gems = true;
  sfx.sparkle();
  refreshNailRow();
  renderFallback();
}
function evaluateWish() {
  if (sess.wish.checked) return;
  sess.wish.checked = true;
  const w = sess.guest.wish;
  const fams = {},
    pats = {};
  for (let k = 0; k < nailCount(); k++) {
    const p = nailGet(k)?.polish;
    if (!p) continue;
    fams[p.fam] = (fams[p.fam] || 0) + 1;
    pats[p.pattern] = (pats[p.pattern] || 0) + 1;
  }
  const n = nailCount();
  sess.wish.fam = (fams[w.fam] || 0) >= n * 0.6;
  sess.wish.pat = !w.pattern || (pats[w.pattern] || 0) >= n * 0.5;
  if (sess.wish.fam && sess.wish.pat) {
    updateSat(w.pattern ? 16 : 12);
    speak(t("wishMet"), "wow");
    say(t("wishMet"));
  } else {
    updateSat(sess.wish.fam || (w.pattern && sess.wish.pat) ? 4 : 0);
    speak(t("wishMiss"), "happy");
  }
}
function onBubblePop(b) {
  const s = step();
  if (!s || s.type !== "pop") return;
  studio.popBubble(b);
  sfx.pop();
  haptic();
  sess.prog += 1;
  $("#popCount").textContent = `${Math.min(8, sess.prog)} / 8`;
  if (sess.prog >= 8) stepDone(5);
  else if (studio.bubbles.length < 3) studio.spawnPopBubbles(3);
}
function onEye(i) {
  const s = step();
  if (!s || s.type !== "face") return;
  sess.eyes = sess.eyes || [false, false];
  if (sess.eyes[i]) return;
  sess.eyes[i] = true;
  if (use3D) studio.placeCucumber(i);
  sfx.pop();
  haptic();
  $$("#controls [data-eye]").forEach((b) => (b.disabled = sess.eyes[+b.dataset.eye]));
  if (sess.eyes[0] && sess.eyes[1]) stepDone(5);
}

// ------------------------------------------------------------ hold button machinery
let holding = null;
function makeHold(btn, { rate, onTick, onRelease, onStart }) {
  const down = (e) => {
    e.preventDefault();
    if (sess.busy) return;
    btn.classList.add("on");
    holding = { btn, rate, onTick, last: performance.now() };
    onStart?.();
    haptic();
    loopHold();
  };
  const up = () => {
    if (!holding || holding.btn !== btn) return;
    btn.classList.remove("on");
    holding = null;
    cancelAnimationFrame(holdRaf);
    onRelease?.();
  };
  btn.addEventListener("pointerdown", down);
  btn.addEventListener("pointerup", up);
  btn.addEventListener("pointercancel", up);
  btn.addEventListener("pointerleave", up);
  btn.addEventListener("keydown", (e) => (e.key === " " || e.key === "Enter") && !e.repeat && down(e));
  btn.addEventListener("keyup", (e) => (e.key === " " || e.key === "Enter") && up());
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
}
function loopHold() {
  cancelAnimationFrame(holdRaf);
  if (!holding) return;
  const now = performance.now();
  const dt = Math.min(0.12, (now - holding.last) / 1000);
  holding.last = now;
  holding.onTick(dt * holding.rate);
  holdRaf = requestAnimationFrame(loopHold);
}
function stopHold() {
  if (holding) holding.btn.classList.remove("on");
  holding = null;
  cancelAnimationFrame(holdRaf);
  sfx.waterStop();
}

// ------------------------------------------------------------ controls per step
function nailRowHTML(kind) {
  return `<div class="nail-row" id="nailRow">${Array.from({ length: 10 }, (_, i) => `<button class="nail-btn" data-nail="${i}" type="button" aria-label="${t("nailN", { n: i + 1 })}">${i + 1}</button>`).join("")}</div>`;
}
function refreshNailRow() {
  const s = step();
  $$("#nailRow .nail-btn").forEach((b) => {
    const i = +b.dataset.nail;
    const n = nailGet(i);
    if (!n) return;
    b.classList.remove("done", "gem");
    b.style.removeProperty("--c");
    b.style.background = "";
    if (s.type === "nails") {
      const p = nailProgress(i, s.metric);
      if (p >= 1) b.classList.add("done");
      else b.style.background = `linear-gradient(0deg, #a7e0c3 ${p * 100}%, #f6d5cf ${p * 100}%)`;
    } else if (n.polish) {
      b.classList.add("done");
      b.style.setProperty("--c", n.polish.hex);
    }
    if (n.gem) b.classList.add("gem");
  });
}
function helpHoldHTML() {
  return `<button class="hold-btn help" id="helpBtn" type="button">${icon("help")}<span>${t("helpHold")}</span></button>`;
}
function buildControls(s) {
  const c = $("#controls");
  const lvl = level();
  let h = "";
  switch (s.type) {
    case "temp":
      h = `<div class="temp"><span class="ctl-label">${t("tempLabel")}</span><output id="tempOut">33°C</output><input id="tempIn" type="range" min="30" max="45" value="33" step="1" aria-label="${t("tempLabel")}"/></div>
        <button class="btn primary big" id="fillBtn" type="button">💧 ${t("s_soak")}</button>`;
      break;
    case "skin":
      h = `<div class="meter"><i id="skinMeter"></i></div>${helpHoldHTML()}`;
      break;
    case "nails":
      h = `${nailRowHTML()}${helpHoldHTML()}`;
      break;
    case "polish": {
      const pols = POLISHES.map((p) => {
        const locked = p.lvl > lvl;
        return `<button class="pol ${p.metal ? "metal" : ""} ${locked ? "locked" : ""} ${p.id === sess.polish.id ? "sel" : ""}" style="--c:${p.hex}" data-pol="${p.id}" type="button" aria-label="${locked ? t("locked", { n: p.lvl }) : p.id}">${locked ? `<span class="lock">${icon("lock")}</span>` : ""}</button>`;
      }).join("");
      const pats = PATTERNS.map((p) => {
        const locked = p.lvl > lvl;
        return `<button class="pat ${locked ? "locked" : ""} ${p.id === sess.polish.pattern ? "sel" : ""}" data-pat="${p.id}" type="button">${locked ? icon("lock") + " " : ""}${t(p.id)}</button>`;
      }).join("");
      const w = sess.guest.wish;
      h = `<div class="ctl-row"><span class="ctl-label">${t("wish")}</span><span class="wish">${wishHTML(w)}</span></div>
        <span class="ctl-label">${t("polishes")}</span><div class="palette">${pols}</div>
        <span class="ctl-label">${t("patterns")}</span><div class="palette">${pats}</div>
        ${nailRowHTML()}
        <div class="ctl-row"><span id="polishLeft" class="muted small"></span></div>
        <button class="btn primary big" id="polishNext" type="button" disabled>${t("next")}</button>`;
      break;
    }
    case "decor":
      h = `${nailRowHTML()}<label class="toggle-line"><input type="checkbox" id="glitterTop" ${sess.glitterTop ? "checked" : ""}/>${icon("sparkle")} ${t("glitterTop")} (+2)</label>
        <div class="row"><button class="btn soft" id="skipBtn" type="button">${t("skip")}</button><button class="btn primary" id="decorNext" type="button">${t("next")}</button></div>`;
      break;
    case "hold":
      h = `<button class="hold-btn ${s.id === "dry" ? "alt" : ""}" id="holdBtn" type="button">${s.id === "dry" ? "💜 " + t("s_dry") : "🫧 " + t("s_jets")}</button>`;
      break;
    case "fill":
      h = `<div class="gauge-wrap"><div class="gauge"><div class="zone" style="bottom:${72 / 1.15}%;height:${23 / 1.15}%"></div><div class="lvl" id="lvl"></div></div>
        <button class="hold-btn" id="holdBtn" type="button">🚰 ${t("s_fill")}</button></div>`;
      break;
    case "bomb":
      h = `<div class="bomb-row">${BOMBS.map((c) => `<button class="bomb" style="--c:${c}" data-bomb="${c}" type="button" aria-label="${c}"></button>`).join("")}</div>`;
      break;
    case "face":
      h = `<div class="row"><button class="btn soft" data-eye="0" type="button">🥒 1</button><button class="btn soft" data-eye="1" type="button">🥒 2</button></div>`;
      break;
    case "pop":
      h = `<p class="total-line"><span>🫧</span><b id="popCount">0 / 8</b></p><button class="btn soft wide" id="popHelp" type="button">🫧 ${t("helpHold")}</button>`;
      break;
    case "tap":
      h = `<button class="btn primary big" id="tapBtn" type="button">🧖 ${t("s_robe")}</button>`;
      break;
  }
  c.innerHTML = h;
  wireControls(s);
}
function wireControls(s) {
  const c = $("#controls");
  $$("#nailRow .nail-btn", c).forEach((b) =>
    b.addEventListener("click", () => {
      const i = +b.dataset.nail;
      if (s.type === "nails") rubNail(i, S.easy ? 1 : 0.34);
      if (s.type === "polish") paintNail(i);
      if (s.type === "decor") toggleGem(i);
      sfx.tap();
    }),
  );
  refreshNailRow();
  const help = $("#helpBtn", c);
  if (help)
    makeHold(help, {
      rate: 1,
      onTick: (dt) => {
        if (s.type === "skin") skinProgress(dt * (S.easy ? 0.6 : 0.33));
        else {
          const k = [...Array(nailCount()).keys()].find((i) => nailProgress(i, s.metric) < 1);
          if (k !== undefined) rubNail(k, dt * (S.easy ? 3 : 1.6));
          if (Math.random() < 0.15) s.metric === "file" ? sfx.file() : sfx.rub();
        }
      },
    });
  if (s.type === "temp") {
    const inp = $("#tempIn"),
      out = $("#tempOut");
    const upd = () => (out.textContent = inp.value + "°C");
    inp.addEventListener("input", () => (upd(), sfx.tap()));
    upd();
    $("#fillBtn").addEventListener("click", () => {
      const v = +inp.value;
      if (v > 39) {
        toast(t("tooHot"), "bad");
        speak(t("tooHot"), "sad");
        sfx.bad();
        updateSat(-4);
        return;
      }
      if (v < 36) {
        toast(t("tooCold"), "bad");
        speak(t("tooCold"), "sad");
        sfx.bad();
        updateSat(-4);
        return;
      }
      if (use3D) studio.setBasin(true);
      fb.bath = true;
      sfx.waterStart();
      setTimeout(() => sfx.waterStop(), 1100);
      speak(t("justRight"), "happy");
      stepDone(4);
    });
  }
  if (s.type === "polish") {
    $$("[data-pol]", c).forEach((b) =>
      b.addEventListener("click", () => {
        const p = POLISHES.find((x) => x.id === b.dataset.pol);
        if (p.lvl > level()) return toast(t("locked", { n: p.lvl }));
        sess.polish = { ...p, pattern: sess.polish.pattern };
        $$("[data-pol]", c).forEach((x) => x.classList.toggle("sel", x === b));
        use3D && (studio.setBottleColor(p.hex), studio.setTool("brush", p.hex));
        sfx.tap();
      }),
    );
    $$("[data-pat]", c).forEach((b) =>
      b.addEventListener("click", () => {
        const p = PATTERNS.find((x) => x.id === b.dataset.pat);
        if (p.lvl > level()) return toast(t("locked", { n: p.lvl }));
        sess.polish = { ...sess.polish, pattern: p.id };
        $$("[data-pat]", c).forEach((x) => x.classList.toggle("sel", x === b));
        sfx.tap();
      }),
    );
    $("#polishNext").addEventListener("click", () => {
      if (!allPainted()) return;
      evaluateWish();
      stepDone(5);
    });
    checkPolished();
    setTimeout(() => sess && speak(`💅 ${wishHTML(sess.guest.wish)}`, "happy", 3200, true), 400);
  }
  if (s.type === "decor") {
    $("#glitterTop").addEventListener("change", (e) => {
      sess.glitterTop = e.target.checked;
      if (use3D)
        for (const n of studio.nails)
          if (n.polish) {
            n.polish.pattern = sess.glitterTop && n.polish.pattern === "solid" ? "glitter" : n.polish.pattern;
            studio.drawNail(n);
          }
      sfx.sparkle();
    });
    $("#decorNext").addEventListener("click", () => {
      if (sess.gems) sess.extras += 3;
      if (sess.glitterTop) sess.extras += 2;
      stepDone(sess.gems || sess.glitterTop ? 5 : 2);
    });
    $("#skipBtn").addEventListener("click", () => stepDone(0));
  }
  if (s.type === "hold") {
    const btn = $("#holdBtn");
    const dur = s.id === "dry" ? 2.6 : 2.4;
    if (use3D && s.id === "dry") studio.showDryer(true);
    makeHold(btn, {
      rate: 1,
      onStart: () => {
        if (s.id === "jets") {
          use3D && studio.setJets(1);
          sfx.waterStart();
        }
      },
      onTick: (dt) => {
        sess.prog = clamp(sess.prog + dt / dur, 0, 1);
        btn.style.setProperty("--p", sess.prog);
        if (s.id === "dry" && use3D) studio.setDry(sess.prog);
        if (sess.prog >= 1) {
          if (s.id === "dry" && use3D) {
            studio.showDryer(false);
            studio.celebrate();
          }
          if (s.id === "jets") {
            use3D && (studio.spaState.bath = true);
            fb.bath = true;
          }
          sfx.waterStop();
          stepDone(4);
        }
      },
      onRelease: () => {
        if (s.id === "jets") {
          use3D && studio.setJets(sess.prog >= 1 ? 0.4 : 0);
          sfx.waterStop();
        }
      },
    });
  }
  if (s.type === "fill") {
    const btn = $("#holdBtn"),
      lvl = $("#lvl");
    const show = () => (lvl.style.height = clamp(fb.level / 1.15, 0, 1) * 100 + "%");
    show();
    makeHold(btn, {
      rate: 1,
      onStart: () => {
        use3D && studio.setStream(true);
        sfx.waterStart();
      },
      onTick: (dt) => {
        fb.level = Math.min(1.15, fb.level + dt * 0.3);
        use3D && studio.setWaterLevel(fb.level);
        show();
      },
      onRelease: () => {
        use3D && studio.setStream(false);
        sfx.waterStop();
        if (fb.level > 0.95) {
          toast(t("overflow"), "bad");
          speak(t("overflow"), "wow");
          sfx.bad();
          updateSat(-5);
          fb.level = 0.85;
          use3D && studio.setWaterLevel(fb.level);
          show();
          stepDone(0);
        } else if (fb.level >= 0.72) {
          speak(t("justRight"), "happy");
          stepDone(5);
        } else toast(t("tooLittle"));
      },
    });
  }
  if (s.type === "bomb")
    $$("[data-bomb]", c).forEach((b) =>
      b.addEventListener("click", () => {
        if (sess.busy) return;
        use3D && (studio.setWaterColor(b.dataset.bomb), studio.fizz());
        fb.bombColor = b.dataset.bomb;
        sfx.sparkle();
        stepDone(4);
      }),
    );
  if (s.type === "face") $$("[data-eye]", c).forEach((b) => b.addEventListener("click", () => onEye(+b.dataset.eye)));
  if (s.type === "pop") {
    $("#popHelp").addEventListener("click", () => {
      if (use3D && studio.bubbles.length) onBubblePop(studio.bubbles[0]);
      else {
        sess.prog += 1;
        sfx.pop();
        $("#popCount").textContent = `${Math.min(8, sess.prog)} / 8`;
        if (sess.prog >= 8) stepDone(5);
      }
    });
  }
  if (s.type === "tap")
    $("#tapBtn").addEventListener("click", () => {
      use3D && (studio.showBather(false), studio.hearts(6));
      stepDone(4);
    });
}

async function finishPart() {
  if (use3D && sess.part !== "spa") {
    studio.setMode("rotate");
    studio.resetView();
    await new Promise((r) => setTimeout(r, 700));
    sess.photo = studio.snapshot(480) || sess.photo;
  }
  if (sess.partIdx < sess.parts.length - 1) {
    sess.partIdx++;
    fxText("✨");
    await startPart();
  } else finishService();
}
function finishService() {
  const parts = sess.parts;
  const base = parts.reduce((s, p) => s + priceOf(p), 0);
  const q = Math.round(sess.sat);
  const stars = q >= 90 ? 3 : q >= 75 ? 2 : 1;
  let tip = Math.round(base * (0.08 + (q / 100) * 0.32));
  const double = S.hygiene >= 85 && q >= 90;
  if (double) tip *= 2;
  const total = base + sess.extras + tip;
  const wishOk = sess.wish.fam && sess.wish.pat;
  sess.result = { base, tip, total, stars, q, double, xp: 12 * parts.length + stars * 6 + (wishOk ? 8 : 0) };
  $("#resAvatar").innerHTML = avatarSVG(sess.guest, stars >= 3 ? "wow" : stars === 2 ? "happy" : "neutral");
  $("#resTitle").textContent = t(stars >= 3 ? "amazing" : stars === 2 ? "lovely" : "nice");
  $("#resStars").innerHTML = Array.from({ length: 3 }, (_, i) => icon("star", i < stars ? "" : "off")).join("");
  $("#resWish").textContent = sess.wish.checked ? (wishOk ? t("wishMet") : t("wishMiss")) : sess.guest.name;
  const img = $("#resPhoto");
  img.hidden = !sess.photo;
  if (sess.photo) img.src = sess.photo;
  $("#savePhotoBtn").hidden = !sess.photo;
  $("#savePhotoBtn").disabled = false;
  const c = (n) => icon("coin") + " " + n;
  $("#resFee").innerHTML = c(base);
  $("#resExtras").innerHTML = c(sess.extras);
  $("#resTip").innerHTML = (double ? `<small>${t("doubleTip")}</small> ` : "") + c(tip);
  $("#resTotal").innerHTML = c(total);
  $("#collectBtn").disabled = false;
  $("#resultDlg").showModal();
  sfx.good();
  say(t(stars >= 3 ? "amazing" : stars === 2 ? "lovely" : "nice"));
}
function collect() {
  const r = sess.result;
  $("#collectBtn").disabled = true;
  const from = $("#collectBtn").getBoundingClientRect();
  const to = $("#coins2").getBoundingClientRect();
  const fly = $("#coinFly");
  const n = Math.min(10, 3 + Math.floor(r.total / 4));
  for (let i = 0; i < n; i++) {
    const el = document.createElement("div");
    el.className = "c";
    el.innerHTML = icon("coin");
    el.style.left = from.left + from.width / 2 - 13 + (Math.random() - 0.5) * 40 + "px";
    el.style.top = from.top + "px";
    fly.append(el);
    setTimeout(() => {
      el.style.transform = `translate(${to.left - parseFloat(el.style.left)}px, ${to.top - from.top}px) scale(.7)`;
      el.style.opacity = "0.2";
      sfx.coin(i);
    }, 40 + i * 70);
    setTimeout(() => el.remove(), 900 + i * 70);
  }
  const before = level();
  S.coins += r.total;
  S.income += r.total;
  S.xp += r.xp;
  S.served++;
  S.hygiene = Math.max(0, S.hygiene - sess.parts.reduce((s, p) => s + HYG_COST[p], 0));
  S.records.push({ id: sess.guest.id, index: sess.guest.index, name: sess.guest.name, service: sess.parts.join("+"), total: r.total, stars: r.stars, date: Date.now() });
  if (S.records.length > 80) S.records = S.records.slice(-80);
  S.index++;
  save();
  setTimeout(() => {
    sfx.cash();
    renderHud();
    bump($("#coins2").parentElement);
  }, 600);
  setTimeout(() => {
    closeDlg("resultDlg");
    const after = level();
    if (after > before) announceLevel(after);
    speech.stop();
    goReception(true);
    if (hygieneState() !== "ok") setTimeout(() => toast(hygieneState() === "bad" ? t("tooDirty") : t("cleanSoon"), hygieneState() === "bad" ? "bad" : ""), 2600);
  }, 1500);
}
function announceLevel(l) {
  const items = [];
  POLISHES.filter((p) => p.lvl === l).forEach(() => items.push("🎨"));
  PATTERNS.filter((p) => p.lvl === l).forEach((p) => items.push(t(p.id)));
  if (l === SPA_LEVEL) items.push(t("spa"));
  if (l === DECOR_LEVEL) items.push("💎");
  setTimeout(() => {
    toast(`⭐ ${t("levelUp")} ${t("level", { n: l })}${items.length ? " · " + t("newUnlocks") + " " + [...new Set(items)].join(" ") : ""}`, "good");
    sfx.good();
    say(t("levelUp"));
  }, 900);
}

// ------------------------------------------------------------ 2D fallback view
function renderFallback() {
  if (use3D !== false || !sess) return;
  const el = $("#fallback2d");
  if (sess.part === "spa") {
    const lv = clamp(fb.level / 1.15, 0, 1);
    el.innerHTML = `<svg viewBox="0 0 400 260"><defs><clipPath id="tb"><path d="M40 90h320l-24 130a30 30 0 01-30 24H94a30 30 0 01-30-24z"/></clipPath></defs>
      <path d="M40 90h320l-24 130a30 30 0 01-30 24H94a30 30 0 01-30-24z" fill="#fff" stroke="#f2cfdb" stroke-width="6"/>
      <g clip-path="url(#tb)"><rect x="30" y="${244 - lv * 150}" width="340" height="200" fill="${fb.bombColor || "#8fd6e2"}" opacity=".75"/>${fb.bath ? Array.from({ length: 14 }, (_, i) => `<circle cx="${60 + i * 22}" cy="${244 - lv * 150 + (i % 3) * 3}" r="${12 + (i % 4) * 3}" fill="#fff"/>`).join("") : ""}</g>
      ${step()?.type === "face" || sess.stepIdx >= 3 ? `<g transform="translate(200 70)"><circle r="42" fill="${sess.guest.skin}"/><ellipse cy="-30" rx="46" ry="30" fill="#fff"/>${(sess.eyes || []).map((on, i) => (on ? `<circle cx="${i ? 15 : -15}" cy="4" r="10" fill="#8bd07a" stroke="#2f7d32" stroke-width="3"/>` : "")).join("")}<path d="M-10 22q10 8 20 0" stroke="#b14a5a" stroke-width="4" fill="none" stroke-linecap="round"/></g>` : ""}
      </svg>`;
    return;
  }
  const hand = sess.part === "hands";
  const nails = fb.nails;
  const pos = hand
    ? [[40, 110], [70, 70], [100, 58], [130, 66], [165, 120], [235, 120], [270, 66], [300, 58], [330, 70], [360, 110]]
    : [[48, 118], [74, 104], [100, 96], [128, 92], [160, 84], [240, 84], [272, 92], [300, 96], [326, 104], [352, 118]];
  const nailSvg = nails
    .map((n, i) => {
      const [x, y] = pos[i];
      const big = hand ? (i === 4 || i === 5 ? 1.1 : 1) : i === 4 || i === 5 ? 1.5 : 0.85;
      const fill = n.polish ? n.polish.hex : n.old > 0.05 ? sess.guest.oldPolish : "#f6d5cf";
      return `<g transform="translate(${x} ${y}) scale(${big})"><rect x="-11" y="-16" width="22" height="30" rx="11" fill="${sess.guest.skin}"/><rect x="-8" y="-13" width="16" height="${18 - n.file * 4}" rx="8" fill="${fill}" stroke="#fff" stroke-width="2"/>${n.gem ? `<path d="M0-8l4 4-4 4-4-4z" fill="#bfe6ff"/>` : ""}</g>`;
    })
    .join("");
  el.innerHTML = `<svg viewBox="0 0 400 240"><ellipse cx="200" cy="200" rx="190" ry="30" fill="#f7c9d7"/>
    <path d="M20 200 Q30 90 100 100 Q170 110 180 200Z M220 200 Q230 110 300 100 Q370 90 380 200Z" fill="${sess.guest.skin}"/>${nailSvg}</svg>`;
}

// ------------------------------------------------------------ boot
function bindGlobal() {
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open]");
    if (o) openDlg(o.dataset.open);
    const x = e.target.closest("[data-close]");
    if (x) closeDlg(x.closest("dialog"));
  });
  $$("dialog").forEach((d) =>
    d.addEventListener("click", (e) => {
      if (e.target === d && d.id !== "resultDlg" && d.id !== "confirmDlg") d.close();
    }),
  );
  $("#resultDlg").addEventListener("cancel", (e) => e.preventDefault());
  $("#brandBtn").addEventListener("click", () => {
    $("#salonNameInput").value = S.salon;
    showScreen("welcome");
  });
  $("#receiveBtn").addEventListener("click", () => {
    if (hygieneState() === "bad") return toast(t("tooDirty"), "bad");
    openDlg("serviceDlg");
  });
  $("#guestAvatar").addEventListener("click", () => hygieneState() !== "bad" && openDlg("serviceDlg"));
  $("#startBtn").addEventListener("click", () => {
    const parts = $$("#svcGrid input:checked").map((i) => i.value);
    if (!parts.length) return toast(t("chooseOne"), "bad");
    startCare(parts);
  });
  $("#backBtn").addEventListener("click", leaveStudio);
  $("#rotL").addEventListener("click", () => studio?.rotate(-0.35));
  $("#rotR").addEventListener("click", () => studio?.rotate(0.35));
  $("#rotC").addEventListener("click", () => studio?.resetView());
  $("#sayBtn").addEventListener("click", () => {
    const s = step();
    if (s) speech.say(t("i_" + s.id), LOCALES[lang()]);
  });
  $("#collectBtn").addEventListener("click", collect);
  $("#savePhotoBtn").addEventListener("click", () => {
    if (!sess?.photo) return;
    const list = store.loadGallery();
    list.unshift({ img: sess.photo, name: sess.guest.name, stars: sess.result?.stars || 0, date: Date.now() });
    store.saveGallery(list);
    $("#savePhotoBtn").disabled = true;
    toast(t("saved"), "good");
    sfx.sparkle();
  });
  let resizeT;
  const onResize = () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      const was = document.documentElement.dataset.orient;
      applyDeviceClass();
      studio?.resize();
      if (was !== document.documentElement.dataset.orient && !$("#reception").hidden) renderReception();
    }, 80);
  };
  addEventListener("resize", onResize);
  addEventListener("orientationchange", onResize);
  visualViewport?.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", () => {
    pauseAudio(document.hidden);
    if (document.hidden) {
      stopHold();
      speech.stop();
    } else if (!$("#studio").hidden) studio?.start();
  });
  // Android hardware back button (Capacitor App plugin, if installed)
  try {
    window.Capacitor?.Plugins?.App?.addListener("backButton", () => {
      const open = $$("dialog[open]").pop();
      if (open) return open.id !== "resultDlg" && open.close();
      if (!$("#studio").hidden) return leaveStudio();
      if (!$("#reception").hidden) return window.Capacitor.Plugins.App.minimizeApp?.();
      if (S.started) goReception(false);
    });
  } catch {}
}
async function leaveStudio() {
  if (!(await confirmAsk(t("leaveAsk")))) return;
  stopHold();
  speech.stop();
  studio?.stop();
  sess = null;
  goReception(false);
}

async function boot() {
  applyDeviceClass();
  await store.restoreNative();
  const saved = store.load();
  if (saved) S = { ...DEFAULTS, ...saved };
  sound.enabled = S.sound;
  sound.style = S.musicStyle;
  document.body.classList.toggle("easy", S.easy);
  document.body.classList.toggle("calm", S.calm);
  fillIcons();
  initWelcome();
  initSettings();
  bindGlobal();
  guest = makeCustomer(S.index, level());
  translate();
  if (S.started) goReception(false);
  else showScreen("welcome");
  if (S.music) {
    const kick = () => {
      setMusic(true, S.musicStyle);
      removeEventListener("pointerdown", kick);
    };
    addEventListener("pointerdown", kick);
  }
  addEventListener("pointerdown", () => sfx.unlock(), { once: true });
  // Service worker only for the web/PWA build (not inside the native app)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !window.Capacitor)
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  window.__oez = { S: () => S, studio: () => studio, sess: () => sess }; // debug/testing
}
boot();
