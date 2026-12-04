#!/usr/bin/env python3
"""One inventory source. Run after a sale is confirmed, not after a WhatsApp click."""
from pathlib import Path
import argparse,json,re,html,datetime
ROOT=Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser()
parser.add_argument('--sale',nargs=3,metavar=('CODE','SIZE','QUANTITY'))
parser.add_argument('--restock',nargs=3,metavar=('CODE','SIZE','QUANTITY'))
args=parser.parse_args()
path=ROOT/'catalog-data.json'; data=json.loads(path.read_text())
if args.sale and args.restock:parser.error('Elegí venta o reposición, no ambas.')
change=args.sale or args.restock
if change:
 code,size,raw=change
 try:qty=int(raw)
 except ValueError:parser.error('Cantidad inválida.')
 p=next((p for p in data['products'] if p['code']==code.upper()),None)
 if not p or size not in p['stock'] or qty<=0:parser.error('Modelo, talle o cantidad inválidos.')
 next_qty=p['stock'][size]+(qty if args.restock else -qty)
 if next_qty<0:parser.error('La venta supera el stock disponible.')
 p['stock'][size]=next_qty;data['updatedAt']=datetime.date.today().isoformat()
 tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');tmp.replace(path)
s=(ROOT/'index.html').read_text()
for p in data['products']:
 pattern=r'<article class="card[^>]*data-code="'+p['code']+r'".*?</article>'
 m=re.search(pattern,s,re.S)
 if not m:raise ValueError('Missing card '+p['code'])
 a=m.group();total=sum(p['stock'].values())
 a=re.sub(r'\s*<p class="presale-badge">.*?</p>','',a)
 if total:a=a.replace('<div class="card-info">','<div class="card-info">\n          <p class="presale-badge">En preventa · Seña 50%</p>',1)
 a=re.sub(r'class="card(?: is-sold-out)?"','class="card'+(' is-sold-out' if not total else '')+'"',a,1)
 # Keep the visible photo and its gallery in the same source as inventory.
 def photo_attributes(match):
  tag=re.sub(r'\sdata-(?:real|front|views)="[^"]*"','',match[0])
  attrs=(' data-real="true"' if p['real'] else '')+(' data-front="true"' if p.get('front') else '')
  if p['views']:attrs+=' data-views="'+html.escape(json.dumps(p['views'],ensure_ascii=False),quote=True)+'"'
  return tag[:-1]+attrs+'>'
 a=re.sub(r'<article\b[^>]*>',photo_attributes,a,count=1)
 a=re.sub(r'(<img src=")[^"]+("[^>]*>)',lambda match:match[1]+p['image']+(re.sub(r'width="\d+" height="\d+"','width="1152" height="2048"',match[2]) if p.get('front') else match[2]),a,count=1)
 for size,qty in p['stock'].items():
  a=re.sub(r'(<button class="chip" data-s="'+size+r'" data-q=")\d+(" aria-pressed="(?:false|true)")( disabled)?',lambda m:m[1]+str(qty)+m[2]+(' disabled' if not qty else ''),a)
 a=re.sub(r'(<p class="stock"[^>]*>).*?(</p>)',lambda m:m[1]+('Agotado' if not total else 'Último cupo en preventa' if total==1 else str(total)+' cupos en preventa')+m[2],a,flags=re.S)
 s=s[:m.start()]+a+s[m.end():]
(ROOT/'index.html').write_text(s)
origin='https://rompienteclub.github.io'
urls=[origin+'/']
for p in data['products']:
 code=p['code'].lower();url=origin+'/modelos/'+code+'/'
 folder=ROOT/'modelos'/code;folder.mkdir(parents=True,exist_ok=True)
 title=p['name']+' · Boardshorts largos · Rompiente Club'
 desc=p['name']+' · Talles '+', '.join(k for k,v in p['stock'].items() if v)+' · Preventa: seña del 50% y saldo al estar listo para entregar. $1.800 UYU. Con 3 o más, todos a $1.600. Reservá por WhatsApp.' if sum(p['stock'].values()) else p['name']+' · Rompiente Club. Actualmente agotado.'
 schema={'@context':'https://schema.org','@type':'Product','name':p['name'],'sku':p['code'],'image':origin+'/'+p['image'],'description':'Boardshort largo de estética surf de los 2000.','offers':{'@type':'Offer','priceCurrency':'UYU','price':p['price'],'url':url,'availability':'https://schema.org/'+('PreOrder' if sum(p['stock'].values()) else 'OutOfStock')}}
 page='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html.escape(title)+'</title><meta name="description" content="'+html.escape(desc,quote=True)+'"><link rel="canonical" href="'+url+'"><meta property="og:type" content="product"><meta property="og:title" content="'+html.escape(title,quote=True)+'"><meta property="og:description" content="'+html.escape(desc,quote=True)+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+origin+'/'+p['image']+'"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False).replace('<','\\u003c')+'</script><link rel="stylesheet" href="../../styles.css?v=20261204-preventa"></head><body><main class="shell standalone-product"><a href="../../">Rompiente Club</a><h1>'+html.escape(p['name'])+'</h1><img src="../../'+p['image']+'" alt="'+html.escape(p['name'],quote=True)+'" width="568" height="476"><p>'+html.escape(desc)+'</p><a class="btn" href="../../?modelo='+code+'#'+code+'">'+('Elegir talle y reservar' if sum(p['stock'].values()) else 'Ver modelo')+'</a></main><script>location.replace("../../?modelo='+code+'#'+code+'");</script></body></html>'
 (folder/'index.html').write_text(page+'\n');urls.append(url)
(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+u+'</loc></url>' for u in urls)+'</urlset>\n')
(ROOT/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')
print('Catálogo actualizado: '+str(len(data['products']))+' modelos. Una consulta no descuenta stock.')
