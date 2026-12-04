"""Bundle the static try-on page for root-only GitHub web uploads."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
html=(root/'probador/index.html').read_text().replace('../styles.css','styles.css').replace('../assets/','assets/').replace('href="../','href="./')
code=(root/'probador/embed.mjs').read_text().replace("import {validSpaceUrl} from './url.mjs';",(root/'probador/url.mjs').read_text().replace('export ',''))
code=code.replace("'./config.json'","'./probador-config.json'").replace("'../catalog-data.json'","'./catalog-data.json'").replace("'../'+path","'./'+path").replace("'../?modelo='","'./?modelo='")
html=html.replace('<script type="module" src="embed.mjs"></script>','<script type="module">'+code+'</script>')
(root/'probador.html').write_text(html)
(root/'probador-config.json').write_text((root/'probador/config.json').read_text())
launcher=(root/'probador/launcher.mjs').read_text().replace("import {validSpaceUrl} from './url.mjs';",(root/'probador/url.mjs').read_text().replace('export ',''))
launcher=launcher.replace("'./config.json'","'./probador-config.json'").replace("'probador/'","'probador.html'")
(root/'probador-launcher.mjs').write_text(launcher)
