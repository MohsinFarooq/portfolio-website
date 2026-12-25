# Portfolio Revamp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the portfolio to match the approved Glacier and soft 3D design, with an installable, offline-ready app, stronger SEO, and images that are easy to replace later.

**Architecture:** Every page is server-rendered text that works without any 3D. Small client components then load plain Three.js scenes on top of a still image of the same scene. All content lives in typed files in `src/content`, so copy, links and photos change in one place.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind 3, Three.js 0.147, Serwist, EmailJS, Vitest, Playwright.

**Spec:** [DESIGN.md](../../DESIGN.md). Look: [snapshots](../design/snapshots/). Exact markup, copy and sizes: [reference/pages.mjs](../design/reference/pages.mjs). Working 3D code: [reference/scenes.js](../design/reference/scenes.js).

---

## At a glance

| Milestone | Tasks | What you can look at when it's done |
|---|---|---|
| A. Clean base | 1–3 | New colours, font, logo, menu and five empty pages |
| B. Content | 4–5 | Every page complete and readable, contact form working, no 3D yet |
| C. 3D | 6–10 | Pictures, avatars, mountains, journey, lanyard and card deck |
| D. Search and app | 11–12 | Link previews, search data, installing on a phone, offline pages |
| E. Launch | 13–14 | Your new photo, full checks on real phones, then going live |

The live site keeps running from `master` until Task 14. All work happens on `redesign/3d-portfolio`.

### What Mohsin needs to supply

None of these hold up the start. Until they arrive, use the value in the last column.

| Needed | Before task | Until then |
|---|---|---|
| New photo: portrait, 3:4, at least 900 × 1200px (expected 26 December) | 13 | Current photo |
| Job title for the badge and search data | 11 | Software Developer |
| City and country to show search engines | 11 | Left out |
| An iPhone and an Android phone to test on | 14 | – |

Already decided: the Sports Management System links to its repository only, the weather app is called Weatherly360, the CV stays on Google Drive, and the phone number is not on the site.

## Global Constraints

- Follow the snapshots. If this plan and `reference/pages.mjs` disagree on copy or sizes, `pages.mjs` wins.
- Colours: background `#0A1113`, raised `#111C1F`, line `#2A3F44`, field line `#5F7A7E`, main `#8FE0D0`, warm `#FFB073`, text `#EDF2F0`, quiet text `#A5B8B8`, mid `#4E8F8A`.
- One typeface: Instrument Sans, self-hosted through `next/font`. Body is at least 16px.
- URLs stay `/`, `/project`, `/stack`, `/experience`, `/contact`. No About page.
- The menu icon replaces the navigation at 1060px wide and below.
- 3D is never the only way to see or do something. Text renders on the server.
- 3D code is loaded after the page text and never imported by a server component.
- With reduced motion on, scenes hold still. The badge can still be dragged and flipped.
- Testimonials stay word for word. Add no claim that the CV doesn't support.
- The phone number must not appear anywhere in the site, including its code, structured data and `tel:` links.
- No emoji, no gradient text, no card grids, no small labels above headings.
- Node 24. Pin `three@0.147.0` exactly: newer versions change lighting and colour, so the pictures would no longer match the design.
- End every commit message with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Push only when Mohsin asks.

## Review Focus

1. **Moving between pages many times.** Scenes are created and destroyed on every visit. Memory must not grow and pictures must not go blank. Test in Task 6.
2. **The phone drops the graphics context** (common after switching apps on iOS). The still image shows instead of a black box. Test in Task 6.
3. **A visitor has the site open while a new version goes live.** An old page may ask for a 3D file that no longer exists. The still image stays and the page keeps working. Test in Task 6.
4. **The connection drops while a message is being sent.** The message stays in the form with a clear error, and pressing Send twice sends one message. Test in Task 5.
5. **Rotating the phone or opening the menu while the badge is swinging.** The badge returns to its place, stays on screen and never covers the menu. Test in Task 9.

## File map

```text
src/
  app/
    layout.tsx            fonts, metadata, header, footer, JSON-LD
    page.tsx              Home
    project|stack|experience|contact/page.tsx
    ~offline/page.tsx     offline fallback
    sw.ts                 service worker
    manifest.ts  sitemap.ts  robots.ts  icon.svg  apple-icon.png
    opengraph-image.tsx   (also in each route folder)
  assets/InstrumentSans-SemiBold.ttf   used only for link previews
  components/             header, footer, page-title, button-link, logo, socials,
                          contact-form, stack-explorer, journey, scene-canvas, badge
  content/                profile, projects, stack, experience, testimonials
  lib/                    seo.ts, og.tsx, send-message.ts
  three/                  engine, palette, picture, pictures/*, avatar, terrain, badge, deck
public/images/            me.jpg, stills/*.webp, app icons
scripts/stills.mjs        renders the still images
e2e/                      Playwright tests
```

