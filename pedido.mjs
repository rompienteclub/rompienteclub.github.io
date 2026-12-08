import {whatsappUrl, cleanText, track} from './compras-core.mjs?v=20261204-fit';
import {initialInventory, reconcileOrderStock} from './inventario.mjs?v=20261208-drive';
const money = (value) => `$ ${new Intl.NumberFormat('es-UY').format(value)}`;

// Stock and prices always come from the current catalog, never saved browser data.
export class Order {
  constructor(products, saved = []) {
    this.products = new Map(products.map((product) => [product.code, product]));
    this.items = new Map();
    if (!Array.isArray(saved)) return;
    for (const item of saved) {
      if (!item || typeof item.code !== 'string' || typeof item.size !== 'string' || !Number.isSafeInteger(item.quantity) || item.quantity <= 0) continue;
      const limit = this.limit(item.code, item.size);
      const quantity = Math.min(limit, this.quantity(item.code, item.size) + item.quantity);
      if (quantity > 0) this.items.set(this.key(item.code, item.size), { code: item.code, size: item.size, quantity });
    }
  }
  key(code, size) { return `${code}:${size}`; }
  limit(code, size) {
    const quantity = this.products.get(code)?.stock[size];
    return Number.isSafeInteger(quantity) && quantity > 0 ? quantity : 0;
  }
  quantity(code, size) { return this.items.get(this.key(code, size))?.quantity || 0; }
  change(code, size, difference) {
    if (!Number.isSafeInteger(difference)) return false;
    const next = this.quantity(code, size) + difference;
    if (next < 0 || next > this.limit(code, size) || !this.products.has(code)) return false;
    if (!next) this.items.delete(this.key(code, size));
    else this.items.set(this.key(code, size), { code, size, quantity: next });
    return true;
  }
  remove(code, size) { this.items.delete(this.key(code, size)); }
  get lines() { return Array.from(this.items.values(), (item) => ({ ...item, product: this.products.get(item.code) })); }
  get units() { return this.lines.reduce((sum, item) => sum + item.quantity, 0); }
  get hasBundle() { return this.units >= 3; }
  unitPrice(product) { return this.hasBundle ? 1600 : product.price; }
  get subtotal() { return this.lines.reduce((sum, item) => sum + item.quantity * item.product.price, 0); }
  get total() { return this.lines.reduce((sum, item) => sum + item.quantity * this.unitPrice(item.product), 0); }
  get deposit() { return Math.round(this.total / 2); }
  get balance() { return this.total - this.deposit; }
  get savings() { return this.subtotal - this.total; }
  save() { return Array.from(this.items.values()); }
  message() {
    return ['Hola, quiero reservar este pedido en preventa de Rompiente Club:', '',
      ...this.lines.map(({ product, size, quantity }) => `${quantity} × ${product.code} ${product.name} · talle ${size} · ${money(this.unitPrice(product))} c/u · ${money(this.unitPrice(product) * quantity)}`),
      ...(this.hasBundle ? ['', 'Precio por cantidad: todas las prendas a $ 1.600 c/u.'] : []),
      '', `Total de prendas: ${money(this.total)} UYU.`, `Seña para reservar (50%): ${money(this.deposit)} UYU.`, `Saldo al estar listo para entregar (50%): ${money(this.balance)} UYU.`, 'Envío no incluido. ¿Me confirman cupo y datos para pagar la seña?'].join('\n');
  }
}

if (typeof document !== 'undefined') { await initialInventory; setupOrder(); }

