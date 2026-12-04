export function validSpaceUrl(value) {
  try { const url = new URL(value); return url.protocol === 'https:' && /^[a-z0-9][a-z0-9-]*\.hf\.space$/.test(url.hostname) && !url.username && !url.password && !url.port ? url.origin : null; } catch { return null; }
}
