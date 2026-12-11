# Ajith — Personal Portfolio

A modern, responsive developer portfolio built with **Vite** and **Tailwind CSS**, featuring dark/light mode, live GitHub repository fetching, a static Web3Forms contact form, and automated GitHub Pages deployment.

## Features

- **Modern Stack:** Vite + Tailwind CSS with modular ES data and components.
- **Dark & Light Mode:** Respects system preference (`prefers-color-scheme`) and persists selection in `localStorage`.
- **Auto-Fetched GitHub Repositories:** Loads public repositories from the GitHub REST API with language filters, `sessionStorage` caching, and an offline fallback snapshot.
- **Static Contact Form:** Built for [Web3Forms](https://web3forms.com/) with validation, spam honeypot, and automatic `mailto:` fallback.
- **SEO & Accessibility:** Semantic landmarks, Open Graph/Twitter cards, `robots.txt`, `sitemap.xml`, and `prefers-reduced-motion` support.
- **Automated Deployment:** GitHub Actions workflow builds `dist/` and deploys to GitHub Pages on every push to `main`.

## Local Development

> Requires [Node.js](https://nodejs.org/) 18+ (`npm`).

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Configuration

1. **Profile & Projects:** Edit `src/data/profile.js` to update your bio, experience, skills, social links, and featured project.
2. **Contact Form:** Create a free access key at [web3forms.com](https://web3forms.com/) and replace `YOUR_WEB3FORMS_ACCESS_KEY` in `src/data/profile.js`.
3. **GitHub Pages:** In your GitHub repository settings, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
