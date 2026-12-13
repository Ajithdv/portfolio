import './style.css';
import { PROFILE } from './data/profile.js';
import { fetchPublicRepos, getLanguageColor } from './github.js';
import { initStudioScene } from './scene3d.js';
import { initFullPage3DWorld } from './world3d.js';
import { initCosmosMotion } from './motion.js';
import { mountAbout3DCard } from './mount3dCard.tsx';
import {
  renderBrandsStrip,
  renderServicePackages,
  initBeforeAfterSlider,
  initShowcaseGallery,
  initShowreelPlayer,
} from './studioWidgets.js';

const ICONS = {
  github: `<svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd"/></svg>`,
  linkedin: `<svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>`,
  twitter: `<svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  instagram: `<svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`,
  external: `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  star: `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  fork: `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"/><path d="M12 12v3"/></svg>`,
};

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.href
      : '';
  } catch {
    return '';
  }
}

function formatDate(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function initThemeToggle() {
  const button = document.getElementById('theme-toggle');
  if (!button) return;

  const syncButton = () => {
    const isDark = document.documentElement.classList.contains('dark');
    button.setAttribute('aria-pressed', String(isDark));
    button.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
  };

  syncButton();

  button.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    syncButton();
  });
}

function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!toggleBtn || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle('hidden', !open);
    toggleBtn.setAttribute('aria-expanded', String(open));
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

function initRoleRotator() {
  const el = document.getElementById('typed-role');
  if (!el) return;

  const roles = PROFILE.typedRoles;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = roles[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let deleting = true;

  const tick = () => {
    const current = roles[roleIndex];
    if (deleting) {
      charIndex -= 1;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tick, 350);
        return;
      }
      setTimeout(tick, 45);
    } else {
      charIndex += 1;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(tick, 2000);
        return;
      }
      setTimeout(tick, 85);
    }
  };

  setTimeout(tick, 2000);
}

function renderSocials() {
  const containers = document.querySelectorAll('[data-socials]');
  const markup = PROFILE.socials
    .map(
      (social) => `
      <a
        href="${escapeHtml(safeUrl(social.url))}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="${escapeHtml(social.name)}"
        title="${escapeHtml(social.name)}"
        class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-accent-500 hover:text-accent-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-accent-400 dark:hover:text-accent-400"
      >
        ${ICONS[social.icon] || ''}
      </a>`
    )
    .join('');

  containers.forEach((container) => {
    container.innerHTML = markup;
  });
}

function renderSkills() {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;

  grid.innerHTML = PROFILE.skillGroups
    .map(
      (group) => `
      <article data-tilt-card class="tilt-3d reveal rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur transition hover:border-accent-500/60 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/75">
        <h3 class="font-display text-lg font-semibold text-slate-900 dark:text-white">${escapeHtml(group.category)}</h3>
        <p class="mt-1.5 text-sm text-slate-600 dark:text-slate-400">${escapeHtml(group.description)}</p>
        <div class="mt-4 flex flex-wrap gap-2">
          ${group.items
            .map(
              (skill) =>
                `<span class="rounded-lg bg-slate-100 px-3 py-1 font-mono text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">${escapeHtml(skill)}</span>`
            )
            .join('')}
        </div>
      </article>`
    )
    .join('');
}

