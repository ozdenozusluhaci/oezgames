// avatars.js — cute, respectful SVG illustrations: customer portraits,
// the reception scene, decor items and UI icons. All inline, no files.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  return "#" + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, "0")).join("");
}
let uid = 0;

// ---------------------------------------------------------------- avatar
export function avatarSVG(c, mood = "happy", cls = "") {
  const id = "a" + ++uid;
  const skin = c.skin,
    skinD = shade(skin, -0.14),
    hair = c.hairColor,
    hairD = shade(hair, -0.25),
    hairL = shade(hair, 0.18);
  const outfit = c.outfit;
  const cheek = shade("#ff7f9a", 0);
  const hx = 60,
    hy = 56,
    hr = 27;
  let back = "",
    front = "",
    top = "";
  switch (c.hair) {
    case "long-straight":
      back = `<path d="M${hx - 32} ${hy - 6} Q${hx - 34} ${hy + 40} ${hx - 28} ${hy + 52} L${hx + 28} ${hy + 52} Q${hx + 34} ${hy + 40} ${hx + 32} ${hy - 6} Z" fill="${hair}"/>`;
      front = `<path d="M${hx - 29} ${hy + 2} Q${hx - 30} ${hy - 32} ${hx} ${hy - 31} Q${hx + 30} ${hy - 32} ${hx + 29} ${hy + 2} Q${hx + 20} ${hy - 18} ${hx + 2} ${hy - 20} Q${hx - 16} ${hy - 12} ${hx - 29} ${hy + 2} Z" fill="${hair}"/>`;
      break;
    case "bangs":
      back = `<path d="M${hx - 31} ${hy - 4} Q${hx - 33} ${hy + 36} ${hx - 26} ${hy + 46} L${hx + 26} ${hy + 46} Q${hx + 33} ${hy + 36} ${hx + 31} ${hy - 4} Z" fill="${hair}"/>`;
      front = `<path d="M${hx - 29} ${hy + 2} Q${hx - 31} ${hy - 32} ${hx} ${hy - 31} Q${hx + 31} ${hy - 32} ${hx + 29} ${hy + 2} L${hx + 25} ${hy - 9} L${hx - 25} ${hy - 9} Z" fill="${hair}"/>`;
      break;
    case "bob":
      back = `<path d="M${hx - 32} ${hy - 4} Q${hx - 35} ${hy + 22} ${hx - 26} ${hy + 26} L${hx + 26} ${hy + 26} Q${hx + 35} ${hy + 22} ${hx + 32} ${hy - 4} Z" fill="${hair}"/>`;
      front = `<path d="M${hx - 30} ${hy + 4} Q${hx - 31} ${hy - 32} ${hx} ${hy - 31} Q${hx + 31} ${hy - 32} ${hx + 30} ${hy + 4} Q${hx + 14} ${hy - 16} ${hx - 8} ${hy - 18} Q${hx - 22} ${hy - 12} ${hx - 30} ${hy + 4} Z" fill="${hair}"/>`;
      break;
    case "bun":
      top = `<circle cx="${hx}" cy="${hy - 32}" r="12" fill="${hair}"/><circle cx="${hx - 3}" cy="${hy - 35}" r="4" fill="${hairL}" opacity=".5"/>`;
      front = `<path d="M${hx - 28} ${hy} Q${hx - 30} ${hy - 30} ${hx} ${hy - 30} Q${hx + 30} ${hy - 30} ${hx + 28} ${hy} Q${hx + 18} ${hy - 20} ${hx} ${hy - 21} Q${hx - 18} ${hy - 20} ${hx - 28} ${hy} Z" fill="${hair}"/>`;
      break;
    case "braid":
      back = `<g fill="${hair}">${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${hx + 25 + i * 1}" cy="${hy + 8 + i * 9}" rx="6" ry="6"/>`).join("")}</g>`;
      front = `<path d="M${hx - 28} ${hy} Q${hx - 30} ${hy - 30} ${hx} ${hy - 30} Q${hx + 30} ${hy - 30} ${hx + 28} ${hy} Q${hx + 18} ${hy - 20} ${hx} ${hy - 21} Q${hx - 18} ${hy - 20} ${hx - 28} ${hy} Z" fill="${hair}"/>`;
      break;
    case "long-wavy":
      back = `<path d="M${hx - 32} ${hy - 8} C${hx - 44} ${hy + 10} ${hx - 26} ${hy + 22} ${hx - 36} ${hy + 40} C${hx - 30} ${hy + 54} ${hx - 10} ${hy + 50} ${hx} ${hy + 50} C${hx + 10} ${hy + 50} ${hx + 30} ${hy + 54} ${hx + 36} ${hy + 40} C${hx + 26} ${hy + 22} ${hx + 44} ${hy + 10} ${hx + 32} ${hy - 8} Z" fill="${hair}"/>`;
      front = `<path d="M${hx - 30} ${hy + 6} Q${hx - 32} ${hy - 32} ${hx} ${hy - 31} Q${hx + 32} ${hy - 32} ${hx + 30} ${hy + 6} Q${hx + 24} ${hy - 14} ${hx + 6} ${hy - 20} Q${hx - 4} ${hy - 8} ${hx - 30} ${hy + 6} Z" fill="${hair}"/>`;
      break;
    case "curly": {
      const pts = [];
      for (let i = 0; i < 14; i++) {
        const a = Math.PI * (1.05 + (i / 13) * 0.9);
        pts.push(`<circle cx="${hx + Math.cos(a) * 29}" cy="${hy - 2 + Math.sin(a) * 29}" r="9"/>`);
      }
      back = `<g fill="${hair}">${[-1, 1].map((sx) => [0, 1, 2].map((k) => `<circle cx="${hx + sx * (30 + (k % 2) * 3)}" cy="${hy + 6 + k * 11}" r="8"/>`).join("")).join("")}</g>`;
      front = `<g fill="${hair}">${pts.join("")}</g>`;
      break;
    }
    case "coily":
      back = `<circle cx="${hx}" cy="${hy - 6}" r="42" fill="${hair}"/><g fill="${hairD}" opacity=".35">${Array.from({ length: 22 }, (_, i) => `<circle cx="${hx + Math.cos(i * 2.4) * (20 + (i % 3) * 7)}" cy="${hy - 6 + Math.sin(i * 2.4) * (20 + (i % 3) * 7)}" r="2.4"/>`).join("")}</g>`;
      front = `<path d="M${hx - 27} ${hy - 2} Q${hx - 22} ${hy - 26} ${hx} ${hy - 25} Q${hx + 22} ${hy - 26} ${hx + 27} ${hy - 2} Q${hx + 14} ${hy - 16} ${hx} ${hy - 16} Q${hx - 14} ${hy - 16} ${hx - 27} ${hy - 2} Z" fill="${hair}"/>`;
      break;
    case "short-coily":
      front = `<path d="M${hx - 28} ${hy - 4} Q${hx - 29} ${hy - 31} ${hx} ${hy - 31} Q${hx + 29} ${hy - 31} ${hx + 28} ${hy - 4} Q${hx + 20} ${hy - 20} ${hx} ${hy - 20} Q${hx - 20} ${hy - 20} ${hx - 28} ${hy - 4} Z" fill="${hair}"/><g fill="${hairL}" opacity=".35">${Array.from({ length: 16 }, (_, i) => `<circle cx="${hx - 22 + (i % 8) * 6.3}" cy="${hy - 27 + Math.floor(i / 8) * 6 + (i % 2) * 2}" r="1.6"/>`).join("")}</g>`;
      break;
    case "puff":
      top = `<circle cx="${hx}" cy="${hy - 36}" r="17" fill="${hair}"/><g fill="${hairD}" opacity=".3">${Array.from({ length: 10 }, (_, i) => `<circle cx="${hx + Math.cos(i * 2.2) * 9}" cy="${hy - 36 + Math.sin(i * 2.2) * 9}" r="2"/>`).join("")}</g><rect x="${hx - 11}" y="${hy - 25}" width="22" height="4" rx="2" fill="${shade(outfit, -0.1)}"/>`;
      front = `<path d="M${hx - 28} ${hy - 2} Q${hx - 28} ${hy - 29} ${hx} ${hy - 29} Q${hx + 28} ${hy - 29} ${hx + 28} ${hy - 2} Q${hx + 18} ${hy - 20} ${hx} ${hy - 21} Q${hx - 18} ${hy - 20} ${hx - 28} ${hy - 2} Z" fill="${hair}"/>`;
      break;
    case "braids":
    case "locs": {
      const w = c.hair === "locs" ? 5.5 : 4;
      back = `<g stroke="${hair}" stroke-width="${w * 1.6}" stroke-linecap="round" fill="none">${[-30, -24, -18, 18, 24, 30].map((x) => `<path d="M${hx + x} ${hy - 6} Q${hx + x * 1.1} ${hy + 22} ${hx + x * 0.95} ${hy + 46}"/>`).join("")}</g>${c.hair === "braids" ? `<g fill="${hairL}" opacity=".35">${[-30, -24, -18, 18, 24, 30].map((x) => [0, 1, 2, 3, 4].map((k) => `<circle cx="${hx + x * 1.03}" cy="${hy + 2 + k * 9}" r="1.5"/>`).join("")).join("")}</g>` : ""}`;
      front = `<path d="M${hx - 29} ${hy} Q${hx - 30} ${hy - 31} ${hx} ${hy - 31} Q${hx + 30} ${hy - 31} ${hx + 29} ${hy} Q${hx + 18} ${hy - 20} ${hx} ${hy - 21} Q${hx - 18} ${hy - 20} ${hx - 29} ${hy} Z" fill="${hair}"/><g stroke="${hairD}" stroke-width="1" opacity=".5">${[-16, -8, 0, 8, 16].map((x) => `<path d="M${hx + x} ${hy - 29} L${hx + x * 1.3} ${hy - 19}"/>`).join("")}</g>`;
      break;
    }
    case "scarf": {
      const f = shade(outfit, -0.08),
        fl = shade(outfit, 0.25);
      back = `<path d="M${hx - 36} ${hy - 4} Q${hx - 40} ${hy - 44} ${hx} ${hy - 42} Q${hx + 40} ${hy - 44} ${hx + 36} ${hy - 4} Q${hx + 40} ${hy + 36} ${hx + 30} ${hy + 56} L${hx - 30} ${hy + 56} Q${hx - 40} ${hy + 36} ${hx - 36} ${hy - 4} Z" fill="${f}"/>`;
      front = `<path d="M${hx - 29} ${hy + 6} Q${hx - 32} ${hy - 34} ${hx} ${hy - 33} Q${hx + 32} ${hy - 34} ${hx + 29} ${hy + 6} Q${hx + 26} ${hy - 22} ${hx} ${hy - 24} Q${hx - 26} ${hy - 22} ${hx - 29} ${hy + 6} Z" fill="${f}"/><path d="M${hx - 24} ${hy - 22} Q${hx} ${hy - 30} ${hx + 24} ${hy - 22}" stroke="${fl}" stroke-width="2" fill="none" opacity=".7"/>`;
      break;
    }
    case "wrap": {
      const f = shade(outfit, -0.05);
      top = `<path d="M${hx - 30} ${hy - 14} Q${hx - 38} ${hy - 50} ${hx - 6} ${hy - 58} Q${hx + 30} ${hy - 62} ${hx + 36} ${hy - 30} Q${hx + 34} ${hy - 14} ${hx + 28} ${hy - 10} Z" fill="${f}"/><path d="M${hx - 22} ${hy - 44} Q${hx} ${hy - 54} ${hx + 24} ${hy - 40}" stroke="${shade(outfit, 0.35)}" stroke-width="3" fill="none"/><g fill="${shade(outfit, 0.4)}">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${hx - 20 + i * 10}" cy="${hy - 30 - (i % 2) * 6}" r="2"/>`).join("")}</g>`;
      front = `<path d="M${hx - 28} ${hy - 6} Q${hx} ${hy - 22} ${hx + 28} ${hy - 6} L${hx + 29} ${hy - 14} Q${hx} ${hy - 30} ${hx - 29} ${hy - 14} Z" fill="${f}"/>`;
      break;
    }
    default: // short-straight
      front = `<path d="M${hx - 28} ${hy - 2} Q${hx - 30} ${hy - 32} ${hx} ${hy - 32} Q${hx + 31} ${hy - 32} ${hx + 28} ${hy - 2} Q${hx + 26} ${hy - 18} ${hx + 8} ${hy - 20} Q${hx - 8} ${hy - 26} ${hx - 22} ${hy - 16} Q${hx - 27} ${hy - 12} ${hx - 28} ${hy - 2} Z" fill="${hair}"/>`;
  }
  const eyesOpen = mood !== "happy";
  const eyeY = hy + 2;
  const eyes = eyesOpen
    ? `<g fill="#2b1d1a"><ellipse cx="${hx - 10}" cy="${eyeY}" rx="3.6" ry="${mood === "wow" ? 4.8 : 4.2}"/><ellipse cx="${hx + 10}" cy="${eyeY}" rx="3.6" ry="${mood === "wow" ? 4.8 : 4.2}"/></g><g fill="#fff"><circle cx="${hx - 8.8}" cy="${eyeY - 1.6}" r="1.4"/><circle cx="${hx + 11.2}" cy="${eyeY - 1.6}" r="1.4"/></g>`
    : `<g stroke="#2b1d1a" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M${hx - 14} ${eyeY + 1} Q${hx - 10} ${eyeY - 4} ${hx - 6} ${eyeY + 1}"/><path d="M${hx + 6} ${eyeY + 1} Q${hx + 10} ${eyeY - 4} ${hx + 14} ${eyeY + 1}"/></g>`;
  const brows = `<g stroke="${shade(hair, -0.1)}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".85"><path d="M${hx - 15} ${eyeY - 9} Q${hx - 10} ${eyeY - (mood === "sad" ? 9 : 12)} ${hx - 5} ${eyeY - 10}"/><path d="M${hx + 5} ${eyeY - 10} Q${hx + 10} ${eyeY - (mood === "sad" ? 9 : 12)} ${hx + 15} ${eyeY - 9}"/></g>`;
  const mouth =
    mood === "wow"
      ? `<ellipse cx="${hx}" cy="${hy + 16}" rx="4.4" ry="5" fill="#8e2f45"/><ellipse cx="${hx}" cy="${hy + 18}" rx="2.6" ry="2" fill="#ff8ca3"/>`
      : mood === "sad"
        ? `<path d="M${hx - 6} ${hy + 18} Q${hx} ${hy + 13} ${hx + 6} ${hy + 18}" stroke="#8e2f45" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
        : mood === "neutral"
          ? `<path d="M${hx - 6} ${hy + 15} Q${hx} ${hy + 19} ${hx + 6} ${hy + 15}" stroke="#8e2f45" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
          : `<path d="M${hx - 8} ${hy + 13} Q${hx} ${hy + 23} ${hx + 8} ${hy + 13} Z" fill="#8e2f45"/><path d="M${hx - 4.5} ${hy + 17.5} Q${hx} ${hy + 21} ${hx + 4.5} ${hy + 17.5}" fill="#ff8ca3"/>`;
  const beard = c.beard
    ? `<path d="M${hx - 24} ${hy + 4} Q${hx - 22} ${hy + 30} ${hx} ${hy + 32} Q${hx + 22} ${hy + 30} ${hx + 24} ${hy + 4} Q${hx + 18} ${hy + 20} ${hx} ${hy + 22} Q${hx - 18} ${hy + 20} ${hx - 24} ${hy + 4} Z" fill="${hair}" opacity=".92"/>`
    : "";
  const glasses =
    c.accessory === "glasses"
      ? `<g stroke="#3b2a33" stroke-width="2" fill="rgba(255,255,255,.18)"><rect x="${hx - 19}" y="${eyeY - 7}" width="15" height="12" rx="5"/><rect x="${hx + 4}" y="${eyeY - 7}" width="15" height="12" rx="5"/><path d="M${hx - 4} ${eyeY - 2} L${hx + 4} ${eyeY - 2}"/></g>`
      : "";
  const ears = c.hair === "scarf" ? "" : `<ellipse cx="${hx - hr}" cy="${hy + 4}" rx="5" ry="7" fill="${skin}"/><ellipse cx="${hx + hr}" cy="${hy + 4}" rx="5" ry="7" fill="${skin}"/>`;
  const earrings =
    c.accessory === "earrings" && c.hair !== "scarf"
      ? `<g fill="#f2c14e" stroke="#c9952b" stroke-width="1"><circle cx="${hx - hr - 1}" cy="${hy + 13}" r="3"/><circle cx="${hx + hr + 1}" cy="${hy + 13}" r="3"/></g>`
      : "";
  return `<svg class="avatar-svg ${cls}" viewBox="0 0 120 120" aria-hidden="true">
  <defs><radialGradient id="${id}f" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${shade(skin, 0.1)}"/><stop offset="1" stop-color="${skin}"/></radialGradient>
  <clipPath id="${id}c"><circle cx="60" cy="60" r="60"/></clipPath></defs>
  <g clip-path="url(#${id}c)">
  <circle cx="60" cy="60" r="60" fill="${shade(outfit, 0.62)}"/>
  ${back}${top}
  <path d="M14 124 Q16 92 42 86 L78 86 Q104 92 106 124 Z" fill="${outfit}"/>
  <path d="M46 86 Q60 100 74 86" fill="${skinD}"/>
  <rect x="51" y="74" width="18" height="16" rx="6" fill="${skinD}"/>
  ${ears}
  <circle cx="${hx}" cy="${hy}" r="${hr}" fill="url(#${id}f)"/>
  ${beard}${front}
  <g fill="${cheek}" opacity=".32"><ellipse cx="${hx - 16}" cy="${hy + 11}" rx="5.5" ry="3.6"/><ellipse cx="${hx + 16}" cy="${hy + 11}" rx="5.5" ry="3.6"/></g>
  ${brows}${eyes}
  <path d="M${hx - 1.5} ${hy + 7} Q${hx} ${hy + 9.5} ${hx + 1.5} ${hy + 7}" stroke="${skinD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  ${mouth}${glasses}${earrings}
  </g></svg>`;
}

