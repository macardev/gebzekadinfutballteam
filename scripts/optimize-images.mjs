import sharp from 'sharp';
import { readdirSync, existsSync, renameSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

async function optimizeJPEG(src, quality) {
  const tmp = src + '_tmp.jpg';
  const info = await sharp(src).jpeg({ quality, mozjpeg: true }).toFile(tmp);
  const oldSize = statSync(src).size;
  renameSync(tmp, src);
  console.log(`${src.split('/').pop()}: ${(oldSize/1024).toFixed(0)}KB → ${(info.size/1024).toFixed(0)}KB (${((1-info.size/oldSize)*100).toFixed(0)}% savings)`);
}

async function optimizeWebP(src, quality) {
  const tmp = src + '_tmp.webp';
  const info = await sharp(src).webp({ quality, effort: 6 }).toFile(tmp);
  const oldSize = statSync(src).size;
  renameSync(tmp, src);
  console.log(`${src.split('/').pop()}: ${(oldSize/1024).toFixed(0)}KB → ${(info.size/1024).toFixed(0)}KB (${((1-info.size/oldSize)*100).toFixed(0)}% savings)`);
}

async function main() {
  const imgDir = join(root, 'public', 'images');

  const sprite = join(imgDir, 'spritesheet.jpg');
  if (existsSync(sprite)) {
    await optimizeJPEG(sprite, 70);
  }

  const galleryDir = join(imgDir, 'gallery');
  if (existsSync(galleryDir)) {
    const files = readdirSync(galleryDir).filter(f => f.endsWith('.webp'));
    for (const file of files) {
      await optimizeWebP(join(galleryDir, file), 72);
    }
  }

  console.log('Done');
}

main().catch(console.error);