function renderTimeline() {
  const expList = document.getElementById('experience-list');
  const eduList = document.getElementById('education-list');

  if (expList) {
    expList.innerHTML = PROFILE.experience
      .map(
        (item) => `
        <article class="relative border-l-2 border-accent-500/40 pl-6 pb-8 last:pb-0">
          <span class="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-accent-500 ring-4 ring-slate-50 dark:ring-slate-950"></span>
          <span class="inline-block rounded-md bg-accent-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-accent-700 dark:text-accent-400">${escapeHtml(item.period)}</span>
          <h4 class="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">${escapeHtml(item.role)}</h4>
          <p class="text-sm font-medium text-slate-600 dark:text-slate-300">${escapeHtml(item.company)}</p>
          ${
            Array.isArray(item.bullets)
              ? `<ul class="mt-2.5 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                  ${item.bullets
                    .map(
                      (b) =>
                        `<li class="flex items-start gap-2"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"></span><span>${escapeHtml(b)}</span></li>`
                    )
                    .join('')}
                </ul>`
              : `<p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">${escapeHtml(item.summary || '')}</p>`
          }
        </article>`
      )
      .join('');
  }

  if (eduList) {
    eduList.innerHTML = PROFILE.education
      .map(
        (item) => `
        <article class="relative border-l-2 border-slate-300 pl-6 pb-8 last:pb-0 dark:border-slate-700">
          <span class="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-slate-400 ring-4 ring-slate-50 dark:bg-slate-600 dark:ring-slate-950"></span>
          <span class="inline-block rounded-md bg-slate-200/70 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">${escapeHtml(item.period)}</span>
          <h4 class="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">${escapeHtml(item.degree)}</h4>
          <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">${escapeHtml(item.institution)}</p>
        </article>`
      )
      .join('');
  }
}

function renderFeaturedProject() {
  const container = document.getElementById('featured-project');
  if (!container) return;
  const project = PROFILE.featuredProject;

  container.innerHTML = `
    <div data-tilt-card class="tilt-3d rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white/90 to-slate-50/80 p-6 shadow-md backdrop-blur sm:p-8 dark:border-slate-800 dark:from-slate-900/85 dark:to-slate-900/65">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-accent-500/10 px-3 py-1 font-mono text-xs font-medium text-accent-700 dark:text-accent-400">
          Featured Engineering Project
        </span>
        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">${escapeHtml(project.subtitle)}</span>
      </div>
      <h3 class="mt-4 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
        ${escapeHtml(project.title)}
      </h3>
      <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
        ${escapeHtml(project.description)}
      </p>
      <div class="mt-5 flex flex-wrap gap-2">
        ${project.tags
          .map(
            (tag) =>
              `<span class="rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">${escapeHtml(tag)}</span>`
          )
          .join('')}
      </div>
    </div>
  `;
}

const REPO_ICONS = {
  'reel-safezone-studio': `<svg class="h-8 w-8 shrink-0 rounded-lg" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#7c3aed"/><rect x="10" y="5" width="12" height="22" rx="3" fill="none" stroke="#fff" stroke-width="2.2"/><polygon points="14,13 20,16 14,19" fill="#fff"/></svg>`,
  'color-grade-lab': `<svg class="h-8 w-8 shrink-0 rounded-lg" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#e11d48"/><circle cx="13" cy="15" r="6" fill="#fb923c" fill-opacity=".85"/><circle cx="19" cy="15" r="6" fill="#38bdf8" fill-opacity=".8"/><circle cx="16" cy="20" r="6" fill="#a78bfa" fill-opacity=".8"/></svg>`,
  'three-point-lighting': `<svg class="h-8 w-8 shrink-0 rounded-lg" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#0284c7"/><polygon points="16,6 26,12 26,22 16,27 6,22 6,12" fill="none" stroke="#fff" stroke-width="2"/><circle cx="16" cy="16" r="3.5" fill="#fde047"/></svg>`,
  'kinetic-type-lab': `<svg class="h-8 w-8 shrink-0 rounded-lg" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#8b5cf6"/><path d="M8 9h16v3.5h-6V24h-4V12.5H8z" fill="#fff"/></svg>`,
  'thumbnail-tester': `<svg class="h-8 w-8 shrink-0 rounded-lg" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#dc2626"/><rect x="5" y="8" width="22" height="16" rx="3" fill="none" stroke="#fff" stroke-width="2"/><polygon points="14,12.5 20,16 14,19.5" fill="#fff"/></svg>`,
  'image-bg-remover': `<svg class="h-8 w-8 shrink-0 rounded-lg" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#10b981"/><circle cx="16" cy="12" r="4.2" fill="#090914"/><path d="M9 24c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5" fill="#090914"/></svg>`,
  default: `<svg class="h-8 w-8 shrink-0 rounded-lg" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#334155"/><path d="M12 11l-5 5 5 5M20 11l5 5-5 5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

function renderRepoCards(repos, activeFilter = 'All') {
  const grid = document.getElementById('repos-grid');
  if (!grid) return;

  const visibleRepos =
    activeFilter === 'All'
      ? repos
      : repos.filter((repo) => repo.language === activeFilter);

  if (visibleRepos.length === 0) {
    grid.innerHTML = `<p class="col-span-full text-sm text-slate-500 dark:text-slate-400">No repositories matched this filter.</p>`;
    return;
  }

  grid.innerHTML = visibleRepos
    .map((repo) => {
      const demoUrl = safeUrl(repo.homepage);
      const updated = formatDate(repo.pushed_at);
      const langColor = getLanguageColor(repo.language);
      const iconSvg = REPO_ICONS[repo.name] || REPO_ICONS.default;

      return `
      <article data-tilt-card class="tilt-3d flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur transition hover:border-accent-500/60 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/75">
        <div>
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              ${iconSvg}
              <h3 class="truncate font-display text-lg font-semibold text-slate-900 dark:text-white">
                ${
                  demoUrl
                    ? `<a href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer" class="hover:text-accent-600 dark:hover:text-accent-400">${escapeHtml(repo.name)}</a>`
                    : escapeHtml(repo.name)
                }
              </h3>
            </div>
            <span class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <span class="h-2 w-2 rounded-full" style="background-color: ${escapeHtml(langColor)}"></span>
              ${escapeHtml(repo.language)}
            </span>
          </div>
          <p class="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            ${escapeHtml(repo.description)}
          </p>
        </div>

        <div class="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div class="flex items-center gap-4">
            <span class="inline-flex items-center gap-1" title="Stars">
              ${ICONS.star}
              <span>${escapeHtml(repo.stargazers_count)}</span>
            </span>
            <span class="inline-flex items-center gap-1" title="Forks">
              ${ICONS.fork}
              <span>${escapeHtml(repo.forks_count)}</span>
            </span>
            ${updated ? `<span>${escapeHtml(updated)}</span>` : ''}
          </div>
          <div class="flex items-center gap-3 font-medium">
            ${
              demoUrl
                ? `<a href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-accent-600 hover:underline dark:text-accent-400">Demo ${ICONS.external}</a>`
                : '<span class="text-slate-400 dark:text-slate-500">Demo unavailable</span>'
            }
          </div>
        </div>
      </article>`;
    })
    .join('');
}

async function initGithubRepos() {
  const filterBar = document.getElementById('repo-filters');
  const statusEl = document.getElementById('repo-status');
  const { repos, source } = await fetchPublicRepos();

  if (statusEl) {
    statusEl.textContent =
      source === 'fallback'
        ? 'Showing cached repository snapshot'
        : `Live from github.com/${PROFILE.handle}`;
  }

  const languages = ['All', ...new Set(repos.map((r) => r.language).filter(Boolean))];
  let activeFilter = 'All';

  const updateFilters = () => {
    if (!filterBar) return;
    filterBar.innerHTML = languages
      .map((lang) => {
        const isActive = lang === activeFilter;
        return `
        <button
          type="button"
          data-lang="${escapeHtml(lang)}"
          class="rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            isActive
              ? 'bg-accent-600 text-white shadow-sm'
              : 'bg-slate-200/70 text-slate-700 hover:bg-slate-300/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
          }"
        >
          ${escapeHtml(lang)}
        </button>`;
      })
      .join('');

    filterBar.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.lang || 'All';
        updateFilters();
        renderRepoCards(repos, activeFilter);
      });
    });
  };

  updateFilters();
  renderRepoCards(repos, activeFilter);
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit');
  if (!form || !status || !submitBtn) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const subject = String(formData.get('subject') || '').trim();
    const message = String(formData.get('message') || '').trim();

    if (PROFILE.web3formsAccessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
      const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
        subject || `Portfolio inquiry from ${name}`
      )}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
      status.className = 'mt-3 text-sm text-amber-600 dark:text-amber-400';
      status.innerHTML = `Web3Forms key not configured yet. <a href="${escapeHtml(
        mailto
      )}" class="underline font-medium">Click here to send via your email app</a>.`;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    status.textContent = '';

    formData.append('access_key', PROFILE.web3formsAccessKey);

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();

      if (response.ok && result.success) {
        status.className = 'mt-3 text-sm text-emerald-600 dark:text-emerald-400';
        status.textContent = 'Message sent successfully. Thank you for reaching out!';
        form.reset();
      } else {
        throw new Error(result.message || 'Unable to send message.');
      }
    } catch (error) {
      status.className = 'mt-3 text-sm text-rose-600 dark:text-rose-400';
      status.textContent =
        error.message || 'Something went wrong. Please email me directly.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
}

