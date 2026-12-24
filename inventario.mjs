// Only the published inventory tab is read. The private workbook is never shared.
export const INVENTORY_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRGwqY6zs7DTahgQkXCqKnFmmdQCpQhHSYaSlIWLt_25gVruklnKmnpEH3w0ej8WaqL6sRHMZob88cM/pub?gid=384467127&single=true&output=csv';
const SIZES = ['32', '34', '36', '38'];
const REFRESH_MS = 15000;
const MIN_ATTEMPT_MS = 10000;

function csvRows(text) {
  if (typeof text !== 'string' || text.length > 100000) throw new Error('Inventario inválido');
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && (c === ',' || c === '\n' || c === '\r')) {
      row.push(cell); cell = '';
      if (c !== ',') {
        rows.push(row); row = [];
        if (c === '\r' && text[i + 1] === '\n') i++;
      }
    } else cell += c;
  }
  if (quoted) throw new Error('CSV incompleto');
  row.push(cell); rows.push(row);
  return rows.filter(r => r.some(c => c.trim()));
}

export function parseInventory(text, knownCodes) {
  const rows = csvRows(text);
  const headers = rows.shift()?.map(s => s.replace(/^\uFEFF/, '').trim().toLowerCase());
  const codeColumn = headers?.findIndex(s => s === 'código' || s === 'codigo');
  const columns = SIZES.map(size => headers?.indexOf(size) ?? -1);
  const totalColumn = headers?.indexOf('total') ?? -1;
  if (!(codeColumn >= 0) || columns.includes(-1)) throw new Error('Faltan columnas de inventario');
  const inventory = new Map();
  for (const row of rows) {
    const code = (row[codeColumn] || '').trim().toUpperCase();
    if (code === 'TOTAL') continue;
    if (!/^R\d{2}$/.test(code) || inventory.has(code)) throw new Error('Código inválido o repetido');
    const counts = columns.map(column => {
      const raw = (row[column] ?? '').trim();
      if (!/^\d+$/.test(raw)) throw new Error('Cantidad vacía o inválida');
      const count = Number(raw);
      if (!Number.isSafeInteger(count) || count > 999) throw new Error('Cantidad fuera de rango');
      return count;
    });
    if (totalColumn >= 0 && String(counts.reduce((a, b) => a + b, 0)) !== (row[totalColumn] ?? '').trim()) throw new Error('El total no coincide');
    inventory.set(code, Object.fromEntries(SIZES.map((size, i) => [size, counts[i]])));
  }
  if (![...inventory.keys()].some(code => knownCodes.has(code))) throw new Error('Inventario vacío o desconocido');
  // R09: agotado confirmado por el responsable el 22/12/2026; retirar override al reponer.
  if (knownCodes.has('R09')) inventory.set('R09', { '32': 0, '34': 0, '36': 0, '38': 0 });
  // R06: agotado confirmado el 24/12/2026; retirar override al reponer.
  if (knownCodes.has('R06')) inventory.set('R06', { '32': 0, '34': 0, '36': 0, '38': 0 });
  return new Map([...inventory].filter(([code]) => knownCodes.has(code)));
}

export function reconcileOrderStock(order, inventory) {
  let adjusted = false;
  for (const [code, stock] of inventory) {
    const product = order.products.get(code);
    if (product) product.stock = { ...stock };
  }
  for (const [key, item] of order.items) {
    const limit = order.limit(item.code, item.size);
    if (item.quantity <= limit) continue;
    adjusted = true;
    if (!limit) order.items.delete(key);
    else item.quantity = limit;
  }
  return adjusted;
}

function startInventory() {
  const cards = [...document.querySelectorAll('.card[data-code]')];
  const knownCodes = new Set(cards.map(card => card.dataset.code));
  let pending, lastAttempt = 0, lastSnapshot = '';
  async function refresh() {
    if (pending) return pending;
    if (Date.now() - lastAttempt < MIN_ATTEMPT_MS) return;
    lastAttempt = Date.now();
    pending = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const url = new URL(INVENTORY_URL);
        url.searchParams.set('_', String(Date.now()));
        const response = await fetch(url, { signal: controller.signal, credentials: 'omit', cache: 'no-store' });
        if (!response.ok) throw new Error('Inventario no disponible');
        const inventory = parseInventory(await response.text(), knownCodes);
        document.documentElement.dataset.stockSource = 'google-sheets';
        document.documentElement.dataset.stockCheckedAt = new Date().toISOString();
        document.documentElement.dataset.stockStatus = 'ok';
        const snapshot = JSON.stringify([...inventory].sort(([a], [b]) => a.localeCompare(b)));
        if (snapshot === lastSnapshot) return;
        let changed = false;
        for (const card of cards) {
          const stock = inventory.get(card.dataset.code);
          // Missing rows retain their last known stock (e.g. the confirmed R23).
          if (!stock) continue;
          for (const button of card.querySelectorAll('.sz .chip')) {
            const qty = stock[button.dataset.s];
            if (qty === undefined) continue;
            changed ||= Number(button.dataset.q) !== qty;
            button.dataset.q = String(qty);
            button.disabled = qty === 0;
            if (!qty) button.setAttribute('aria-pressed', 'false');
          }
          const units = Object.values(stock).reduce((a, b) => a + b, 0);
          card.classList.toggle('is-sold-out', units === 0);
          const label = units === 0 ? 'Agotado' : units === 1 ? 'Última unidad disponible' : `${units} unidades disponibles`;
          card.dataset.stockLabel = label;
          card.querySelector('.stock').textContent = label;
          const badge = card.querySelector('.availability-badge');
          if (badge) badge.textContent = units === 0 ? 'Agotado' : 'Disponible para entrega';
        }
        lastSnapshot = snapshot;
        // Always notify on first successful read; listeners keep selections and totals in sync.
        document.dispatchEvent(new CustomEvent('rompiente:stock', { detail: { inventory, changed } }));
      } catch {
        // A timeout, unpublished tab, or invalid edit must never zero valid stock.
        document.documentElement.dataset.stockStatus = 'fallback';
      } finally { clearTimeout(timeout); }
    })().finally(() => { pending = null; });
    return pending;
  }
  const ready = refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, REFRESH_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.addEventListener('focus', refresh);
  window.addEventListener('online', refresh);
  return ready;
}

export const initialInventory = typeof document !== 'undefined' ? startInventory() : Promise.resolve();
