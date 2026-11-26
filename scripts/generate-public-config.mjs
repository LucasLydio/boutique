import { existsSync } from 'node:fs';
import { readdir, writeFile } from 'node:fs/promises';

if (existsSync('.env')) process.loadEnvFile('.env');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const config =
  supabaseUrl &&
  supabaseAnonKey &&
  !/your-project|your-public-anon-key/i.test(
    `${supabaseUrl} ${supabaseAnonKey}`,
  )
    ? { supabaseUrl, supabaseAnonKey }
    : {};
const productImageRoot = new URL('../public/images/product/', import.meta.url);
const productDirectories = await readdir(productImageRoot, {
  withFileTypes: true,
});
const localProductImages = Object.fromEntries(
  productDirectories
    .filter((entry) => entry.isDirectory())
    .map((entry) => [
      entry.name,
      existsSync(new URL(`${entry.name}/main.webp`, productImageRoot)),
    ]),
);

await writeFile(
  new URL('../public/components/config.generated.js', import.meta.url),
  `window.APP_CONFIG = { ...window.APP_CONFIG, ...${JSON.stringify(config)}, localProductImages: ${JSON.stringify(localProductImages)} };\n`,
);
