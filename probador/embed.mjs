import {validSpaceUrl} from './url.mjs';
if (typeof document !== 'undefined') {
  try {
    const response = await fetch('./config.json', {cache: 'no-store'});
    if (!response.ok) throw new Error('Config unavailable');
    const config = await response.json();
    const url = validSpaceUrl(config.spaceUrl);
    if (config.enabled === true && url) {
      if (config.mode === 'external-demo') {
        // External official demo: no customer photos are uploaded by our page.
        document.getElementById('tryon-placeholder').hidden = true;
        document.getElementById('external-demo').hidden = false;
        const response = await fetch('../catalog-data.json', {cache:'no-store'});
        if (!response.ok) throw new Error('Catalog unavailable');
        const {products} = await response.json();
        const select = document.getElementById('demo-model');
        const available = products.filter(p => Object.values(p.stock).some(q=>q>0));
        for (const product of available) {
          const option = document.createElement('option');option.value=product.code;option.textContent=product.name;select.append(option);
        }
        function update() {
          const product = available.find(p=>p.code === select.value);
          if (!product) return;
          const path = product.original || product.image;
          if (!/^assets\/[a-z0-9-]+\.(jpg|png|webp)$/i.test(path)) return;
          const photo = document.getElementById('demo-garment');photo.src='../'+path;photo.alt=product.name;
          const download = document.getElementById('demo-download');download.href='../'+path;download.download=product.name+'.'+path.split('.').pop();
          const reserve = document.getElementById('demo-reserve');reserve.href='../?modelo='+product.code.toLowerCase()+'#'+product.code.toLowerCase();
        }
        select.addEventListener('change',update);update();
        const load = document.getElementById('demo-load');
        load.addEventListener('click',()=>{
          const frame = document.getElementById('tryon-frame');frame.src=url;frame.hidden=false;load.hidden=true;
        });
      } else {
        const frame = document.getElementById('tryon-frame');frame.src=url;frame.hidden=false;
        document.getElementById('tryon-placeholder').hidden=true;
      }
    }
  } catch {
    document.getElementById('tryon-status').textContent='No pudimos cargar el probador. Podés seguir eligiendo desde el catálogo.';
    document.getElementById('tryon-placeholder').hidden=false;
  }
}
