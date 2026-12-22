import { mkdirSync, renameSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

if (!statSync('cloudflare/science-papers.json', { throwIfNoEntry: false }) ||
    !statSync('public/curriculum/science/index.json', { throwIfNoEntry: false })) {
  const generated = spawnSync('python', ['backend/export_curriculum.py'], { stdio: 'inherit' });
  if (generated.status !== 0) throw new Error('Check Python dependencies and the six books listed in books/README.md.');
}

const original = fileURLToPath(new URL('../public/video3.mp4', import.meta.url));
const output = fileURLToPath(new URL('../public/video3-cloudflare.mp4', import.meta.url));
const temporaryOutput = fileURLToPath(new URL('../.cloudflare/video3-encoding.mp4', import.meta.url));
const maxAssetBytes = 25 * 1024 * 1024;
const source = statSync(original);
const prepared = statSync(output, { throwIfNoEntry: false });

if (!prepared || prepared.size === 0 || prepared.size > maxAssetBytes || prepared.mtimeMs < source.mtimeMs) {
  mkdirSync(dirname(temporaryOutput), { recursive: true });
  const encode = spawnSync('ffmpeg', [
    '-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', original,
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', temporaryOutput,
  ], { stdio: 'inherit' });
  if (encode.error) throw encode.error;
  if (encode.status !== 0) throw new Error('Could not prepare the pyramid video.');
  if (statSync(temporaryOutput).size > maxAssetBytes) throw new Error('The prepared pyramid clip exceeds the Cloudflare asset limit.');
  renameSync(temporaryOutput, output);
}
