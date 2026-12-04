function validSpaceUrl(value) {
  try { const url = new URL(value); return url.protocol === 'https:' && /^[a-z0-9][a-z0-9-]*\.hf\.space$/.test(url.hostname) && !url.username && !url.password && !url.port ? url.origin : null; } catch { return null; }
}

// Do not advertise an unavailable try-on tool on the storefront.
try {
  const response = await fetch(new URL('./probador-config.json', import.meta.url), {cache:'no-store'});
  if (response.ok) {
    const config = await response.json();
    if (config.enabled === true && validSpaceUrl(config.spaceUrl)) {
      const nav = document.querySelector('nav');
      const link = document.createElement('a');
      link.href = 'probador.html'; link.textContent = 'Probador virtual'; nav.append(link);
    }
  }
} catch { /* Catalog and checkout never depend on the try-on server. */ }
