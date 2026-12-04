export const CONTACTS = ['59895300711', '59891965571'];
export const SIZES = [{size:'32',waist:41,length:56},{size:'34',waist:43,length:57},{size:'36',waist:45.5,length:58},{size:'38',waist:48,length:59}];
export function recommendSize(value) {
  const waist = Number(value);
  if (!Number.isFinite(waist) || waist < 30 || waist > 70) return null;
  const sorted = [...SIZES].sort((a,b) => Math.abs(a.waist-waist)-Math.abs(b.waist-waist));
  if (waist < 40 || waist > 49) return {outside:true};
  return {best:sorted[0], alternate:Math.abs(sorted[0].waist-waist) > .7 ? sorted[1] : null};
}
export function productUrl(code, origin='https://rompienteclub.github.io') {
  if (!/^R\d{2}$/.test(code)) throw new Error('Código inválido');
  return origin + '/modelos/' + code.toLowerCase() + '/';
}
export function cleanText(value, limit=100) { return String(value || '').replace(/[\r\n\u0000-\u001f]/g,' ').trim().slice(0,limit); }
export function whatsappUrl(number, message) {
  const phone = CONTACTS.includes(number) ? number : CONTACTS[0];
  return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
}
export function track(name, detail={}) {
  // Product codes and choices only; never buyer name, address or WhatsApp message.
  const allowed = {};
  for (const key of ['code','size','units','brand','color','visible','payment','delivery']) if (detail[key] !== undefined) allowed[key] = detail[key];
  const event = {event:'rompiente_' + name,...allowed};
  window.dataLayer = window.dataLayer || []; window.dataLayer.push(event);
  document.dispatchEvent(new CustomEvent('rompiente:metric',{detail:event}));
}

export function compareFit(value, kind='flat', preference='same') {
  const raw = Number(value);
  if (!['flat','circumference'].includes(kind) || !['same','looser'].includes(preference)) return null;
  const measure = kind === 'circumference' ? raw / 2 : raw;
  const rec = recommendSize(measure);
  if (!rec || rec.outside) return rec;
  const larger = preference === 'looser' ? SIZES.find(s=>s.waist>rec.best.waist) : null;
  return {...rec, larger, noLarger:preference==='looser' && !larger};
}
