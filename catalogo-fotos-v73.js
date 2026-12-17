const filters = document.querySelector(".size-filters");
const filterButtons = Array.from(filters.querySelectorAll("button"));
const results = document.querySelector(".filter-results");

function setSize(card, size) {
  if (size && (size.disabled || Number(size.dataset.q) <= 0)) return;
  for (const button of card.sizes) {
    button.setAttribute("aria-pressed", String(button === size));
  }

  card.order.classList.toggle("dis", !size);
  card.order.hidden = !size;
  if (!size) {
    card.stock.textContent = card.total;
    card.order.textContent = "Elegí un talle";
    card.order.removeAttribute("href");
    card.order.setAttribute("aria-disabled", "true");
    return;
  }

  const { s: number, q: quantity } = size.dataset;
  card.stock.textContent = Number(quantity) > 1
    ? `Talle ${number}: ${quantity} unidades disponibles`
    : `Talle ${number}: última unidad disponible`;

  const { code, name } = card.element.dataset;
  const message = `Hola, quiero comprar el Boardshort ${code} ${name}, talle ${number}. Total: ${card.price} UYU. ¿Coordinamos el pago y la entrega?`;
  card.order.href = `https://wa.me/59895300711?text=${encodeURIComponent(message)}`;
  card.order.textContent = `Comprar talle ${number}`;
  card.order.removeAttribute("aria-disabled");
}

const cards = Array.from(document.querySelectorAll(".card"), (element) => {
  const stock = element.querySelector(".stock");
  const card = {
    element,
    stock,
    total: stock.textContent,
    sizes: Array.from(element.querySelectorAll(".sz .chip")),
    order: element.querySelector(".row .btn"),
    price: element.querySelector(".price").textContent.replace(/\s/g, ""),
  };
  setSize(card);
  for (const size of card.sizes) {
    size.addEventListener("click", () => setSize(card, size));
  }
  return card;
});

function applyFilters() {
  const number = filters.querySelector('[aria-pressed="true"]')?.dataset.filter || 'all';
  let visible = 0;
  for (const card of cards) {
    const size = card.sizes.find(b => b.dataset.s === number && !b.disabled && Number(b.dataset.q) > 0);
    card.element.hidden = number !== 'all' && !size;
    visible += Number(!card.element.hidden);
  }
  results.textContent = visible + (visible === 1 ? ' modelo' : ' modelos') + (number === 'all' ? '' : ' · talle ' + number);
  document.getElementById('catalog-empty').hidden = visible !== 0;
  document.dispatchEvent(new CustomEvent('rompiente:filter', { detail: { size: number, visible } }));
}
for (const filter of filterButtons) filter.addEventListener('click', () => {
  for (const button of filterButtons) button.setAttribute('aria-pressed', String(button === filter));
  for (const card of cards) setSize(card, card.sizes.find(b => b.dataset.s === filter.dataset.filter && !b.disabled));
  applyFilters();
});
const grid = document.querySelector('.grid');
for (const card of [...cards].sort((a,b) => Number(a.element.classList.contains('is-sold-out')) - Number(b.element.classList.contains('is-sold-out')))) grid.append(card.element);
filters.hidden = false;
applyFilters();
document.addEventListener('rompiente:stock', () => {
  for (const card of cards) {
    card.total = card.element.dataset.stockLabel || card.total;
    setSize(card, card.sizes.find(button => button.getAttribute('aria-pressed') === 'true' && !button.disabled));
  }
  for (const card of [...cards].sort((a,b) => Number(a.element.classList.contains('is-sold-out')) - Number(b.element.classList.contains('is-sold-out')))) grid.append(card.element);
  applyFilters();
});

for (const link of document.querySelectorAll(".hero-photos a")) {
  link.addEventListener("click", () => {
    const card = document.querySelector(link.hash);
    if (card.hidden) filterButtons[0].click();
  });
}

const guide = document.getElementById("size-guide");
let guideTrigger;