// ---------------------------------------------------------------- icons
const I = {
  coin: `<circle cx="12" cy="12" r="9" fill="#f7cf5a" stroke="#d9a520" stroke-width="2"/><path d="M12 7v10M9 9.5h4.5a2 2 0 010 4H10a2 2 0 000 4H15" stroke="#b9861a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  star: `<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9z" fill="#ffc94d" stroke="#e8a21c" stroke-width="1.4" stroke-linejoin="round"/>`,
  sparkle: `<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/>`,
  heart: `<path d="M12 20.5s-8-4.8-8-10.4A4.4 4.4 0 0112 7.6a4.4 4.4 0 018 2.5c0 5.6-8 10.4-8 10.4z" fill="#ff6f9f"/>`,
  spray: `<rect x="7" y="9" width="10" height="12" rx="3" fill="#8fd6e2" stroke="#3aa6b9" stroke-width="1.6"/><rect x="9" y="5" width="6" height="4" rx="1" fill="#3aa6b9"/><path d="M17 6h2M18.5 3.5l1.5-1M18.5 8.5l1.5 1" stroke="#3aa6b9" stroke-width="1.6" stroke-linecap="round"/>`,
  sterilize: `<rect x="4" y="9" width="16" height="11" rx="3" fill="#c7b8f0" stroke="#7e67c9" stroke-width="1.6"/><path d="M8 6c0-2 2-2 2-4M12 6c0-2 2-2 2-4M16 6c0-2 2-2 2-4" stroke="#7e67c9" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  towel: `<rect x="5" y="4" width="14" height="16" rx="3" fill="#ffd1dc" stroke="#e86f93" stroke-width="1.6"/><path d="M5 15h14M5 17.5h14" stroke="#e86f93" stroke-width="1.4"/>`,
  shop: `<path d="M4 9h16l-1.2 10.2a2 2 0 01-2 1.8H7.2a2 2 0 01-2-1.8z" fill="#ffb3c7" stroke="#e0527d" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 9V7a3.5 3.5 0 017 0v2" stroke="#e0527d" stroke-width="1.6" fill="none"/>`,
  gallery: `<rect x="3" y="5" width="18" height="14" rx="3" fill="#bfe6ff" stroke="#4b9bd1" stroke-width="1.6"/><circle cx="9" cy="10" r="2" fill="#fff"/><path d="M3.8 17l5-5 4 4 3-3 4.4 4.2" stroke="#4b9bd1" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`,
  book: `<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z" fill="#ffe3a3" stroke="#d99a20" stroke-width="1.6"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5A2.5 2.5 0 014 20.5zM8 7h8M8 10h6" stroke="#d99a20" stroke-width="1.6" fill="none"/>`,
  gear: `<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4L5.3 5.3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  music: `<path d="M9 18V6l11-2v12" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.8" fill="currentColor"/><circle cx="17.5" cy="16" r="2.8" fill="currentColor"/>`,
  back: `<path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  left: `<path d="M9 7H5V3M5.4 7a8 8 0 11-.9 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  right: `<path d="M15 7h4V3M18.6 7a8 8 0 10.9 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  center: `<circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/>`,
  sound: `<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  check: `<path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  lock: `<rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 10.5V8a4 4 0 018 0v2.5" stroke="currentColor" stroke-width="2.2" fill="none"/>`,
  hand: `<path d="M8 13V6.5a1.5 1.5 0 013 0V11V4.8a1.5 1.5 0 013 0V11V6a1.5 1.5 0 013 0v7.5a7 7 0 01-7 7h-.6a6 6 0 01-4.9-2.6L3.2 14a1.5 1.5 0 012.5-1.6L8 15" fill="#ffd6c2" stroke="#d98a6a" stroke-width="1.5" stroke-linejoin="round"/>`,
  foot: `<ellipse cx="11" cy="15" rx="5.5" ry="7" fill="#ffd6c2" stroke="#d98a6a" stroke-width="1.5"/><g fill="#ffd6c2" stroke="#d98a6a" stroke-width="1.3"><circle cx="8" cy="5.5" r="2.2"/><circle cx="12" cy="4.3" r="1.7"/><circle cx="15" cy="5.3" r="1.5"/><circle cx="17.3" cy="7.3" r="1.3"/></g>`,
  spa: `<path d="M3 13h18v2a5 5 0 01-5 5H8a5 5 0 01-5-5z" fill="#8fd6e2" stroke="#3aa6b9" stroke-width="1.6"/><path d="M8 10c0-2 2-2 2-4M13 10c0-2 2-2 2-4" stroke="#3aa6b9" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  broom: `<path d="M15 3l-4.5 9" stroke="#b9855a" stroke-width="2.2" stroke-linecap="round"/><path d="M8 11l6 3-2.2 7.5c-2.8-.2-6.8-2.3-8.3-5z" fill="#ffd27f" stroke="#d99a20" stroke-width="1.5" stroke-linejoin="round"/>`,
  camera: `<rect x="3" y="7" width="18" height="13" rx="3" fill="currentColor"/><path d="M8 7l1.5-3h5L16 7" fill="currentColor"/><circle cx="12" cy="13.5" r="3.6" fill="#fff"/>`,
  info: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.5v.1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  close: `<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
  help: `<path d="M12 21a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zM9 9a3 3 0 115 2.2c-1.2.9-2 1.5-2 3.3" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  gem: `<path d="M6 4h12l4 5-10 12L2 9z" fill="#bfe6ff" stroke="#4b9bd1" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 9h20M9 4l3 17 3-17" stroke="#4b9bd1" stroke-width="1.2" fill="none"/>`,
  city: `<path d="M12 21s-6.5-6.4-6.5-11a6.5 6.5 0 0113 0c0 4.6-6.5 11-6.5 11z" fill="currentColor"/><circle cx="12" cy="10" r="2.4" fill="#fff"/>`,
};
export function icon(name, cls = "") {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[name] || ""}</svg>`;
}

// ---------------------------------------------------------------- decor
export const DECOR = [
  { id: "plant", price: 20, comfort: 3 },
  { id: "rug", price: 35, comfort: 4 },
  { id: "lamp", price: 45, comfort: 4 },
  { id: "flowers", price: 55, comfort: 5 },
  { id: "neon", price: 70, comfort: 6 },
  { id: "art", price: 85, comfort: 6 },
  { id: "aquarium", price: 120, comfort: 9 },
  { id: "fountain", price: 160, comfort: 10 },
  { id: "chandelier", price: 210, comfort: 12 },
  { id: "chair", price: 280, comfort: 15 },
];
const DECOR_ART = {
  plant: `<g><path d="M-18 0h36l-5 34h-26z" fill="#f5a9bd"/><path d="M-18 0h36v6h-36z" fill="#e98aa4"/><g fill="#5fb37a"><path d="M0 0C-4-30-30-34-34-20c10 0 24 8 34 20z"/><path d="M0 0C4-36 30-44 36-28c-12 0-26 12-36 28z"/><path d="M0 0C-2-44 8-60 16-54C12-44 6-22 0 0z" fill="#79c98f"/><path d="M0 0C-8-40-22-52-28-46C-20-38-8-20 0 0z" fill="#79c98f"/></g></g>`,
  rug: `<g><ellipse cx="0" cy="0" rx="120" ry="26" fill="#f7c6d6"/><ellipse cx="0" cy="0" rx="100" ry="19" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/><ellipse cx="0" cy="0" rx="60" ry="10" fill="#fbdde7"/></g>`,
  lamp: `<g><rect x="-2.5" y="-120" width="5" height="120" fill="#c9a15a"/><ellipse cx="0" cy="0" rx="18" ry="5" fill="#c9a15a"/><path d="M-24-118h48l-10-30h-28z" fill="#fff4d6" stroke="#f2d38a" stroke-width="2"/><ellipse cx="0" cy="-112" rx="36" ry="14" fill="#fff2b8" opacity=".35"/></g>`,
  flowers: `<g><path d="M-12 0h24l4-30h-32z" fill="#bfe6ff" opacity=".85"/><g stroke="#5fb37a" stroke-width="3"><path d="M0-28V-60M-8-28l-10-26M8-28l12-24"/></g>${[[0, -64, "#ff8fb1"], [-19, -56, "#ffd27f"], [21, -54, "#c7a8f0"], [-6, -48, "#fff"], [10, -44, "#ff8fb1"]].map(([x, y, c]) => `<g transform="translate(${x} ${y})" fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="4.5" ry="7" transform="rotate(${a}) translate(0 -5)"/>`).join("")}<circle r="3.2" fill="#ffc94d"/></g>`).join("")}</g>`,
  neon: `<g><path d="M0 18C-40-6-38-40-16-40C-6-40 0-30 0-26C0-30 6-40 16-40C38-40 40-6 0 18Z" fill="none" stroke="#ff5fa2" stroke-width="7" stroke-linejoin="round" opacity=".35"/><path d="M0 18C-40-6-38-40-16-40C-6-40 0-30 0-26C0-30 6-40 16-40C38-40 40-6 0 18Z" fill="none" stroke="#ff8fc4" stroke-width="3.5" stroke-linejoin="round"/></g>`,
  art: `<g><rect x="-34" y="-28" width="68" height="56" rx="4" fill="#fff8ef" stroke="#e0b25a" stroke-width="5"/><circle cx="-12" cy="-6" r="10" fill="#ffd27f"/><path d="M-30 22l18-20 12 12 10-8 20 16z" fill="#8ec5ff"/><path d="M-30 22l14-10 10 10z" fill="#a7e0c3"/></g>`,
  aquarium: `<g><rect x="-50" y="-60" width="100" height="62" rx="8" fill="#bfeaf7" stroke="#8fc3d4" stroke-width="4"/><rect x="-50" y="-8" width="100" height="10" fill="#f1d9a7"/><g fill="#ff9f6b"><path d="M-18-34c8-8 18-8 22 0c-4 8-14 8-22 0zm22 0l8-6v12z"/></g><g fill="#ffd23f"><path d="M14-18c6-6 14-6 17 0c-3 6-11 6-17 0zm17 0l6-4v8z"/></g><path d="M-36-8c0-14 6-22 2-32M36-8c-2-12 4-18 0-26" stroke="#5fb37a" stroke-width="3" fill="none"/><g fill="#fff" opacity=".8"><circle cx="-4" cy="-46" r="2.5"/><circle cx="0" cy="-52" r="1.8"/></g><rect x="-54" y="2" width="108" height="30" rx="6" fill="#e9d2c3"/></g>`,
  fountain: `<g><ellipse cx="0" cy="0" rx="44" ry="12" fill="#e7eef2"/><path d="M-44 0v10c0 7 20 12 44 12s44-5 44-12V0" fill="#d5e1e7"/><ellipse cx="0" cy="0" rx="36" ry="8" fill="#9fdbe8"/><rect x="-5" y="-40" width="10" height="40" fill="#e7eef2"/><ellipse cx="0" cy="-40" rx="18" ry="5" fill="#e7eef2"/><path d="M0-44c-10-12-22-6-26 6M0-44c10-12 22-6 26 6" stroke="#8fd6e2" stroke-width="3" fill="none"/></g>`,
  chandelier: `<g><path d="M0-70V-40" stroke="#c9a15a" stroke-width="3"/><path d="M-40-30Q0-4 40-30" stroke="#c9a15a" stroke-width="4" fill="none"/>${[-40, -20, 0, 20, 40].map((x) => `<g transform="translate(${x} ${-30 + Math.abs(x) * -0.15 + (x === 0 ? 12 : 4)})"><rect x="-3" y="-12" width="6" height="12" fill="#fff8e6"/><ellipse cx="0" cy="-16" rx="3" ry="5" fill="#ffd27f"/><circle cx="0" cy="6" r="3" fill="#dff4ff" stroke="#9cc9e0"/></g>`).join("")}</g>`,
  chair: `<g><rect x="-44" y="-70" width="88" height="70" rx="26" fill="#f28fb0"/><rect x="-54" y="-24" width="108" height="30" rx="14" fill="#e7607d"/><rect x="-36" y="-60" width="72" height="40" rx="18" fill="#f7a9c3"/><rect x="-40" y="6" width="10" height="16" rx="3" fill="#c9a15a"/><rect x="30" y="6" width="10" height="16" rx="3" fill="#c9a15a"/></g>`,
};
export function decorIcon(id) {
  const vb = { rug: "-125 -30 250 60", lamp: "-40 -155 80 165", chandelier: "-50 -75 100 90", chair: "-60 -75 120 100", aquarium: "-58 -66 116 102", fountain: "-50 -50 100 76", plant: "-40 -62 80 100", flowers: "-30 -76 60 80", neon: "-44 -46 88 68", art: "-40 -34 80 68" }[id];
  return `<svg class="decor-ico" viewBox="${vb}" aria-hidden="true">${DECOR_ART[id]}</svg>`;
}

