# CV Builder — Remaining Issues & UI/UX Improvement Roadmap

> **Note on Already Resolved Items:**  
> Firebase auth replacement (MongoDB Email/Password Register & Login with JWT verification), `localhost:5175` CORS blocking, `2mb` JSON body limit, `/auth` → `/authentication` redirect, `logout()` resetting `useCVStore`, `PrivateRoute` `authLoading` guard, and `Navbar` `Dashboard` active-link `end` prop have already been resolved.

Below are all **remaining verified issues**, categorized by priority, along with actionable UI/UX upgrades.

---

## P0 — Critical Bugs (Data Loss, Export & Rendering)

### 1. Experience `description` Data Loss Across Editor, DB & Templates
- **Problem:**
  - Starter templates (`Template 2, 6, 7, 8`), `TemplateSix`, `TemplateSeven`, `TemplateEight`, and `Client/src/utils/atsScorer.js` rely on `experience[].description` (ATS awards 10 points for metrics/action verbs inside `description`).
  - `Client/src/pages/Experience.jsx` only has `position`, `company`, and `duration` inputs—no `description` field. Its `Form.useWatch([], form)` effect immediately strips `description` from loaded starter/saved CVs when visiting the Experience step.
  - `server/models/CV.model.js` defines `experience` with only `{ position, company, duration }`, so Mongoose `strict: true` strips `description` on save.
  - `TemplateOne`–`TemplateFive` and `downloadDOC` (`Client/src/utils/index.js`) never render or export `exp.description`.
- **Fix:**
  - Add `description: String` to `experience` in `server/models/CV.model.js`.
  - Add an `Input.TextArea` for `description` in `Client/src/pages/Experience.jsx` with ATS bullet/metric tips.
  - Render `exp.description` in `TemplateOne`–`TemplateFive` and include it in `downloadDOC`.

### 2. PDF Export Failure Risks (`oklch()`, Unawaited Promise, CSS `scale()`)
- **Problem (`Client/src/utils/index.js`, `FinalPreview.jsx`):**
  - Tailwind v4 emits `oklch()` CSS colors for `text-slate-*`, `bg-slate-*`, `border-slate-*`, etc. `html2canvas` inside `html2pdf.js@0.10.3` fails on `oklch()` color functions.
  - `downloadPDF` does not `await html2pdf().set(opt).from(element).save()`, so async errors bypass its `try/catch`, and `FinalPreview.jsx` dismisses the loading toast with an arbitrary `setTimeout(..., 1000)`.
  - `printRef` sits inside a `transform: scale(${zoom})` container, which can skew or crop `html2canvas` captures, and the output filename is hardcoded to `'cv.pdf'`.
- **Fix:**
  - Render/clone an unscaled (`794px`, `transform: none`) print node and normalize/avoid `oklch()` inside the A4 template print layer.
  - `await` the `html2pdf()` promise, propagate errors to the UI, and name the downloaded file `${name || 'cv'}.pdf`.

### 3. Cross-CV Theme & Font Leakage in Public Share & Thumbnails
- **Problem (`TemplateOne`–`TemplateEight`, `PublicCVView.jsx`, `CVThumbnailPreview.jsx`):**
  - All 8 templates read `const { colorTheme, font } = useCVStore()` directly instead of preferring props from `data`.
  - Shared public links (`/share/:id`) and Dashboard thumbnails render using the *viewer's* local `useCVStore()` theme/font instead of the CV's own saved `colorTheme` and `font`.
- **Fix:**
  - Pass `colorTheme` and `font` inside `data` (or as props) from `PublicCVView.jsx` and `CVThumbnailPreview.jsx`, and have all 8 templates fall back to `useCVStore()` only when props aren't provided.

### 4. Empty `<Avatar src="">` React Error & Unbounded Photo Uploads
- **Problem (`Client/src/pages/PersonalDetails.jsx`):**
  - When no photo is uploaded, `<Avatar src={photoUrl || ''}>` passes `""`, triggering React console error: *"An empty string ("") was passed to the src attribute."*
  - `handlePhotoUpload` converts raw files directly via `FileReader.readAsDataURL` with no MIME check, file-size limit, or resizing, risking `localStorage` quota exhaustion (`cv-storage`) and oversized DB payloads.
- **Fix:**
  - Pass `src={photoUrl || undefined}` to `<Avatar>`.
  - Validate image MIME types (`image/jpeg`, `image/png`, `image/webp`) and resize/compress client-side (e.g. max `300x300` via `<canvas>`) before saving.

### 5. `Form.useWatch` Initial `undefined` Overwrite
- **Problem:**
  - `PersonalDetails.jsx`, `Experience.jsx`, `Projects.jsx`, and `Academics.jsx` sync `Form.useWatch([], form)` into Zustand inside `useEffect` without guarding for `undefined` on the initial pre-mount render.
