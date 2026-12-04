"""Export only approved catalog pictures and app source for a user-owned Space."""
from pathlib import Path
import json, shutil
ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'probador' / 'service'
data = json.loads((ROOT / 'catalog-data.json').read_text())
for p in data['products']:
    # Catalog art has a full front garment; portrait photos are not try-on sources.
    source = p.get('original') or p['image']
    target = DEST / 'garments' / (p['code'].lower() + Path(source).suffix)
    target.parent.mkdir(exist_ok=True)
    shutil.copyfile(ROOT / source, target)
    p['tryon_image'] = 'garments/' + target.name
(DEST / 'catalog-data.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
print('Paquete Space preparado con', len(data['products']), 'modelos. Sin fotos de clientes.')
