import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { chmod, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { test } from 'node:test';

const exec = promisify(execFile);
const generator = resolve('lib/verification/build-manifest.ts');
const loader = createRequire(generator).resolve('tsx');

for (const existing of [false, true]) {
  test(`verification manifest permissions are private for ${existing ? 'existing permissive' : 'new'} paths`, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'mp-manifest-permissions-'));
    const policyDirectory = join(directory, '.verification');
    const manifest = join(policyDirectory, 'build-manifest.json');
    try {
      if (existing) {
        await mkdir(policyDirectory);
        await chmod(policyDirectory, 0o755);
        await writeFile(manifest, '{}\n');
        await chmod(manifest, 0o644);
      }
      await exec(process.execPath, ['--import', loader, generator], {
        cwd: directory,
        env: { PATH: process.env.PATH, NODE_ENV: 'test', VERIFICATION_BUILD_ENABLE: '0' },
        timeout: 10000,
      });
      assert.equal((await stat(policyDirectory)).mode & 0o777, 0o700);
      assert.equal((await stat(manifest)).mode & 0o777, 0o600);
      assert.deepEqual(JSON.parse(await readFile(manifest, 'utf8')), { enabled: false });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
}
