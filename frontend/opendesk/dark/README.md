# OpenDesk Dark

The landing page adapts the supplied phone-book story and particle tree. The product UI follows [OpenDesk · Dark](https://www.figma.com/design/aErD8uUnNJoAZPn4nxCvjG?node-id=320-6220). This separate Vue entry leaves the deployed application, backend, older static prototype and source HTML intact.

## Run

From frontend, run npm run dark:dev for Vite, or npm run dark:build for a portable dist folder. Open dist/landing.html in Chrome. Keep index.html, assets and art beside it. The build emits a classic script to support file URLs. The default build and opendesk scripts are unchanged.

## Review paths

- Landing → Search knowledge → Quotes → original discussion. Explore opens the feed. The CS50 reference is external.
- Ask → select the field-lines example → read an answer → open a quote. Try a new question to compose a local post. The search field accepts / as a shortcut outside editable controls.
- First post → Ethan's answer → Claire's reply → original title. Add a response and toggle Show. Check the side menu, notifications, photo viewer and vote feedback.
- Profile → viewed, asked, liked. Account → Log out → vote → sign-in prompt. Use dummy values only.

## Implementation and boundaries

App.vue owns hash routes and browser-local state. Post.vue renders feed entries, full posts, quotes and replies. Editor.vue handles publishing, text drafts and formatting. Rich.js rebuilds supported markup. data.js contains sample discussions and keyword matches. heat.js contains the 364 example cell colors from Figma. style.css includes reduced-motion rules. public/art contains local Figma exports and fonts. Lucide and font license files are included.

This is frontend-only. Sign-in and registration select the same demo identity and do not transmit or store credentials. There is no account recovery, server search, live notifications, remote persistence or library. Sample counters can exceed the available example replies. Browser storage is per origin and file URL persistence varies. Draft recovery restores plain text for in-app navigation. The mobile adaptation and landing composition are implementation choices. Desktop browser/device mockups are presentation frames.

## Browser verification

Run node check.cjs from this directory after building, with Chrome and playwright-core available (or set PLAYWRIGHT_CORE to its installed directory). The test uses a fresh browser context. The test checks 1440 × 900 placement, collapsed navigation, search and history return, image viewer, voting, nested discussions, editing, activity lists, local persistence, guest prompt and reduced motion at 390 × 844.
