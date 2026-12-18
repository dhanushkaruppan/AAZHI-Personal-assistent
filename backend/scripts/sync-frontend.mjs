import { cpSync, mkdirSync, rmSync, existsSync, copyFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Copies the pixel-faithful clone into this Next.js app's public/ folder so
 * one production server serves both the UI (/aazhi) and the API (/api/*).
 */
const source = process.env.AAZHI_FRONTEND_DIR ||
  path.resolve(process.cwd(), '..', 'frontend');
const destination = path.join(process.cwd(), 'public', 'aazhi');

if (!existsSync(source)) {
  console.error(`Frontend not found at ${source}. Set AAZHI_FRONTEND_DIR.`);
  process.exit(1);
}

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });

for (const file of ['index.html', 'app.js', 'api.js', 'network.js', 'styles.css', 'manifest.webmanifest', 'sw.js']) {
  copyFileSync(path.join(source, file), path.join(destination, file));
}

mkdirSync(path.join(destination, 'vendor'), { recursive: true });
copyFileSync(path.join(source, 'vendor', 'three.module.js'), path.join(destination, 'vendor', 'three.module.js'));

cpSync(path.join(source, 'icons'), path.join(destination, 'icons'), { recursive: true });

console.log(`Synced AAZHI UI -> ${destination}`);
