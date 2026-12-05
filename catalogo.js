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
    ? `Preventa · Talle ${number}: ${quantity} cupos`
    : `Preventa · Talle ${number}: último cupo`;

  const { code, name } = card.element.dataset;
  const amount = Number(card.price.replace(/\D/g, ""));
  const half = new Intl.NumberFormat('es-UY').format(amount / 2);
  const message = `Hola, quiero reservar en preventa el boardshort ${code} ${name}, talle ${number}. Total: ${card.price} UYU. Seña para reservar (50%): $ ${half} UYU. Saldo al estar listo para entregar (50%): $ ${half} UYU. Envío no incluido. ¿Me confirman cupo y datos para pagar la seña?`;
  card.order.href = `https://wa.me/59895300711?text=${encodeURIComponent(message)}`;
  card.order.textContent = `Reservar talle ${number} con seña`;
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

const brandFilter = document.getElementById('brand-filter');
const colorFilter = document.getElementById('color-filter');
const favoriteFilter = document.getElementById('favorites-filter');
for (const [select, values] of [[brandFilter, cards.map(c => c.element.querySelector('.brand')?.textContent || 'Australia')], [colorFilter, cards.map(c => c.element.dataset.color)]]) {
  for (const value of [...new Set(values)].sort()) { const option = document.createElement('option'); option.value = value; option.textContent = value; select.append(option); }
}
function applyFilters() {
  const number = filters.querySelector('[aria-pressed="true"]')?.dataset.filter || 'all';
  let visible = 0;
  for (const card of cards) {
    const size = card.sizes.find(b => b.dataset.s === number && !b.disabled && Number(b.dataset.q) > 0);
    const brand = card.element.querySelector('.brand')?.textContent || 'Australia';
    card.element.hidden = (number !== 'all' && !size) || (brandFilter.value !== 'all' && brandFilter.value !== brand) || (colorFilter.value !== 'all' && colorFilter.value !== card.element.dataset.color) || (favoriteFilter.getAttribute('aria-pressed') === 'true' && card.element.dataset.favorite !== 'true');
    visible += Number(!card.element.hidden);
  }
  results.textContent = visible + (visible === 1 ? ' modelo' : ' modelos') + (number === 'all' ? '' : ' · talle ' + number);
  document.getElementById('catalog-empty').hidden = visible !== 0;
  document.dispatchEvent(new CustomEvent('rompiente:filter', { detail: { size: number, brand: brandFilter.value, color: colorFilter.value, visible } }));
}
for (const filter of filterButtons) filter.addEventListener('click', () => {
  for (const button of filterButtons) button.setAttribute('aria-pressed', String(button === filter));
  for (const card of cards) setSize(card, card.sizes.find(b => b.dataset.s === filter.dataset.filter && !b.disabled));
  applyFilters();
});
for (const select of [brandFilter, colorFilter]) select.addEventListener('change', applyFilters);
favoriteFilter.addEventListener('click', () => { favoriteFilter.setAttribute('aria-pressed', String(favoriteFilter.getAttribute('aria-pressed') !== 'true')); applyFilters(); });
document.addEventListener('rompiente:favorites', applyFilters);
document.getElementById('clear-filters').addEventListener('click', () => { brandFilter.value = 'all'; colorFilter.value = 'all'; favoriteFilter.setAttribute('aria-pressed','false'); filterButtons[0].click(); });
const grid = document.querySelector('.grid');
for (const card of [...cards].sort((a,b) => Number(a.element.classList.contains('is-sold-out')) - Number(b.element.classList.contains('is-sold-out')))) grid.append(card.element);
filters.hidden = false;
applyFilters();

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
let photoTrigger;
let pressedBackdrop = false;
let photoIndex = 0;