for (const button of document.querySelectorAll(".size-guide-link")) {
  button.addEventListener("click", () => {
    guideTrigger = button;
    guide.showModal();
  });
}

guide.addEventListener("close", () => guideTrigger?.focus({ preventScroll: true }));

const photoViewer = document.getElementById("photo-viewer");
const fullPhoto = document.getElementById("photo-full");
const photoTitle = document.getElementById("photo-title");
const photoBrand = photoViewer.querySelector(".photo-brand");
const photoStage = photoViewer.querySelector(".photo-stage");
const zoomPhoto = photoViewer.querySelector(".photo-zoom");
const previousPhoto = photoViewer.querySelector(".photo-prev");
const nextPhoto = photoViewer.querySelector(".photo-next");
const photoPosition = photoViewer.querySelector(".photo-position");
const photoViews = photoViewer.querySelector(".photo-views");
const choosePhoto = photoViewer.querySelector(".photo-choose");
const photoLabel = photoViewer.querySelector(".photo-view-label");
let photoTrigger, photoProduct, views = [], photoIndex = 0, pressedBackdrop = false;
const prevProduct=photoViewer.querySelector('.product-prev');
const nextProduct=photoViewer.querySelector('.product-next');
const productPosition=photoViewer.querySelector('.product-position');
function productSequence(){
  const ordered=[...grid.querySelectorAll('.card')];
  const shown=ordered.filter(c=>!c.hidden);
  return shown.includes(photoProduct)?shown:ordered;
}
function updateProductNav(){
  if(!photoProduct)return;
  const sequence=productSequence(),i=sequence.indexOf(photoProduct),n=sequence.length;
  const previous=sequence[(i-1+n)%n],next=sequence[(i+1)%n];
  productPosition.textContent=(i+1)+' / '+n;
  prevProduct.disabled=nextProduct.disabled=n<2;
  prevProduct.setAttribute('aria-label','Short anterior: '+(previous?.dataset.name||''));
  nextProduct.setAttribute('aria-label','Short siguiente: '+(next?.dataset.name||''));
  prevProduct.title=previous?.dataset.name||'';
  nextProduct.title=next?.dataset.name||'';
}
function switchProduct(direction){
  if(!photoProduct)return;
  const sequence=productSequence(),n=sequence.length;
  if(n<2)return;
  const card=sequence[(sequence.indexOf(photoProduct)+direction+n)%n];
  photoTrigger=card.querySelector('.photo-trigger');
  displayProduct(card);
  photoViewer.scrollTop=0;
}
prevProduct.addEventListener('click',()=>switchProduct(-1));
nextProduct.addEventListener('click',()=>switchProduct(1));
document.addEventListener('rompiente:filter',()=>{if(photoViewer.open)updateProductNav()});


