// Dompet Keluarga — program penyerahan entri (Node 22, standard library only).
//
// Situsnya adalah file statis di app/ (index.html + ES module + CSS, tanpa
// build step, tanpa network). Program ini menyerahkan situs itu: menyalin
// app/ dan screenshots/ dari samping file ini ke /output, lalu menulis
// /output/dossier.json — ringkasan yang dibaca juri (screenshot, file dan
// byte first load, dan source) — memakai library make.fun yang di-vendor.
// vendor/makefun-frontend.ts JANGAN diubah: scorer membangun ulang dossier
// dengan salinannya sendiri dan membandingkan byte per byte.
//
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Batas scorer (lihat reference/gate.json di kit): hanya text_max_bytes yang
// membentuk byte dossier; batas lain menolak entri yang memang akan ditolak
// scorer (lebih dari 4 screenshot, satu di atas 256 KiB, app/ di atas 993
// entri atau 16 MiB — dihitung bersama /output yang dibatasi 1000 entri).
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
