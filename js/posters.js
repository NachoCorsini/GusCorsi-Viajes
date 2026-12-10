/* =====================================================================
   PÓSTERS ILUSTRADOS
   Genera una ilustración SVG estilo "afiche de viaje" para cada destino,
   con capas (data-depth) que se mueven en paralaje 3D.
   Si el destino tiene `imagen`, se usa la foto en su lugar.
   ===================================================================== */
(function () {
  let uidCounter = 0;

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hexToRgb(h) {
    const n = parseInt(h.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }
  function toHex(rgbStr) {
    const m = rgbStr.match(/\d+/g).map(Number);
    return '#' + m.map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  const mixH = (a, b, t) => toHex(mix(a, b, t));

  // Cordillera: devuelve un path cerrado hacia abajo
  function ridge(r, base, amp, n, sharp = 0.5) {
    let d = `M -20 520 L -20 ${base}`;
    const step = 440 / n;
    for (let i = 0; i <= n; i++) {
      const x = -20 + i * step;
      const peak = base - amp * (0.35 + r() * 0.65);
      const valley = base - amp * r() * (1 - sharp) * 0.6;
      d += ` L ${(x + step * 0.5).toFixed(1)} ${peak.toFixed(1)} L ${(x + step).toFixed(1)} ${valley.toFixed(1)}`;
    }
    return d + ' L 420 520 Z';
  }
  // Colinas suaves
  function hills(r, base, amp, n) {
    let d = `M -20 520 L -20 ${base}`;
    const step = 440 / n;
    for (let i = 0; i < n; i++) {
      const x = -20 + i * step;
      const y = base - amp * (0.3 + r() * 0.7);
      d += ` Q ${(x + step * 0.5).toFixed(1)} ${(y - amp * 0.3).toFixed(1)} ${(x + step).toFixed(1)} ${(base - amp * r() * 0.3).toFixed(1)}`;
    }
    return d + ' L 420 520 Z';
  }
  const layer = (depth, inner) => `<g class="layer" data-depth="${depth}">${inner}</g>`;

  function clouds(r, n, yMin, yMax, color, op = 0.5) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = r() * 400, y = yMin + r() * (yMax - yMin), w = 40 + r() * 70;
      s += `<g opacity="${op}" fill="${color}"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.16}"/><ellipse cx="${x + w * 0.25}" cy="${y - w * 0.1}" rx="${w * 0.45}" ry="${w * 0.17}"/></g>`;
    }
    return s;
  }

  function palm(x, y, h, color, flip = 1) {
    const tx = x + 40 * flip, ty = y - h;
    let s = `<path d="M ${x} ${y} Q ${x + 8 * flip} ${y - h * 0.6} ${tx} ${ty}" stroke="${color}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    const fr = [[-80, 20], [-60, -15], [-20, -35], [30, -30], [70, -5], [85, 30], [-90, 50], [60, 55]];
    fr.forEach(([dx, dy]) => {
      s += `<path d="M ${tx} ${ty} Q ${tx + dx * 0.5} ${ty + dy - 25} ${tx + dx} ${ty + dy + 18}" stroke="${color}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    });
    return s + `<circle cx="${tx}" cy="${ty + 4}" r="7" fill="${color}"/>`;
  }

  function scene(d, id, r) {
    const [c1, c2, c3] = d.colores;
    const dark = mixH(c1, '#000000', 0.55);
    let sun = { x: 270, y: 200, r: 46 };
    let body = '';

    switch (d.escena) {
      case 'montana': {
        sun = { x: 285, y: 175, r: 40 };
        const far = ridge(r, 250, 120, 5, 0.8);
        body += layer(0.35, `<path d="${far}" fill="${mix(c1, c2, 0.45)}"/>` +
          `<path d="${far}" fill="url(#snow-${id})" opacity=".9"/>`);
        body += layer(0.6, `<path d="${ridge(r, 330, 110, 4, 0.6)}" fill="${mix(c1, dark, 0.3)}"/>`);
        // lago
        let shimmer = '';
        for (let i = 0; i < 9; i++) {
          const y = 395 + i * 11, w = 30 + r() * 90, x = 150 + r() * 160;
          shimmer += `<rect x="${x}" y="${y}" width="${w}" height="2" rx="1" fill="${c3}" opacity="${0.5 - i * 0.04}"/>`;
        }
        body += layer(0.8, `<rect x="-20" y="385" width="440" height="140" fill="url(#water-${id})"/>${shimmer}`);
        // pinos
        let pines = '';
        for (let i = 0; i < 14; i++) {
          const side = i < 7 ? r() * 120 - 20 : 300 + r() * 120;
          const h = 70 + r() * 70, base = 500;
          pines += `<path d="M ${side} ${base - h} L ${side + h * 0.22} ${base} L ${side - h * 0.22} ${base} Z" fill="${dark}"/>`;
        }
        body += layer(1.3, pines);
        break;
      }
      case 'cataratas': {
        sun = { x: 200, y: 120, r: 38 };
        body += layer(0.3, `<path d="${hills(r, 250, 60, 6)}" fill="${mix(c1, c2, 0.5)}"/>`);
        // acantilado en herradura
        const cliff = `M -20 520 L -20 270 Q 60 250 120 280 L 120 420 L 280 420 L 280 280 Q 340 250 420 270 L 420 520 Z`;
        let falls = '';
        for (let i = 0; i < 26; i++) {
          const x = 122 + i * 6 + r() * 3;
          falls += `<rect x="${x}" y="${282 + r() * 8}" width="${2 + r() * 3}" height="${120 + r() * 30}" fill="#ffffff" opacity="${0.45 + r() * 0.5}"/>`;
        }
        body += layer(0.65, `<path d="${cliff}" fill="${mix(c1, dark, 0.35)}"/>` +
          `<rect x="118" y="278" width="164" height="10" rx="5" fill="${mix(c2, '#ffffff', 0.3)}"/>` + falls +
          `<ellipse cx="200" cy="430" rx="140" ry="34" fill="#ffffff" opacity=".55" filter="url(#blur-${id})"/>`);
        // hojas de selva
        let leaves = '';
        for (let i = 0; i < 16; i++) {
          const left = i % 2 === 0;
          const x = left ? -10 + r() * 80 : 330 + r() * 80;
          const y = 360 + r() * 160;
          const rot = (left ? -40 : 40) + r() * 40 - 20;
          leaves += `<ellipse cx="${x}" cy="${y}" rx="${40 + r() * 30}" ry="${12 + r() * 8}" fill="${i % 3 ? dark : mix(c1, c2, 0.2)}" transform="rotate(${rot} ${x} ${y})"/>`;
        }
        body += layer(1.3, leaves);
        break;
      }
      case 'glaciar': {
        sun = { x: 110, y: 160, r: 34 };
        body += layer(0.3, `<path d="${ridge(r, 250, 130, 5, 0.85)}" fill="${mix(c1, c2, 0.35)}"/>` +
          `<path d="${ridge(r, 250, 130, 5, 0.85)}" fill="url(#snow-${id})" opacity=".8"/>`);
        // pared de hielo
        let top = 'M -20 400 L -20 320';
        for (let x = -20; x <= 420; x += 14) top += ` L ${x} ${300 + r() * 26}`;
        top += ' L 420 400 Z';
        let cracks = '';
        for (let i = 0; i < 22; i++) {
          const x = r() * 400;
          cracks += `<path d="M ${x} ${310 + r() * 15} L ${x + r() * 6 - 3} 400" stroke="${mix(c2, c1, 0.4)}" stroke-width="${1 + r() * 2}" opacity=".7"/>`;
        }
        body += layer(0.6, `<path d="${top}" fill="url(#ice-${id})"/>${cracks}`);
        // agua y témpanos
        let floes = '';
        for (let i = 0; i < 10; i++) {
          const x = r() * 400, y = 420 + r() * 70, w = 10 + r() * 28;
          floes += `<path d="M ${x} ${y} l ${w * 0.3} ${-w * 0.4} l ${w * 0.5} ${w * 0.1} l ${w * 0.2} ${w * 0.3} Z" fill="#f2fbff" opacity=".9"/>`;
        }
        body += layer(1.1, `<rect x="-20" y="398" width="440" height="130" fill="${mix(c1, '#0a3b66', 0.4)}"/>${floes}`);
        break;
      }
      case 'cerros': {
        sun = { x: 300, y: 150, r: 42 };
        const tones = ['#7a3b6e', '#c4466a', '#e5794b', '#f2b45a', '#8aa05a', '#5b3a5e'];
        let stripes = '';
        tones.forEach((t, i) => {
          stripes += `<path d="${hills(r, 250 + i * 28, 70 - i * 6, 4)}" fill="${mixH(t, c1, 0.15)}"/>`;
        });
        body += layer(0.45, stripes);
        // cardones
        let cact = '';
        for (let i = 0; i < 6; i++) {
          const x = 20 + r() * 360, h = 60 + r() * 80, b = 520;
          cact += `<g fill="${dark}"><rect x="${x}" y="${b - h}" width="12" height="${h}" rx="6"/>` +
            `<path d="M ${x} ${b - h * 0.5} h -14 v -${h * 0.3} a 5 5 0 0 1 10 0 v ${h * 0.2} h 4 Z"/>` +
            `<path d="M ${x + 12} ${b - h * 0.6} h 14 v -${h * 0.25} a 5 5 0 0 0 -10 0 v ${h * 0.15} h -4 Z"/></g>`;
        }
        body += layer(1.2, `<path d="${hills(r, 470, 30, 3)}" fill="${mix(c1, dark, 0.5)}"/>${cact}`);
        break;
      }
      case 'playa': {
        sun = { x: 200, y: 265, r: 62 };
        let waves = '';
        for (let i = 0; i < 10; i++) {
          const y = 315 + i * 12;
          waves += `<path d="M -20 ${y} q 25 -6 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0" stroke="#ffffff" stroke-width="1.5" fill="none" opacity="${0.35 - i * 0.025}"/>`;
        }
        body += layer(0.5, `<rect x="-20" y="300" width="440" height="230" fill="url(#water-${id})"/>` +
          `<rect x="150" y="300" width="100" height="120" fill="${c3}" opacity=".18" filter="url(#blur-${id})"/>${waves}`);
        body += layer(0.9, `<path d="M -20 520 L -20 440 Q 140 400 420 455 L 420 520 Z" fill="${mixH(c3, '#e8b27a', 0.5)}"/>`);
        body += layer(1.35, palm(30, 520, 230, dark, 1) + palm(390, 520, 170, dark, -1));
        break;
      }
      case 'ruinas': {
        sun = { x: 90, y: 150, r: 36 };
        body += layer(0.3, `<path d="${ridge(r, 280, 120, 5, 0.6)}" fill="${mix(c1, c2, 0.4)}"/>`);
        // Huayna Picchu
        const peak = `M 150 520 L 150 360 Q 220 300 250 180 Q 262 140 280 150 Q 300 170 320 260 Q 345 330 420 360 L 420 520 Z`;
        body += layer(0.55, `<path d="${peak}" fill="${mix(c1, dark, 0.3)}"/>` + clouds(r, 3, 280, 340, '#ffffff', 0.35));
        // terrazas
        let terr = '';
        for (let i = 0; i < 8; i++) {
          const y = 380 + i * 18;
          terr += `<path d="M -20 ${y} L ${180 + i * 16} ${y} L ${190 + i * 16} ${y + 18} L -20 ${y + 18} Z" fill="${mix(c1, '#3d6b3a', 0.5 - i * 0.03)}"/>` +
            `<rect x="-20" y="${y}" width="${200 + i * 16}" height="3" fill="${mix(c3, '#ffffff', 0.3)}" opacity=".35"/>`;
        }
        // muros de piedra
        let walls = '';
        for (let i = 0; i < 5; i++) {
          const x = 30 + i * 30, y = 360 - i * 4;
          walls += `<rect x="${x}" y="${y}" width="22" height="18" fill="${mixH(c3, '#8a7a6a', 0.6)}"/><path d="M ${x - 2} ${y} L ${x + 11} ${y - 10} L ${x + 24} ${y} Z" fill="${dark}"/>`;
        }
        body += layer(1.0, terr + walls);
        break;
      }
      case 'ciudad': {
        sun = { x: 300, y: 190, r: 44 };
        body += layer(0.3, clouds(r, 4, 120, 260, '#ffffff', 0.25));
        // edificios
        let b = '';
        let x = -20;
        while (x < 420) {
          const w = 24 + r() * 40, h = 60 + r() * 120;
          b += `<rect x="${x}" y="${430 - h}" width="${w}" height="${h + 100}" fill="${mix(c1, dark, 0.2)}"/>`;
          for (let wy = 440 - h; wy < 420; wy += 14) {
            for (let wx = x + 5; wx < x + w - 6; wx += 10) {
              if (r() > 0.55) b += `<rect x="${wx}" y="${wy}" width="4" height="6" fill="${c3}" opacity="${0.5 + r() * 0.5}"/>`;
            }
          }
          x += w + 2;
        }
        // cúpula
        b += `<path d="M 260 330 a 40 40 0 0 1 80 0 Z" fill="${mix(c1, dark, 0.3)}"/><rect x="256" y="328" width="88" height="110" fill="${mix(c1, dark, 0.3)}"/><rect x="297" y="272" width="6" height="22" fill="${mix(c1, dark, 0.3)}"/>`;
        body += layer(0.6, b);
        // torre
        const cx = 120;
        const tower = `M ${cx - 46} 460 L ${cx - 9} 250 L ${cx - 4} 190 L ${cx} 140 L ${cx + 4} 190 L ${cx + 9} 250 L ${cx + 46} 460 L ${cx + 26} 460 Q ${cx} 400 ${cx - 26} 460 Z`;
        body += layer(0.95, `<path d="${tower}" fill="${dark}"/><rect x="${cx - 26}" y="340" width="52" height="7" fill="${dark}"/><rect x="${cx - 15}" y="250" width="30" height="6" fill="${dark}"/>` +
          `<rect x="-20" y="455" width="440" height="80" fill="${mix(c1, '#0a1535', 0.5)}"/>` +
          `<rect x="60" y="462" width="120" height="2" fill="${c3}" opacity=".5"/><rect x="250" y="472" width="90" height="2" fill="${c3}" opacity=".4"/>`);
        break;
      }
      default:
        body += layer(0.5, `<path d="${hills(r, 360, 80, 5)}" fill="${mix(c1, dark, 0.3)}"/>`);
    }
    return { sun, body };
  }

  function poster(d) {
    if (d.imagen) {
      return `<div class="poster poster--img"><img class="layer" data-depth="0.4" src="${d.imagen}" alt="${d.nombre}" loading="lazy"/></div>`;
    }
    const id = `p${++uidCounter}`;
    const r = rng(hashStr(d.id));
    const [c1, c2, c3] = d.colores;
    const { sun, body } = scene(d, id, r);

    let stars = '';
    for (let i = 0; i < 26; i++) {
      stars += `<circle cx="${(r() * 400).toFixed(1)}" cy="${(r() * 180).toFixed(1)}" r="${(r() * 1.3 + 0.3).toFixed(2)}" fill="#fff" opacity="${(r() * 0.6 + 0.2).toFixed(2)}"/>`;
    }

    return `<div class="poster"><svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".75" stop-color="${c2}"/><stop offset="1" stop-color="${mixH(c2, c3, 0.4)}"/></linearGradient>
        <radialGradient id="glow-${id}"><stop offset="0" stop-color="${c3}" stop-opacity=".9"/><stop offset=".4" stop-color="${c3}" stop-opacity=".25"/><stop offset="1" stop-color="${c3}" stop-opacity="0"/></radialGradient>
        <linearGradient id="water-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mixH(c2, c1, 0.3)}"/><stop offset="1" stop-color="${mixH(c1, '#000000', 0.4)}"/></linearGradient>
        <linearGradient id="snow-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".28" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
        <linearGradient id="ice-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fdff"/><stop offset=".5" stop-color="${mixH(c2, '#ffffff', 0.3)}"/><stop offset="1" stop-color="${mixH(c2, c1, 0.5)}"/></linearGradient>
        <linearGradient id="shade-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#04060f" stop-opacity=".85"/></linearGradient>
        <filter id="blur-${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>
      </defs>
      <rect x="-40" y="-40" width="480" height="580" fill="url(#sky-${id})"/>
      ${layer(0.1, stars)}
      ${layer(0.2, `<circle cx="${sun.x}" cy="${sun.y}" r="${sun.r * 3}" fill="url(#glow-${id})"/><circle cx="${sun.x}" cy="${sun.y}" r="${sun.r}" fill="${c3}"/>`)}
      ${body}
      <rect x="-40" y="-40" width="480" height="580" fill="url(#shade-${id})" pointer-events="none"/>
    </svg></div>`;
  }

  window.Posters = { poster };
})();
