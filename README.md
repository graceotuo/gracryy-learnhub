# Gracey Learn Hub — Local Dev Notes

This workspace is a static prototype of a student portal built with HTML/CSS/vanilla JS.

What I added recently (Nov 2025):
- Mobile navigation polish (better touch targets, focus, ESC-to-close).
- In-page PDF preview modal and filename search for Past Questions.
- Accessibility and performance scaffolding plus analytics/error-monitoring placeholders.

Recommended next steps to finish full features:
1. Integrate Firebase (Auth + Storage + Firestore) for persistent uploads across devices.
   - Create a Firebase project, enable Auth (Email), Firestore and Storage.
   - Copy your Firebase config into `firebase-config.js` (see `firebase-config.sample.js`).
2. Replace lightweight PDF preview with PDF.js for full viewer features (search, paging).
3. Add CI: ESLint, Prettier and GitHub Actions for lint/test runs.
4. Add Sentry (or similar) for error monitoring and a proper analytics provider (GA4).

How to run (local preview):
- Open `index.html` in your browser (double-click file or `Live Server` extension).

Files I added:
- `firebase-config.sample.js` — placeholder so you can add your own Firebase credentials.
- `analytics.js` — simple event wrapper, swap with GA/SRD later.
- `.eslintrc.json`, `.prettierrc` and `package.json` — basic project tooling scaffolding.

If you want, I can:
- Integrate Firebase and migrate the IndexedDB storage to Firestore + Storage.
- Swap the `<object>` preview for PDF.js and add page/zoom controls.
- Create GitHub Actions workflow for lint/tests.

Tell me which of the above you want next and I will implement it.
