/* Original vector art: dogs, kennels, rooms, bowls. No external images. */
(function () {
  'use strict';

  // 12 original dog designs (index = design id)
  const DOGS = [
    { fur: '#8e99a6', belly: '#f4f6f9', earC: '#6a7581', ear: 'pointy', eye: '#3d8fd1', mask: true, collar: '#e74c3c' },
    { fur: '#d9955b', belly: '#f8e2c8', earC: '#a4683a', ear: 'floppy', collar: '#2e86de' },
    { fur: '#f3eee6', belly: '#ffffff', earC: '#e3d8ca', ear: 'floppy', fluffy: true, collar: '#ff6b9a' },
    { fur: '#3e3739', belly: '#7a6e70', earC: '#272123', ear: 'floppy', eye: '#5a3b1f', collar: '#f1c40f' },
    { fur: '#fbfbfb', belly: '#ffffff', earC: '#2f2f2f', ear: 'floppy', spots: '#2f2f2f', collar: '#10ac84' },
    { fur: '#c16b2c', belly: '#f4d9bb', earC: '#96501f', ear: 'pointy', collar: '#5f27cd' },
    { fur: '#e9c27c', belly: '#fcefd4', earC: '#b98a45', ear: 'floppy', patch: '#8a6436', collar: '#ee5253' },
    { fur: '#7e818b', belly: '#c3c5cc', earC: '#5c5f68', ear: 'pointy', patch: '#5c5f68', collar: '#ff9f43' },
    { fur: '#e8b04b', belly: '#f9e3b0', earC: '#c98d2c', ear: 'floppy', fluffy: true, collar: '#1dd1a1' },
    { fur: '#2a2a2e', belly: '#ffffff', earC: '#1b1b1e', ear: 'pointy', mask: true, eye: '#6b4a2b', collar: '#54a0ff' },
    { fur: '#c8813d', belly: '#ffffff', earC: '#7a4a1f', ear: 'floppy', patch: '#3a2a20', collar: '#ff9ff3' },
    { fur: '#b8a38a', belly: '#efe6da', earC: '#8a755e', ear: 'pointy', spots: '#8a755e', collar: '#feca57' }
  ];

  const DARK = '#2b2323';

  function ears(d) {
    if (d.ear === 'pointy') {
      return `<g class="ears">
        <path d="M66 70 L58 24 L96 50 Z" fill="${d.earC}"/><path d="M69 62 L65 36 L86 52 Z" fill="#f4b6b6" opacity=".8"/>
        <path d="M134 70 L142 24 L104 50 Z" fill="${d.earC}"/><path d="M131 62 L135 36 L114 52 Z" fill="#f4b6b6" opacity=".8"/>
      </g>`;
    }
    return `<g class="ears">
      <path d="M66 58 Q38 62 42 108 Q56 120 72 90 Z" fill="${d.earC}"/>
      <path d="M134 58 Q162 62 158 108 Q144 120 128 90 Z" fill="${d.earC}"/>
    </g>`;
  }

  function eyes(d, mood) {
    if (mood === 'happy') {
      return `<path d="M76 82 Q84 73 92 82" stroke="${DARK}" stroke-width="4" fill="none" stroke-linecap="round"/>
              <path d="M108 82 Q116 73 124 82" stroke="${DARK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    }
    if (mood === 'sleep') {
      return `<path d="M76 80 Q84 87 92 80" stroke="${DARK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
              <path d="M108 80 Q116 87 124 80" stroke="${DARK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    }
    const c = d.eye || DARK;
    if (mood === 'grumpy') {
      return `<g class="eyes">
        <ellipse cx="84" cy="81" rx="7" ry="6" fill="${c}"/><ellipse cx="116" cy="81" rx="7" ry="6" fill="${c}"/>
        <circle cx="84" cy="82" r="3.6" fill="${DARK}"/><circle cx="116" cy="82" r="3.6" fill="${DARK}"/>
        <path d="M75 79 Q84 72 93 79 L93 74 L75 74 Z" fill="${d.fur}"/><path d="M107 79 Q116 72 125 79 L125 74 L107 74 Z" fill="${d.fur}"/>
        <path d="M74 70 L93 77" stroke="${DARK}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M126 70 L107 77" stroke="${DARK}" stroke-width="3.4" stroke-linecap="round"/>
      </g>`;
    }
    const brows = mood === 'sad'
      ? `<path d="M74 66 L90 72" stroke="${DARK}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
         <path d="M126 66 L110 72" stroke="${DARK}" stroke-width="3" stroke-linecap="round" opacity=".7"/>` : '';
    return `<g class="eyes">
      <ellipse cx="84" cy="80" rx="7" ry="8" fill="${c}"/><ellipse cx="116" cy="80" rx="7" ry="8" fill="${c}"/>
      <circle cx="84" cy="80" r="4" fill="${DARK}"/><circle cx="116" cy="80" r="4" fill="${DARK}"/>
      <circle cx="86.5" cy="77" r="2.4" fill="#fff"/><circle cx="118.5" cy="77" r="2.4" fill="#fff"/>
      ${mood === 'sad' ? '<path d="M80 92 q-2 6 0 8" stroke="#7fc8f8" stroke-width="3" fill="none" stroke-linecap="round"/>' : ''}
    </g>${brows}`;
  }

  function mouth(mood) {
    if (mood === 'sad') return `<path d="M91 110 Q100 104 109 110" stroke="${DARK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    if (mood === 'grumpy') return `<path d="M100 100 L100 104 M90 110 Q95 104 100 106 Q105 104 110 110" stroke="${DARK}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (mood === 'sleep') return `<path d="M94 106 Q100 109 106 106" stroke="${DARK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    const tongue = mood === 'happy'
      ? `<path d="M94 107 Q94 122 100 122 Q106 122 106 107 Z" fill="#ff7b95"/><path d="M100 109 L100 118" stroke="#e25574" stroke-width="1.5"/>` : '';
    return `${tongue}<path d="M100 100 L100 105 M91 105 Q95.5 111 100 105 Q104.5 111 109 105" stroke="${DARK}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  function spotsBody(d) {
    if (!d.spots) return '';
    const c = d.spots;
    return `<circle cx="74" cy="140" r="6" fill="${c}"/><circle cx="126" cy="150" r="7" fill="${c}"/><circle cx="112" cy="132" r="4" fill="${c}"/><circle cx="84" cy="170" r="4" fill="${c}"/><circle cx="134" cy="178" r="5" fill="${c}"/>`;
  }

  function head(d, mood) {
    const fluff = d.fluffy ? `<circle cx="88" cy="48" r="11" fill="${d.fur}"/><circle cx="100" cy="43" r="12" fill="${d.fur}"/><circle cx="112" cy="48" r="11" fill="${d.fur}"/>` : '';
    const mask = d.mask ? `<path d="M100 58 Q76 60 70 82 Q66 108 100 118 Q134 108 130 82 Q124 60 100 58 Z" fill="${d.belly}"/>
         <path d="M93 44 L100 72 L107 44 Z" fill="${d.fur}"/>
         <path d="M78 64 Q84 60 90 66" stroke="${d.fur}" stroke-width="6" fill="none" stroke-linecap="round"/>
         <path d="M122 64 Q116 60 110 66" stroke="${d.fur}" stroke-width="6" fill="none" stroke-linecap="round"/>` : '';
    const patch = d.patch ? `<ellipse cx="117" cy="78" rx="15" ry="14" fill="${d.patch}"/>` : '';
    const hs = d.spots ? `<circle cx="70" cy="70" r="5" fill="${d.spots}"/><circle cx="128" cy="96" r="4" fill="${d.spots}"/><circle cx="108" cy="56" r="3.5" fill="${d.spots}"/>` : '';
    return `${ears(d)}${fluff}
      <ellipse cx="100" cy="82" rx="43" ry="39" fill="${d.fur}"/>
      ${mask}${patch}${hs}
      <ellipse cx="100" cy="101" rx="22" ry="15" fill="${d.belly}"/>
      <ellipse cx="71" cy="98" rx="7" ry="4.5" fill="#ff8fa3" opacity=".45"/><ellipse cx="129" cy="98" rx="7" ry="4.5" fill="#ff8fa3" opacity=".45"/>
      ${eyes(d, mood)}
      <path class="nose" d="M91 93 Q100 87 109 93 Q105 101 100 101 Q95 101 91 93 Z" fill="${DARK}"/>
      <ellipse cx="97" cy="92" rx="2.5" ry="1.5" fill="#fff" opacity=".6"/>
      ${mouth(mood)}`;
  }

  function dirt(level) {
    if (level <= 0) return '';
    return `<g class="dirt" opacity="${Math.min(0.85, level).toFixed(2)}">
      <ellipse cx="78" cy="160" rx="13" ry="8" fill="#8d6e4c"/><ellipse cx="124" cy="138" rx="9" ry="6" fill="#8d6e4c"/>
      <ellipse cx="112" cy="186" rx="10" ry="5" fill="#7b5d3e"/><ellipse cx="72" cy="92" rx="7" ry="5" fill="#8d6e4c"/><circle cx="120" cy="60" r="4" fill="#8d6e4c"/>
      <path d="M150 58 q6 -8 0 -16 q-6 -8 0 -16" stroke="#9aa05a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M164 70 q6 -8 0 -16 q-6 -8 0 -16" stroke="#9aa05a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>
    </g>`;
  }

  /** Sitting dog, front view. mood: happy|ok|sad|sleep. opts.viewBox for close-ups */
  function dogSVG(d, mood, dirtLevel, opts) {
    mood = mood || 'ok'; opts = opts || {};
    const vb = opts.viewBox || '0 0 200 212';
    return `<svg class="dog mood-${mood}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="100" cy="202" rx="70" ry="8" fill="#000" opacity=".12"/>
      <g class="dog-body">
        <path class="tail" d="M138 168 Q176 160 168 118" stroke="${d.fur}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <ellipse cx="62" cy="192" rx="21" ry="11" fill="${d.fur}"/><ellipse cx="138" cy="192" rx="21" ry="11" fill="${d.fur}"/>
        <ellipse cx="100" cy="152" rx="47" ry="45" fill="${d.fur}"/>
        <ellipse cx="100" cy="162" rx="27" ry="31" fill="${d.belly}"/>
        ${spotsBody(d)}
        <g class="leg leg-l"><rect x="79" y="150" width="17" height="44" rx="8.5" fill="${d.fur}"/><ellipse cx="87.5" cy="194" rx="11" ry="7" fill="${d.belly}"/></g>
        <g class="leg leg-r"><rect x="104" y="150" width="17" height="44" rx="8.5" fill="${d.fur}"/><ellipse cx="112.5" cy="194" rx="11" ry="7" fill="${d.belly}"/></g>
        <rect x="68" y="114" width="64" height="10" rx="5" fill="${d.collar}"/>
        <circle cx="100" cy="129" r="6" fill="#f6c343" stroke="#d9a21b" stroke-width="1.5"/>
        <g class="head">${head(d, mood)}</g>
        ${dirt(dirtLevel || 0)}
      </g>
    </svg>`;
  }

  /** Lying / sleeping dog (curled on a bed). */
  function dogLieSVG(d, dirtLevel) {
    return `<svg class="dog pose-lie" viewBox="0 0 200 212" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="108" cy="204" rx="86" ry="8" fill="#000" opacity=".12"/>
      <g class="dog-body sleep-breathe">
        <path d="M168 178 Q198 196 150 204" stroke="${d.fur}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <ellipse cx="120" cy="176" rx="64" ry="29" fill="${d.fur}"/>
        ${d.spots ? `<circle cx="130" cy="164" r="6" fill="${d.spots}"/><circle cx="152" cy="178" r="5" fill="${d.spots}"/><circle cx="110" cy="160" r="4" fill="${d.spots}"/>` : ''}
        ${d.patch ? `<ellipse cx="140" cy="166" rx="18" ry="11" fill="${d.patch}" opacity=".85"/>` : ''}
        <ellipse cx="164" cy="190" rx="22" ry="12" fill="${d.fur}"/>
        <ellipse cx="60" cy="199" rx="21" ry="8" fill="${d.belly}"/><ellipse cx="88" cy="201" rx="19" ry="7" fill="${d.belly}"/>
        <g transform="translate(62 164) scale(.72) translate(-100 -86)">${head(d, 'sleep')}</g>
        ${(dirtLevel || 0) > 0 ? `<g opacity="${Math.min(.8, dirtLevel).toFixed(2)}"><ellipse cx="120" cy="176" rx="12" ry="7" fill="#8d6e4c"/><ellipse cx="150" cy="186" rx="8" ry="5" fill="#8d6e4c"/></g>` : ''}
      </g>
      <g class="zzz" font-family="system-ui,sans-serif" font-weight="800" fill="#6c7ae0">
        <text x="84" y="112" font-size="18">z</text><text x="98" y="94" font-size="24">z</text><text x="116" y="72" font-size="30">Z</text>
      </g>
    </svg>`;
  }

  /** Close-up of face pressed to the screen */
  function closeupSVG(d, mood) { return dogSVG(d, mood, 0, { viewBox: '36 18 128 118' }); }

  function cushionSVG(color) {
    color = color || '#e46f63';
    return `<svg viewBox="0 0 220 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="110" cy="54" rx="108" ry="24" fill="#000" opacity=".1"/>
      <ellipse cx="110" cy="46" rx="106" ry="30" fill="${color}"/>
      <ellipse cx="110" cy="40" rx="84" ry="19" fill="#fff" opacity=".35"/>
      <ellipse cx="110" cy="42" rx="80" ry="16" fill="${color}" opacity=".6"/>
      <path d="M30 38 Q110 22 190 38" stroke="#fff" stroke-width="3" fill="none" opacity=".4" stroke-dasharray="6 6"/>
    </svg>`;
  }

  /** type 'food'|'water', level 0..100, fresh 0..100 (water only) */
  function bowlSVG(type, level, fresh) {
    const body = type === 'food' ? '#5f8fd6' : '#e7a93c';
    const lv = Math.max(0, Math.min(100, level));
    const fillH = 14 * lv / 100;
    let content = '';
    if (lv > 1) {
      if (type === 'food') {
        content = `<ellipse cx="40" cy="${26 - fillH * 0.35}" rx="${22 + fillH * 0.4}" ry="${3 + fillH * 0.25}" fill="#8b5a2b"/>` +
          (lv > 40 ? `<circle cx="32" cy="${22 - fillH * .3}" r="3" fill="#a36b35"/><circle cx="44" cy="${21 - fillH * .3}" r="3" fill="#6f4520"/><circle cx="50" cy="${24 - fillH * .3}" r="2.5" fill="#a36b35"/>` : '');
      } else {
        const f = fresh === undefined ? 100 : fresh;
        const col = f > 50 ? '#8fd3ff' : f > 20 ? '#b9cf9a' : '#a4a36a';
        content = `<ellipse cx="40" cy="${26 - fillH * 0.35}" rx="${22 + fillH * 0.4}" ry="${3 + fillH * 0.25}" fill="${col}"/>` +
          (f > 50 ? `<ellipse cx="34" cy="${24 - fillH * .35}" rx="6" ry="1.5" fill="#fff" opacity=".7"/>` : `<circle cx="46" cy="${24 - fillH * .35}" r="1.6" fill="#6d6a3a"/><circle cx="36" cy="${25 - fillH * .35}" r="1.2" fill="#6d6a3a"/>`);
      }
    }
    return `<svg viewBox="0 0 80 46" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="40" cy="40" rx="36" ry="6" fill="#000" opacity=".12"/>
      <ellipse cx="40" cy="24" rx="32" ry="9" fill="#4a3b30" opacity=".25"/>
      ${content}
      <path d="M6 24 Q10 42 40 42 Q70 42 74 24 Q70 32 40 32 Q10 32 6 24 Z" fill="${body}"/>
      <ellipse cx="40" cy="24" rx="34" ry="9" fill="none" stroke="${body}" stroke-width="4"/>
      ${type === 'food' ? '<path d="M34 37 l6 -4 l6 4" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>' : '<path d="M36 38 q4 -6 8 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>'}
    </svg>`;
  }

  /** One open-front kennel with its dog. kennel: {dog, bowls}, opts: {sleeping, mood, num, dirtLevel} */
  const BED_COLORS = ['#e46f63', '#5f8fd6', '#48c9b0', '#f6b93b', '#a29bfe', '#ff8fab'];
  function kennelSVG(k, i, opts) {
    const d = DOGS[k.dog.d % DOGS.length];
    const bed = BED_COLORS[i % BED_COLORS.length];
    const dirty = opts.dirtLevel || 0;
    const dogInner = opts.sleeping
      ? `<svg class="dog pose-lie" x="22" y="52" width="104" height="110" viewBox="0 0 200 212">${dogLieSVG(d, 0).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`
      : `<svg class="dog mood-${opts.mood || 'ok'}" x="66" y="48" width="84" height="90" viewBox="0 0 200 212">${dogSVG(d, opts.mood, 0).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
    const bars = (x0, dir) => Array.from({ length: 4 }, (_, j) => `<rect x="${x0 + dir * j * 5}" y="${22 + j * 1.5}" width="2.4" height="${132 - j * 4}" rx="1.2" fill="#8795a1"/>`).join('');
    return `<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="200" height="170" fill="#e9d8bf"/>
      <rect x="22" y="20" width="156" height="104" fill="#f6e8d3"/>
      ${Array.from({ length: 6 }, (_, j) => `<line x1="22" y1="${36 + j * 16}" x2="178" y2="${36 + j * 16}" stroke="#ecd9bd" stroke-width="1.5"/>`).join('')}
      <path d="M22 124 H178 L200 170 H0 Z" fill="#cfa77c"/>
      <path d="M0 16 L22 24 V124 L0 170 Z" fill="#d8c3a4"/><path d="M200 16 L178 24 V124 L200 170 Z" fill="#d8c3a4"/>
      ${bars(2, 1)}${bars(195.6, -1)}
      <rect x="0" y="6" width="200" height="16" rx="3" fill="#8d6e63"/>
      <rect x="84" y="2" width="32" height="18" rx="4" fill="#fff8ee" stroke="#8d6e63" stroke-width="2"/>
      <text x="100" y="15.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="800" fill="#6d4c41">${opts.num || i + 1}</text>
      <ellipse cx="74" cy="146" rx="52" ry="14" fill="#000" opacity=".1"/>
      <ellipse cx="74" cy="142" rx="50" ry="14" fill="${bed}"/><ellipse cx="74" cy="139" rx="38" ry="8" fill="#fff" opacity=".3"/>
      ${dogInner}
      <svg x="132" y="138" width="30" height="18" viewBox="0 0 80 46">${bowlSVG('food', k.bowls.food).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
      <svg x="162" y="140" width="30" height="18" viewBox="0 0 80 46">${bowlSVG('water', k.bowls.water, 100).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
      ${dirty > 0 ? `<g opacity="${Math.min(.9, dirty).toFixed(2)}"><ellipse cx="140" cy="130" rx="7" ry="3" fill="#8d6e4c"/><ellipse cx="40" cy="160" rx="9" ry="3.5" fill="#8d6e4c"/><path d="M150 132 l10 -6 M152 136 l12 -2" stroke="#c9a15a" stroke-width="2"/><circle cx="146" cy="112" r="1.6" fill="#333"/><circle cx="152" cy="106" r="1.4" fill="#333"/></g>` : ''}
    </svg>`;
  }

  function roomSVG(hour) {
    const night = hour >= 20 || hour < 7;
    const sky = night ? '#26315e' : '#bfe6ff';
    const orb = night
      ? `<circle cx="112" cy="70" r="11" fill="#fff6c9"/><circle cx="117" cy="66" r="10" fill="${sky}"/><circle cx="70" cy="62" r="1.5" fill="#fff"/><circle cx="92" cy="96" r="1.2" fill="#fff"/><circle cx="60" cy="100" r="1.4" fill="#fff"/>`
      : `<circle cx="110" cy="68" r="11" fill="#fff6b3"/><ellipse cx="70" cy="94" rx="18" ry="7" fill="#fff"/>`;
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="400" height="300" fill="${night ? '#e9dcc9' : '#fbeedd'}"/>
      <g opacity=".5">${Array.from({ length: 20 }, (_, i) => `<circle cx="${(i % 10) * 42 + 12}" cy="${Math.floor(i / 10) * 70 + 30 + (i % 2) * 20}" r="4" fill="#f3d9b8"/>`).join('')}</g>
      <rect x="40" y="40" width="96" height="84" rx="8" fill="#b98c61"/>
      <rect x="47" y="47" width="82" height="70" rx="4" fill="${sky}"/>${orb}
      <rect x="86" y="47" width="4" height="70" fill="#b98c61"/><rect x="47" y="80" width="82" height="4" fill="#b98c61"/>
      <path d="M40 40 Q30 90 44 130 L50 130 Q40 90 52 40Z" fill="#ff9fb2"/><path d="M136 40 Q146 90 132 130 L126 130 Q136 90 124 40Z" fill="#ff9fb2"/>
      <rect x="250" y="70" width="110" height="8" rx="3" fill="#b98c61"/>
      <rect x="262" y="46" width="14" height="24" rx="2" fill="#ff7b95"/><rect x="280" y="50" width="12" height="20" rx="2" fill="#5f8fd6"/><rect x="296" y="44" width="10" height="26" rx="2" fill="#48c9b0"/>
      <path d="M322 70 q0 -18 14 -18 q14 0 14 18z" fill="#7cc766"/><rect x="330" y="58" width="12" height="12" fill="#e1705a"/>
      <g transform="translate(180 36)"><rect width="50" height="40" rx="4" fill="#fff" stroke="#e0c29c" stroke-width="3"/><circle cx="18" cy="18" r="6" fill="#d9955b"/><circle cx="32" cy="22" r="5" fill="#8e99a6"/><path d="M6 34 Q25 22 44 34" fill="#9fd98b"/></g>
      <rect y="206" width="400" height="94" fill="${night ? '#c9a27a' : '#dcb68c'}"/>
      ${Array.from({ length: 5 }, (_, i) => `<line x1="0" y1="${220 + i * 18}" x2="400" y2="${220 + i * 18}" stroke="#c4966a" stroke-width="2"/>`).join('')}
      <ellipse cx="220" cy="262" rx="160" ry="30" fill="#8fbfe0" opacity=".55"/>
      <ellipse cx="220" cy="262" rx="130" ry="21" fill="#fff" opacity=".25"/>
      ${night ? '<rect width="400" height="300" fill="#1b2350" opacity=".18"/>' : ''}
    </svg>`;
  }

  function corridorSVG() {
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="400" height="300" fill="#dfe9e3"/>
      <rect y="0" width="400" height="26" fill="#c9d8cf"/>
      ${Array.from({ length: 6 }, (_, i) => `<rect x="${i * 70 + 20}" y="6" width="40" height="10" rx="4" fill="#fffbe6"/>`).join('')}
      <rect y="230" width="400" height="70" fill="#b7c9bf"/>
      ${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 50}" y1="230" x2="${i * 50 - 20}" y2="300" stroke="#a7bbb0" stroke-width="2"/>`).join('')}
    </svg>`;
  }

  const SCENES = {
    bath: `
      <rect width="400" height="300" fill="#d7f1f6"/>
      ${Array.from({ length: 14 }, (_, i) => `<line x1="${i * 30}" y1="0" x2="${i * 30}" y2="215" stroke="#bfe3ea" stroke-width="2"/>`).join('')}
      ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${i * 30}" x2="400" y2="${i * 30}" stroke="#bfe3ea" stroke-width="2"/>`).join('')}
      <g transform="translate(300 30)"><rect x="24" y="0" width="6" height="40" fill="#9fb3bd"/><path d="M0 40 h54 l-8 14 h-38z" fill="#b8c9d1"/>
        ${[8, 18, 28, 38, 46].map(x => `<line x1="${x}" y1="58" x2="${x - 4}" y2="78" stroke="#7fd1e8" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>
      <rect y="215" width="400" height="85" fill="#aed8df"/>
      <rect x="60" y="182" width="280" height="80" rx="30" fill="#ffffff" stroke="#cfe7ec" stroke-width="4"/>
      <rect x="54" y="176" width="292" height="16" rx="8" fill="#eef8fa"/>
      <rect x="90" y="258" width="14" height="22" rx="4" fill="#d6b35a"/><rect x="296" y="258" width="14" height="22" rx="4" fill="#d6b35a"/>
      ${[[90, 170, 14], [120, 164, 10], [290, 168, 13], [318, 172, 9], [260, 162, 8], [140, 172, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#bfe8f2" stroke-width="2"/>`).join('')}
      <g transform="translate(24 232)"><ellipse cx="18" cy="10" rx="16" ry="11" fill="#ffd93d"/><circle cx="30" cy="0" r="8" fill="#ffd93d"/><path d="M36 0 l8 2 l-8 3z" fill="#ff9f43"/></g>`,
    vet: `
      <rect width="400" height="300" fill="#fdeef2"/>
      <rect y="150" width="400" height="10" fill="#f7d3dd"/>
      <g transform="translate(40 36)"><rect width="70" height="70" rx="14" fill="#fff" stroke="#f3c2cf" stroke-width="3"/>
        <rect x="27" y="12" width="16" height="46" rx="3" fill="#ff6b81"/><rect x="12" y="27" width="46" height="16" rx="3" fill="#ff6b81"/></g>
      <g transform="translate(296 40)"><rect width="72" height="110" rx="8" fill="#ffffff" stroke="#f3c2cf" stroke-width="3"/>
        <line x1="0" y1="55" x2="72" y2="55" stroke="#f3c2cf" stroke-width="3"/>
        <rect x="12" y="16" width="14" height="28" rx="3" fill="#a3d8f4"/><rect x="32" y="22" width="12" height="22" rx="3" fill="#ffd166"/><rect x="50" y="12" width="12" height="32" rx="3" fill="#b8e994"/>
        <circle cx="36" cy="82" r="4" fill="#f3c2cf"/></g>
      ${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 40}" y="220" width="40" height="80" fill="${i % 2 ? '#f1c1cf' : '#f4cad6'}"/>`).join('')}
      <rect x="70" y="236" width="260" height="18" rx="9" fill="#dfe6e9"/>
      <rect x="110" y="254" width="12" height="40" fill="#b2bec3"/><rect x="278" y="254" width="12" height="40" fill="#b2bec3"/>`,
    garden: `
      <defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#dff4ff"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#gsky)"/>
      <circle cx="330" cy="54" r="26" fill="#ffe066"/><circle cx="330" cy="54" r="36" fill="#ffe066" opacity=".3"/>
      <g fill="#fff"><ellipse cx="90" cy="50" rx="34" ry="12"/><ellipse cx="112" cy="42" rx="20" ry="12"/><ellipse cx="230" cy="70" rx="26" ry="9"/></g>
      <path d="M0 190 Q90 140 190 180 T400 170 V300 H0Z" fill="#a8dc8c"/>
      <path d="M0 215 Q120 185 240 210 T400 205 V300 H0Z" fill="#7cc766"/>
      <g stroke="#e8d3b0" stroke-width="6">${Array.from({ length: 12 }, (_, i) => `<line x1="${i * 36 + 8}" y1="178" x2="${i * 36 + 8}" y2="218"/>`).join('')}</g>
      <line x1="0" y1="188" x2="400" y2="188" stroke="#e8d3b0" stroke-width="5"/><line x1="0" y1="206" x2="400" y2="206" stroke="#e8d3b0" stroke-width="5"/>
      <rect x="44" y="120" width="16" height="100" fill="#8b5a2b"/>
      <circle cx="52" cy="110" r="36" fill="#5fb34a"/><circle cx="30" cy="128" r="22" fill="#5fb34a"/><circle cx="76" cy="126" r="24" fill="#5fb34a"/>
      <circle cx="40" cy="104" r="5" fill="#ff6b6b"/><circle cx="66" cy="118" r="5" fill="#ff6b6b"/>
      <g transform="translate(300 160)"><path d="M0 30 L40 0 L80 30 Z" fill="#e1705a"/><rect x="8" y="30" width="64" height="52" fill="#f0c27b"/>
        <path d="M28 82 v-24 a12 12 0 0 1 24 0 v24z" fill="#5a3b24"/></g>
      <rect y="250" width="400" height="50" fill="#6bbd55"/>
      ${[[110, 262, '#ff8fab'], [150, 280, '#ffd166'], [250, 270, '#c77dff'], [280, 288, '#ff8fab'], [30, 276, '#ffd166'], [360, 272, '#c77dff']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle r="4" fill="${c}"/><circle r="1.6" fill="#fff"/></g>`).join('')}`
  };

  function sceneSVG(room) {
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${SCENES[room] || SCENES.bath}</svg>`;
  }


  /** Big paw close-up for nail trimming. lens: 4 values 0..1 (1 = long) */
  function pawSVG(d, lens) {
    const toes = [[58, 110], [100, 90], [142, 90], [184, 110]];
    const nails = toes.map(([x, y], i) => {
      const L = 10 + 34 * Math.max(0, Math.min(1, lens[i]));
      const base = y - 18;
      const cut = lens[i] <= 0.05;
      return `<g class="nail${cut ? ' cut' : ''}" data-nail="${i}">
        <rect x="${x - 24}" y="${base - L - 22}" width="48" height="${L + 44}" fill="transparent"/>
        <path d="M${x - 9} ${base + 6} Q${x - 8} ${base - L * 0.6} ${x} ${base - L} Q${x + 8} ${base - L * 0.6} ${x + 9} ${base + 6} Z" fill="${cut ? '#d9cbb6' : '#e9dcc8'}" stroke="#7d6a52" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M${x - 3} ${base} Q${x - 2} ${base - L * 0.45} ${x} ${base - L * 0.7}" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>
        ${cut ? '' : `<path d="M${x - 12} ${base - L * 0.55} l24 0" stroke="#e17055" stroke-width="2" stroke-dasharray="3 3" opacity=".8"/>`}
      </g>`;
    }).join('');
    return `<svg viewBox="0 0 240 230" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M40 230 Q30 160 70 130 L170 130 Q210 160 200 230 Z" fill="${d.fur}"/>
      <ellipse cx="121" cy="160" rx="90" ry="56" fill="${d.fur}"/>
      ${toes.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="25" ry="27" fill="${d.fur}" stroke="rgba(0,0,0,.14)" stroke-width="2"/>`).join('')}
      ${toes.map(([x, y]) => `<ellipse cx="${x}" cy="${y + 8}" rx="11" ry="9" fill="${d.belly}" opacity=".55"/>`).join('')}
      <path d="M80 168 Q121 190 162 168" stroke="rgba(0,0,0,.12)" stroke-width="3" fill="none"/>
      ${nails}
    </svg>`;
  }

  // ====== PARK ======
  function parkBgSVG(w) {
    const sky = w === 'rain' ? ['#8e9bab', '#b9c3cc'] : w === 'snow' ? ['#c9d6e3', '#eef3f8'] : ['#7ec8f7', '#d8f1ff'];
    const g1 = w === 'snow' ? '#f4f8fb' : w === 'rain' ? '#5f9e52' : '#7cc766';
    const g2 = w === 'snow' ? '#e3ecf3' : w === 'rain' ? '#528c47' : '#6bb857';
    const hill = w === 'snow' ? '#dde7ef' : w === 'rain' ? '#6f9c68' : '#9fd98b';
    const sunOrClouds = w === 'sun'
      ? `<circle cx="330" cy="40" r="22" fill="#ffe066"/><circle cx="330" cy="40" r="32" fill="#ffe066" opacity=".3"/>
         <g fill="#fff"><ellipse cx="80" cy="40" rx="30" ry="10"/><ellipse cx="100" cy="33" rx="18" ry="10"/><ellipse cx="220" cy="58" rx="22" ry="8"/></g>`
      : `<g fill="${w === 'rain' ? '#7d8a99' : '#fff'}" opacity="${w === 'rain' ? .95 : .9}"><ellipse cx="70" cy="34" rx="44" ry="15"/><ellipse cx="110" cy="26" rx="30" ry="15"/>
         <ellipse cx="250" cy="40" rx="50" ry="16"/><ellipse cx="300" cy="30" rx="30" ry="14"/><ellipse cx="190" cy="22" rx="26" ry="10"/></g>`;
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#psky)"/>${sunOrClouds}
      <path d="M0 118 Q70 88 150 110 T300 104 T400 110 V300 H0Z" fill="${hill}"/>
      <rect y="114" width="400" height="186" fill="${g1}"/>
      ${Array.from({ length: 26 }, (_, i) => `<path d="M${(i * 53) % 400} ${130 + (i * 37) % 160} q3 -8 6 0" stroke="${g2}" stroke-width="2" fill="none"/>`).join('')}
    </svg>`;
  }
  const PUDDLES = [{ x: 50, y: 90, rx: 8, ry: 2.6 }, { x: 47, y: 74, rx: 5.5, ry: 1.9 }, { x: 47.5, y: 58, rx: 3.6, ry: 1.2 }];
  function parkPathSVG(w) {
    const col = w === 'rain' ? '#a88f6e' : w === 'snow' ? '#c9b392' : '#d9bb8b';
    const edge = w === 'snow' ? '#ffffff' : w === 'rain' ? '#8f7658' : '#c4a473';
    const pathD = 'M26 101 C30 90 44 82 44 72 C44 62 36 56 44 48 C47 44 49 41 50 39 L53 39 C54 42 55 45 54 48 C52 56 62 62 62 72 C62 84 70 92 74 101 Z';
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="${pathD}" fill="${col}" stroke="${edge}" stroke-width="${w === 'snow' ? 1.6 : 0.8}"/>
      ${w !== 'snow' ? '<g fill="#b9996b" opacity=".6"><ellipse cx="40" cy="92" rx="1.2" ry=".5"/><ellipse cx="60" cy="86" rx="1" ry=".4"/><ellipse cx="52" cy="66" rx=".8" ry=".3"/><ellipse cx="48" cy="80" rx=".9" ry=".35"/></g>' : ''}
      ${w === 'rain' ? PUDDLES.map(p => `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" fill="#9db7cc" opacity=".9"/><ellipse cx="${p.x - p.rx * .3}" cy="${p.y - p.ry * .3}" rx="${p.rx * .45}" ry="${p.ry * .3}" fill="#e8f3fb" opacity=".7"/>`).join('') : ''}
    </svg>`;
  }
  function treeSVG(w, v) {
    const leaf = w === 'snow' ? '#5c8f63' : w === 'rain' ? '#3f8a45' : (v ? '#4fa84a' : '#5fb34a');
    const cap = w === 'snow' ? `<path d="M22 34 Q50 4 78 34 Q64 26 50 30 Q36 24 22 34Z" fill="#fff"/><path d="M14 58 Q24 46 34 54 Q26 52 14 58Z M66 54 Q78 44 88 58 Q78 52 66 54Z" fill="#fff"/>` : '';
    const fruit = w === 'sun' && !v ? '<circle cx="36" cy="44" r="3.5" fill="#ff6b6b"/><circle cx="64" cy="52" r="3.5" fill="#ff6b6b"/><circle cx="52" cy="34" r="3" fill="#ff6b6b"/>' : '';
    return `<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="50" cy="126" rx="26" ry="4" fill="#000" opacity=".12"/>
      <path d="M44 126 L46 80 L54 80 L56 126 Z" fill="#8b5a2b"/>
      <circle cx="50" cy="46" r="32" fill="${leaf}"/><circle cx="26" cy="62" r="20" fill="${leaf}"/><circle cx="74" cy="62" r="20" fill="${leaf}"/>
      <circle cx="40" cy="36" r="12" fill="#fff" opacity=".12"/>${fruit}${cap}
    </svg>`;
  }
  function bushSVG(w) {
    const c = w === 'snow' ? '#5c8f63' : w === 'rain' ? '#3f8a45' : '#58ad4a';
    return `<svg viewBox="0 0 100 60" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="50" cy="57" rx="44" ry="4" fill="#000" opacity=".12"/>
      <circle cx="28" cy="36" r="20" fill="${c}"/><circle cx="52" cy="28" r="24" fill="${c}"/><circle cx="74" cy="38" r="18" fill="${c}"/>
      <rect x="10" y="36" width="80" height="20" rx="10" fill="${c}"/>
      ${w === 'snow' ? '<path d="M12 34 Q28 12 44 22 Q52 2 70 18 Q84 18 90 34 Q70 26 52 30 Q30 24 12 34Z" fill="#fff"/>' : ''}
      ${w === 'sun' ? '<circle cx="30" cy="30" r="3" fill="#ff8fab"/><circle cx="60" cy="22" r="3" fill="#fff"/><circle cx="74" cy="36" r="3" fill="#ffd166"/>' : ''}
    </svg>`;
  }
  function benchSVG(w) {
    return `<svg viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="60" cy="67" rx="54" ry="4" fill="#000" opacity=".14"/>
      <rect x="14" y="40" width="6" height="26" fill="#4a4a52"/><rect x="100" y="40" width="6" height="26" fill="#4a4a52"/>
      <rect x="6" y="8" width="108" height="9" rx="3" fill="#b5703a"/><rect x="6" y="21" width="108" height="9" rx="3" fill="#a8652f"/>
      <rect x="4" y="36" width="112" height="9" rx="3" fill="#c07a40"/>
      <rect x="14" y="14" width="5" height="26" fill="#4a4a52"/><rect x="101" y="14" width="5" height="26" fill="#4a4a52"/>
      ${w === 'snow' ? '<path d="M4 37 Q10 28 30 31 Q60 26 90 31 Q110 28 116 37 Z" fill="#fff"/><path d="M6 9 Q30 1 60 4 Q90 1 114 9 Z" fill="#fff"/>' : ''}
      ${w === 'rain' ? '<ellipse cx="40" cy="37" rx="10" ry="1.4" fill="#cfe3f1" opacity=".8"/><ellipse cx="80" cy="37" rx="8" ry="1.2" fill="#cfe3f1" opacity=".8"/>' : ''}
    </svg>`;
  }
  function flowersSVG(w) {
    if (w === 'snow') return `<svg viewBox="0 0 40 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="20" cy="15" rx="18" ry="5" fill="#fff"/><path d="M10 14 l0 -6 M20 14 l0 -8 M30 14 l0 -5" stroke="#6b8f5e" stroke-width="1.6"/></svg>`;
    const cs = ['#ff8fab', '#ffd166', '#c77dff', '#ff6b6b', '#ffffff'];
    return `<svg viewBox="0 0 40 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${[[6, 10], [14, 6], [22, 11], [30, 7], [36, 12]].map(([x, y], i) => `<path d="M${x} 20 L${x} ${y + 2}" stroke="#4f9a44" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="3.2" fill="${cs[i % cs.length]}"/><circle cx="${x}" cy="${y}" r="1.2" fill="#fff6b3"/>`).join('')}
    </svg>`;
  }
  function lampSVG(w) {
    return `<svg viewBox="0 0 20 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="8.5" y="18" width="3" height="80" fill="#3d4450"/><rect x="5" y="94" width="10" height="5" rx="2" fill="#3d4450"/>
      <path d="M3 18 L10 6 L17 18 Z" fill="#3d4450"/><rect x="5" y="16" width="10" height="6" rx="2" fill="${w === 'sun' ? '#fff6c9' : '#ffe38a'}"/>
      ${w === 'snow' ? '<path d="M2 8 Q10 0 18 8 Q10 6 2 8Z" fill="#fff"/>' : ''}
    </svg>`;
  }
  function ownerSVG(w) {
    const boot = w === 'rain' ? '#f6c343' : w === 'snow' ? '#8d5a3b' : '#ffffff';
    return `<svg viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="60" cy="66" rx="52" ry="5" fill="#000" opacity=".15"/>
      <rect x="22" y="0" width="28" height="44" rx="6" fill="#3f5a8a"/><rect x="70" y="0" width="28" height="44" rx="6" fill="#3f5a8a"/>
      <path d="M16 42 h40 q10 0 10 12 v6 q0 6 -6 6 h-48 q-6 0 -6 -6 v-6 q0 -12 10 -12z" fill="${boot}" stroke="#6b7280" stroke-width="2"/>
      <path d="M64 42 h40 q10 0 10 12 v6 q0 6 -6 6 h-48 q-6 0 -6 -6 v-6 q0 -12 10 -12z" fill="${boot}" stroke="#6b7280" stroke-width="2"/>
      <rect x="14" y="58" width="44" height="4" fill="#e74c3c" opacity=".8"/><rect x="62" y="58" width="44" height="4" fill="#e74c3c" opacity=".8"/>
    </svg>`;
  }

  window.ART = { DOGS, dogSVG, dogLieSVG, closeupSVG, cushionSVG, bowlSVG, kennelSVG, roomSVG, corridorSVG, sceneSVG, pawSVG, parkBgSVG, parkPathSVG, treeSVG, bushSVG, benchSVG, flowersSVG, lampSVG, ownerSVG, PUDDLES };
})();
