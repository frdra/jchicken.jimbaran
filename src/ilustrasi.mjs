// Ilustrasi ayam goreng (SVG) digambar lewat kode, dengan acak ber-seed agar hasilnya selalu sama.
const acak = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const f = (n) => n.toFixed(1);

function gumpal(cx, cy, rx, ry, r, { putar = 0, lekuk = 26, kasar = 0.07, lancip = 0 } = {}) {
  const c = Math.cos(putar), s = Math.sin(putar);
  const titik = Array.from({ length: lekuk }, (_, i) => {
    const a = (i / lekuk) * Math.PI * 2;
    const k = 1 + (r() - 0.5) * 2 * kasar;
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k * (1 - lancip * (Math.cos(a) + 1) / 2);
    return [cx + x * c - y * s, cy + x * s + y * c];
  });
  let d = `M${f(titik[0][0])} ${f(titik[0][1])}`;
  titik.forEach((p, i) => {
    const q = titik[(i + 1) % lekuk];
    const jarak = Math.hypot(q[0] - p[0], q[1] - p[1]) * (0.52 + r() * 0.12);
    d += `A${f(jarak)} ${f(jarak)} 0 0 1 ${f(q[0])} ${f(q[1])}`;
  });
  return d + 'Z';
}

function potong(id, cx, cy, rx, ry, seed, opsi = {}) {
  const r = acak(seed);
  const { putar = 0, tulang = false, lancip = 0, sambal = false } = opsi;
  const c = Math.cos(putar), s = Math.sin(putar);
  const di = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  let out = '';
  if (tulang) {
    const [x1, y1] = di(rx * 0.7, 0), [x2, y2] = di(rx * 1.42, 0);
    const [a, b] = di(rx * 1.5, -ry * 0.13), [e, g] = di(rx * 1.5, ry * 0.13);
    out += `<g fill="#fff3dc" stroke="#fff3dc"><path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke-width="${f(ry * 0.26)}"/><circle cx="${f(a)}" cy="${f(b)}" r="${f(ry * 0.17)}"/><circle cx="${f(e)}" cy="${f(g)}" r="${f(ry * 0.17)}"/></g>`;
  }
  const badan = gumpal(cx, cy, rx, ry, r, { putar, lancip });
  out += `<clipPath id="${id}"><path d="${badan}"/></clipPath><path d="${badan}" fill="#d98324" stroke="#a8560f" stroke-width="4"/><g clip-path="url(#${id})">`;
  out += `<path d="${gumpal(cx - rx * 0.08, cy - ry * 0.16, rx * 0.93, ry * 0.88, r, { putar, lancip })}" fill="#eda63d"/>`;
  const warna = sambal ? ['#f8c766', '#c9661b', '#d6362f', '#4f9a3c', '#f8c766', '#d6362f'] : ['#f8c766', '#c9701b', '#f8c766', '#fbd98a'];
  const n = Math.round((rx * ry) / 150);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, k = Math.sqrt(r()) * 0.92;
    const [x, y] = di(Math.cos(a) * rx * k, Math.sin(a) * ry * k);
    const b = 2.5 + r() * 5;
    out += `<path d="${gumpal(x, y, b * 1.5, b * 0.75, r, { putar: r() * 3, lekuk: 6, kasar: 0.2 })}" fill="${warna[Math.floor(r() * warna.length)]}"/>`;
  }
  return out + '</g>';
}

export function ayamUtuh() {
  return `<svg viewBox="0 0 640 500" role="img" aria-label="Ilustrasi ayam goreng utuh di atas piring">
<ellipse cx="320" cy="408" rx="300" ry="62" fill="#a92c5c"/><ellipse cx="320" cy="390" rx="300" ry="62" fill="#fff"/><ellipse cx="320" cy="384" rx="232" ry="42" fill="#f6dfe7"/>
${potong('a2', 316, 232, 176, 132, 9, { sambal: true })}
${potong('a4', 432, 212, 78, 46, 51, { putar: 0.95, lancip: 0.35, sambal: true })}
${potong('a1', 196, 306, 104, 72, 71, { putar: 2.72, tulang: true, lancip: 0.55 })}
${potong('a3', 426, 322, 108, 74, 33, { putar: 0.3, tulang: true, lancip: 0.55, sambal: true })}
</svg>`;
}

export function kotakRamai() {
  return `<svg viewBox="0 0 520 330" role="img" aria-label="Ilustrasi kotak berisi potongan ayam goreng">
${potong('k1', 150, 118, 74, 48, 17, { putar: -2.2, tulang: true, lancip: 0.45 })}
${potong('k2', 372, 112, 74, 48, 29, { putar: -0.9, tulang: true, lancip: 0.45, sambal: true })}
${potong('k3', 258, 130, 104, 76, 41)}
${potong('k4', 136, 176, 82, 56, 63, { sambal: true })}
${potong('k5', 378, 178, 88, 58, 87)}
<path d="M40 176H480L446 316H74Z" fill="#fff"/><path d="M40 176H480L474 200H46Z" fill="#f2a35e"/>
<path d="M190 236h140v36H206l-16 16z" fill="#2f4c9a"/><text x="260" y="262" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="800" font-size="21" fill="#fff">rame-rame</text>
</svg>`;
}
