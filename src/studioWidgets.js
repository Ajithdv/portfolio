import { PROFILE } from './data/profile.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// ---------------------------------------------------------------------------
// 1. Client Brand Strip & Service Booking Packages
// ---------------------------------------------------------------------------
export function renderBrandsStrip() {
  const container = document.getElementById('brands-strip');
  if (!container) return;

  container.innerHTML = PROFILE.brands
    .map(
      (b) => `
      <div class="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/75 px-5 py-4 backdrop-blur dark:border-white/10 dark:bg-white/[0.03]">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-[11px] uppercase tracking-wider text-accent-500">${escapeHtml(b.period)}</span>
          <span class="rounded-full bg-accent-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-accent-600 dark:text-accent-300">${escapeHtml(b.metric)}</span>
        </div>
        <p class="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">${escapeHtml(b.name)}</p>
        <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(b.role)}</p>
      </div>`
    )
    .join('');
}

export function renderServicePackages() {
  const grid = document.getElementById('services-grid');
  if (!grid) return;

  grid.innerHTML = PROFILE.services
    .map(
      (svc) => `
      <article data-tilt-card data-cursor="BOOK" class="tilt-3d flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur transition hover:border-accent-500/60 hover:shadow-xl dark:border-white/10 dark:bg-white/[0.03]">
        <div>
          <div class="flex items-center justify-between gap-2">
            <span class="rounded-full bg-accent-500/15 px-3 py-1 font-mono text-[11px] font-medium text-accent-600 dark:text-accent-300">${escapeHtml(svc.badge)}</span>
            <span class="font-mono text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(svc.turnaround)}</span>
          </div>
          <h3 class="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">${escapeHtml(svc.title)}</h3>
          <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">${escapeHtml(svc.summary)}</p>
          <ul class="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
            ${svc.deliverables
              .map(
                (item) =>
                  `<li class="flex items-start gap-2"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"></span><span>${escapeHtml(item)}</span></li>`
              )
              .join('')}
          </ul>
        </div>
        <button
          type="button"
          data-book-subject="${escapeHtml(svc.subject)}"
          class="book-service-btn mt-6 inline-flex w-full items-center justify-center rounded-full border border-slate-300 bg-slate-900 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-widest text-white transition hover:border-accent-500 hover:bg-accent-600 dark:border-white/20 dark:bg-white dark:text-slate-950 dark:hover:bg-accent-400 dark:hover:text-white"
        >
          Book This Package →
        </button>
      </article>`
    )
    .join('');

  grid.querySelectorAll('.book-service-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const subjectInput = document.getElementById('subject');
      const messageInput = document.getElementById('message');
      const contactSection = document.getElementById('contact');
      const subjectText = btn.dataset.bookSubject || '';

      if (subjectInput) subjectInput.value = subjectText;
      if (messageInput && !messageInput.value.trim()) {
        messageInput.value = `Hi Ajith, I'd like to discuss ${subjectText.replace('Booking: ', '')} for my upcoming project.`;
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
      setTimeout(() => messageInput?.focus(), 450);
    });
  });
}

// ---------------------------------------------------------------------------
// 2. Interactive Before / After Color Grading Slider
// ---------------------------------------------------------------------------
export function initBeforeAfterSlider() {
  const container = document.getElementById('before-after-container');
  const afterLayer = document.getElementById('before-after-overlay');
  const handle = document.getElementById('before-after-handle');
  const range = document.getElementById('before-after-range');
  if (!container || !afterLayer || !handle || !range) return;

  const setSplit = (pct) => {
    const clamped = Math.max(5, Math.min(95, Number(pct)));
    afterLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    handle.style.left = `${clamped}%`;
    range.value = String(Math.round(clamped));
  };

  setSplit(52);

  range.addEventListener('input', (e) => {
    setSplit(e.target.value);
  });

  let dragging = false;
  const updateFromClientX = (clientX) => {
    const rect = container.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    setSplit(pct);
  };

  container.addEventListener('pointerdown', (e) => {
    dragging = true;
    container.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  });
  container.addEventListener('pointermove', (e) => {
    if (dragging) updateFromClientX(e.clientX);
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
  });
}