- **Fix:**
  - Guard `if (!values) return` inside each `useEffect` before updating Zustand.

### 6. Public Share Opt-In Flag (`isPublic`)
- **Problem (`server/controllers/cv.controller.js`, `server/models/CV.model.js`):**
  - `GET /api/cvs/public/:id` returns any CV if someone guesses or obtains its `_id`—there is no privacy toggle.
- **Fix:**
  - Add `isPublic: { type: Boolean, default: true }` (or explicit share toggle in Dashboard/FinalPreview) and check it in `getPublicCVById`.

---

## P1 — Dark Mode, Mobile Responsiveness & Core UX Bugs

### 7. Dark-on-Dark Contrast Bug on 404 Page
- **Problem (`Client/src/pages/Error404.jsx`):**
  - `404.lottie` uses black strokes/text, rendering almost invisible against the `#0f172a` dark background.
  - No explicit "404 — Page Not Found" heading/copy, and container uses `w-2/5` (too narrow on `390px` phones).
- **Fix:**
  - Place `404.lottie` inside a light/soft-glow circular container (like `Authentication.jsx`), add clear white/slate text, and change `w-2/5` to `w-full max-w-md px-4`.

### 8. Stark White Borders & Mobile Cramping in `Projects.jsx` & `Experience.jsx`
- **Problem:**
  - `Client/src/pages/Projects.jsx`: project item wrapper uses `border` without `dark:border-slate-700`, producing bright white borders in dark mode (Tailwind v4 defaults border color to `currentColor`). Both `Title/Description` and `GitHub/Live` use `flex gap-2` without `flex-col sm:flex-row`.
  - `Client/src/pages/Experience.jsx`: uses horizontal `flex gap-4` for 3 inputs + delete icon on mobile and passes an invalid DOM prop `align='baseline'` on `<div>`.
- **Fix:**
  - Add `border-slate-700 bg-slate-800/40` to project cards, switch horizontal rows to `flex flex-col sm:flex-row`, and remove `align='baseline'`.

### 9. Mobile Live Preview Overflow & Non-Collapsible Drawer
- **Problem (`Client/src/layout/DashboardLayout.jsx`, `LivePreviewSidebar.jsx`):**
  - The `"Hide Live Preview"` button has `hidden lg:inline-flex`, so on mobile/tablet (`< 1024px`) the oversized preview (`zoom = 0.62`, `~492px` wide) cannot be collapsed and overflows phones.
- **Fix:**
  - Hide inline preview on mobile and add a floating `"Preview CV"` button that opens a full-screen slide-over drawer, plus auto-fit zoom based on container width.

### 10. `FinalPreview.jsx` Navigation, Zoom & Invalid Class
- **Problem:**
  - `via-slate-850` is an invalid Tailwind class (`from-slate-900 via-slate-850 to-slate-900`).
  - Fixed initial `zoom = 0.75` (`595px` wide) overflows mobile screens.
  - `"Back To Edit Details"` uses `navigate(-1)` — if opened from Dashboard's Preview button, it returns to `/dashboard` instead of `/dashboard/personal-details`.
  - `"Exit to Dashboard"` calls `reset()` immediately without confirming unsaved changes.
- **Fix:**
  - Replace `via-slate-850` with `via-slate-800`, auto-fit mobile zoom, navigate explicitly to `/dashboard/personal-details` on Back, and prompt confirmation before discarding unsaved edits.

### 11. `PublicCVView.jsx` Mobile PDF Layout Bug
- **Problem:**
  - `w-full max-w-[794px]` causes templates with `sm:` / `md:` responsive classes (`TemplateTwo`, `TemplateSix`) and two-column templates (`TemplateThree`, `TemplateEight`) to squish on mobile and export a narrow mobile-stacked PDF when clicked on a phone.
- **Fix:**
  - Keep the A4 sheet at `794px` width inside a horizontally scrollable/scaled studio container so PDF export always captures true A4 proportions.

### 12. Dashboard Filter Mismatch, Empty State & Mixed Language
- **Problem (`Client/src/pages/Dashboard.jsx`):**
  - `starter-nordic-minimal` has `category: 'minimal'`, which is missing from `templateCategories` (`all`, `tech`, `corporate`, `executive`, `creative`), making it unreachable via category filters.
  - Clicking a starter template immediately creates a DB record via `saveCV()` before the user edits anything (polluting Saved Resumes if abandoned).
  - Dashed `New Blank Resume` card sits above a separate full-width `No resumes found` box, creating a disjointed empty state.
  - UI mixes English labels with Bengali helper text and `toLocaleDateString('bn-BD')`.
