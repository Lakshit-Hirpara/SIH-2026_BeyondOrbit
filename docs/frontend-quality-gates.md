# Frontend quality gates

This project uses React and Vite. Run checks from the repository root:

```bash
npm install
npm run lint
npm run build
```

## Review checklist
- [ ] Components have clear responsibilities.
- [ ] Lists use stable keys.
- [ ] Controls have accessible names.
- [ ] Informative images have alternative text.
- [ ] Loading, empty, and error states are represented.
- [ ] Layout works at narrow mobile widths.
- [ ] No secrets or local configuration are committed.
- [ ] No new console errors are introduced.

## Manual smoke test
Run npm run dev, open the app, and check the primary journey, navigation, form validation, refresh behaviour, and a narrow viewport. Test keyboard navigation. Record route, browser, steps, expected result, and observed result. Do not mark checks passed unless they were run.