function displayPhoto(index) {
  photoIndex = (index + cards.length) % cards.length;
  const card = cards[photoIndex].element;
  const thumbnail = card.querySelector(".photo-trigger img");
  photoTitle.textContent = card.dataset.name;
  photoBrand.textContent = card.querySelector(".brand")?.textContent ?? "";
  photoBrand.hidden = !photoBrand.textContent;
  photoStage.dataset.product = card.dataset.code;
  const views = [{ src: thumbnail.currentSrc || thumbnail.src, label: card.dataset.real === "true" ? "Foto real" : "Catálogo", original: card.dataset.real !== "true", front: card.dataset.front === "true" }, ...JSON.parse(card.dataset.views || "[]")];
  photoViews.replaceChildren();
  photoViews.hidden = views.length < 2;
  for (const [viewIndex, view] of views.entries()) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = view.label;
    button.setAttribute("aria-pressed", String(viewIndex === 0));
    button.addEventListener("click", () => {
      for (const tab of photoViews.children) tab.setAttribute("aria-pressed", String(tab === button));
      fullPhoto.src = view.src;
      fullPhoto.alt = `${card.dataset.name} · ${view.label}`;
      photoStage.classList.toggle("is-original", Boolean(view.original));
      photoStage.classList.toggle("is-front", Boolean(view.front));
      setPhotoZoom(false);
    });
    photoViews.append(button);
  }
  fullPhoto.alt = thumbnail.alt;
  fullPhoto.src = views[0].src;
  photoStage.classList.toggle("is-original", card.dataset.real !== "true");
  photoStage.classList.toggle("is-front", card.dataset.front === "true");
  choosePhoto.textContent = `Ver ficha de ${card.dataset.name}`;
  photoPosition.textContent = `${photoIndex + 1} de ${cards.length}`;
  setPhotoZoom(false);
  document.dispatchEvent(new CustomEvent("rompiente:photo", {detail: {code: card.dataset.code}}));
}

function setPhotoZoom(zoomed) {
  photoStage.classList.toggle("is-zoomed", zoomed);
  zoomPhoto.setAttribute("aria-pressed", String(zoomed));
  zoomPhoto.textContent = zoomed ? "Volver a tamaño inicial" : "Ampliar 2×";
  if (zoomed) {
    photoStage.tabIndex = 0;
    photoStage.scrollTo(
      (photoStage.scrollWidth - photoStage.clientWidth) / 2,
      (photoStage.scrollHeight - photoStage.clientHeight) / 2
    );
  } else {
    photoStage.removeAttribute("tabindex");
    photoStage.scrollTo(0, 0);
  }
}

for (const button of document.querySelectorAll(".photo-trigger")) {
  button.addEventListener("click", () => {
    const heroPhoto = button.closest(".hero-photo");
    const card = heroPhoto
      ? document.getElementById(heroPhoto.dataset.product)
      : button.closest(".card");
    photoTrigger = button;
    displayPhoto(cards.findIndex((entry) => entry.element === card));
    pressedBackdrop = false;
    photoViewer.showModal();
  });
}

zoomPhoto.addEventListener("click", () => setPhotoZoom(!photoStage.classList.contains("is-zoomed")));
previousPhoto.addEventListener("click", () => displayPhoto(photoIndex - 1));
nextPhoto.addEventListener("click", () => displayPhoto(photoIndex + 1));
choosePhoto.addEventListener("click", () => {
  const card = cards[photoIndex].element;
  if (card.hidden) filterButtons[0].click();
  photoViewer.addEventListener("close", () => {
    card.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" });
    card.querySelector(".sz .chip:not(:disabled)")?.focus({ preventScroll: true });
  }, { once: true });
  photoViewer.close();
});
photoViewer.addEventListener("keydown", (event) => {
  // Preserve arrow-key scrolling while exploring an enlarged photo.
  if (photoStage.classList.contains("is-zoomed")) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    displayPhoto(photoIndex + (event.key === "ArrowRight" ? 1 : -1));
  }
});
photoViewer.querySelector(".photo-close").addEventListener("click", () => photoViewer.close());
photoViewer.addEventListener("pointerdown", (event) => {
  pressedBackdrop = event.target === photoViewer;
});
photoViewer.addEventListener("click", (event) => {
  if (pressedBackdrop && event.target === photoViewer) photoViewer.close();
  pressedBackdrop = false;
});
photoViewer.addEventListener("close", () => photoTrigger?.focus({ preventScroll: true }));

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
