import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';
import esbuild from 'esbuild';

const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const outDir = path.join(rootDir, 'public');
const perLocaleDir = path.join(outDir, 'sitemaps');
const tmpBundle = path.join(os.tmpdir(), `mimage_sitemap_gen_${process.pid}.cjs`);

const entrySource = `
  import { generateMultiLocaleSitemaps, DEFAULT_SITE_URL } from './src/utils/sitemapGenerator';
  export { generateMultiLocaleSitemaps, DEFAULT_SITE_URL };
`;

try {
  await esbuild.build({
    stdin: {
      contents: entrySource,
      resolveDir: rootDir,
      loader: 'ts'
    },
    bundle: true,
    platform: 'node',
    format: 'cjs',
    outfile: tmpBundle,
    loader: {
      '.jpg': 'dataurl',
      '.jpeg': 'dataurl',
      '.png': 'dataurl',
      '.webp': 'dataurl',
      '.svg': 'dataurl'
    }
  });

  const { generateMultiLocaleSitemaps, DEFAULT_SITE_URL } = require(tmpBundle);
  const baseUrl = process.env.SITE_URL || DEFAULT_SITE_URL;
  const bundle = generateMultiLocaleSitemaps({
    baseUrl,
    includeCategories: true,
    includeLastMod: true,
    includeHreflang: true
  });

  fs.mkdirSync(perLocaleDir, { recursive: true });

  // Remove stale locale sitemaps if any locale list changes
  for (const existing of fs.readdirSync(perLocaleDir)) {
    if (existing.startsWith('sitemap-') && existing.endsWith('.xml')) {
      fs.unlinkSync(path.join(perLocaleDir, existing));
    }
  }

  // Write master sitemap index at public/sitemap.xml
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), bundle.indexXml, 'utf8');

  // Write separate XML sitemap for every supported locale
  for (const item of bundle.locales) {
    fs.writeFileSync(path.join(outDir, item.filename), item.xml, 'utf8');
  }

  console.log(
    `[sitemaps] Generated master sitemap.xml + ${bundle.localeCount} locale sitemaps (${bundle.perLocaleUrlCount} URLs/locale, ${bundle.totalLocalizedUrls} total localized URLs) for ${bundle.baseUrl}`
  );
} finally {
  if (fs.existsSync(tmpBundle)) {
    fs.unlinkSync(tmpBundle);
  }
}