function initScrollRevealAndNav() {
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const navLinks = document.querySelectorAll('.nav-link');
  const sections = [...document.querySelectorAll('main section[id]')];
  if (sections.length === 0) return;

  const updateActiveLink = () => {
    const scrollPos = window.scrollY + 140;
    let currentId = sections[0].id;
    for (const section of sections) {
      if (scrollPos >= section.offsetTop) {
        currentId = section.id;
      }
    }
    navLinks.forEach((link) => {
      const isCurrent = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('text-accent-600', isCurrent);
      link.classList.toggle('dark:text-accent-400', isCurrent);
    });
  };

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
}

function initFooterYear() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function init3DCardTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest('[data-tilt-card]');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const x = localX / rect.width - 0.5;
    const y = localY / rect.height - 0.5;
    const rotateY = x * 10;
    const rotateX = -y * 10;
    card.style.setProperty('--mx', `${localX.toFixed(1)}px`);
    card.style.setProperty('--my', `${localY.toFixed(1)}px`);
    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
  });

  document.addEventListener('pointerout', (e) => {
    const card = e.target.closest('[data-tilt-card]');
    if (card && !card.contains(e.relatedTarget)) {
      card.style.transform = '';
    }
  });
}

function init3DStudio() {
  initFullPage3DWorld(document.getElementById('bg-3d-world'));

  const container = document.getElementById('studio-3d-canvas');
  const buttons = document.querySelectorAll('.studio-mode-btn');
  if (!container) return;

  const setActiveButton = (activeMode) => {
    buttons.forEach((btn) => {
      const isActive = btn.dataset.mode === activeMode;
      btn.className = isActive
        ? 'studio-mode-btn rounded-full bg-accent-600 px-3 py-1 font-mono text-[11px] font-medium text-white transition'
        : 'studio-mode-btn rounded-full bg-slate-200/70 px-3 py-1 font-mono text-[11px] font-medium text-slate-700 backdrop-blur transition hover:bg-slate-300/70 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/20';
    });
  };

  const studio = initStudioScene(container, setActiveButton);
  if (!studio) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      studio.setMode(btn.dataset.mode || 'cinema');
    });
  });
}

function initCloudflareAnalytics() {
  if (!PROFILE.cloudflareAnalyticsToken) return;
  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute(
    'data-cf-beacon',
    JSON.stringify({ token: PROFILE.cloudflareAnalyticsToken })
  );
  document.head.appendChild(script);
}

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileMenu();
  initCosmosMotion();
  const reelPlayer = initShowreelPlayer();
  initShowcaseGallery((work) => reelPlayer?.openWork(work));
  initBeforeAfterSlider();
  renderBrandsStrip();
  renderServicePackages();
  init3DStudio();
  init3DCardTilt();
  mountAbout3DCard();
  renderSocials();
  renderSkills();
  renderTimeline();
  renderFeaturedProject();
  initRoleRotator();
  initGithubRepos();
  initContactForm();
  initScrollRevealAndNav();
  initFooterYear();
  initCloudflareAnalytics();
});
