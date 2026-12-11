import { PROFILE } from './data/profile.js';

const CACHE_KEY = `gh_repos_v2_${PROFILE.handle}`;
const CACHE_TTL_MS = 15 * 60 * 1000;

const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Python: '#3572A5',
  PHP: '#4F5D95',
  Astro: '#ff5a03',
  Shell: '#89e051',
};

function readCachedRepos() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { timestamp, repos } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_TTL_MS) return null;
    return Array.isArray(repos) ? repos : null;
  } catch {
    return null;
  }
}

function writeCachedRepos(repos) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), repos })
    );
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeRepo(repo) {
  const pagesUrl = repo.has_pages
    ? `https://${PROFILE.handle.toLowerCase()}.github.io/${repo.name}/`
    : '';
  return {
    name: repo.name,
    description:
      repo.description ||
      `Public ${repo.language || 'code'} repository by ${PROFILE.handle}.`,
    language: repo.language || 'Code',
    stargazers_count: repo.stargazers_count ?? 0,
    forks_count: repo.forks_count ?? 0,
    html_url: repo.html_url,
    homepage: repo.homepage || pagesUrl,
    pushed_at: repo.pushed_at,
  };
}

export function getLanguageColor(language) {
  return LANGUAGE_COLORS[language] || '#0ea5e9';
}

export async function fetchPublicRepos() {
  const cached = readCachedRepos();
  if (cached) {
    return { repos: cached, source: 'cache' };
  }

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(PROFILE.handle)}/repos?sort=pushed&per_page=12`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub API responded with ${response.status}`);
    }

    const data = await response.json();
    const repos = data
      .filter((repo) => !repo.fork && !repo.archived && repo.name.toLowerCase() !== 'portfolio')
      .slice(0, 6)
      .map(normalizeRepo);

    if (repos.length > 0) {
      writeCachedRepos(repos);
      return { repos, source: 'live' };
    }
  } catch {
    // Fall back to curated static repository snapshot when offline or rate-limited
  }

  return { repos: PROFILE.fallbackRepos, source: 'fallback' };
}
