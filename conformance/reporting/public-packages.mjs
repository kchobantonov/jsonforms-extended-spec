import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export function publicWorkspacePackages(root = process.cwd()) {
  const directory = path.join(root, 'packages');
  return readdirSync(directory).flatMap((name) => {
    const sourceRoot = path.join(directory, name);
    const manifest = JSON.parse(readFileSync(path.join(sourceRoot, 'package.json'), 'utf8'));
    return manifest.private ? [] : [{ manifest, sourceRoot }];
  });
}
