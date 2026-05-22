# ClauseSpot

**Understand before you sign.** Paste any Terms of Service, Privacy Policy, or contract — ClauseSpot highlights risky clauses in plain English, 100% in your browser.

Built for [Next Byte Hacks V2](https://next-byte-hacks-v2.devpost.com/).

## Features

- Paste **any** text (not limited to a curated app database)
- 25+ rule-based patterns: arbitration, auto-renew, data sharing, liability caps, and more
- Risk score, read-time estimate, and category breakdown
- Three built-in sample documents for demos
- **No AI, no backend** — nothing leaves your device

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build & deploy

```bash
npm run build
npm run preview
```

Deploy the `dist` folder to **Vercel**, **Netlify**, or **GitHub Pages** (free).

### GitHub Pages

1. Set `base` in `vite.config.ts` if using a project URL: `base: '/your-repo-name/'`
2. `npm run build`
3. Publish `dist` via GitHub Actions or Pages settings

## Devpost submission checklist

- [ ] Public GitHub repo (this project)
- [ ] Live demo URL
- [ ] 1–3 min demo video (paste sample → analyze → click flags)
- [ ] 2–3 screenshots
- [ ] Description: problem, solution, impact, tools, challenges, future plans

## Tech stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4

## Disclaimer

ClauseSpot is an educational pattern highlighter, **not legal advice**. Always consult a professional for important contracts.

## License

MIT