// ---------------------------------------------------------------------------
// 3. Filterable Reel & Poster Showcase Gallery + Interactive Reel Player
// ---------------------------------------------------------------------------
export function initShowcaseGallery(onOpenWork) {
  const filterBar = document.getElementById('showcase-filters');
  const grid = document.getElementById('showcase-grid');
  if (!filterBar || !grid) return;

  const categories = ['All', ...new Set(PROFILE.showcaseWorks.map((w) => w.category))];
  const carouselWorks = PROFILE.showcaseWorks.filter((w) => Array.isArray(w.slides) && w.slides.length > 0);
  let activeCat = 'All';
  let showAll = false;
  let activeCarouselId = carouselWorks[0]?.id || '';
  let activeSlideIdx = 0;

  const renderInlineCarouselReader = () => {
    if (activeCat !== 'Carousels' || carouselWorks.length === 0) return '';
    const deck = carouselWorks.find((c) => c.id === activeCarouselId) || carouselWorks[0];
    const slides = deck.slides;
    const idx = Math.max(0, Math.min(slides.length - 1, activeSlideIdx));

    return `
      <div id="inline-carousel-reader" class="col-span-full mb-4 overflow-hidden rounded-3xl border border-slate-200/80 bg-white/85 p-5 shadow-xl backdrop-blur-xl sm:p-7 dark:border-white/15 dark:bg-slate-950/75">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-4 dark:border-white/10">
          <div>
            <p class="font-mono text-[11px] uppercase tracking-widest text-accent-500">Interactive Carousel Reader</p>
            <h3 class="mt-0.5 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">${escapeHtml(deck.title)}</h3>
          </div>
          <div class="flex items-center gap-3">
            <span class="rounded-full bg-accent-500/15 px-3 py-1 font-mono text-xs font-semibold text-accent-600 dark:text-accent-300">
              Slide ${idx + 1} / ${slides.length}
            </span>
            ${
              deck.externalUrl
                ? `<a href="${escapeHtml(deck.externalUrl)}" target="_blank" rel="noopener noreferrer" class="rounded-full border border-slate-300 px-3.5 py-1.5 font-mono text-xs font-medium text-slate-700 transition hover:border-accent-500 hover:text-accent-500 dark:border-white/20 dark:text-slate-200">LinkedIn &nearr;</a>`
                : ''
            }
          </div>
        </div>

        <!-- Deck Switcher Pills -->
        <div class="mt-4 flex flex-wrap gap-2">
          ${carouselWorks
            .map((c) => {
              const isCurrent = c.id === deck.id;
              return `
              <button
                type="button"
                data-deck-id="${escapeHtml(c.id)}"
                class="deck-switch-btn rounded-xl px-3 py-1.5 font-mono text-[11px] transition ${
                  isCurrent
                    ? 'bg-accent-600 text-white shadow-sm'
                    : 'bg-slate-200/70 text-slate-700 hover:bg-slate-300/70 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/20'
                }"
              >
                ${escapeHtml(c.title)} (${c.slides.length})
              </button>`;
            })
            .join('')}
        </div>

        <!-- Main Slide Stage -->
        <div id="carousel-stage" class="relative mt-5 flex items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-950/95 p-3 sm:p-5 dark:border-white/10">
          <button
            id="carousel-prev-btn"
            type="button"
            aria-label="Previous slide"
            class="absolute left-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur transition hover:bg-accent-600"
          >
            &larr;
          </button>

          <img
            id="carousel-active-slide"
            src="${escapeHtml(slides[idx])}"
            alt="${escapeHtml(deck.title)} — Slide ${idx + 1}"
            class="max-h-[540px] w-auto rounded-xl object-contain shadow-2xl"
          />

          <button
            id="carousel-next-btn"
            type="button"
            aria-label="Next slide"
            class="absolute right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur transition hover:bg-accent-600"
          >
            &rarr;
          </button>
        </div>

        <!-- All Slides Thumbnail Strip -->
        <div class="mt-4 flex gap-2.5 overflow-x-auto pb-2">
          ${slides
            .map(
              (src, sIdx) => `
              <button
                type="button"
                data-slide-idx="${sIdx}"
                aria-label="Go to slide ${sIdx + 1}"
                class="slide-thumb-btn relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  sIdx === idx
                    ? 'border-accent-500 ring-2 ring-accent-500/40'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }"
              >
                <img src="${escapeHtml(src)}" alt="Slide ${sIdx + 1}" loading="lazy" class="h-full w-full object-cover" />
                <span class="absolute bottom-0.5 right-0.5 rounded bg-black/75 px-1 font-mono text-[9px] text-white">${sIdx + 1}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>`;
  };

  const renderCards = () => {
    const filtered =
      activeCat === 'All'
        ? PROFILE.showcaseWorks
        : PROFILE.showcaseWorks.filter((w) => w.category === activeCat);

    const items = activeCat === 'All' && !showAll ? filtered.slice(0, 6) : filtered;

    const cardsHtml = items
      .map((work) => {
        const hasSlides = Array.isArray(work.slides) && work.slides.length > 0;
        const hasExternal = Boolean(work.externalUrl);
        const cursorLabel = hasSlides ? 'SLIDES' : hasExternal ? 'VIEW' : 'PLAY';
        const actionIcon = hasSlides
          ? `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="4" width="14" height="16" rx="2"/><path d="M21 7v10"/></svg>`
          : hasExternal
            ? `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`
            : `<svg class="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;

        return `
        <article
          data-tilt-card
          data-cursor="${cursorLabel}"
          data-work-id="${escapeHtml(work.id)}"
          class="showcase-card tilt-3d group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 shadow-sm backdrop-blur transition hover:border-accent-500/60 hover:shadow-xl dark:border-white/10 dark:bg-white/[0.03]"
        >
          <div>
            <div class="relative aspect-video overflow-hidden bg-slate-950">
              ${
                work.previewImg
                  ? `<img src="${escapeHtml(work.previewImg)}" alt="${escapeHtml(work.title)}" loading="lazy" class="absolute inset-0 h-full w-full object-cover ${escapeHtml(work.previewPosition || 'object-center')} transition duration-500 group-hover:scale-105" />
                     <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/55"></div>`
                  : `<div class="absolute inset-0 opacity-75 transition duration-500 group-hover:scale-105" style="background: radial-gradient(circle at 25% 25%, ${escapeHtml(work.accent)}55, transparent 60%), linear-gradient(135deg, #090912 0%, #161426 100%);"></div>
                     <div class="absolute inset-x-5 bottom-4 flex items-end gap-1 opacity-60 transition duration-300 group-hover:opacity-100">
                       <span class="h-3 w-1.5 rounded-full bg-white/70 transition-all duration-300 group-hover:h-6"></span>
                       <span class="h-5 w-1.5 rounded-full bg-accent-400 transition-all duration-300 group-hover:h-9"></span>
                       <span class="h-2 w-1.5 rounded-full bg-rose-400 transition-all duration-300 group-hover:h-7"></span>
                       <span class="h-6 w-1.5 rounded-full bg-sky-400 transition-all duration-300 group-hover:h-4"></span>
                       <span class="h-4 w-1.5 rounded-full bg-white/70 transition-all duration-300 group-hover:h-8"></span>
                     </div>`
              }
              <div class="relative flex h-full flex-col justify-between p-5 text-white">
                <div class="flex items-center justify-between font-mono text-[11px]">
                  <span class="rounded-full bg-black/50 px-2.5 py-0.5 backdrop-blur">${escapeHtml(work.category)}</span>
                  <span class="rounded-full bg-black/50 px-2.5 py-0.5 text-slate-300 backdrop-blur">${escapeHtml(work.duration)}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="font-mono text-xs font-semibold text-accent-300">${escapeHtml(work.metric)}</span>
                  <span class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:scale-110 group-hover:bg-accent-600">
                    ${actionIcon}
                  </span>
                </div>
              </div>
            </div>

            <div class="p-6 pb-4">
              <p class="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">${escapeHtml(work.client)}</p>
              <h3 class="mt-1.5 font-display text-lg font-bold text-slate-900 group-hover:text-accent-500 dark:text-white">
                ${escapeHtml(work.title)}
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">${escapeHtml(work.description)}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 px-6 pb-6 pt-2">
            <div class="flex flex-wrap gap-1.5">
              ${work.tools
                .map(
                  (t) =>
                    `<span class="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-white/10 dark:text-slate-200">${escapeHtml(t)}</span>`
                )
                .join('')}
            </div>
            ${
              hasSlides
                ? `<span class="font-mono text-xs font-semibold text-accent-500">View Slides &rarr;</span>`
                : hasExternal
                  ? `<a href="${escapeHtml(work.externalUrl)}" target="_blank" rel="noopener noreferrer" class="font-mono text-xs font-semibold text-accent-500 hover:underline">LinkedIn &nearr;</a>`
                  : ''
            }
          </div>
        </article>`;
      })
      .join('');

    const toggleBtn =
      activeCat === 'All' && filtered.length > 6
        ? `<div class="col-span-full mt-2 flex justify-center">
            <button id="toggle-all-works" type="button" class="rounded-full border border-slate-300 bg-white/80 px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-widest text-slate-800 backdrop-blur transition hover:border-accent-500 hover:text-accent-500 dark:border-white/20 dark:bg-white/5 dark:text-slate-100">
              ${showAll ? 'Show Fewer' : `Show All ${filtered.length} Works`}
            </button>
          </div>`
        : '';

    grid.innerHTML = renderInlineCarouselReader() + cardsHtml + toggleBtn;

    // Wire inline carousel controls when visible
    const prevBtn = document.getElementById('carousel-prev-btn');
    const nextBtn = document.getElementById('carousel-next-btn');
    const deck = carouselWorks.find((c) => c.id === activeCarouselId) || carouselWorks[0];
    if (prevBtn && deck) {
      prevBtn.addEventListener('click', () => {
        activeSlideIdx = (activeSlideIdx - 1 + deck.slides.length) % deck.slides.length;
        renderCards();
      });
    }
    if (nextBtn && deck) {
      nextBtn.addEventListener('click', () => {
        activeSlideIdx = (activeSlideIdx + 1) % deck.slides.length;
        renderCards();
      });
    }
    grid.querySelectorAll('.deck-switch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCarouselId = btn.dataset.deckId || activeCarouselId;
        activeSlideIdx = 0;
        renderCards();
      });
    });
    grid.querySelectorAll('.slide-thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSlideIdx = Number(btn.dataset.slideIdx) || 0;
        renderCards();
      });
    });

    const carouselStage = document.getElementById('carousel-stage');
    if (carouselStage && deck) {
      let touchStartX = null;
      carouselStage.addEventListener(
        'touchstart',
        (e) => {
          touchStartX = e.changedTouches?.[0]?.clientX ?? null;
        },
        { passive: true }
      );
      carouselStage.addEventListener('touchend', (e) => {
        if (touchStartX === null) return;
        const dx = (e.changedTouches?.[0]?.clientX ?? touchStartX) - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) < 40) return;
        activeSlideIdx =
          dx < 0
            ? (activeSlideIdx + 1) % deck.slides.length
            : (activeSlideIdx - 1 + deck.slides.length) % deck.slides.length;
        renderCards();
      });
    }

    const canHoverPreview =
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    grid.querySelectorAll('.showcase-card').forEach((card) => {
      const work = PROFILE.showcaseWorks.find((w) => w.id === card.dataset.workId);
      if (canHoverPreview && work?.videoUrl && /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(work.videoUrl)) {
        const mediaBox = card.querySelector('.aspect-video');
        let previewVideo = null;
        card.addEventListener('pointerenter', () => {
          if (!mediaBox) return;
          if (!previewVideo) {
            previewVideo = document.createElement('video');
            previewVideo.src = work.videoUrl;
            previewVideo.muted = true;
            previewVideo.loop = true;
            previewVideo.playsInline = true;
            previewVideo.preload = 'metadata';
            previewVideo.className =
              'pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300';
            if (work.previewPosition) previewVideo.classList.add(work.previewPosition);
            mediaBox.insertBefore(previewVideo, mediaBox.firstChild?.nextSibling || null);
          }
          previewVideo.play().then(() => {
            previewVideo?.classList.remove('opacity-0');
          }).catch(() => {});
        });
        card.addEventListener('pointerleave', () => {
          if (previewVideo) {
            previewVideo.pause();
            previewVideo.classList.add('opacity-0');
          }
        });
      }

      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        if (!work) return;
        if (Array.isArray(work.slides) && work.slides.length > 0) {
          activeCat = 'Carousels';
          activeCarouselId = work.id;
          activeSlideIdx = 0;
          renderFilters();
          renderCards();
          document.getElementById('inline-carousel-reader')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else if (work.externalUrl) {
          window.open(work.externalUrl, '_blank', 'noopener,noreferrer');
        } else if (onOpenWork) {
          onOpenWork(work);
        }
      });
    });

    const toggleEl = document.getElementById('toggle-all-works');
    if (toggleEl) {
      toggleEl.addEventListener('click', () => {
        showAll = !showAll;
        renderCards();
      });
    }
  };

  const renderFilters = () => {
    filterBar.innerHTML = categories
      .map((cat) => {
        const active = cat === activeCat;
        return `
        <button
          type="button"
          data-cat="${escapeHtml(cat)}"
          class="rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
            active
              ? 'bg-accent-600 text-white shadow-sm'
              : 'bg-slate-200/70 text-slate-700 hover:bg-slate-300/70 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/20'
          }"
        >
          ${escapeHtml(cat)}
        </button>`;
      })
      .join('');

    filterBar.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.cat || 'All';
        renderFilters();
        renderCards();
      });
    });
  };

  renderFilters();
  renderCards();

  document.addEventListener('keydown', (e) => {
    if (activeCat !== 'Carousels') return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const modal = document.getElementById('showreel-modal');
    if (modal?.classList.contains('opacity-100')) return;
    const deck = carouselWorks.find((c) => c.id === activeCarouselId) || carouselWorks[0];
    if (!deck) return;
    e.preventDefault();
    activeSlideIdx =
      e.key === 'ArrowRight'
        ? (activeSlideIdx + 1) % deck.slides.length
        : (activeSlideIdx - 1 + deck.slides.length) % deck.slides.length;
    renderCards();
  });
}

export function initShowreelPlayer() {
  const modal = document.getElementById('showreel-modal');
  const openBtn = document.getElementById('open-showreel-btn');
  const closeBtn = document.getElementById('close-showreel-btn');
  const titleEl = document.getElementById('showreel-title');
  const stageEl = document.getElementById('showreel-stage');
  if (!modal || !openBtn || !closeBtn || !stageEl) return null;

  let rafId = null;
  let lastTriggerEl = null;

  const isDirectVideoUrl = (url) => /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(String(url || ''));

  const stopCanvasReel = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    const videoEl = stageEl.querySelector('video');
    if (videoEl) {
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
    }
    stageEl.innerHTML = '';
  };

  const startCanvasReel = (work) => {
    stopCanvasReel();
    const fallbackVideoWork =
      !work && !PROFILE.showreelEmbedUrl
        ? PROFILE.showcaseWorks.find((w) => Boolean(w.videoUrl))
        : null;
    const resolvedWork = work || fallbackVideoWork;

    const activeTitle = resolvedWork?.title || 'Ajith D — Commercial & Reels Showreel';
    const activeClient = resolvedWork?.client || 'Maria Publisher · Frigate · Cake Waves';
    const activeAccent = resolvedWork?.accent || '#8b5cf6';
    if (titleEl) titleEl.textContent = activeTitle;

    const isVertical = resolvedWork?.aspect === '9/16';
    stageEl.className = isVertical
      ? 'mt-6 mx-auto aspect-[9/16] max-h-[72vh] w-auto max-w-full'
      : 'mt-6 aspect-video w-full';

    if (PROFILE.showreelEmbedUrl || resolvedWork?.videoUrl) {
      const url = resolvedWork?.videoUrl || PROFILE.showreelEmbedUrl;
      if (isDirectVideoUrl(url)) {
        const posterAttr = resolvedWork?.previewImg
          ? ` poster="${escapeHtml(resolvedWork.previewImg)}"`
          : '';
        stageEl.innerHTML = `<video src="${escapeHtml(url)}"${posterAttr} controls autoplay playsinline preload="metadata" class="h-full w-full rounded-2xl bg-black object-contain shadow-2xl"></video>`;
        return;
      }
      stageEl.innerHTML = `<iframe src="${escapeHtml(url)}" class="h-full w-full rounded-2xl" allow="autoplay; fullscreen" allowfullscreen title="${escapeHtml(activeTitle)}"></iframe>`;
      return;
    }

    stageEl.innerHTML = `
      <div class="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#080812]">
        <canvas id="reel-preview-canvas" class="absolute inset-0 h-full w-full"></canvas>
        <div class="relative z-10 flex items-center justify-between p-4 font-mono text-[11px] text-white/80">
          <span class="inline-flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 backdrop-blur">
            <span class="h-2 w-2 animate-pulse rounded-full bg-rose-500"></span>
            REC · 1920×1080 · 60 FPS
          </span>
          <span class="rounded-full bg-black/60 px-3 py-1 backdrop-blur">${escapeHtml(activeClient)}</span>
        </div>
        <div class="relative z-10 p-5 text-left">
          <p class="font-mono text-xs uppercase tracking-widest text-accent-300">Interactive Motion Preview</p>
          <p class="mt-1 font-display text-xl font-bold text-white sm:text-2xl">${escapeHtml(activeTitle)}</p>
          <p class="mt-1 text-xs text-slate-300">Premiere Pro · After Effects · CapCut · Photoshop · Blender</p>
        </div>
      </div>`;

    const canvas = document.getElementById('reel-preview-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let t = 0;
    const draw = () => {
      const w = (canvas.width = canvas.clientWidth || 640);
      const h = (canvas.height = canvas.clientHeight || 360);
      t += 0.025;

      ctx.fillStyle = '#070710';
      ctx.fillRect(0, 0, w, h);

      // Glowing kinetic bars (audio / timeline beat simulation)
      const bars = 28;
      const barW = w / (bars * 1.6);
      for (let i = 0; i < bars; i++) {
        const amp = (Math.sin(t * 2.2 + i * 0.45) * 0.5 + 0.5) * (h * 0.42) + 12;
        const x = (w - bars * barW * 1.4) / 2 + i * barW * 1.4;
        const y = (h - amp) / 2;
        ctx.fillStyle = i % 3 === 0 ? activeAccent : i % 3 === 1 ? '#f43f5e' : '#38bdf8';
        ctx.globalAlpha = 0.35 + (amp / h) * 0.5;
        ctx.fillRect(x, y, barW, amp);
      }

      // Moving playhead line
      ctx.globalAlpha = 0.85;
      const px = ((t * 45) % w);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px, 0, 2, h);

      rafId = requestAnimationFrame(draw);
    };
    draw();
  };

  const setOpen = (open, work = null) => {
    modal.classList.toggle('pointer-events-none', !open);
    modal.classList.toggle('opacity-0', !open);
    modal.classList.toggle('pointer-events-auto', open);
    modal.classList.toggle('opacity-100', open);
    if (open) {
      lastTriggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      startCanvasReel(work);
      closeBtn.focus({ preventScroll: true });
    } else {
      stopCanvasReel();
      lastTriggerEl?.focus?.({ preventScroll: true });
      lastTriggerEl = null;
    }
  };

  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('opacity-100')) {
      setOpen(false);
    }
  });

  return { openWork: (work) => setOpen(true, work) };
}