function setPhotoZoom(zoomed) {
  photoStage.classList.toggle("is-zoomed", zoomed);
  zoomPhoto.setAttribute("aria-pressed", String(zoomed));
  zoomPhoto.querySelector("span").textContent = zoomed ? "Salir del zoom" : "Ampliar";
  zoomPhoto.setAttribute("aria-label", zoomed ? "Salir del zoom" : "Ampliar foto");
  if (zoomed) {
    photoStage.tabIndex = 0;
    requestAnimationFrame(() => photoStage.scrollTo((photoStage.scrollWidth-photoStage.clientWidth)/2,(photoStage.scrollHeight-photoStage.clientHeight)/2));
  } else {
    photoStage.removeAttribute("tabindex");
    photoStage.scrollTo(0,0);
  }
}
function displayView(index) {
  if (!views.length) return;
  photoIndex = (index + views.length) % views.length;
  const view = views[photoIndex];
  fullPhoto.src = view.src;
  fullPhoto.alt = photoProduct.dataset.name + " — " + view.label;
  photoStage.classList.toggle("is-model", Boolean(view.model));
  photoStage.classList.toggle("is-cover", photoIndex===0);
  const cover=photoProduct.querySelector(".photo-trigger img");
  const isHD=photoIndex===0 && cover.dataset.hdCover==="true";
  photoStage.classList.toggle("is-hd-cover",isHD);
  for(const prop of ["--photo-width","--photo-center-x","--photo-center-y","--hd-scale"]){
    if(isHD) fullPhoto.style.setProperty(prop,cover.style.getPropertyValue(prop));
    else fullPhoto.style.removeProperty(prop);
  }
  photoStage.classList.remove("is-original","is-front");
  photoViews.querySelectorAll("button").forEach((b,i)=>{b.setAttribute("aria-pressed",String(i===photoIndex));b.setAttribute("aria-current",String(i===photoIndex))});
  photoLabel.textContent = view.label;
  photoPosition.textContent = (photoIndex+1)+" / "+views.length;
  const active=photoViews.children[photoIndex];
  if(active){
    if(window.matchMedia("(max-width: 760px)").matches)photoViews.scrollLeft=active.offsetLeft-photoViews.offsetLeft-photoViews.clientWidth/2+active.offsetWidth/2;
    else photoViews.scrollTop=active.offsetTop-photoViews.offsetTop-photoViews.clientHeight/2+active.offsetHeight/2;
  }
  setPhotoZoom(false);
}
function displayProduct(card) {
  if (!card) return;
  photoProduct = card;
  const thumbnail = card.querySelector(".photo-trigger img");
  photoTitle.textContent = card.dataset.name;
  photoBrand.textContent = card.querySelector(".brand")?.textContent || "Boardshort largo";
  photoBrand.hidden = false;
  photoStage.dataset.product = card.dataset.code;
  views = [{src:thumbnail.getAttribute("src"),label:"Producto",model:false},...JSON.parse(card.dataset.views||"[]")];
  photoViews.replaceChildren();
  for(const [i,v] of views.entries()) {
    const button=document.createElement("button"); button.type="button";button.setAttribute("aria-label",v.label);button.title=v.label;
    const img=document.createElement("img");img.src=v.src;img.alt=v.label;img.decoding="async";
    button.append(img);button.addEventListener("click",()=>displayView(i));photoViews.append(button);
  }
  previousPhoto.hidden=nextPhoto.hidden=views.length<2;
  displayView(0);
  updateProductNav();
  document.dispatchEvent(new CustomEvent("rompiente:photo",{detail:{code:card.dataset.code}}));
}
function openProduct(card,trigger) {
  if(!card)return;
  photoTrigger=trigger;pressedBackdrop=false;
  displayProduct(card);photoViewer.showModal();photoViewer.scrollTop=0;
}
for (const button of document.querySelectorAll(".photo-trigger,.product-title-link,.product-link")) {
  button.addEventListener("click", (e) => {
    const heroPhoto=button.closest(".hero-photo");
    const card=heroPhoto?document.getElementById(heroPhoto.dataset.product):button.closest(".card");
    if(!card)return;
    e.preventDefault();openProduct(card,button);
  });
}
zoomPhoto.addEventListener("click",()=>setPhotoZoom(!photoStage.classList.contains("is-zoomed")));
previousPhoto.addEventListener("click",()=>displayView(photoIndex-1));
nextPhoto.addEventListener("click",()=>displayView(photoIndex+1));
choosePhoto.addEventListener("click",()=>photoViewer.close());
photoViewer.querySelector(".detail-brand").addEventListener("click",()=>photoViewer.close());
photoViewer.querySelector(".detail-bag").addEventListener("click",()=>photoViewer.close(),true);
photoViewer.addEventListener("keydown",event=>{
  if(photoStage.classList.contains("is-zoomed")) {
    if(event.key==="Escape"){event.preventDefault();setPhotoZoom(false)}
    return;
  }
  if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();displayView(photoIndex+(event.key==="ArrowRight"?1:-1))}
});
let swipeStart;
photoStage.addEventListener("touchstart",e=>{if(!photoStage.classList.contains("is-zoomed"))swipeStart=[e.changedTouches[0].clientX,e.changedTouches[0].clientY]}, {passive:true});
photoStage.addEventListener("touchend",e=>{
  if(!swipeStart)return;
  const p=e.changedTouches[0],dx=p.clientX-swipeStart[0],dy=p.clientY-swipeStart[1];swipeStart=null;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.3)displayView(photoIndex+(dx<0?1:-1));
},{passive:true});
photoViewer.querySelector(".photo-close").addEventListener("click",()=>photoViewer.close());
photoViewer.addEventListener("pointerdown",e=>{pressedBackdrop=e.target===photoViewer});
photoViewer.addEventListener("click",e=>{if(pressedBackdrop&&e.target===photoViewer)photoViewer.close();pressedBackdrop=false});
photoViewer.addEventListener("close",()=>{setPhotoZoom(false);photoTrigger?.focus({preventScroll:true})});

