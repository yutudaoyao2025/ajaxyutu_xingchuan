// 只在本机运行。参数是站点仓库以外的明文构建目录，密码只从标准输入读取。
import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const output = join(root, 'public', 'christmas');
if (process.argv.length !== 3 || process.stdin.isTTY) {
  throw Error('请通过标准输入提供密码，命令行只接受构建目录。');
}
const input = realpathSync(process.argv[2]);
const rel = relative(root, input);
if (!rel.startsWith('..') && !isAbsolute(rel)) throw Error('明文目录必须在站点仓库以外。');

let html = readFileSync(join(input, 'index.html'), 'utf8');
if (!html.includes('loadSource') || !html.includes('id="film"')) throw Error('请先重新构建支持加密片头的礼物页。');
// 保留无人物的雪山背景，其余图像与完整页面一同加密。
html = html.replace(/\.\/assets\/(?:art|photos)\/[\w-]+\.webp/g, path => {
  if (/\/art\/valley(-tall)?\.webp$/.test(path)) return path;
  return 'data:image/webp;base64,' + readFileSync(join(input, path)).toString('base64');
});
html = html.replace(/ data-(?:wide|tall)="\.\/assets\/winter(?:-phone)?\.mp4"/g, '');
if (/\.\/assets\/(?!art\/valley(?:-tall)?\.webp)/.test(html)) throw Error('有资源未打包。');
const files = {
  gift: Buffer.from(html),
  tall: readFileSync(join(input, 'assets/winter-phone.mp4')),
  wide: readFileSync(join(input, 'assets/winter.mp4')),
};

const password = readFileSync(0, 'utf8').replace(/\r?\n$/, '');
if (!password || /[\r\n]/.test(password) || password.startsWith('{{PASSWORD_')) throw Error('缺少有效输入。');
const salt = randomBytes(16);
const key = pbkdf2Sync(password, salt, 1_000_000, 32, 'sha256');
// 首包为盐 + 密文封包。每个封包包含独立的 12 字节 IV、密文和 16 字节认证标签。
for (const [name, content] of Object.entries(files)) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(name));
  const sealed = Buffer.concat([iv, cipher.update(content), cipher.final(), cipher.getAuthTag()]);
  writeFileSync(join(output, name + '.bin'), name === 'gift' ? Buffer.concat([salt, sealed]) : sealed);
}
key.fill(0);
console.log('已加密礼物页及横、竖屏片头。');
