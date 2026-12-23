import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve } from 'node:path';
import { releaseInput } from '../sdk/release.mjs';

const exec = promisify(execFile);
export async function committedSource(directory, containerId) {
  const cwd = resolve(directory || '.');
  async function git(...args) {
    try {
      const result = await exec('git',['-C',cwd,...args],{timeout:15000,maxBuffer:1024*1024,env:{...process.env,GIT_OPTIONAL_LOCKS:'0',GIT_TERMINAL_PROMPT:'0'}});
      return result.stdout.trim();
    } catch {
      throw new Error('Could not inspect the local Git repository. Check Git, source path, and origin.');
    }
  }
  const commit = await git('rev-parse','--verify','HEAD^{commit}');
  const repository = await git('remote','get-url','origin');
  const dirty = await git('status','--porcelain','--untracked-files=normal');
  if (dirty) throw new Error('Commit or intentionally discard local changes before publishing. AI Kit does not modify or push your repository.');
  return releaseInput({containerId,repository,commit});
}