const shopMenu=document.getElementById("shop-menu");
const shopQuery=document.getElementById("shop-query");
const shopResults=document.getElementById("shop-search-results");
const shopLinks=shopMenu.querySelector(".shop-menu-links");
const clearQuery=shopMenu.querySelector(".shop-clear");
let menuTrigger;
const cleanTerm=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
function renderSearch(){
  const q=cleanTerm(shopQuery.value);clearQuery.hidden=!q;shopResults.hidden=!q;shopLinks.hidden=Boolean(q);shopResults.replaceChildren();
  if(!q)return;
  const matches=cards.filter(c=>cleanTerm([c.element.dataset.code,c.element.dataset.name,c.element.dataset.color,c.element.querySelector(".brand")?.textContent].join(" ")).includes(q));
  if(!matches.length){const li=document.createElement("li");li.textContent="No encontramos modelos. Probá con otro nombre o color.";shopResults.append(li);return;}
  for(const {element} of matches){
    const li=document.createElement("li"),b=document.createElement("button"),img=document.createElement("img"),t=document.createElement("span");b.type="button";img.src=element.querySelector(".ph img").src;img.alt="";t.textContent=element.dataset.name+" · "+element.querySelector(".price").textContent;b.append(img,t);li.append(b);shopResults.append(li);
    b.addEventListener("click",()=>{shopMenu.close();filterButtons[0].click();element.scrollIntoView({block:"center",behavior:"instant"});element.querySelector(".photo-trigger").click()});
  }
}
for(const trigger of document.querySelectorAll(".shop-menu-toggle,.shop-search-toggle")){
 trigger.addEventListener("click",()=>{menuTrigger=trigger;shopMenu.showModal();if(trigger.classList.contains("shop-search-toggle"))shopQuery.focus()});
}
shopMenu.querySelector(".shop-menu-close").addEventListener("click",()=>shopMenu.close());
shopMenu.addEventListener("click",e=>{if(e.target===shopMenu)shopMenu.close()});
shopMenu.querySelectorAll("nav a,.shop-menu-footer a").forEach(a=>a.addEventListener("click",()=>shopMenu.close()));
shopMenu.addEventListener("close",()=>{shopQuery.value="";renderSearch();if(!photoViewer.open)menuTrigger?.focus({preventScroll:true})});
shopQuery.addEventListener("input",renderSearch);
clearQuery.addEventListener("click",()=>{shopQuery.value="";renderSearch();shopQuery.focus()});


// Close the guide only when both ends of the gesture are on the backdrop.
let guideBackdrop = false;
guide.addEventListener("pointerdown", (event) => {
  guideBackdrop = event.target === guide;
});
guide.addEventListener("click", (event) => {
  if (guideBackdrop && event.target === guide) guide.close();
  guideBackdrop = false;
});

// Content stays visible without animation support or when motion is reduced.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && typeof Element.prototype.animate === "function") {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (reducedMotion.matches) continue;
      entry.target.animate([
        { opacity: 0.35, transform: "translateY(18px)" },
        { opacity: 1, transform: "translateY(0)" },
      ], { duration: 480, easing: "cubic-bezier(.2,.7,.2,1)" });
    }
  }, { threshold: 0.08 });
  document.querySelectorAll(".card, .catalog-head, .how-layout").forEach((element) => reveal.observe(element));
}

