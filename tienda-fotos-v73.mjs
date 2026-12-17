import {compareFit,productUrl,track} from './compras-core.mjs?v=20261204-fit';
import {initialInventory} from './inventario.mjs?v=20261216-entrega';
await initialInventory;
const cards = [...document.querySelectorAll('.card')];
const viewer = document.getElementById('photo-viewer');
let favorites = new Set();
try { const v=JSON.parse(localStorage.getItem('rompiente.favorites')||'[]'); if(Array.isArray(v)) favorites = new Set(v.filter(c=>cards.some(el=>el.dataset.code===c))); } catch {}
const notice = document.getElementById('shop-notice');
let noticeTimer;
function announce(message) { notice.textContent=message;notice.classList.add('is-visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.classList.remove('is-visible'),4000); }
function updateFavorites() {
  const favorite=shop?.querySelector('.favorite-button');
  if(favorite && current){const on=favorites.has(current.dataset.code);favorite.setAttribute('aria-pressed',String(on));favorite.textContent=on?'♥ Guardado':'♡ Guardar';}
}
async function share(card) {
  const url=productUrl(card.dataset.code,location.origin);
  const data={title:card.dataset.name+' · Rompiente Club',text:'Mirá este boardshort: '+card.dataset.name,url};
  try { if(navigator.share) await navigator.share(data); else if(navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url);announce('Enlace del modelo copiado.'); } else { announce('Enlace para compartir: '+url); } track('share',{code:card.dataset.code}); } catch(e) { if(e.name!=='AbortError') announce('Podés compartir desde el enlace del modelo.'); }
}
const shop=document.getElementById('photo-shop');
let current;
function toggleFavorite(card){const code=card.dataset.code;favorites.has(code)?favorites.delete(code):favorites.add(code);try{localStorage.setItem('rompiente.favorites',JSON.stringify([...favorites]));}catch{}updateFavorites();track('favorite',{code});}
function updateInventoryBadges() {
for (const card of cards) {
  const units=[...card.querySelectorAll('.sz .chip')].reduce((sum,b)=>sum+Number(b.dataset.q||0),0);
  card.querySelector('.inventory-badge')?.remove();
  if(units===0 || units===1) {
    const badge=document.createElement('span');
    badge.className='inventory-badge '+(units===0?'inventory-sold':'inventory-last');
    badge.textContent=units===0?'AGOTADO':'ÚLTIMA UNIDAD';
    badge.setAttribute('aria-hidden','true');
    card.querySelector('.ph').append(badge);
  }
}
}
updateInventoryBadges();
for (const card of cards) card.querySelectorAll('.sz .chip').forEach(b=>b.addEventListener('click',()=>track('select_size',{code:card.dataset.code,size:b.dataset.s})));
updateFavorites();
window.addEventListener('storage',event=>{if(event.key==='rompiente.favorites'){try{const data=JSON.parse(event.newValue||'[]');if(Array.isArray(data)){favorites=new Set(data.filter(c=>cards.some(el=>el.dataset.code===c)));updateFavorites();}}catch{}}});
function renderPhotoShop() {
  if(!current)return;
  shop.replaceChildren();
  const price=document.createElement('strong');price.className='detail-price';price.textContent=current.querySelector('.price').textContent;const offer=document.createElement('p');offer.className='detail-offer';offer.textContent='3 o más: $ 1.600 c/u';const sizeLabel=document.createElement('p');sizeLabel.className='detail-size-label';sizeLabel.textContent='Seleccioná tu talle';
  const sizes=document.createElement('div');sizes.className='sz';sizes.setAttribute('role','group');sizes.setAttribute('aria-label','Elegir talle de '+current.dataset.name);
  let size=current.querySelector('.sz .chip[aria-pressed="true"]')?.dataset.s;
  const add=document.createElement('button');add.type='button';add.className='btn';
  const amount=[...current.querySelectorAll('.sz .chip')].reduce((n,b)=>n+Number(b.dataset.q||0),0);function updateAdd(){const source=current.querySelector('.add-to-order');add.disabled=!size||!source||source.disabled;add.textContent=!amount?'Agotado':size?(source?.disabled?source.textContent:'Agregar al pedido · Talle '+size):'Elegí un talle';}
  for(const original of current.querySelectorAll('.sz .chip')) { const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=original.dataset.s;b.disabled=original.disabled;b.setAttribute('aria-pressed',String(original.dataset.s===size));b.addEventListener('click',()=>{size=original.dataset.s;original.click();for(const el of sizes.children)el.setAttribute('aria-pressed',String(el===b));updateAdd();});sizes.append(b); }
  add.addEventListener('click',()=>{ document.dispatchEvent(new CustomEvent('rompiente:add',{detail:{code:current.dataset.code,size}})); });
  const guide=document.createElement('button');guide.type='button';guide.className='text-button';guide.textContent='Guía de talles';guide.addEventListener('click',()=>{viewer.close();current.querySelector('.size-guide-link').click();});
  const shareButton=document.createElement('button');shareButton.type='button';shareButton.className='text-button';shareButton.textContent='Compartir este modelo';shareButton.addEventListener('click',()=>share(current));
  const note=document.createElement('p');note.className='detail-stock';note.textContent=amount===1 ? '¡Última unidad disponible!' : amount ? 'Disponible para entrega' : 'Este modelo está agotado.';note.classList.toggle('detail-stock-last',amount===1);note.classList.toggle('detail-stock-sold',amount===0);
  const measure=document.createElement('p');const selected=current.querySelector('.sz .chip[aria-pressed="true"]')?.dataset.s;measure.textContent=selected?'Talle '+selected+' seleccionado. Verificá las medidas en la guía.':'Elegí tu talle para sumarlo sin salir de la foto.';
  const favorite=document.createElement('button');favorite.type='button';favorite.className='text-button favorite-button';favorite.setAttribute('aria-pressed',String(favorites.has(current.dataset.code)));favorite.textContent=favorites.has(current.dataset.code)?'♥ Guardado':'♡ Guardar';favorite.addEventListener('click',()=>toggleFavorite(current));
  const secondary=document.createElement('div');secondary.className='photo-secondary';secondary.append(favorite,shareButton);
  const sizeRow=document.createElement('div');sizeRow.className='detail-size-row';sizeRow.append(sizeLabel,guide);shop.append(price,offer,sizeRow,sizes,add,note,secondary);updateAdd();
}
document.addEventListener('rompiente:photo',event=>{current=cards.find(c=>c.dataset.code===event.detail.code);renderPhotoShop();track('view_product',{code:event.detail.code});});
const helper=document.getElementById('size-helper');
helper.addEventListener('submit',event=>{
  event.preventDefault();
  const rec=compareFit(document.getElementById('waist-measure').value,document.getElementById('measure-type').value,document.getElementById('fit-preference').value);
  const target=document.getElementById('size-result');
  if(!rec){target.textContent='Ingresá una medida válida en centímetros.';return;}
  if(rec.outside){target.textContent='Esa medida queda fuera de la guía general. Consultanos antes de comprar para revisar el modelo y su calce.';return;}
  const describe=s=>'talle '+s.size+': '+String(s.waist).replace('.',',')+' cm de cintura en plano ('+String(s.waist*2).replace('.',',')+' cm de contorno) y '+s.length+' cm de largo lateral';
  target.textContent='La medida más cercana es el '+describe(rec.best)+'. '+(rec.larger?'Para comparar una opción más suelta, mirá también el '+describe(rec.larger)+'. ':rec.noLarger?'No tenemos una opción mayor en esta guía. ':rec.alternate?'Compará también el talle '+rec.alternate.size+'. ':'')+'Medí el largo desde la cintura por el lateral y comparalo con tu prenda. Puede haber variaciones de 1–3 cm; confirmá las medidas del modelo si estás entre talles.';
});

function openDeepLink() {
  const code=new URLSearchParams(location.search).get('modelo') || location.hash.slice(1);
  const target=cards.find(c=>c.id===code?.toLowerCase());if(!target)return;
  document.querySelector('.size-filters [data-filter="all"]').click();
  target.scrollIntoView({block:'center',behavior:'instant'});target.querySelector('.photo-trigger').click();
}
document.addEventListener('rompiente:entered',openDeepLink);
window.addEventListener('hashchange',()=>{if(!document.body.classList.contains('entry-pending'))openDeepLink();});
document.addEventListener('rompiente:filter',e=>track('filter',e.detail));
document.addEventListener('rompiente:added',e=>{track('add_to_cart',e.detail);renderPhotoShop();});
document.addEventListener('rompiente:stock',()=>{updateInventoryBadges();renderPhotoShop();});
if(viewer.open){current=cards.find(c=>c.dataset.code===viewer.querySelector('.photo-stage').dataset.product);renderPhotoShop();}
track('page_view');
