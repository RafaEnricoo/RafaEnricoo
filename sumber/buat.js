// Membuat semua SVG di aset/ dari data publik GitHub. Jalankan: node sumber/buat.js [username]
const { writeFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');
const BAHASA = require('./bahasa.json');
const PROFIL = require('./profil.json');
const { alat: KATALOG, tautan: TAUTAN } = require('./alat.json');
const { pindai } = require('./pindai.js');

const nama = process.argv[2] || 'RafaEnricoo';
const aset = join(__dirname, '..', 'aset');
const TAU = Math.PI * 2;
const f = (n) => +n.toFixed(1);
const aman = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const bahasa = (b) => BAHASA[b] ?? { warna: '#8b949e', ikon: null };
const W = { dasar: '#0b0f15', garis: '#222b37', teks: '#e6edf3', redup: '#8b98a9', aksen: '#58b4ff' };
const GAYA = `.m{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace}.s{font-family:-apple-system,"Segoe UI",Helvetica,Arial,sans-serif}`;

function acak(bibit) { let a = bibit; return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; }
const ulang = (d, m = 0) => `dur="${d}s" begin="${f(m)}s" repeatCount="indefinite"`;
/** Cahaya kecil yang menyusuri garis tepi kartu. */
const tepi = (w, h, warna, lama, mulai) => [[9, 0.35], [4, 0.9]].map(([l, k]) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="9.500" fill="none" stroke="${warna}" stroke-opacity="${k}" stroke-width="1.200" pathLength="100" stroke-dasharray="${l} ${100 - l}"><animate attributeName="stroke-dashoffset" ${ulang(lama, mulai)} from="${l}" to="${l - 100}"/></rect>`).join('');
/** Bintang redup di latar kartu; polanya tetap untuk tiap label supaya tidak berubah setiap malam. */
function langit(w, h, label) {
  const r = acak([...label.slice(0, 12)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 99991); for (let i = 0; i < 5; i++) r();
  return `<g fill="#c9d6e6">${Array.from({ length: Math.round((w * h) / 4200) }, (_, i) => { const k = (0.18 + r() * 0.3).toFixed(2); const isi = `cx="${f(6 + r() * (w - 12))}" cy="${f(6 + r() * (h - 12))}" r="${(0.5 + r() * 0.55).toFixed(2)}" opacity="${k}"`;
    return i % 3 ? `<circle ${isi}/>` : `<circle ${isi}><animate attributeName="opacity" ${ulang(f(3 + r() * 4), -r() * 6)} values="${k};.85;${k}"/></circle>`; }).join('')}</g>`;
}
const bingkai = (w, h, label, isi, defs = '', cahaya = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${aman(label)}">
<defs><clipPath id="p"><rect width="${w}" height="${h}" rx="10"/></clipPath>${defs}</defs>
<style>${GAYA}</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="9.500" fill="${W.dasar}" stroke="${W.garis}"/><g clip-path="url(#p)">
${cahaya ? langit(w, h, label) : ''}${isi}</g>${cahaya}</svg>
`;
function logo(b, ukuran) {
  const { ikon, warna } = bahasa(b);
  return ikon ? `<path fill="${warna}" transform="translate(${f(-ukuran / 2)} ${f(-ukuran / 2)}) scale(${(ukuran / 24).toFixed(3)})" d="${ikon}"/>`
    : `<text class="s" text-anchor="middle" y="${f(ukuran * 0.34)}" font-size="${f(ukuran * 0.95)}" font-weight="700" fill="${warna}">${aman(b.slice(0, 2))}</text>`;
}
const pecah = (teks, maks) => teks.split(' ').reduce((b, k) => { if (`${b.at(-1)} ${k}`.length > maks) b.push(k); else b[b.length - 1] = `${b.at(-1)} ${k}`.trim(); return b; }, ['']);
const kepala = (x, y, s) => `<text class="m" x="${x}" y="${y}" font-size="12" font-weight="600" letter-spacing="1.200" fill="${W.aksen}">${s}</text>`;
const busur = (r, pola, lama, balik, tebal = 1.2, k = 0.8) => `<circle r="${r}" fill="none" stroke="${W.aksen}" stroke-opacity="${k}" stroke-width="${tebal}" pathLength="100" stroke-dasharray="${pola}"><animateTransform attributeName="transform" type="rotate" ${ulang(lama)} from="${balik ? 360 : 0}" to="${balik ? 0 : 360}"/></circle>`;
const lingkarFoto = (foto, r) => `<circle r="${r + 4}" fill="${W.dasar}" stroke="${W.garis}"/><image href="${foto}" x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" clip-path="url(#mata)"/>${busur(r + 4, '22 28 22 28', 14, false, 1.4)}${busur(r + 9, '.4 1.600', 60, true, 2.5, 0.35)}${busur(r + 14, '10 40 6 44', 20, true, 1, 0.6)}`;

/** Bola kerangka garis yang berputar pelan. */
function bolaGaris(r, warna, lama) {
  const M = 24; const bujur = [0, 1, 2, 3].map((k) => { const v = Array.from({ length: M + 1 }, (_, i) => f(Math.abs(Math.cos((k / 4 + i / M) * Math.PI)) * r)); return `<ellipse rx="${v[0]}" ry="${r}"><animate attributeName="rx" dur="${lama}s" repeatCount="indefinite" values="${v.join(';')}"/></ellipse>`; }).join('');
  const lintang = [-0.6, 0, 0.6].map((y) => `<path d="M${f(-r * Math.sqrt(1 - y * y))} ${f(y * r)}H${f(r * Math.sqrt(1 - y * y))}"/>`).join('');
  return `<g fill="none" stroke="${warna}" transform="rotate(-18)"><circle r="${r}" stroke-width="1.300"/><g stroke-width=".8" stroke-opacity=".5">${bujur}${lintang}</g></g><circle r="1.900" fill="${W.teks}"><animateMotion ${ulang(7)} path="M${-r - 7} 3A${r + 7} 6 -18 0 0 ${r + 7} -3A${r + 7} 6 -18 0 0 ${-r - 7} 3"/><animate attributeName="opacity" calcMode="discrete" ${ulang(7)} values="1;.15" keyTimes="0;.5"/></circle>`;
}

/** Planet mengelilingi matahari. Titik orbit dibagi rata menurut panjang lintasan supaya jejaknya tepat menempel. */
function tataSurya(planet, terbaru, foto) {
  const [L, H, CX, CY] = [864, 500, 432, 252]; const N = 48; const miring = -0.09; const derajat = f((miring * 360) / TAU);
  const orbit = planet.map((p, i) => {
    const rx = 112 + i * 39.500; const ry = rx * 0.42; const lama = Math.round(24 * (rx / 112) ** 1.2);
    const M = 2400; const s = [0]; for (let k = 1; k <= M; k++) { const [a, b] = [((k - 1) / M) * TAU, (k / M) * TAU]; s.push(s[k - 1] + Math.hypot((Math.cos(b) - Math.cos(a)) * rx, (Math.sin(b) - Math.sin(a)) * ry)); }
    let j = 0; const sudut = Array.from({ length: N + 1 }, (_, k) => { while (j < M && s[j] < (s[M] * k) / N - 1e-6) j++; return (j / M) * TAU; });
    return { ...p, rx, ry, lama, sudut, mulai: -f(((i * 0.382 + 0.09) % 1) * lama), r: 9.5 + Math.sqrt(p.jumlah) * 2.3 };
  });
  const titik = (o, k) => { const a = o.sudut[k]; const [x, y] = [Math.cos(a) * o.rx, Math.sin(a) * o.ry]; return [CX + x * Math.cos(miring) - y * Math.sin(miring), CY + x * Math.sin(miring) + y * Math.cos(miring), a]; };
  const waktu = (o) => `dur="${o.lama}s" begin="${o.mulai}s" repeatCount="indefinite"`;
  const pindah = (o, t) => `<animateTransform attributeName="transform" type="translate" ${waktu(o)} values="${t.map(([x, y]) => `${f(x)} ${f(y)}`).join(';')}"/>`;
  const semuaTitik = (o) => Array.from({ length: N + 1 }, (_, k) => titik(o, k)); const awal = (t) => t[6].slice(0, 2).map(f).join(' ');

  const gambar = (o, depan) => {
    const t = semuaTitik(o); const j = o.r + 6; const e = `M${f(-j)} 0a${f(j)} ${f(j)} 0 0 1 ${f(j * 2)} 0a${f(j)} ${f(j)} 0 0 1 ${f(-j * 2)} 0`;
    const bulan = Array.from({ length: o.jumlah }, (_, i) => `<circle r="1.500" fill="${W.teks}"><animateMotion dur="14s" begin="${-f((i / o.jumlah) * 14)}s" repeatCount="indefinite" path="${e}"/></circle>`).join('');
    // Salinan belakang tampak saat planet berada di balik matahari, salinan depan saat di depannya.
    return `<g visibility="${depan ? 'visible' : 'hidden'}"><animate attributeName="visibility" calcMode="discrete" ${waktu(o)} values="${depan ? 'visible;hidden' : 'hidden;visible'}" keyTimes="0;.5"/><g transform="translate(${awal(t)})">${pindah(o, t)}<g><animateTransform attributeName="transform" type="scale" ${waktu(o)} values="${t.map(([, , a]) => (1 + 0.16 * Math.sin(a)).toFixed(3)).join(';')}"/><circle r="${f(o.r)}" fill="#111822" stroke="${o.warna}" stroke-width="1.300"/>${logo(o.nama, o.r * 1.05)}${bulan}</g></g></g>`;
  };
  // Nama planet ada di lapisan teratas, dan menghilang sebentar saat planetnya lewat di belakang matahari.
  const label = (o) => { const t = semuaTitik(o); const y = o.r * 1.16 + 25; const lebar = o.nama.length * 3.4 + 40; const jelas = t.map(([x, ty, a]) => (Math.sin(a) < 0 && Math.abs(x - CX) < lebar + 8 && Math.abs(ty + y - CY) < 54 ? 0 : 1));
    return `<g transform="translate(${awal(t)})">${pindah(o, t)}<text class="m" text-anchor="middle" y="${f(y)}" font-size="11.500" fill="${W.teks}" stroke="${W.dasar}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${jelas.includes(0) ? `<animate attributeName="opacity" ${waktu(o)} values="${jelas.join(';')}"/>` : ''}${aman(o.nama)}</text></g>`; };
  const elips = (rx, ry) => `M${f(CX + rx)} ${CY}A${f(rx)} ${f(ry)} 0 0 1 ${f(CX - rx)} ${CY}A${f(rx)} ${f(ry)} 0 0 1 ${f(CX + rx)} ${CY}`;
  const jejak = orbit.map((o) => `<path d="${elips(o.rx, o.ry)}" stroke="#2a3543"/>${[[6, 0.5], [14, 0.28]].map(([l, k]) => `<path pathLength="100" d="${elips(o.rx, o.ry)}" stroke="${o.warna}" stroke-opacity="${k}" stroke-width="1.200" stroke-dasharray="${l} ${100 - l}"><animate attributeName="stroke-dashoffset" ${waktu(o)} from="${l}" to="${l - 100}"/></path>`).join('')}`).join('');
  const lintas = [[930, 40, 640, 104], [640, -16, 300, 60], [950, 380, 560, 452]];
  const komet = terbaru.map((r, i) => { const [a, b, c, d] = lintas[i]; const s = (Math.atan2(d - b, c - a) * 360) / TAU; const w = `dur="24s" begin="${i * 8 - 21}s" repeatCount="indefinite"`;
    return `<g opacity="0"><animate attributeName="opacity" ${w} values="0;.9;.9;0;0" keyTimes="0;.08;.3;.42;1"/><animateTransform attributeName="transform" type="translate" ${w} values="${a} ${b};${c} ${d};${c} ${d}" keyTimes="0;.42;1"/><path transform="rotate(${f(s)})" d="M-70 -.5H0V.5H-70Z" fill="url(#ekor)"/><circle r="2" fill="${W.teks}"/><text class="m" x="-6" y="18" text-anchor="middle" font-size="10.500" fill="${W.redup}" stroke="${W.dasar}" stroke-width="4" paint-order="stroke">${aman(r)}</text></g>`; }).join('');
  // Garis data dari matahari ke tiap planet, dengan paket yang berjalan di sepanjang garis.
  const data = orbit.map((o, i) => { const t = semuaTitik(o); const g = (isi, atr) => `<line x1="${CX}" y1="${CY}" x2="${f(t[6][0])}" y2="${f(t[6][1])}" ${atr}><animate attributeName="x2" ${waktu(o)} values="${t.map((q) => f(q[0])).join(';')}"/><animate attributeName="y2" ${waktu(o)} values="${t.map((q) => f(q[1])).join(';')}"/>${isi}</line>`;
    return g('', `stroke="${o.warna}" stroke-opacity=".13"`) + g(`<animate attributeName="stroke-dashoffset" ${ulang(3.2, -i * 0.7)} from="4" to="-116"/>`, `stroke="${o.warna}" stroke-width="1.800" stroke-linecap="round" pathLength="100" stroke-dasharray="4 116"`); }).join('');
  const sonar = [0, 1, 2].map((i) => `<ellipse cx="${CX}" cy="${CY}" rx="44" ry="18" stroke="${W.aksen}" stroke-width="1"><animate attributeName="rx" ${ulang(9, -i * 3)} values="44;408"/><animate attributeName="ry" ${ulang(9, -i * 3)} values="18.500;171"/><animate attributeName="stroke-opacity" ${ulang(9, -i * 3)} values=".55;.12;0"/></ellipse>`).join('');
  const ukur = (() => { const [rx, ry] = [416, 175]; return `<path pathLength="360" d="${elips(rx, ry)}" stroke="#51647c" stroke-width="5" stroke-dasharray=".35 4.650"><animate attributeName="stroke-dashoffset" ${ulang(120)} from="0" to="-360"/></path><path pathLength="360" d="${elips(rx, ry)}" stroke="${W.aksen}" stroke-width="1.500" stroke-dasharray="24 336"><animate attributeName="stroke-dashoffset" ${ulang(16)} from="0" to="360"/></path>`; })();
  // Bidikan mengunci planet satu per satu, panel di kiri bawah menampilkan data planet yang sedang dibidik.
  const [D, P] = [4, orbit.length]; const giliran = (i, halus) => { const [a, b] = [i / P, (i + 1) / P]; const e = halus / (D * P); const t = [0, a, a + e, b - e, b, 1]; return `<animate attributeName="opacity" ${ulang(D * P)} values="0;0;1;1;0;0" keyTimes="${t.map((x) => x.toFixed(4)).join(';')}"/>`; };
  const bidik = orbit.map((o, i) => { const t = semuaTitik(o); const b = o.r * 1.16 + 9; const siku = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => `M${f(x * b)} ${f(y * (b - 7))}V${f(y * b)}H${f(x * (b - 7))}`).join('');
    const [a, c] = [i / P, (i + 0.16) / P]; return `<g opacity="0">${giliran(i, 0.25)}<g transform="translate(${awal(t)})">${pindah(o, t)}<path d="${siku}" fill="none" stroke="${W.aksen}" stroke-width="1.500"><animateTransform attributeName="transform" type="scale" ${ulang(D * P)} values="2.200;2.200;1;1" keyTimes="0;${a.toFixed(4)};${c.toFixed(4)};1"/></path></g></g>`; }).join('');
  const panel = orbit.map((o, i) => `<g opacity="0">${giliran(i, 0.15)}<circle cx="29" cy="${H - 66}" r="4" fill="${o.warna}"/><text class="s" x="42" y="${H - 60.5}" font-size="16" font-weight="700" fill="${W.teks}">${aman(o.nama)}</text><text class="m" x="24" y="${H - 40}" font-size="11" fill="${W.redup}">${o.jumlah} ${o.jumlah > 1 ? 'repos' : 'repo'}, latest push</text><text class="m" x="24" y="${H - 22}" font-size="11.500" fill="${W.aksen}">${aman(o.terbaru)}</text></g>`).join('');
  const r = acak(21); const bintang = Array.from({ length: 60 }, () => `<circle cx="${f(r() * L)}" cy="${f(r() * H)}" r="${f(0.4 + r() * 0.5)}" opacity="${f(0.2 + r() * 0.4)}"><animate attributeName="opacity" ${ulang(f(3 + r() * 5), -r() * 6)} values=".15;.75;.15"/></circle>`).join('');
  const isi = `<g fill="#c9d6e6">${bintang}</g><g fill="none" transform="rotate(${derajat} ${CX} ${CY})">${ukur}${jejak}${sonar}</g>${data}${komet}
${orbit.slice().reverse().map((o) => gambar(o, false)).join('\n')}
<g transform="translate(${CX} ${CY})">${lingkarFoto(foto, 31)}</g>
${orbit.map((o) => gambar(o, true)).join('\n')}
${orbit.map(label).join('')}${bidik}${panel}
${kepala(24, 34, `SOLAR SYSTEM / @${aman(nama.toUpperCase())}`)}
<text class="m" x="${L - 24}" y="${H - 20}" text-anchor="end" font-size="11" fill="${W.redup}">planets = languages, moons = repos, comets = recent pushes</text>`;
  return bingkai(L, H, `Solar system of @${nama}: ${planet.map((p) => p.nama).join(', ')} orbit around the profile photo`, isi, `<clipPath id="mata"><circle r="31"/></clipPath><linearGradient id="ekor"><stop stop-color="${W.aksen}" stop-opacity="0"/><stop offset="1" stop-color="${W.teks}"/></linearGradient>`);
}

function profil(u, kerja, foto) {
  const kalimat = [...PROFIL.kalimat, `Working on ${kerja} right now.`]; const D = 6; const total = D * kalimat.length; const C = 8.6;
  const ketik = kalimat.map((k, i) => { const n = k.length; const [a, isi, tahan] = [i * D, Math.min(2.6, n * 0.055), D - 0.7]; const w = [[0, 0]];
    for (let j = 0; j <= n; j++) w.push([a + (j / n) * isi + 0.01, j * C]); for (let j = 1; j <= 8; j++) w.push([a + tahan + j * 0.07, n * C * (1 - j / 8)]);
    const t = w.map(([x]) => (x / total).toFixed(4)).join(';'); const x = w.map(([, y]) => f(y)); const atr = `calcMode="discrete" ${ulang(total)} keyTimes="${t}"`; const aktif = [0, i / kalimat.length, (i + 1) / kalimat.length].map((q) => q.toFixed(4));
    const tampil = i === 0 ? `values="1;0" keyTimes="0;${aktif[2]}"` : i === kalimat.length - 1 ? `values="0;1" keyTimes="0;${aktif[1]}"` : `values="0;1;0" keyTimes="${aktif.join(';')}"`;
    return `<clipPath id="k${i}"><rect x="50" y="106" height="26" width="${i ? 0 : f(n * C)}"><animate attributeName="width" ${atr} values="${x.join(';')}"/></rect></clipPath><g opacity="${i ? 0 : 1}"><animate attributeName="opacity" calcMode="discrete" ${ulang(total)} ${tampil}/><text class="m" x="50" y="124" font-size="14.500" textLength="${f(n * C)}" lengthAdjust="spacingAndGlyphs" fill="#c3cedb" clip-path="url(#k${i})">${aman(k)}</text><rect x="52" y="111" width="8" height="16" fill="${W.aksen}"><animate attributeName="x" ${atr} values="${x.map((q) => f(q + 52)).join(';')}"/><animate attributeName="opacity" calcMode="discrete" ${ulang(0.9)} values="1;.15"/></rect></g>`; }).join('');
  const isi = `${kepala(32, 46, 'PROFILE')}<text class="s" x="31" y="90" font-size="28" font-weight="700" fill="${W.teks}">${aman(u.name || nama)}</text>
<text class="m" x="32" y="124" font-size="14.500" font-weight="700" fill="${W.aksen}">&gt;</text>${ketik}
<text class="m" x="32" y="164" font-size="12.500" fill="${W.redup}">${[PROFIL.jurusan, u.company, u.location, `${u.public_repos} public repos`].filter(Boolean).map(aman).join('  |  ')}</text>
<g transform="translate(764 98)">${lingkarFoto(foto, 52)}</g>`;
  return bingkai(864, 196, `${u.name}. ${kalimat.join(' ')} ${u.location}, ${u.company}`, isi, '<clipPath id="mata"><circle r="52"/></clipPath>', tepi(864, 196, W.aksen, 12, 0));
}

function bulan(r, teks, i) {
  const b = r.language ?? 'Database'; const { warna } = bahasa(b); const baris = pecah(teks, 48);
  const tgl = new Date(r.pushed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Jakarta' }); const angka = [r.stargazers_count && `★ ${r.stargazers_count}`, r.forks_count && `forks ${r.forks_count}`, `updated ${tgl}`].filter(Boolean).join('  ');
  const isi = `${kepala(26, 40, `MOON ${String(i + 1).padStart(2, '0')}`)}<text class="m" x="26" y="76" font-size="${r.name.length > 34 ? 14.5 : 16}" font-weight="700" fill="${W.teks}">${aman(r.name)}</text>
${baris.map((t, n) => `<text class="s" x="26" y="${102 + n * 20}" font-size="14" fill="#b3bfcd">${aman(t)}</text>`).join('')}
<circle cx="31" cy="156" r="4.500" fill="none" stroke="${warna}"><animate attributeName="r" ${ulang(3, -i * 0.5)} values="4.500;11"/><animate attributeName="stroke-opacity" ${ulang(3, -i * 0.5)} values=".8;0"/></circle><circle cx="31" cy="156" r="4.500" fill="${warna}"/><text class="m" x="44" y="160" font-size="12" fill="${W.redup}">${aman(b)}</text><text class="m" x="398" y="160" text-anchor="end" font-size="11.500" fill="${W.redup}">${angka}</text>
<g transform="translate(376 46)">${bolaGaris(19, warna, 14 + i)}</g>`;
  return bingkai(424, 184, `${r.name}: ${teks}`, isi, '', tepi(424, 184, warna, 9, -i * 1.5));
}

function bahasaPlanet(planet) {
  const baris = Math.ceil(planet.length / 2); const maks = planet[0].jumlah;
  const isi = kepala(32, 46, 'PLANETS / LANGUAGES') + planet.map((p, i) => { const l = Math.max(8, (p.jumlah / maks) * 128);
    return `<g transform="translate(${i < baris ? 32 : 452} ${82 + (i % baris) * 32})"><g transform="translate(8 0)">${logo(p.nama, 16)}</g><text class="s" x="28" y="5" font-size="14" font-weight="600" fill="${W.teks}">${aman(p.nama)}</text><rect x="172" y="-2.500" width="128" height="5" rx="2.500" fill="#1d2632"/><rect x="172" y="-2.500" width="${f(l)}" height="5" rx="2.500" fill="${p.warna}"/><svg x="172" y="-2.500" width="${f(l)}" height="5"><rect width="36" height="5" fill="url(#kilat)"><animate attributeName="x" ${ulang(4, i * 0.25 - 4)} values="-36;128;128" keyTimes="0;.55;1"/></rect></svg><text class="m" x="376" y="4.500" text-anchor="end" font-size="12" fill="${W.redup}">${p.jumlah} ${p.jumlah > 1 ? 'repos' : 'repo'}</text></g>`; }).join('\n');
  return bingkai(864, 82 + baris * 32 + 4, `Main language per repo: ${planet.map((p) => `${p.nama} ${p.jumlah}`).join(', ')}`, isi, '<linearGradient id="kilat"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>', tepi(864, 82 + baris * 32 + 4, W.aksen, 13, -5));
}

/** Tiga bidang yang ditekuni, titik cahaya berjalan di garis yang menghubungkannya. */
function misi() {
  const isi = kepala(32, 46, 'MISSION / WHAT I BUILD') + `<path d="M36 82H832" stroke="${W.garis}"/><path d="M36 82H832" stroke="${W.aksen}" stroke-width="1.500" pathLength="100" stroke-dasharray="7 107"><animate attributeName="stroke-dashoffset" ${ulang(6)} from="7" to="-100"/></path>`
    + PROFIL.misi.map(([judul, teks], i) => { const x = 32 + i * 272; const baris = pecah(teks, 34);
      const m = f(((x + 4 - 36) / 796) * 5.6 - 6); return `<circle cx="${x + 4}" cy="82" r="4" fill="none" stroke="${W.aksen}"><animate attributeName="r" ${ulang(6, m)} values="4;14;14" keyTimes="0;.25;1"/><animate attributeName="stroke-opacity" ${ulang(6, m)} values=".9;0;0" keyTimes="0;.25;1"/></circle><circle cx="${x + 4}" cy="82" r="4" fill="${W.dasar}" stroke="${W.aksen}" stroke-width="1.500"/><text class="s" x="${x}" y="118" font-size="17" font-weight="700" fill="${W.teks}">${aman(judul)}</text>${baris.map((t, n) => `<text class="s" x="${x}" y="${142 + n * 20}" font-size="14" fill="#b3bfcd">${aman(t)}</text>`).join('')}`; }).join('');
  return bingkai(864, 208, PROFIL.misi.map((m) => m.join(': ')).join(' '), isi, '', tepi(864, 208, W.aksen, 13, -3));
}

/** Alat yang dipakai di repo; bingkai tiap alat menyala bergantian. */
function satelit(ALAT) {
  const [K, T] = [8, ALAT.length * 0.7]; const isi = kepala(32, 46, 'SATELLITES / TOOLS') + ALAT.map((a, i) => { const [x, y] = [32 + (i % K) * 101.200, 68 + Math.floor(i / K) * 98]; const w = ulang(f(T), i * 0.7 - T);
    return `<g transform="translate(${x} ${y})"><rect width="92" height="86" rx="8" fill="#0f151d" stroke="${W.garis}"/><rect width="92" height="86" rx="8" fill="${a.warna}" fill-opacity=".07" stroke="${a.warna}" stroke-width="1.200" opacity="0"><animate attributeName="opacity" ${w} values="0;1;0;0" keyTimes="0;.05;.22;1"/></rect><g transform="translate(46 34)"><g><animateTransform attributeName="transform" type="scale" ${w} values="1;1.140;1;1" keyTimes="0;.05;.22;1"/><path fill="${a.warna}" transform="translate(-13 -13) scale(1.083)" d="${a.ikon}"/></g></g><text class="s" x="46" y="70" text-anchor="middle" font-size="12.500" font-weight="600" fill="${W.teks}">${aman(a.nama)}</text></g>`; }).join('\n');
  const T2 = 84 + Math.ceil(ALAT.length / K) * 98; return bingkai(864, T2, `Tools I use: ${ALAT.map((a) => a.nama).join(', ')}`, isi, '', tepi(864, T2, W.aksen, 14, -7));
}

/** Proyek tim di repo orang lain, dengan jumlah commit milik sendiri. */
function kru(k, commit, i) {
  const simpul = [[0, -15], [14, 9], [-14, 9]]; const garis = 'M0 -15L14 9H-14Z';
  const isi = `${kepala(26, 40, `CREW ${String(i + 1).padStart(2, '0')} / TEAM PROJECT`)}<text class="m" x="26" y="76" font-size="16" font-weight="700" fill="${W.teks}">${aman(k.nama)}</text>
${pecah(k.teks, 48).map((t, n) => `<text class="s" x="26" y="${102 + n * 20}" font-size="14" fill="#b3bfcd">${aman(t)}</text>`).join('')}
<circle cx="31" cy="156" r="4.500" fill="${k.warna}"/><text class="m" x="44" y="160" font-size="12" fill="${W.redup}">${aman(k.alat)}</text><text class="m" x="398" y="160" text-anchor="end" font-size="12" font-weight="700" fill="${W.teks}">${commit} commits by me</text>
<g transform="translate(376 46)"><path d="${garis}" fill="none" stroke="${k.warna}" stroke-opacity=".5"/><circle r="2" fill="${W.teks}"><animateMotion ${ulang(5, -i)} path="${garis}"/></circle>${simpul.map(([x, y], n) => `<circle cx="${x}" cy="${y}" r="5" fill="${W.dasar}" stroke="${k.warna}" stroke-width="1.400"><animate attributeName="r" ${ulang(5, (n * 5) / 3 - i - 5)} values="6.500;5;5;6.500" keyTimes="0;.15;.9;1"/></circle>`).join('')}</g>`;
  return bingkai(424, 184, `${k.nama}: ${k.teks} ${commit} commits by me`, isi, '', tepi(424, 184, k.warna, 9, -i * 2));
}

function tombol(t, i) {
  const isi = `<path fill="${t.warna}" transform="translate(20 21)" d="${t.ikon}"/><text class="s" x="56" y="31" font-size="16" font-weight="700" fill="${W.teks}">${t.nama}</text><text class="m" x="56" y="49" font-size="10.500" fill="${W.redup}">${aman(t.teks)}</text><path d="M255 27l6 6-6 6" fill="none" stroke="${t.warna}" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><animateTransform attributeName="transform" type="translate" ${ulang(2.4)} values="0 0;5 0;0 0;0 0" keyTimes="0;.25;.5;1"/></path>`;
  return bingkai(280, 66, `${t.nama}: ${t.teks}`, isi, '', tepi(280, 66, t.warna, 8, -i * 4));
}

function catatanOrbit(hari) {
  const total = hari.reduce((a, h) => a + h.n, 0); let [panjang, jalan] = [0, 0]; for (const h of hari) { jalan = h.n ? jalan + 1 : 0; panjang = Math.max(panjang, jalan); }
  let kini = 0; let i = hari.length - 1; if (!hari[i].n) i--; while (i >= 0 && hari[i].n) { kini++; i--; }
  const akhir = Math.max(...hari.map((h) => h.minggu)); const WARNA = ['#18202a', '#173a5c', '#1f5f99', '#3389d6', '#7cc6ff'];
  const kotak = hari.filter((h) => h.minggu > akhir - 26).map((h) => `<rect x="${f(32 + (h.minggu - akhir + 25) * 17)}" y="${70 + h.hari * 17}" width="13" height="13" rx="2.500" fill="${WARNA[h.level]}">${h.level ? `<animate attributeName="fill" ${ulang(7, f(((h.minggu - akhir + 25.4) / 26) * 5.6 - 7))} values="${WARNA[h.level]};#e3f3ff;${WARNA[h.level]};${WARNA[h.level]}" keyTimes="0;.02;.2;1"/>` : ''}</rect>`).join('') + `<g><animateTransform attributeName="transform" type="translate" ${ulang(7, -7)} values="32 0;474 0;474 0" keyTimes="0;.8;1"/><animate attributeName="opacity" ${ulang(7, -7)} values="0;1;1;0;0" keyTimes="0;.03;.76;.8;1"/><rect x="-46" y="66" width="46" height="123" fill="url(#sapu)"/><path d="M0 64V191" stroke="${W.aksen}" stroke-width="1.300"/></g>`;
  const angka = [['Current streak', `${kini} ${kini === 1 ? 'day' : 'days'}`], ['Longest streak', `${panjang} ${panjang === 1 ? 'day' : 'days'}`], ['Contributions, last 12 months', total.toLocaleString('en-US')]].map(([a, b], n) => `<text class="m" x="548" y="${82 + n * 48}" font-size="11.500" fill="${W.redup}">${a}</text><text class="s" x="547" y="${103 + n * 48}" font-size="19" font-weight="700" fill="${W.teks}">${b}</text>`).join('');
  return bingkai(864, 220, `${total} contributions in the last year, longest streak ${panjang} days`, kepala(32, 46, 'ORBIT LOG / 26 WEEKS') + kotak + angka, `<linearGradient id="sapu"><stop stop-color="${W.aksen}" stop-opacity="0"/><stop offset="1" stop-color="${W.aksen}" stop-opacity=".22"/></linearGradient>`, tepi(864, 220, W.aksen, 13, -9));
}

(async () => {
  const token = process.env.GITHUB_TOKEN; const ambil = async (url, h = {}) => { const r = await fetch(url, { headers: { 'User-Agent': 'profile-readme', ...h } }); if (!r.ok) throw new Error(`${url} menjawab ${r.status}`); return r; };
  const api = async (p) => (await ambil(`https://api.github.com/users/${nama}${p}`, token ? { Authorization: `Bearer ${token}` } : {})).json();
  const [u, semua, h] = await Promise.all([api(''), api('/repos?per_page=100&sort=pushed'), ambil(`https://github.com/users/${nama}/contributions`, { 'X-Requested-With': 'XMLHttpRequest' }).then((r) => r.text())]);
  // Commit di repo tim. Riwayat yang tersalin ke beberapa repo hanya dihitung sekali lewat sha.
  const commit = []; for (const k of PROFIL.kru) { const sha = new Set(); for (const r of k.repo) for (let h = 1, sisa = 1; sisa > 0; h++) { const j = await (await ambil(`https://api.github.com/search/commits?q=author:${nama}+repo:${r}&per_page=100&page=${h}`, token ? { Authorization: `Bearer ${token}` } : {})).json(); j.items.forEach((c) => sha.add(c.sha)); sisa = j.items.length ? j.total_count - h * 100 : 0; } commit.push(sha.size); }
  if (commit.includes(0)) throw new Error('Commit tim tidak terbaca, SVG lama dibiarkan.');
  const g = await ambil(`${u.avatar_url}&s=200`); const foto = `data:${g.headers.get('content-type')};base64,${Buffer.from(await g.arrayBuffer()).toString('base64')}`;
  // Repo yang baru dibuat dan belum berisi tidak ikut dihitung.
  const repo = semua.filter((r) => !r.fork && r.name !== nama && (r.size || new Date(r.pushed_at) - new Date(r.created_at) > 10000));

  // Bahasa dihitung dari bahasa utama tiap repo, bukan jumlah byte, supaya pustaka yang ikut tersimpan tidak menguasai hasil.
  const hitung = new Map(); for (const r of repo) if (r.language) hitung.set(r.language, (hitung.get(r.language) ?? 0) + 1);
  const planet = [...hitung].map(([n, jumlah]) => ({ nama: n, jumlah, warna: bahasa(n).warna, terbaru: repo.find((r) => r.language === n).name })).sort((a, b) => b.jumlah - a.jumlah).slice(0, 8);

  const jumlah = Object.fromEntries([...h.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>(\d[\d,]*)?/g)].map((m) => [m[1], Number((m[2] || '0').replace(/,/g, ''))]));
  const hari = [...h.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*id="(contribution-day-component-(\d+)-(\d+))"[^>]*data-level="(\d)"/g)].map((m) => ({ tgl: m[1], hari: +m[3], minggu: +m[4], level: +m[5], n: jumlah[m[2]] ?? 0 })).sort((a, b) => a.tgl.localeCompare(b.tgl));
  if (hari.length < 300 || !planet.length) throw new Error('Data GitHub tidak terbaca, SVG lama dibiarkan.');

  mkdirSync(aset, { recursive: true }); const tulis = (n, s) => { writeFileSync(join(aset, n), s); console.log(n, `${Math.round(s.length / 1024)} KB`); };
  tulis('tata-surya.svg', tataSurya(planet, repo.slice(0, 3).map((r) => r.name), foto));
  tulis('profil.svg', profil(u, repo[0].name, foto));
  PROFIL.bulan.forEach(([n, teks], i) => { const r = semua.find((x) => x.name === n); if (!r) throw new Error(`Repo ${n} tidak ditemukan`); tulis(`bulan-${i + 1}.svg`, bulan(r, teks, i)); });
  PROFIL.kru.forEach((k, i) => tulis(`kru-${i + 1}.svg`, kru(k, commit[i], i))); console.log('commit tim', commit.join(' '));
  tulis('planet.svg', bahasaPlanet(planet)); tulis('orbit.svg', catatanOrbit(hari));
  tulis('misi.svg', misi()); TAUTAN.forEach((t, i) => tulis(`${t.berkas}.svg`, tombol(t, i)));
  // Alat dicari dari isi repo sendiri dan repo tim. Kalau gagal, daftar lama dibiarkan supaya bagian lain tetap terbarui.
  try {
    const tim = PROFIL.kru.flatMap((k) => k.repo); const unggulan = new Set([...PROFIL.bulan.map(([n]) => `${nama}/${n}`), ...tim]);
    const alat = await pindai([...repo.map((r) => r.full_name), ...tim], unggulan, KATALOG, 24, ambil, token ? { Authorization: `Bearer ${token}` } : {});
    tulis('satelit.svg', satelit(alat)); console.log(alat.map((x) => x.nama).join(', '));
  } catch (e) { console.warn(`Alat tidak diperbarui: ${e.message}`); }
  console.log(planet.map((p) => `${p.nama} ${p.jumlah}`).join(', '));
})().catch((e) => { console.error(e.message); process.exit(1); });