// ---------------------------------------------------------------- reception
// Illustrated salon. Landscape 800x500, portrait 500x640. Owned decor appears.
export function receptionSVG(owned = [], salonName = "GLORY", hygiene = 100, portrait = false) {
  const has = (id) => owned.includes(id);
  const put = (id, x, y, s = 1) => (has(id) ? `<g transform="translate(${x} ${y}) scale(${s})"><g class="decor-in">${DECOR_ART[id]}</g></g>` : "");
  const W = portrait ? 500 : 800,
    H = portrait ? 640 : 500,
    floorY = portrait ? 440 : 352;
  const bottles = ["#e75480", "#c8102e", "#b69ae0", "#5aa9e6", "#6cc3a0", "#ffb38a", "#f3dd7a"];
  const win = `<rect width="190" height="170" rx="95" ry="80" fill="#fff"/><rect x="10" y="10" width="170" height="150" rx="85" ry="70" fill="url(#win)"/><path d="M95 10v150M10 95h170" stroke="#fff" stroke-width="6"/><g fill="#fff" opacity=".9"><ellipse cx="60" cy="60" rx="24" ry="9"/><ellipse cx="80" cy="54" rx="18" ry="10"/><ellipse cx="140" cy="110" rx="20" ry="7"/></g><path d="M-8 170h206" stroke="#f7c6d6" stroke-width="10" stroke-linecap="round"/>`;
  const sign = `<rect width="300" height="84" rx="42" fill="#fff" stroke="#f2b8cb" stroke-width="4"/><text x="150" y="44" text-anchor="middle" font-size="30" font-weight="800" fill="#e0527d" font-family="inherit">${esc(salonName)}</text><text x="150" y="68" text-anchor="middle" font-size="13" letter-spacing="4" fill="#b98aa0" font-family="inherit">NAIL · SPA</text><path d="M28 42l5-10 5 10-5 10z M262 42l5-10 5 10-5 10z" fill="#ffc94d"/>`;
  const shelf1 = `<rect width="200" height="10" rx="5" fill="#e8b7a2"/>${bottles.map((c, i) => `<g transform="translate(${16 + i * 26} -34)"><rect x="-8" y="10" width="16" height="24" rx="5" fill="${c}"/><rect x="-4" y="0" width="8" height="12" rx="2" fill="#3b2a33"/><rect x="-5" y="15" width="3" height="12" rx="1.5" fill="#fff" opacity=".4"/></g>`).join("")}`;
  const shelf2 = `<rect width="200" height="10" rx="5" fill="#e8b7a2"/><g transform="translate(30 -28)"><rect x="-14" y="0" width="28" height="28" rx="6" fill="#fff"/><path d="M-10 6h20M-10 12h20M-10 18h14" stroke="#f7c6d6" stroke-width="3"/></g><g transform="translate(90 -34)"><circle r="14" cy="14" fill="#ffd1dc"/><circle r="14" cx="22" cy="18" fill="#bfe6ff"/><circle r="12" cx="44" cy="20" fill="#fff4c2"/></g><g transform="translate(170 -40)"><rect x="-10" y="4" width="20" height="36" rx="8" fill="#a7e0c3"/><rect x="-5" y="-4" width="10" height="10" rx="3" fill="#fff"/></g>`;
  const desk = `<rect width="250" height="110" rx="22" fill="#fff" stroke="#f2b8cb" stroke-width="4"/><rect x="0" y="0" width="250" height="26" rx="13" fill="#f7c6d6"/><circle cx="125" cy="66" r="18" fill="#fde9ef"/><path d="M125 56l4 8 9 1-6.5 6 1.6 9-8.1-4.3-8.1 4.3 1.6-9-6.5-6 9-1z" fill="#ffc94d"/><rect x="170" y="-26" width="44" height="30" rx="5" fill="#3b2a33"/><rect x="174" y="-22" width="36" height="20" rx="3" fill="#bfe6ff"/><rect x="30" y="-12" width="40" height="14" rx="4" fill="#ffe3a3"/>`;
  const sofa = `<rect x="0" y="0" width="300" height="80" rx="34" fill="#a7e0c3"/><rect x="18" y="-46" width="264" height="70" rx="30" fill="#bdebd2"/><rect x="-10" y="16" width="44" height="70" rx="20" fill="#93d4b2"/><rect x="266" y="16" width="44" height="70" rx="20" fill="#93d4b2"/><rect x="40" y="18" width="220" height="30" rx="14" fill="#c9f0dc"/><rect x="30" y="80" width="12" height="16" rx="3" fill="#c9a15a"/><rect x="258" y="80" width="12" height="16" rx="3" fill="#c9a15a"/><rect x="200" y="-30" width="44" height="40" rx="14" fill="#ffd1dc" transform="rotate(8 222 -10)"/>`;
  const g = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const L = portrait
    ? {
        sign: [150, 30, 1], win: [340, 150, 0.7], s1: [22, 168, 0.95], s2: [22, 236, 0.95],
        desk: [16, 348, 0.86], sofa: [214, 372, 0.86], art: [276, 290, 0.7], neon: [282, 206, 0.72],
        chandelier: [80, 74, 0.8], rug: [250, 560, 0.9], plant: [470, 470, 1], lamp: [200, 430, 0.8],
        flowers: [206, 350, 0.8], aquarium: [118, 330, 0.72], fountain: [70, 590, 0.9], chair: [420, 600, 0.85],
      }
    : {
        sign: [250, 58, 1], win: [560, 70, 1], s1: [60, 150, 1], s2: [60, 230, 1],
        desk: [40, 300, 1], sofa: [400, 330, 1], art: [400, 205, 1], neon: [470, 210, 0.95],
        chandelier: [400, 72, 1.2], rug: [520, 440, 1], plant: [350, 400, 1.25], lamp: [755, 420, 1],
        flowers: [255, 300, 0.9], aquarium: [650, 300, 0.95], fountain: [60, 460, 1], chair: [740, 470, 0.9],
      };
  const dirty = hygiene < 60;
  const dx = portrait ? 0.6 : 1;
  return `<svg class="reception-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="${portrait ? "xMidYMin slice" : "xMidYMid slice"}" aria-hidden="true">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde9ef"/><stop offset="1" stop-color="#f9dbe5"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d6c9"/><stop offset="1" stop-color="#e9c2b3"/></linearGradient>
    <linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#e8f7ff"/></linearGradient>
    <pattern id="stripe" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="url(#wall)"/><rect width="18" height="40" fill="#fff" opacity=".28"/></pattern>
  </defs>
  <rect width="${W}" height="${floorY + 8}" fill="url(#stripe)"/>
  <rect y="${floorY}" width="${W}" height="${H - floorY}" fill="url(#floor)"/>
  <g opacity=".25" stroke="#d9a894" stroke-width="2">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 100 - 40} ${floorY} L${i * 120 - 160} ${H}"/>`).join("")}</g>
  <rect y="${floorY - 8}" width="${W}" height="12" fill="#f7c6d6"/>
  ${g(...L.win, win)}${g(...L.sign, sign)}${g(...L.s1, shelf1)}${g(...L.s2, shelf2)}
  ${put("art", ...L.art)}${put("neon", ...L.neon)}${put("chandelier", ...L.chandelier)}
  ${put("rug", ...L.rug)}
  ${g(...L.desk, desk)}
  ${put("aquarium", ...L.aquarium)}
  ${g(...L.sofa, sofa)}
  ${put("flowers", ...L.flowers)}${put("plant", ...L.plant)}${put("lamp", ...L.lamp)}
  ${put("fountain", ...L.fountain)}${put("chair", ...L.chair)}
  ${dirty ? `<g class="dirt" opacity="${hygiene < 35 ? 0.9 : 0.55}" transform="scale(${dx} 1)"><ellipse cx="330" cy="${floorY + 100}" rx="30" ry="7" fill="#b89b88"/><ellipse cx="610" cy="${floorY + 120}" rx="22" ry="5" fill="#b89b88"/><path d="M500 ${floorY + 118}l8-12 6 10M180 ${floorY + 88}l10-8 4 12" stroke="#a88470" stroke-width="3" fill="none"/></g>` : `<g class="shine" fill="#fff" transform="scale(${dx} 1)"><path d="M330 ${floorY + 96}l3-8 3 8 8 3-8 3-3 8-3-8-8-3z"/><path d="M620 ${floorY + 118}l2-5 2 5 5 2-5 2-2 5-2-5-5-2z"/></g>`}
  </svg>`;
}