function setupOrder() {
  const key = 'rompiente.order.v1';
  const cardElements = Array.from(document.querySelectorAll('.card'));
  const products = cardElements.map((card) => ({
    code: card.dataset.code,
    name: card.dataset.name,
    price: Number(card.querySelector('.price').textContent.replace(/\D/g, '')),
    image: card.querySelector('.ph img').getAttribute('src'),
    stock: Object.fromEntries(Array.from(card.querySelectorAll('.sz .chip'), (button) => [button.dataset.s, button.disabled ? 0 : Number(button.dataset.q)])),
  }));
  let saved = [];
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null');
    if (data && Date.now() - data.updatedAt < 30 * 86400000) saved = data.items;
  } catch { /* Ignore an invalid or unavailable saved selection. */ }
  const order = new Order(products, saved);
  const drawer = document.getElementById('order-drawer');
  const list = drawer.querySelector('.order-items');
  const bar = document.querySelector('.order-bar');
  const notice = document.getElementById('shop-notice');
  let lastTrigger;
  let noticeTimer;
  let reference = '';
  const checkout = drawer.querySelector('.order-checkout');
  const contact = document.getElementById('order-contact');
  const payment = document.getElementById('payment-method');
  const delivery = document.getElementById('delivery-method');
  const zone = document.getElementById('delivery-zone');
  const buyer = document.getElementById('buyer-name');
  const send = drawer.querySelector('.order-send');
  function checkoutMessage() {
    const extra = [reference ? 'Referencia de selección: ' + reference : '', buyer.value ? 'Nombre: ' + cleanText(buyer.value,70) : '', 'Pago preferido: ' + payment.value, 'Entrega: ' + delivery.value, delivery.value === 'Envío' && zone.value ? 'Zona: ' + cleanText(zone.value) : ''].filter(Boolean);
    return order.message() + '\n\n' + extra.join('\n');
  }
  function updateMessage() { send.href = whatsappUrl(contact.value, checkoutMessage()); }
  for (const field of [contact,payment,delivery,zone,buyer]) field.addEventListener('input', () => {
    document.getElementById('delivery-zone-label').hidden = delivery.value !== 'Envío'; updateMessage();
  });
  send.addEventListener('click', event => {
    if (!order.units) { event.preventDefault(); return; }
    if (delivery.value === 'Envío' && !zone.value.trim()) { event.preventDefault(); zone.setCustomValidity('Indicá tu localidad o barrio para coordinar el envío.'); zone.reportValidity();zone.focus();return; }
    if(!reference) reference='RC-' + Date.now().toString(36).toUpperCase() + '-' + crypto.getRandomValues(new Uint16Array(1))[0].toString(36).toUpperCase();
    document.getElementById('order-reference').textContent='Selección ' + reference + ' preparada. Enviá el mensaje por WhatsApp; la reserva queda confirmada al verificar el cupo y recibir la seña del 50%.';
    updateMessage(); track('whatsapp_intent',{units:order.units,payment:payment.value,delivery:delivery.value});
  });
  zone.addEventListener('input',()=>zone.setCustomValidity(''));

  function announce(text) {
    notice.textContent = text;
    notice.classList.add('is-visible');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.classList.remove('is-visible'), 3500);
  }
  function persist() {
    try { localStorage.setItem(key, JSON.stringify({ updatedAt: Date.now(), items: order.save() })); }
    catch { /* Buying remains available when browser storage is disabled. */ }
  }
  function selectedSize(card) { return card.querySelector('.sz .chip[aria-pressed="true"]')?.dataset.s; }
  function updateAddButtons() {
    for (const card of cardElements) {
      const button = card.querySelector('.add-to-order');
      const size = selectedSize(card);
      const soldOut = !Object.values(order.products.get(card.dataset.code).stock).some(quantity => quantity > 0);
      const full = size && order.quantity(card.dataset.code, size) >= order.limit(card.dataset.code, size);
      button.disabled = !size || full;
      button.textContent = soldOut ? 'Agotado' : full ? 'Ya sumaste las disponibles' : size ? `Sumar talle ${size} al pedido` : 'Elegí un talle';
    }
  }
  function makeButton(label, action, code, size) {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = label;
    button.dataset.action = action; button.dataset.code = code; button.dataset.size = size;
    return button;
  }
  function render() {
    list.replaceChildren();
    for (const { product, size, quantity } of order.lines) {
      const item = document.createElement('li'); item.className = 'order-item';
      const image = document.createElement('img'); image.src = product.image; image.alt = product.name; image.width = 88; image.height = 74;
      const details = document.createElement('div'); details.className = 'order-item-info';
      const name = document.createElement('h3'); name.textContent = product.name;
      const meta = document.createElement('p'); meta.textContent = `${product.code} · Talle ${size} · ${money(order.unitPrice(product))} c/u`;
      const controls = document.createElement('div'); controls.className = 'quantity-control';
      const minus = makeButton('−', 'less', product.code, size); minus.setAttribute('aria-label', `Quitar una unidad de ${product.name}, talle ${size}`);
      const amount = document.createElement('span'); amount.textContent = String(quantity); amount.setAttribute('aria-label', `${quantity} unidades`);
      const plus = makeButton('+', 'more', product.code, size); plus.disabled = quantity >= order.limit(product.code, size); plus.setAttribute('aria-label', `Sumar una unidad de ${product.name}, talle ${size}`);
      const remove = makeButton('Quitar', 'remove', product.code, size); remove.className = 'order-remove'; remove.setAttribute('aria-label', `Quitar ${product.name}, talle ${size}, del pedido`);
      controls.append(minus, amount, plus, remove); details.append(name, meta, controls);
      const subtotal = document.createElement('strong'); subtotal.className = 'order-item-subtotal'; subtotal.textContent = money(order.unitPrice(product) * quantity);
      item.append(image, details, subtotal); list.append(item);
    }
    const count = `${order.units} ${order.units === 1 ? 'Boardshort' : 'Boardshorts'}`;
    for (const el of document.querySelectorAll('.order-count')) el.textContent = String(order.units);
    for (const button of document.querySelectorAll('.order-open')) button.hidden = false;
    document.querySelector('.order-bar-count').textContent = count;
    document.querySelector('.order-bar-total').textContent = money(order.total) + (order.hasBundle ? ' · Ahorrás ' + money(order.savings) : '');
    document.getElementById('order-total').textContent = `${money(order.total)} UYU`;
    document.getElementById('order-deposit').textContent = `${money(order.deposit)} UYU`;
    document.getElementById('order-balance').textContent = `${money(order.balance)} UYU`;
    drawer.querySelector('.order-promo').textContent = order.hasBundle
      ? `Precio por cantidad aplicado: todos a $ 1.600. Ahorrás ${money(order.savings)}.`
      : `Sumá ${3 - order.units} ${3 - order.units === 1 ? 'Boardshort más' : 'Boardshorts más'} y todos quedan a $ 1.600 cada uno.`;
    drawer.querySelector('.order-empty').hidden = order.units > 0;
    drawer.querySelector('.order-summary').hidden = order.units === 0;
    checkout.hidden = order.units === 0;
    updateMessage();
    renderSuggestions();
    bar.hidden = order.units === 0;
    document.body.classList.toggle('has-order', order.units > 0);
    updateAddButtons();
  }
  function renderSuggestions() {
    const area = document.getElementById('order-suggestions'); area.replaceChildren();
    if (!order.units || order.hasBundle) return;
    const size = order.lines[order.lines.length-1]?.size;
    const candidates = products.filter(p=>p.stock[size] > order.quantity(p.code,size) && !order.lines.some(l=>l.code===p.code)).slice(0,3);
    if(!candidates.length)return;
    const title=document.createElement('h3');title.textContent='Completá tu combo · talle '+size;area.append(title);
    for(const product of candidates){
      const button=document.createElement('button');button.type='button';button.className='combo-suggestion';
      const image=document.createElement('img');image.src=product.image;image.alt='';image.width=60;image.height=60;
      const label=document.createElement('span');label.textContent='Sumar '+product.name+' · '+size;
      button.append(image,label);button.addEventListener('click',()=>addProduct(product.code,size));area.append(button);
    }
  }
  function addProduct(code,size) {
    const card = cardElements.find(c=>c.dataset.code===code);
    if(!card || !size)return;
    if(!order.change(code,size,1)){announce('Ya sumaste todas las unidades disponibles de ese talle.');return;}
    persist();render();announce(card.dataset.name+', talle '+size+', sumado a tu pedido.');
    document.dispatchEvent(new CustomEvent('rompiente:added',{detail:{code,size,units:order.units}}));
  }
  document.addEventListener('rompiente:add', e=>addProduct(e.detail.code,e.detail.size));
  function addCard(card) {
    const size = selectedSize(card);
    if (!size) return;
    addProduct(card.dataset.code,size);
  }
  for (const card of cardElements) {
    const row = card.querySelector('.row');
    const add = document.createElement('button'); add.className = 'btn add-to-order'; add.type = 'button'; add.disabled = true;
    add.addEventListener('click', () => addCard(card));
    row.querySelector('a').classList.add('direct-order');
    row.prepend(add);
  }
  document.addEventListener('click', (event) => {
    if (event.target.closest('.chip')) updateAddButtons();
  });
  for (const button of document.querySelectorAll('.order-open')) {
    button.addEventListener('click', () => { lastTrigger = button; drawer.showModal(); track('view_cart',{units:order.units}); });
  }
  drawer.querySelector('.order-close').addEventListener('click', () => drawer.close());
  for (const button of drawer.querySelectorAll('.order-continue')) {
    button.addEventListener('click', () => {
      const wasEmpty = order.units === 0;
      drawer.close();
      if (wasEmpty) document.getElementById('modelos').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  }
  let backdrop = false;
  drawer.addEventListener('pointerdown', (event) => { backdrop = event.target === drawer; });
  drawer.addEventListener('click', (event) => { if (backdrop && event.target === drawer) drawer.close(); backdrop = false; });
  drawer.addEventListener('close', () => lastTrigger?.focus({ preventScroll: true }));
  list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, code, size } = button.dataset;
    const oldIndex = order.lines.findIndex((item) => item.code === code && item.size === size);
    if (action === 'remove') order.remove(code, size);
    else order.change(code, size, action === 'more' ? 1 : -1);
    persist(); render();
    const remaining = Array.from(list.querySelectorAll('button[data-action]'));
    const next = remaining.find((b) => b.dataset.code === code && b.dataset.size === size && b.dataset.action === action && !b.disabled);
    (next || list.children[Math.min(oldIndex, list.children.length - 1)]?.querySelector('button') || drawer.querySelector('.order-close')).focus();
    announce(`Pedido actualizado: ${order.units} ${order.units === 1 ? 'Boardshort' : 'Boardshorts'}, ${money(order.total)}.`);
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== key) return;
    try {
      const data = JSON.parse(event.newValue || 'null');
      const fresh = new Order(products, data?.items);
      order.items = fresh.items; render();
    } catch { /* Keep this visit's selection if another tab writes invalid data. */ }
  });
  document.addEventListener('rompiente:stock', event => {
    const adjusted = reconcileOrderStock(order, event.detail.inventory);
    persist(); render();
    if (adjusted) announce('Actualizamos tu pedido porque cambió la disponibilidad de un talle.');
  });
  render();
}