---

## Milestone A: clean base

### Task 1: Remove the old design and upgrade

**Files:**
- Delete: everything in `src/components/`, `src/app/favicon.ico`, `public/*.svg`
- Modify: `package.json`, `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, all five `page.tsx` files, `.gitignore`
- Create: `vitest.config.mts`, `playwright.config.ts`, `e2e/routes.spec.ts`

**Interfaces:**
- Produces: scripts `npm test` (Vitest), `npm run e2e` (Playwright against a production build on port 4517), `npm run lint`, `npm run build`. Unit tests sit beside their source as `*.test.ts(x)`.

These versions were built and tested together on 25 December 2026 in a temporary copy.

- [ ] **Step 1: Commit the design files** (`DESIGN.md`, `docs/`) and add `.idea/` to `.gitignore`.

```bash
git add DESIGN.md docs .gitignore && git commit -m "docs: add redesign spec, mockups and build plan"
```

- [ ] **Step 2: Reduce the pages.** Delete the old components. Each `page.tsx` becomes a server component that returns `<main><h1>…</h1></main>` with its heading from Task 3. Leave `src/utils` until Task 2, which uses its text.

- [ ] **Step 3: Swap the packages, in this order.** Removing the old ones first avoids React version conflicts.

```bash
npm uninstall framer-motion @headlessui/react react-slick slick-carousel swiper next-fonts daisyui
```

```bash
npm install next@15.5.31 react@19 react-dom@19 && npm install --save-exact three@0.147.0
```

```bash
npm install -D eslint-config-next@15.5.31 @types/node@24 @types/react@19 @types/react-dom@19 @types/three@0.147.1 vitest@5.1.2 @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/user-event @playwright/test@1.66.1
```

Then run `npm audit fix` (without `--force`). Expected: no critical advisories. A few in build-only tools remain until their authors release fixes.

- [ ] **Step 4: Configure the tests.** `vitest.config.mts` uses the React plugin, `jsdom`, the alias `@` → `./src`, and includes `src/**/*.test.{ts,tsx}`. `playwright.config.ts` starts `npm run build && npx next start -p 4517` and defines four projects: Chromium at 1440 × 900, Chromium at 320 × 640, `Pixel 7` and `iPhone 14` (WebKit).

- [ ] **Step 5: Write and run the route test.**

```ts
for (const path of ["/", "/project", "/stack", "/experience", "/contact"])
  test(`${path} loads with one main heading`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    expect(errors).toEqual([]);
  });
```

Run: `npx playwright install chromium webkit`, then `npm run e2e`. Expected: all pass.

- [ ] **Step 6: Commit** as `chore: remove old design, upgrade Next and React, add tests`.

### Task 2: Move all content into typed files

**Files:**
- Create: `src/content/{profile,projects,stack,experience,testimonials}.ts`, `src/content/content.test.ts`
- Delete: `src/utils/`

**Interfaces (used by every later task):**

```ts
type IconName = "linkedin" | "github" | "leetcode" | "email";
type PictureName = "trophy" | "weather" | "qrTile" | "football" | "book" | "pen" | "mail";
interface Link { label: string; href: string; icon: IconName }

// profile.ts
export const profile: { name: string; jobTitle: string; intro: string; photo: string; cvUrl: string;
  email: string; location?: { city: string; country: string } };
