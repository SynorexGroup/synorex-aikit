export const RELEASE_CAPABILITY = 'deployment.release.publish';
export const CONTAINERS_CAPABILITY = 'deployment.containers.list';
export const REVISIONS_CAPABILITY = 'deployment.revisions.list';
export const PORTAL = Object.freeze({
  containers:'https://app.synorex.group/app/deployment/applications',
  domains:'https://app.synorex.group/app/deployment/domains',
  email:'https://app.synorex.group/app/deployment/email',
});

export function normalizeRepository(value) {
  if (typeof value !== 'string') throw new Error('A GitHub origin remote is required.');
  const ssh = /^(?:git@github\.com:|ssh:\/\/git@github\.com\/)([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(value.trim());
  const https = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/?$/.exec(value.trim());
  const match = ssh || https;
  if (!match) throw new Error('Use a credential-free GitHub HTTPS or SSH origin URL.');
  const owner = match[1], name = match[2].replace(/\.git$/i,'');
  if (['.','..'].includes(owner) || !name || ['.','..'].includes(name)) throw new Error('Invalid GitHub repository.');
  return 'https://github.com/' + owner + '/' + name;
}

export function releaseInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).sort().join(',') !== 'commit,containerId,repository') {
    throw new Error('Release input must contain only containerId, repository and commit.');
  }
  if (typeof input.containerId !== 'string' || !/^[A-Za-z0-9_-]{1,200}$/.test(input.containerId)) throw new Error('Invalid container ID.');
  if (typeof input.commit !== 'string' || !/^[a-f0-9]{40}$/i.test(input.commit)) throw new Error('An immutable full Git commit SHA is required.');
  return {containerId:input.containerId,repository:normalizeRepository(input.repository),commit:input.commit.toLowerCase()};
}
