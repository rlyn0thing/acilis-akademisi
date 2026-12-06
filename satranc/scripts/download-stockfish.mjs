import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const version = '19.0.1';
const base = `https://cdn.jsdelivr.net/npm/stockfish@${version}/src`;
const files = ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm'];
const destination = join(process.cwd(), 'public', 'engine');

await mkdir(destination, { recursive: true });
for (const file of files) {
  const response = await fetch(`${base}/${file}`);
  if (!response.ok) throw new Error(`Stockfish indirme başarısız: ${file} (${response.status})`);
  await writeFile(join(destination, file), Buffer.from(await response.arrayBuffer()));
  console.log(`Stockfish: ${file} indirildi.`);
}
const notice = `Stockfish.js ${version} Lite single-threaded\n\nStockfish is distributed under the GNU General Public License, version 3 (GPL-3.0).\nSource code and license: https://github.com/nmrugg/stockfish.js\nUpstream release: https://github.com/nmrugg/stockfish.js/releases/tag/v${version}\nDownloaded from: ${base}\n`;
await writeFile(join(destination, 'NOTICE.txt'), notice);