export const socials: Link[];
export const howIWork: { title: string; text: string }[];
export const interests: { title: string; text: string; picture: PictureName; alt: string }[];
// projects.ts
export interface Project { name: string; description: string; tech: string[]; picture: PictureName; alt: string; liveUrl?: string; codeUrl?: string }
export const projects: Project[];
// stack.ts
export const stack: { name: string; items: { name: string; icon: string }[] }[];   // icon = react-icons export name
// experience.ts
export const journey: { at: number; when: string; what: string }[];               // at = 0..1 along the trail
export const roles: { title: string; org: string; dates: string; summary: string; points: string[] }[];
export const education: { title: string; org: string; dates: string; summary: string };
export const certifications: { name: string; provider: string }[];
// testimonials.ts
export const testimonials: { name: string; role: string; quote: string }[];
```

- [ ] **Step 1: Write the failing test.** Copy the two quotes from `src/utils/testimonials.tsx` into the test as literals first.

```ts
test("testimonials are word for word", () => {
  const plain = (s: string) => s.replace(/’/g, "'");
  expect(testimonials.map((t) => plain(t.quote))).toEqual([MANFRED, SAMEER].map(plain));
});
test("content is complete", () => {
  expect(projects.map((p) => p.name)).toEqual(["Sports Management System", "Weatherly360", "WebQR Generator"]);
  expect(stack.map((s) => [s.name, s.items.length])).toEqual([["Frontend", 9], ["Backend", 5], ["DevOps and testing", 6], ["Tools", 4]]);
  expect(journey.map((j) => j.at)).toEqual([0, 0.4, 0.56, 0.74, 1]);
});
test("the phone number is not published", () => {
  expect(JSON.stringify([profile, socials])).not.toMatch(/tel:|6006/);
});
test("no placeholder text can ship", () => {
  expect(JSON.stringify([profile, projects, stack, roles, testimonials])).not.toMatch(/\[[A-Z]|lorem|TODO/);
});
```

- [ ] **Step 2: Run** `npm test`. Expected: FAIL, modules not found.
- [ ] **Step 3: Fill the files** with the copy in `reference/pages.mjs` (`PROJ`, `QUOTES`, `LAYERS`, `STOPS`, `SOC`, `CV` and the `home` and `exp` templates). The Sports Management System has `codeUrl: "https://github.com/MohsinFarooq/asc-sports-manager"` and no `liveUrl`.
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** as `feat: move site content into typed files`.

### Task 3: Colours, type, header, menu and footer

**Files:**
- Modify: `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, the five pages
- Create: `src/components/{header,footer,page-title,button-link,logo,socials}.tsx`, `src/components/header.test.tsx`, `src/app/icon.svg` (copy of `docs/design/logo/mark.svg`), `e2e/layout.spec.ts`

**Interfaces:**
- Consumes: `socials`, `profile`.
- Produces: Tailwind colours `ink raised line field main warm text quiet mid`; a `nav` breakpoint at `1061px`; `<PageTitle title sentence />`; `<ButtonLink href primary? icon?>`; `<Logo size />`; `<Socials labels? />`. The open menu sets `data-menu="open"` on `<html>`, which Task 9 uses to hide the badge.

Page headings and sentences are in the table in DESIGN.md section 3.

- [ ] **Step 1: Write failing tests.**

```tsx
// header.test.tsx
test("menu opens, closes with Escape and returns focus", async () => {
  render(<Header />);
  const button = screen.getByRole("button", { name: "Open menu" });
  await userEvent.click(button);
  expect(document.documentElement.dataset.menu).toBe("open");
  expect(screen.getByRole("navigation", { name: "Menu" })).toBeTruthy();
  await userEvent.keyboard("{Escape}");
  expect(document.documentElement.dataset.menu).toBeUndefined();
  expect(document.activeElement).toBe(button);
});
```

```ts
// layout.spec.ts, for each of the five routes
for (const width of [320, 390, 768, 1024, 1440])
  test(`no sideways scrolling at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
```

- [ ] **Step 2: Run both.** Expected: FAIL.
- [ ] **Step 3: Build the shell** to match `header`, `footer`, `title` and `btn` in `reference/pages.mjs`. Details the mockup doesn't cover:
  - `Instrument_Sans` from `next/font/google`, `subsets: ["latin"]`, variable `--font-sans`.
  - `<html lang="en">`, a "Skip to content" link, and `aria-current="page"` on the current link.
  - `viewport` export: `themeColor: "#0A1113"`, `colorScheme: "dark"`, `viewportFit: "cover"`. Never disable zooming.
  - Side padding is `max(clamp(20px, 6vw, 88px), env(safe-area-inset-left))`, the same on the right. The header adds `env(safe-area-inset-top)`.
  - The open menu is `100dvh` tall, closes when a link is followed, and stops the page behind it from scrolling.
  - The footer year is `new Date().getFullYear()`.
- [ ] **Step 4: Run** `npm test && npm run e2e`. Expected: PASS.
- [ ] **Step 5: Compare** with the snapshots at 1440 and 390, then commit as `feat: add new theme, header, menu and footer`.

---

## Milestone B: content

### Task 4: Home, Projects, Stack and Experience as plain pages

**Files:**
- Modify: `src/app/page.tsx`, `src/app/{project,stack,experience}/page.tsx`
- Create: `src/components/{stack-explorer,journey}.tsx` with tests, `e2e/no-script.spec.ts`

**Interfaces:**
- Produces: client components `<StackExplorer stack />` and `<Journey stops />`. Each owns one selected index. Tasks 8 and 10 add the 3D inside them.
- Every picture has its final-size empty box now, so adding 3D later doesn't move the layout. Give each one `data-scene="<name>"`.

- [ ] **Step 1: Write failing tests.**

```tsx
test("picking a stack category marks it as pressed", async () => {
  render(<StackExplorer stack={stack} />);
  await userEvent.click(screen.getByRole("button", { name: "Backend" }));
  expect(screen.getByRole("button", { name: "Backend" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("Spring Boot")).toBeTruthy();   // every category stays listed
  expect(screen.getByText("Angular")).toBeTruthy();
});
test("the journey starts today and shows the picked stop", async () => {
  render(<Journey stops={journey} />);
  expect(screen.getByRole("status").textContent).toContain("Today");
  await userEvent.click(screen.getByRole("button", { name: /Sep 2022/ }));
  expect(screen.getByRole("status").textContent).toContain("Joined Cyberspark as an intern");
});
```

```ts
// no-script.spec.ts: pages are readable with JavaScript off
test.use({ javaScriptEnabled: false });
const expected = { "/": "Kind words from people I’ve worked with", "/project": "WebQR Generator", "/stack": "Spring Boot", "/experience": "Cluster University Srinagar" };
```

- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Build the four pages** from the `home`, `projects`, `stack` and `exp` templates. Import each technology icon by name in `stack-explorer.tsx`, not the whole icon set. Show **Open live site** only when `liveUrl` is set and **View code** only when `codeUrl` is set.
- [ ] **Step 4: Run** `npm test && npm run e2e`. Expected: PASS.
- [ ] **Step 5: Commit** as `feat: add Home, Projects, Stack and Experience`.

### Task 5: Contact page and form

**Files:**
- Modify: `src/app/contact/page.tsx`
- Create: `src/lib/send-message.ts`, `src/components/contact-form.tsx`, `src/components/contact-form.test.tsx`

**Interfaces:**
- Produces: `sendMessage(form: HTMLFormElement): Promise<void>`, which rejects on failure or after 15 seconds; `<ContactForm send?={sendMessage} />`.
- Keep the field names `user_name`, `user_email`, `message`, which the EmailJS template uses. Keep the variable names `NEXT_PUBLIC_EMAIL_JS_SERVICE_ID`, `NEXT_PUBLIC_EMAIL_JS_TEMPLATE_ID` and `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`.
- In development, `sendMessage` waits one second and sends nothing, as today.

- [ ] **Step 1: Write failing tests**, each filling in all three fields first.

```tsx
test("a failed send keeps the message and says so", async () => {
  await fillAndSend(vi.fn().mockRejectedValue(new Error("offline")));
  expect((screen.getByLabelText("Message") as HTMLTextAreaElement).value).toBe("Hello there");
  expect(screen.getByRole("alert").textContent).toContain("mohsinfarooq.ca@gmail.com");
});
test("pressing Send twice sends once", async () => {
  const send = vi.fn(() => new Promise<void>(() => {}));
  await fillAndSend(send); await userEvent.click(screen.getByRole("button", { name: "Sending…" }));
  expect(send).toHaveBeenCalledTimes(1);
});
test("success clears the form and confirms", async () => {
  await fillAndSend(vi.fn().mockResolvedValue(undefined));
  expect(screen.getByRole("status").textContent).toBe("Thanks, your message is on its way. I’ll reply by email.");
});
test("offline turns sending off and shows the email address", () => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  render(<ContactForm />);
  expect((screen.getByRole("button", { name: "Send message" }) as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByText(/You’re offline/)).toBeTruthy();
});
```

- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Build it.** All three fields have visible labels and are required. Use the browser's own email check: the old pattern rejected capital letters. Listen for `online` and `offline` events. Error copy: "Your message couldn’t be sent. Please try again, or email me at mohsinfarooq.ca@gmail.com."
- [ ] **Step 4: Run** `npm test && npm run e2e`. Expected: PASS.
- [ ] **Step 5: Commit** as `feat: add contact page with reliable form`.

---

## Milestone C: 3D

`docs/design/reference/scenes.js` is the approved, working version of every scene. These tasks move it into typed modules, with the same numbers. Port only the `soft` style and skip `blocks`.

### Task 6: Scene engine and still images

**Files:**
- Create: `src/three/{engine,palette}.ts`, `src/components/scene-canvas.tsx`, `src/components/scene-canvas.test.tsx`, `scripts/stills.mjs`, `e2e/scenes.spec.ts`

**Interfaces:**

```ts
// engine.ts
export interface SceneHandle { dispose(): void; select?(i: number): void; flip?(): void }
export interface SceneContext { T: typeof THREE; scene: THREE.Scene; camera: THREE.PerspectiveCamera; canvas: HTMLCanvasElement; pointer: { x: number; y: number } }
export interface SceneParts { tick(t: number, dt: number, calm: boolean): boolean | void; resize?(aspect: number): void; after?(): void; dispose?(): void; select?(i: number): void; flip?(): void }
export function mountScene(canvas: HTMLCanvasElement, fov: number, build: (c: SceneContext) => SceneParts): SceneHandle | null;  // null when WebGL is missing
// scene-canvas.tsx
<SceneCanvas name label still load={(canvas) => Promise<SceneHandle | null>} onReady? className? />
```

- `<SceneCanvas>` shows `still` (from `public/images/stills/<name>.webp`) straight away and fades the canvas in after its first frame. The still stays if loading fails, WebGL is missing, the context is lost, data saver is on, or `navigator.deviceMemory` is 2 or less.

- [ ] **Step 1: Write failing tests.**

```tsx
test("the still stays when the 3D file can't load", async () => {
  render(<SceneCanvas name="trophy" label="A trophy" still="/images/stills/trophy.webp" load={() => Promise.reject(new Error("gone"))} />);
  await Promise.resolve();
  expect(screen.getByRole("img", { name: "A trophy" })).toBeTruthy();
});
test("leaving the page stops the scene, even if it was still loading", async () => {
  const dispose = vi.fn(); let done!: (h: SceneHandle) => void;
  const { unmount } = render(<SceneCanvas name="x" label="x" still="/x.webp" load={() => new Promise((r) => (done = r))} />);
  unmount(); done({ dispose }); await Promise.resolve();
  expect(dispose).toHaveBeenCalledOnce();
});
```

```ts
// scenes.spec.ts. The engine exposes window.__scenes = { live, geometries, textures } when NEXT_PUBLIC_SCENE_DEBUG=1
test("visiting pages 20 times doesn't leak", …)      // counts after visit 20 equal counts after visit 2
test("a lost context shows the still", …)            // WEBGL_lose_context.loseContext(), then the still is visible
test("no WebGL shows the still", …)                  // launch with --disable-gpu --disable-software-rasterizer
```

- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Port `mount`, `shared`, `grow`, `lights`, `rounded`, `face`, `tex` and `type`.** Changes from the mockup:
  - One shared renderer for the whole site, kept between pages. `dispose()` frees every geometry, material and texture in that scene and removes all its listeners.
  - Wait for `document.fonts.ready` before drawing text, and read the family from `getComputedStyle(document.body).fontFamily`. `next/font` may rename the font, so don't hardcode it.
  - Stop the frame loop while a scene is off screen. The mockup keeps looping and only skips the drawing.
  - Cap the pixel ratio at 2.
- [ ] **Step 4: Write `scripts/stills.mjs`** (`npm run stills`). It opens the production build with reduced motion on and saves each `[data-scene]` canvas as a transparent WebP at twice its displayed size.
- [ ] **Step 5: Run** `npm test && npm run e2e`. Expected: PASS. **Commit** as `feat: add 3D scene engine with still-image fallback`.

### Task 7: The seven pictures and two avatars

**Files:**
- Create: `src/three/picture.ts`, `src/three/pictures/{trophy,weather,qr-tile,football,book,pen,mail}.ts`, `src/three/avatar.ts`
- Modify: Home, Projects and Contact pages, `e2e/scenes.spec.ts`

**Interfaces:**
- Produces: `mountPicture(canvas, name: PictureName): SceneHandle | null`; `mountAvatar(canvas, { style: "swept" | "crop"; hair: string; top: string; phase?: number }): SceneHandle | null`.
- Each file in `pictures/` exports `build(kit: PictureKit): void`. `PictureKit` holds the helpers now inside `object()`: `node`, `part`, `lathe`, `ball`, `plate`, `ringAt`, `merge`, `anim`.
- Avatars: Manfred `swept`, hair `#8A7461`, top `#4E8F8A`. Sameer `crop`, hair `#20282B`, top `#FFB073`, phase 2.

- [ ] **Step 1: Write failing tests:** each of the nine canvases on Home, Projects and Contact has visible pixels, and with reduced motion two captures one second apart are identical.
- [ ] **Step 2: Port the pictures.** Draw the football texture at 512 × 256, not 1024 × 512, because it is computed on the main thread while the page is in use. Load each picture file only on the page that shows it.
- [ ] **Step 3: Check behaviour by hand:** tilts towards the pointer, spins once when clicked or tapped, and scrolling a phone with a finger on a picture still scrolls the page.
- [ ] **Step 4: Run** `npm run stills && npm run e2e`, compare with the snapshots, and commit as `feat: add soft 3D pictures and avatars`.

### Task 8: Mountains and the journey

**Files:**
- Create: `src/three/terrain.ts`
- Modify: `src/app/page.tsx`, `src/components/journey.tsx`, `e2e/scenes.spec.ts`

**Interfaces:**
- Produces: `mountTerrain(canvas, options?: { stops: number[]; start: number; onPick(i: number): void; label: HTMLElement }): SceneHandle | null`. With options it draws the trail and moves `label` with the marker; without them it is the plain Home mountains.

- [ ] **Step 1: Write failing tests:** picking "2023" moves the label to the right of where it was at "Sep 2022"; the label stays inside the screen at 320px for all five stops.
- [ ] **Step 2: Port `terrain` and `height`**, and connect the buttons in `<Journey>` to `handle.select(i)`.
- [ ] **Step 3: Run** `npm run stills && npm run e2e`. Expected: PASS. **Commit** as `feat: add contour mountains and journey trail`.

### Task 9: Lanyard badge

**Files:**
- Create: `src/three/badge.ts`, `src/three/strap.ts`, `src/three/strap.test.ts`, `src/components/badge.tsx`, `e2e/badge.spec.ts`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Produces: `mountBadge(canvas, { photo: string; name: string; title: string; handle: HTMLElement }): SceneHandle | null`.
- `strap.ts` is the physics alone, with no Three.js: `createStrap(rest: Point, wall: number)` returns `{ x, y, angle, hold(p: Point | null), step(dt: number), resize(rest: Point, wall: number) }`.

- [ ] **Step 1: Write failing physics tests.**

```ts
const run = (s: Strap, seconds: number) => { for (let i = 0; i < seconds * 240; i++) s.step(1 / 240); };
test("springs back past its rest point, then settles", () => {
  const s = createStrap({ x: 0, y: 0 }, 5);
  s.hold({ x: 0, y: -3 }); run(s, 0.5); s.hold(null);
  let highest = -9; for (let i = 0; i < 480; i++) { s.step(1 / 240); highest = Math.max(highest, s.y); }
  expect(highest).toBeGreaterThan(0.1);
  run(s, 8); expect(Math.hypot(s.x, s.y)).toBeLessThan(0.02);
});
test("never leaves the sides of the screen", () => {
  const s = createStrap({ x: 3, y: 0 }, 4); s.hold({ x: -3.9, y: -2 }); run(s, 0.3); s.hold(null);
  for (let i = 0; i < 2000; i++) { s.step(1 / 240); expect(Math.abs(s.x)).toBeLessThan(6); }
});
```

- [ ] **Step 2: Port `badge`**, taking the numbers from `reference/scenes.js`. The drag handle is a real `<button>` named "Turn the badge over"; Enter and Space flip it. Only the handle has `touch-action: none`.
- [ ] **Step 3: Write browser tests:** drag down and release, and it is back within 2px in 6 seconds; opening the menu hides the badge; changing from 390 × 844 to 844 × 390 mid-swing leaves it fully on screen; the navigation, profile icons and Download CV stay clickable; swiping beside the badge scrolls the page.
- [ ] **Step 4: Run** `npm test && npm run stills && npm run e2e`. Expected: PASS. **Commit** as `feat: add stretchy lanyard badge`.

### Task 10: Stack card deck

**Files:**
- Create: `src/three/deck.ts`, `src/three/order.ts`, `src/three/order.test.ts`
- Modify: `src/components/stack-explorer.tsx`, `e2e/scenes.spec.ts`

**Interfaces:**
- Produces: `mountDeck(canvas, { cards: { name: string; items: { name: string; paths: string[]; size: number }[] }[]; start: number; onPick(i: number): void }): SceneHandle | null`; `bringToFront(order: number[], i: number): number[]`; `sendToBack(order: number[]): number[]`.
- `paths` are read from the icons already rendered in the list, so no icon data is shipped twice.

- [ ] **Step 1: Write failing tests:** `bringToFront([0,1,2,3], 2)` is `[2,0,1,3]`; `sendToBack([2,0,1,3])` is `[0,1,3,2]`. In the browser, clicking "Tools" presses its button and brings that card forward, dragging the front card 200px sends it back, and a 30px tug leaves the selection unchanged.
- [ ] **Step 2: Port `deck`**, sync it both ways with `<StackExplorer>`, and keep `touch-action: pan-y` so the page still scrolls.
- [ ] **Step 3: Run** `npm test && npm run stills && npm run e2e`. Expected: PASS. **Commit** as `feat: add interactive stack deck`.

---

## Milestone D: search and app

### Task 11: SEO and link previews

**Files:**
- Create: `src/lib/{seo.ts,og.tsx}`, `src/lib/seo.test.ts`, `src/app/{sitemap,robots}.ts`, `opengraph-image.tsx` in all five route folders, `src/assets/InstrumentSans-SemiBold.ttf`, `e2e/seo.spec.ts`
- Modify: `layout.tsx` and the five pages

**Interfaces:**
- Produces: `SITE_URL = "https://mohsinfarooq.vercel.app"`; `pageMetadata(path: Route): Metadata`; `personJsonLd(): object`; `renderOg(heading: string, sentence: string): Promise<ImageResponse>` (1200 × 630).

| Page | Title | Description |
|---|---|---|
| `/` | Mohsin Farooq, Software Developer | Software developer with 4+ years of experience building responsive web apps with Angular and TypeScript. See my projects, stack and experience. |
| `/project` | Projects by Mohsin Farooq | A full-stack sports season platform, the Weatherly360 weather app and an instant QR code generator, with source code. |
| `/stack` | Tech stack: Mohsin Farooq | The languages, frameworks and tools I use, including Angular, TypeScript, RxJS, Java, Spring Boot, Nx, Docker and Cypress. |
| `/experience` | Experience: Mohsin Farooq, Frontend Engineer | Frontend Engineer at Cyberspark, building enterprise Angular apps for incident management, device monitoring and asset administration. |
| `/contact` | Contact Mohsin Farooq | Get in touch with Mohsin Farooq about a role, a project or a question, by form, email or LinkedIn. |

- [ ] **Step 1: Write failing tests:** titles and descriptions are unique; descriptions are 160 characters or fewer; every page has its own canonical URL on `SITE_URL`; heading levels never skip; the preview image returns 200 as `image/png`; `/sitemap.xml` lists exactly the five pages; `/robots.txt` allows all and names the sitemap; the JSON-LD parses, has `@type: "Person"` and includes the three profile links.
- [ ] **Step 2: Build it** with `metadataBase`, `alternates.canonical`, `openGraph` and `twitter: { card: "summary_large_image" }`. The JSON-LD has name, job title, URL, photo, employer, degree and `sameAs`. Add the location only once Mohsin confirms it, and leave out the phone number and email. Escape `<` as `\u003c` in the JSON-LD.
- [ ] **Step 3: Mark preview deployments `noindex`** when `VERCEL_ENV` is `preview`, so test versions stay out of search.
- [ ] **Step 4: Run** `npm test && npm run e2e`. Expected: PASS. **Commit** as `feat: add SEO metadata and link previews`.

### Task 12: Install and offline (PWA)

**Files:**
- Create: `src/app/manifest.ts`, `src/app/sw.ts`, `src/app/~offline/page.tsx`, `src/app/apple-icon.png` (180 × 180, square corners), `public/images/icons/{192,512,maskable-192,maskable-512}.png`, `e2e/offline.spec.ts`
- Modify: `next.config.ts`, `layout.tsx`, `.gitignore`
- Delete: the old `public/images` files, once nothing uses them

**Interfaces:**
- Consumes: `SceneCanvas` still fallback (Task 6), offline form state (Task 5).

Precaching all pages was tried in a temporary copy: with the server stopped, pages never opened before still loaded.

- [ ] **Step 1: Install** with `npm install @serwist/next@9.6.0 serwist@9.6.0 @serwist/cli@9.6.0`. Add `public/sw.js*` and `public/swe-worker-*.js` to `.gitignore`.
- [ ] **Step 2: Write failing tests** (Chromium only, as WebKit's automation doesn't cover service workers well).

```ts
test("every page opens offline after one visit to Home", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.setOffline(true);
  for (const [path, heading] of [["/project", "Things I’ve built"], ["/stack", "What I build with"], ["/experience", "My journey so far"], ["/contact", "Let’s talk"]]) {
    await page.goto(path); await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
  await page.goto("/missing"); await expect(page.getByRole("heading", { level: 1 })).toHaveText("You’re offline");
});
```

Also test that following a menu link offline works, the manifest's icons all return 200 at their stated size, and the contact form shows its offline message.

- [ ] **Step 3: Configure Serwist.** `swSrc: "src/app/sw.ts"`, `swDest: "public/sw.js"`, off in development, and `additionalPrecacheEntries` for the five pages and `/~offline` with `revision: process.env.VERCEL_GIT_COMMIT_SHA ?? crypto.randomUUID()`. In `sw.ts`: `skipWaiting`, `clientsClaim` and `navigationPreload` on, `defaultCache`, and `/~offline` as the document fallback.
- [ ] **Step 4: Write the manifest.** `id` and `start_url` `/`, name "Mohsin Farooq", short name "Mohsin", `display: "standalone"`, both colours `#0A1113`, no fixed orientation, normal and maskable icons as separate entries, and shortcuts to Projects and Contact. Maskable icons keep the M inside the middle 80%. In `layout.tsx`: `appleWebApp: { capable: true, title: "Mohsin", statusBarStyle: "black" }`. No install pop-up.
- [ ] **Step 5: Check the download.** The precache must stay under 2.5 MB; list its entries and exclude anything a visitor doesn't need.
- [ ] **Step 6: Run** `npm run e2e`. Expected: PASS. **Commit** as `feat: make the site installable and work offline`.

---

## Milestone E: launch

### Task 13: Final photo, content check and update guide

**Files:**
- Create: `docs/updating-the-site.md`
- Modify: `public/images/me.jpg`, `src/content/*`, `README.md`

**Interfaces:**
- Consumes: `profile.photo` (`/images/me.jpg`), used by the badge, its still, the Home link preview and the JSON-LD.

- [ ] **Step 1: Add the photo.** Crop to 3:4, resize to 900 × 1200, save under 200 KB as `public/images/me.jpg`, then run `npm run stills`. Until the new photo arrives, use `docs/design/reference/badge-photo.jpg`.
- [ ] **Step 2: Apply Mohsin's answers** from "What Mohsin needs to supply".
- [ ] **Step 3: Check every fact against the current CV** with Mohsin: dates, titles, technologies, grade and certificates.
- [ ] **Step 4: Write the update guide**, with the exact file and command for changing the photo, adding a project, changing a project picture, editing experience, replacing the CV and changing a testimonial avatar to a photo.
- [ ] **Step 5: Run everything** and commit as `docs: add content update guide`.

### Task 14: Checks and go-live

- [ ] **Step 1: Run** `npm run lint && npm test && npm run build && npm run e2e`. Expected: all pass.
- [ ] **Step 2: Measure** each page of the production build with Lighthouse on its mobile setting. Targets: performance 90+; accessibility, best practices and SEO 95+; Largest Contentful Paint under 2.5s; layout shift under 0.1.
- [ ] **Step 3: If a target is missed**, fix the largest cause first and measure again. Likely order: start 3D later, smaller stills, fewer polygons.
- [ ] **Step 4: Open a preview.** Ask Mohsin before pushing the branch. Vercel then builds a preview if the project is connected to GitHub. The live site does not change, but anyone with the preview link may be able to open it. Check that the three EmailJS variables are set for previews.
- [ ] **Step 5: Test on real devices:** Safari on iPhone, Chrome on Android, and desktop Chrome, Safari and Firefox.

| Check on each phone | Expected |
|---|---|
| Scroll every page with a finger on the pictures | Page scrolls, nothing sticks |
| Pull, release and tap the badge | Stretches, bounces, flips |
| Rotate on every page | No cut-off content, nothing behind the notch |
| Open the menu, switch apps for a minute, come back | Pictures still there |
| Type in the form | No zooming, and the keyboard doesn't cover the field |
| Add to Home Screen, open it | M icon, full screen, dark status bar |
| Airplane mode, open every page | All open, and the form explains it's offline |
| Reduce motion on | Scenes hold still |

- [ ] **Step 6: Send a real message** through the preview's form and confirm it arrives.
- [ ] **Step 7: Go live only when Mohsin approves the preview.** Open a pull request into `master` and let Mohsin merge it. To undo, promote the previous deployment in Vercel.
- [ ] **Step 8: After launch:** check a link preview on LinkedIn and WhatsApp, run Google's Rich Results Test, and have Mohsin add the site to Google Search Console and submit the sitemap. Search changes take time to appear, and a ranking can't be promised.