const audio = document.getElementById("aud");
const sound = document.getElementById("snd");
const musicStatus = document.getElementById("music-status");
const musicVolume = document.getElementById("music-volume");
const entry = document.getElementById("club-entry");
const entryButton = document.getElementById("entry-button");
const entryStatus = document.getElementById("entry-status");
const storefront = document.getElementById("storefront");
let entryUnlocked = !entry;
const musicSources = JSON.parse(audio.dataset.playlist || JSON.stringify([audio.dataset.src]));
let musicIndex = 0;
let musicWanted = true;
let musicStarting = null;
try {
  musicWanted = localStorage.getItem("rompiente.music") !== "off";
  const volume = Number(localStorage.getItem("rompiente.volume") ?? 35);
  musicVolume.value = String(Number.isFinite(volume) ? Math.max(0, Math.min(100, volume)) : 35);
} catch { /* Music still works when browser storage is unavailable. */ }

function updateSoundButton() {
  sound.setAttribute("aria-pressed", String(!audio.paused));
  sound.setAttribute("aria-label", audio.paused ? "Activar música" : "Pausar música");
  sound.querySelector(".sound-label").textContent = audio.paused ? "Música" : "Sonando";
  const title = audio.dataset.title || "Música del club";
  musicStatus.textContent = `${title} · ${audio.paused ? "en pausa" : "sonando"}`;
}

function startMusic(fromEntry = false) {
  if (!entryUnlocked && !fromEntry) return Promise.resolve(false);
  if (!musicWanted || document.hidden) return Promise.resolve(false);
  if (musicStarting) return musicStarting;
  if (!audio.paused) return Promise.resolve(true);
  const reel = document.getElementById("model-reel");
  if (reel && !reel.paused && !reel.muted && reel.volume > 0) return Promise.resolve(false);
  if (!audio.hasAttribute("src")) {
    audio.src = `${musicSources[musicIndex]}#t=20`; // Initial entry only; following tracks play in full.
    audio.volume = Number(musicVolume.value) / 100;
  }
  // A blocked autoplay attempt is retried on the next real user interaction.
  musicStarting = audio.play().then(() => true).catch(() => false).finally(() => {
    musicStarting = null;
    if (!musicWanted) audio.pause();
    updateSoundButton();
  });
  return musicStarting;
}

function revealStorefront() {
  entryUnlocked = true; storefront.inert = false; entry.hidden = true; document.body.classList.remove('entry-pending');
  const title = document.getElementById('hero-title'); title.setAttribute('tabindex','-1'); title.focus({preventScroll:true});
  document.dispatchEvent(new Event('rompiente:entered'));
}

if (entry) {
  entry.setAttribute("tabindex", "-1");
  entry.focus({ preventScroll: true });
  entryButton.addEventListener("click", async () => {
    if (entryButton.disabled) return;
    entryButton.disabled = true;
    entryButton.textContent = "Entrando al club…";
    entryStatus.textContent = "Preparando la música.";
    // This explicit click starts every visit with audible playback when permitted.
    musicWanted = true;
    if (Number(musicVolume.value) === 0) musicVolume.value = "35";
    audio.volume = Number(musicVolume.value) / 100;
    const playing = await Promise.race([startMusic(true), new Promise(resolve => setTimeout(() => resolve(false), 4500))]);
    if (!playing) {
      entryButton.disabled = false;
      entryButton.textContent = "Reintentar con música";
      entryStatus.textContent = "No pudimos iniciar la música. Tocá el botón para reintentar.";
      if (!document.getElementById('entry-fallback')) {
        const fallback = document.createElement('button'); fallback.id = 'entry-fallback'; fallback.type = 'button'; fallback.className = 'text-button'; fallback.textContent = 'Entrar y activar la música después';
        fallback.addEventListener('click', () => { musicWanted = false; audio.pause(); revealStorefront(); }); entryStatus.after(fallback);
      }
      return;
    }
    try { localStorage.setItem("rompiente.music", "on"); } catch { /* Playback does not depend on storage. */ }
    entryStatus.textContent = "Bienvenido al club.";
    entry.classList.add("is-leaving");
    if (reducedMotion.matches) revealStorefront();
    else setTimeout(revealStorefront, 1100);
  });
}

