# OpenDesk Dark

The Vue community preview follows the [Dark desktop frames](https://www.figma.com/design/aErD8uUnNJoAZPn4nxCvjG?node-id=320-6220). The [Landing frames](https://www.figma.com/design/aErD8uUnNJoAZPn4nxCvjG?node-id=246-120) show the four sections at rest. Use the browser preview for motion.

## Open the preview

From `frontend` run `npm run dark:dev` for Vite, or `npm run dark:build` to create an offline copy. Open [dist/landing.html](dist/landing.html) in Chrome. When moving or unzipping the preview, keep the entire `dist` folder together. A classic script supports opening the preview from disk. Open [the community](dist/index.html#/home) separately to use the feed, search and editor.

## Git history

The local branch `codex/opendesk-dark` contains two annotated tags. `opendesk-dark-v1` is the original preview and `opendesk-dark-v2` is the polished preview. Each tag includes the source, static assets, build configuration and tests. Rebuild the ignored `dist` folder after changing versions.

From the repository root, compare the previews without switching branches or overwriting local edits.

```powershell
git log --oneline --decorate -- frontend/opendesk/dark
git diff --stat opendesk-dark-v1 opendesk-dark-v2 -- frontend/opendesk/dark
```

## Review the main paths

- Scroll through the tree, the community thread, saving an answer and crediting the author. A wheel gesture advances one section. Scroll back to replay. Reduced motion shows the completed branch immediately.
- Try [a photo post](dist/landing.html?post=7#thread) or [a longer post](dist/landing.html?post=10#thread). The optional `post` parameter accepts a root ID from `data.js`. The default thread is illustrative. The same layout displays the first direct reply, up to three images and short excerpts. The final scene credits the selected contributor and uses an illustrative later reader.
- Press `/` outside the editor, enter `Python` or `电势`, then use the arrow keys and Enter to choose **Answer** or **Post**. A new unmatched question opens the composer.
- Add a formatted reply, leave, and reopen it in the same tab. Publish using the button or Ctrl/Cmd + Enter. Replies and quoted sources are counted separately.
- On the three-image post, use the arrow keys, swipe or select the viewer controls. Click an image to zoom. Escape closes the viewer. Check browser Back from nested replies and the profile activity lists.

## Implementation

`App.vue` connects the views. `navigation.js` manages browser history, scroll position, focus and editor transitions. `community.js` builds discussion trees, activity and local state. `Ask.vue`, `Post.vue`, `Gallery.vue`, `Editor.vue` and `Rich.js` implement the reading and writing controls. `data.js` supplies sample discussions and keyword matches. `heat.js` holds the 364 illustrative activity cells from Figma.

`public/landing.html`, `landing.css`, `landing.js` and `tree.js` implement the four landing sections. `vite.dark.config.js` generates `landing-posts.js` from the local examples for dev and offline use. `public/art` includes the tree data, Figma exports, local fonts and licenses. Both the landing and the reader respect the reduced-motion preference.

## Limits

This is a frontend preview. Fourteen local examples supply the answers. Authentication selects a single demo identity. Use sample values only. The form does not send or store credentials. There is no remote search, account recovery, live notification service, database or working library. The saved branch illustrates a scenario. It does not save content to a library.

The preview reads the previous `opendesk-dark-1` data. Posts, votes and history use browser storage. Drafts use session storage per URL in the same tab. Storage varies by browser and file location. Uploaded PNG, JPEG and WebP images are limited to 500 KB each. A failed write leaves the editor open.

## Browser checks

After building, run these from this directory with Chrome and `playwright-core` available. Set `PLAYWRIGHT_CORE` to an existing installation if needed. Each test creates isolated browser contexts. The optional `DARK_BASE_URL` points to an alternate `landing.html` such as a local Vite preview.

- `node check.cjs` checks desktop geometry, navigation, publishing, activity, signed-out prompts and mobile reduced motion. At 1440 × 900 the first post is 448 × 284 at x 524, moving to x 496 with the sidebar closed.
- `node interactions.cjs` tests scroll snapping, automatic branch growth, alternate posts, citations, search suggestions, editor recovery, multi-image viewing, scroll restoration, touch input and previous storage formats.
- `node layout.cjs` checks 15 views at eight viewport sizes, from 320 × 568 to 1920 × 1080, including landscape and portrait. It also checks every sample post, long excerpts and a post without replies in each size. Pass a directory argument to capture the views as PNGs.
