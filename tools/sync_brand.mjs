#!/usr/bin/env node
/**
 * sync_brand.mjs — 从 specul 十站品牌资产目录同步共享外壳（brand.css / brand-compat.css /
 * brand.js / site.css 与 assets/brand/*）到本仓根目录。
 *
 * 默认源：../deploy/models（specul 仓库内）；可用环境变量 SPECUL_BRAND_SRC 或
 * 第一个参数指定其它目录，例如：
 *   SPECUL_BRAND_SRC=/path/to/specul/deploy/models node tools/sync_brand.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.resolve(process.argv[2] || process.env.SPECUL_BRAND_SRC || path.join(ROOT, '../deploy/models'));
if (!fs.existsSync(SRC)) {
  console.error('brand source not found:', SRC);
  console.error('pass it as argv[2] or SPECUL_BRAND_SRC');
  process.exit(1);
}

const FILES = ['brand.css', 'brand-compat.css', 'brand.js', 'site.css'];
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);

function copy(rel) {
  const from = path.join(SRC, rel);
  const to = path.join(ROOT, rel);
  if (!fs.existsSync(from)) { console.error('missing in source:', rel); return; }
  const buf = fs.readFileSync(from);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const same = fs.existsSync(to) && Buffer.compare(fs.readFileSync(to), buf) === 0;
  if (!same) fs.writeFileSync(to, buf);
  console.log((same ? 'same ' : 'copy ') + rel, buf.length, 'bytes', sha(buf));
}

for (const f of FILES) copy(f);
const brandDir = path.join(SRC, 'assets/brand');
for (const f of fs.readdirSync(brandDir)) copy(path.join('assets/brand', f));
console.log('sync_brand done from', SRC);