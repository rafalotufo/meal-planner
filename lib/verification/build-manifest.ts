import { chmod, mkdir, open } from 'node:fs/promises';
import { buildVerificationManifest } from './target.ts';
async function main() {
  await mkdir('.verification', { recursive: true, mode: 0o700 });
  await chmod('.verification', 0o700);
  const manifest = buildVerificationManifest(process.env);
  const file = await open('.verification/build-manifest.json', 'w', 0o600);
  try {
    await file.chmod(0o600);
    await file.writeFile(JSON.stringify(manifest) + '\n');
  } finally {
    await file.close();
  }
}
main().catch(() => { console.error('Verification build configuration unavailable'); process.exitCode = 1; });
