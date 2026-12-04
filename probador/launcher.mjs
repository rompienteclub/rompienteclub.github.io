import {validSpaceUrl} from './url.mjs';
// Do not advertise an unavailable try-on tool on the storefront.
try {
  const response = await fetch(new URL('./config.json', import.meta.url), {cache:'no-store'});
  if (response.ok) {
    const config = await response.json();
    if (config.enabled === true && validSpaceUrl(config.spaceUrl)) {
      const nav = document.querySelector('nav');
      const link = document.createElement('a');
      link.href = 'probador/'; link.textContent = 'Probador virtual'; nav.append(link);
    }
  }
} catch { /* Catalog and checkout never depend on the try-on server. */ }
