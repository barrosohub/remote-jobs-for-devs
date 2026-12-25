# Browser support

The site supports the browsers in [Baseline Widely available](https://web.dev/baseline): features that Chrome, Edge, Firefox, and Safari have all had for 30 months. The build targets the same set (`build.target` in `vite.config.ts`).

| Browser                          | Tested in CI with         |
| -------------------------------- | ------------------------- |
| Chrome and Edge, desktop         | Playwright Chromium       |
| Firefox, desktop                 | Playwright Firefox        |
| Safari, desktop and iOS          | Playwright WebKit         |
| Chrome on Android, small screens | Chromium as a Pixel phone |

## Without JavaScript

Every page is complete HTML. The list, the details of each platform, the categories, and the links work without JavaScript. Search, filters, the theme button, and language detection need it, and the search and filter controls stay disabled until they can respond.

## Accessibility

The target is WCAG 2.2 AA. CI runs axe on the main pages in both themes. Before a release that changes the interface, go through this list by hand:

- filter, open a platform, and follow its link using only the keyboard;
- do the same with a screen reader: NVDA with Firefox, or VoiceOver with Safari;
- zoom to 200% and 400%;
- try both themes, and Windows high contrast.