sound.addEventListener("click", () => {
  musicWanted = audio.paused;
  try {
    localStorage.setItem("rompiente.music", musicWanted ? "on" : "off");
  } catch { /* The explicit choice is retained for this visit. */ }
  if (musicWanted) startMusic();
  else audio.pause();
});

function unlockMusic(event) {
  if (!event.isTrusted || event.target.closest("#snd, video, #music-volume")) return;
  if (event.type === "keydown" && (event.ctrlKey || event.metaKey || event.altKey || event.key.length > 1 && !["Enter", " "].includes(event.key))) return;
  startMusic();
}
for (const eventName of ["click", "keydown"]) {
  document.addEventListener(eventName, unlockMusic);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    audio.pause();
  } else {
    startMusic();
  }
});

audio.addEventListener("playing", updateSoundButton);
audio.addEventListener("pause", updateSoundButton);
audio.addEventListener("error", updateSoundButton);
audio.addEventListener("ended", () => {
  musicIndex = (musicIndex + 1) % musicSources.length;
  audio.src = musicSources[musicIndex];
  startMusic();
});
musicVolume.closest("label").hidden = false;
musicVolume.addEventListener("input", () => {
  audio.volume = Number(musicVolume.value) / 100;
  try { localStorage.setItem("rompiente.volume", musicVolume.value); } catch { /* Volume works without storage. */ }
});
window.addEventListener("pagehide", () => audio.pause());
sound.hidden = false;
updateSoundButton();
startMusic();

// Play the product reel only while visible. Native controls remain available.
const modelReel = document.getElementById("model-reel");
if (modelReel && "IntersectionObserver" in window) {
  let userPaused = false;
  let reelVisible = false;
  const playButton = document.getElementById('campaign-play');
  function syncReelButton() {
    if (!playButton) return;
    const label = modelReel.paused ? 'Reproducir video' : 'Pausar video';
    playButton.textContent = label;
    playButton.setAttribute('aria-label', label);
  }
  modelReel.addEventListener('play', syncReelButton);
  modelReel.addEventListener('pause', syncReelButton);
  playButton?.addEventListener('click', () => {
    userPaused = !modelReel.paused;
    if (userPaused) modelReel.pause();
    else modelReel.play().catch(syncReelButton);
  });
  document.addEventListener('rompiente:entered', () => {
    if (reelVisible && !reducedMotion.matches && !userPaused) modelReel.play().catch(syncReelButton);
  });
  const reelObserver = new IntersectionObserver(([entry]) => {
    reelVisible = entry.isIntersecting;
    if (!entry.isIntersecting || reducedMotion.matches || userPaused) {
      modelReel.pause();
      return;
    }
    if (!entryUnlocked || document.querySelector("dialog[open]")) return;
    modelReel.play().catch(() => {});
  }, { threshold: 0.4 });
  reelObserver.observe(modelReel);
  audio.addEventListener("playing", () => {
    if (!modelReel.muted && modelReel.volume > 0) modelReel.pause();
  });
  modelReel.addEventListener("volumechange", () => {
    if (!modelReel.muted && modelReel.volume > 0) audio.pause();
  });
  modelReel.addEventListener("play", () => {
    if (!modelReel.muted && modelReel.volume > 0) audio.pause();
  });
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) modelReel.pause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) modelReel.pause();
  });
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("toggle", () => {
      if (dialog.open) modelReel.pause();
    });
  }
}
