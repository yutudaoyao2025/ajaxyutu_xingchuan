// 防止日后把本机未加密的 dist/christmas 直接复制到公开目录。
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, sep } from 'node:path';

const root = fileURLToPath(new URL('../public/christmas/', import.meta.url));
const required = new Set([
  'index.html', 'gate.css', 'unlock.js', 'gift.bin', 'wide.bin', 'tall.bin',
  'assets/art/valley.webp', 'assets/art/valley-tall.webp',
]);
for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (file.isDirectory()) continue;
  const name = join(file.parentPath, file.name).slice(root.length).split(sep).join('/');
  if (!file.isFile() || !required.delete(name)) throw Error('圣诞节目录出现未批准的公开文件，请检查本地明文素材。');
}
const page = readFileSync(join(root, 'index.html'), 'utf8');
if (required.size || !page.includes('id="password"') || /id="letterModal"|data-focus=/.test(page)) {
  throw Error('圣诞节密码页或加密文件缺失，请查看 docs/christmas.md。');
}