- **Fix:**
  - Add a `'minimal'` category pill (or re-categorize `starter-nordic-minimal`), defer `saveCV()` until edits/explicit save, unify empty state + blank card, and standardize UI language.

### 13. Low-Contrast Badge in `ATSScoreModal.jsx`
- **Problem (`Client/src/components/ATSScoreModal.jsx`):**
  - `text-emerald-600` on `dark:bg-amber-950/30` has poor readability in dark mode.
- **Fix:**
  - Use `text-emerald-400`.

### 14. Home Page Mobile Nav, Grid Balance & FAQ Copy (`Client/src/pages/Home.jsx`)
- **Problem:**
  - Navbar links (`Templates`, `Features`, `FAQ`) are hidden on mobile with no hamburger menu.
  - Templates section renders 8 cards in a 3-column grid (leaving 1 trailing empty slot).
  - FAQ #2 still says `"especially Template 5"` instead of `"ATS Corporate Standard"`.
- **Fix:**
  - Add a mobile menu toggle, use a 4-column (`lg:grid-cols-4`) or balanced grid with live mini previews, and update FAQ copy.

### 15. Tight Mobile Padding in `Container.jsx`
- **Problem (`Client/src/components/ui/Container.jsx`):**
  - `px-8` adds `64px` total horizontal padding on `360px` phones.
- **Fix:**
  - Use `px-4 sm:px-8 md:px-16 lg:px-24`.

---

## P2 — Template Polish & Product-Elevating Features

### 16. Template Feature Parity & Empty-State Fallbacks
- **Problems:**
  - `TemplateSeven.jsx` ignores `personalDetails.photo`.
  - `TemplateOne.jsx` ignores `proj.live` and `proj.github` links.
  - `TemplateSix.jsx` has conflicting `text-base` and `text-xs` classes on the same `<p>` element.
  - `TemplateOne`, `TemplateSix`, `TemplateSeven`, `TemplateEight` fall back to `"Alex Morgan"` / `"alex.morgan@example.com"` when fields are empty, leaking fake data into blank CVs.
  - `TemplateEight` (and several headings in Templates 3, 4, 6, 7) ignores `colorTheme.primary`.
- **Fix:**
  - Remove hardcoded `"Alex Morgan"` defaults in favor of clean placeholders/empty states, add photo/link support consistently, and respect `colorTheme.primary` across all templates.

### 17. Font Weights & Curated Theme Palettes
- **Problem (`Client/index.html`, `ThemeCustomizer.jsx`):**
  - Google Fonts only imports regular `400` weight for `Poppins` & `Lora` (missing `500/600/700/800`) and doesn't import `Inter`.
  - `ThemeCustomizer.jsx` only provides raw `<Input type="color" />` inputs with no curated presets or hex value display.
- **Fix:**
  - Load `Inter`, `Poppins`, and `Lora` with weights `400;500;600;700;800`, and add 5–6 curated palette swatches + hex readout to `ThemeCustomizer.jsx`.

### 18. A4 Page-Break Indicator & Multi-Page Print CSS
- Show a subtle dashed `1123px` page-1 boundary line with a `"Fits on 1 page / 2 pages"` badge in `LivePreviewSidebar` & `FinalPreview`, plus `break-inside-avoid` on experience/project blocks.

### 19. Auto-Save Status, Rich Contact Links & Structured Education
- Add debounced cloud auto-save with `"Saving... / Saved ✓"` indicator in `DashboardLayout`.
- Add LinkedIn, GitHub, and Portfolio URL fields to `PersonalDetails.jsx`.
- Upgrade `Academics.jsx` from a single textarea to structured degree entries (Degree, Institution, Year, GPA).
- Upgrade `downloadDOC` (`Client/src/utils/index.js`) to include role, address, links, and experience descriptions.

---

## Tooling & Dead Code Cleanup

### 20. Broken ESLint Config (`Client/eslint.config.js`)
- **Problem:** Line 2 `import globals, { node } from 'globals'` throws `SyntaxError: Named export 'node' not found` when running `npm run lint`.
- **Fix:** Change to `import globals from 'globals'` and reference `globals.node` if needed.

### 21. Dead Files, Unused Imports & Unused Packages
- **Unused Files:** `Client/src/components/TemplateSelector.jsx`, `Client/src/components/ui/CVcard.jsx`
- **Unused Code:** `fetchCVById` (`Client/src/utils/cvApi.js`), `StarFilled` & `selectedPreview` (`Home.jsx`), `CalendarOutlined`/`UserOutlined`/`CheckCircleOutlined` (`Dashboard.jsx`), `WarningFilled` (`ATSScoreModal.jsx`)
- **Unused npm Packages (`Client/package.json`):** `html-docx-fixed`, `html-docx-js-typescript`, `html-docx-js-version-updated`, `react-to-pdf`
