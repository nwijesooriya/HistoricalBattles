# Historical Atlas frontend polish

The existing Next.js application, public routes, CMS content, authentication, and admin editors are retained. No database records or backend handlers were changed.

## Implementation

- `src/app/refinements.css` refines the existing tokens with coordinated paper and forest palettes, loaded Inter/Cinzel fonts, responsive spacing, restrained transitions, focus states, and reduced-motion support. Existing admin styles still use the same token names.
- `Header` now uses a single navigation implementation, route-aware active states, a persistent theme toggle, and an accessible mobile menu with Escape dismissal. Theme initialization runs before paint. Footer links now resolve to working public destinations.
- `HomepageHero` separates copy and media into responsive columns. The film is clipped and feathered inside its own space, keeps its proportions, and cannot overlap the copy. Existing CMS video URL, playback, transforms, viewport settings, overlays, text, buttons, panel, and statistics remain connected. Low-contrast text colors receive a theme-aware rendering fallback without modifying saved settings. Motion can be paused, and reduced-motion users start with autoplay disabled. Video uses metadata preload.
- `AtlasImage` wraps Next Image with a graceful failure fallback. CMS image URLs and alt text are retained; unknown image hosts use unoptimized delivery so arbitrary CMS URLs remain compatible. Cards load lazily with declared dimensions/sizes.
- Region cards use consistent image crops. Era cards can show CMS imagery and actual kingdom/war counts. Shared breadcrumbs skip structural URL segments that have no page.
- Kingdom, war, and battle articles have a bounded reading column, serif body typography, a sticky contents panel, readable tables and links, and mobile layouts. Detail lookups also verify the record's region.
- Loading skeletons, recoverable error screens, empty collections, retry controls, and unavailable-collection notices replace unexplained gaps and developer-facing errors.

## Explorers

`loadExplorer` reads existing public regions, eras, kingdoms, wars, battles, and commanders APIs concurrently. Each collection can fail independently. CMS IDs are resolved into existing detail routes. No example historical records are injected.

- `/timeline`: chronological vertical timeline with kingdoms on the left and wars on the right, collapsing into one readable column on mobile. Region, era, layer, and overlapping date-range filters are functional. Signed years and explicit BCE/BC/CE/AD strings are supported; undated entries remain discoverable in Search.
- `/map` and `/maps`: map preview workspace, region/era selectors, kingdom/war layer controls, legend, and a real related-record information panel. Geographic boundaries are deliberately absent until geographic data exists.
- `/search`: searches names, context, and description text across six content categories. Region, era, and category filters, no-results/reset states, result types, existing detail links, and incremental result display are implemented. Commanders remain readable cards because there is no public commander detail route.
- `/sources`: existing bibliography API rendered as a public reference library. `/admin` forwards to the existing admin login.

## Verification

Use `npm.cmd run build`, `npx.cmd tsc --noEmit`, and `npm.cmd run lint` on Windows. The whole-repository lint run exposes existing errors in admin CRUD pages, `RichTextEditor`, `AdminVideoPortal`, and the legacy `HistoricalProcession`; these were not suppressed or included in this visual pass. Lint the edited public files separately to distinguish these existing issues.

`scripts/verify-ui.mjs` runs read-only Playwright checks against a running frontend (default `http://localhost:3001`). Set `UI_BASE_URL` to use another port. Supply `PLAYWRIGHT_MODULE` and `CHROMIUM_PATH` when using an existing external browser installation. Screenshots and the JSON review report go to `../artifacts` by default. The script checks both themes, widths from 320 to 1920 pixels, hero separation, horizontal overflow, navigation, search filters/reset, chronology, invalid date ranges, theme persistence, article routes, and reduced motion.

Cloudinary requests were unreachable from the verification environment. Film layout/playback can also be checked with the bundled `public/knight.mp4`, which has the same byte size as the configured CMS knight film. This is a browser verification fixture only; the public CMS video URL is preserved.

## Remaining work

- Geographic data and an interactive map renderer remain a future phase.
- Public commander detail routes and server-side search/pagination can extend the current explorer without replacing its visual structure.
- Review signed dates in CMS records: some conflict descriptions refer to BCE while their numeric API years are positive. The frontend formats the stored values and does not rewrite historical records.
- Resolve existing admin/legacy lint failures separately and verify remote CDN delivery in an environment with Cloudinary access.
