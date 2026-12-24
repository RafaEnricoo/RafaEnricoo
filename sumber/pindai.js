// Mencari alat yang dipakai di tiap repo dari berkas daftar pustaka, impor Python, dan program Arduino.
const LEWATI = /(^|\/)(node_modules|venv|\.venv|env|site-packages|build|dist|\.next|Pods|ephemeral)\//i;
const JENIS = [
  [/(^|\/)package\.json$/, 12, (s) => { const j = JSON.parse(s); return Object.keys({ ...j.dependencies, ...j.devDependencies }).map((n) => `npm:${n}`); }],
  [/(^|\/)pubspec\.yaml$/, 6, (s) => cari(s, /^ {2}([a-z_]\w*):/gm, 'pub')],
  [/(^|\/)composer\.json$/, 4, (s) => Object.keys(JSON.parse(s).require ?? {}).map((n) => `php:${n}`)],
  [/(^|\/)go\.mod$/, 4, (s) => cari(s, /^\s*(?:require\s+)?([\w.-]+\.\w+\/\S+)\s+v/gm, 'go')],
  [/(^|\/)requirements[\w-]*\.txt$/, 6, (s) => cari(s, /^\s*([A-Za-z][\w.-]*)/gm, 'py')],
  [/\.py$/, 25, (s) => cari(s, /^\s*(?:import|from)\s+(\w+)/gm, 'py')],
  [/\.ipynb$/, 20, (s) => cari(s, /"\s*(?:import|from) (\w+)/g, 'py')],
  [/\.ino$/, 10, (s) => ['ino:', ...cari(s, /^\s*#include\s*[<"]([\w./-]+?)(?:\.h)?[>"]/gm, 'ino')]],
  [/\.html?$/, 10, (s) => cari(s, /(?:npm\/|unpkg\.com\/|ajax\/libs\/|cdn\.)(three|vue|bootstrap|tailwindcss)\b/g, 'cdn')],
  [/(^|\/)three(\.module|\.core)?(\.min)?\.js$/, 1, () => ['cdn:three']],
  [/(^|\/)Dockerfile$/, 1, () => ['berkas:dockerfile']],
];
const cari = (s, pola, awal) => [...s.matchAll(pola)].map((m) => `${awal}:${m[1]}`);
const teks = (b) => (b[0] === 0xff && b[1] === 0xfe ? b.toString('utf16le', 2) : b.toString('utf8'));

async function pindaiRepo(repo, ambil, kepala) {
  const { tree } = await (await ambil(`https://api.github.com/repos/${repo}/git/trees/HEAD?recursive=1`, kepala)).json();
  const berkas = tree.filter((t) => t.type === 'blob' && t.size < 8e6 && !LEWATI.test(t.path));
  const tugas = JENIS.flatMap(([pola, maks, baca]) => berkas.filter((t) => pola.test(t.path)).slice(0, maks).map((t) => ({ path: t.path, baca })));
  const hasil = await Promise.all(tugas.map(async ({ path, baca }) => {
    if (!baca.length) return baca();
    const r = await ambil(`https://raw.githubusercontent.com/${repo}/HEAD/${path.split('/').map(encodeURIComponent).join('/')}`);
    // Satu berkas yang isinya rusak tidak perlu menggagalkan seluruh pembaruan.
    try { return baca(teks(Buffer.from(await r.arrayBuffer()))); } catch { return []; }
  }));
  return new Set(hasil.flat().map((t) => t.toLowerCase()));
}

/** Memilih alat yang paling sering dipakai. Repo unggulan dihitung dua kali; urutan tampil mengikuti alat.json. */
async function pindai(repo, unggulan, katalog, maks, ambil, kepala) {
  const isi = []; for (let i = 0; i < repo.length; i += 4) isi.push(...await Promise.all(repo.slice(i, i + 4).map((r) => pindaiRepo(r, ambil, kepala))));
  const nilai = katalog.map((a, urut) => { const pola = new RegExp(`^(?:${a.cocok})$`); return { a, urut, n: repo.reduce((t, r, i) => t + ([...isi[i]].some((x) => pola.test(x)) ? (unggulan.has(r) ? 2 : 1) : 0), 0) }; }).filter((x) => x.n).sort((x, y) => y.n - x.n);
  const pas = Math.min(maks, nilai.length); return nilai.slice(0, pas > 8 ? pas - (pas % 8) : pas).sort((x, y) => x.urut - y.urut).map((x) => x.a);
}
module.exports = { pindai };
