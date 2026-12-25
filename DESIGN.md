# Portfolio redesign

**Status:** design approved: Glacier palette, soft 3D pictures. Built on the `redesign/3d-portfolio` branch, not live yet. To change content, see [updating the site](docs/updating-the-site.md).
**Build plan:** [docs/plans/2026-12-25-portfolio-revamp.md](docs/plans/2026-12-25-portfolio-revamp.md)
**Mockups:** [Portfolio redesign snapshot](https://claude.ai/artifact/8GR5jNhuWcu4WrshddKgac) (private to Mohsin)
**Last updated:** 25 December 2026

| Page | Desktop | Phone |
|---|---|---|
| Home | [View](docs/design/snapshots/desktop-home.png) | [View](docs/design/snapshots/phone-home.png) |
| Projects | [View](docs/design/snapshots/desktop-projects.png) | [View](docs/design/snapshots/phone-projects.png) |
| Stack | [View](docs/design/snapshots/desktop-stack.png) | [View](docs/design/snapshots/phone-stack.png) |
| Experience | [View](docs/design/snapshots/desktop-experience.png) | [View](docs/design/snapshots/phone-experience.png) |
| Contact | [View](docs/design/snapshots/desktop-contact.png) | [View](docs/design/snapshots/phone-contact.png) |

Also saved: [colours, type and logo](docs/design/snapshots/colours-and-type.png), and the [mockup source](docs/design/reference/) (page markup and working 3D code) that the build will follow.

## 1. What this is for

The site introduces Mohsin as a software developer: who he is, how he works and what he makes. It is not a second copy of the CV. CV detail belongs on the Experience page and nowhere else.

### Goals

- Minimal, professional and memorable, with small 3D features that invite people to explore.
- Friendly, first-person writing, in the spirit of the original site.
- Say each thing once, on the page where it belongs.
- Agree with the CV wherever the two overlap.
- Work well on every phone, install as an app and open offline.
- Be easy to find in search and look good when shared.

### Not in scope

- A blog, CMS, user accounts or a database.
- A light theme. The site is dark throughout.
- A full 3D world to walk through. The 3D supports the content.

### What would make it a failure

- Someone can't find the CV, projects or contact details quickly.
- The 3D slows down reading, scrolling or typing.
- It says something the CV doesn't support.

## 2. Look and feel

The look is dark, quiet and roomy, with one main accent and one warm accent. Contour-line mountains nod to Kashmir.

### Colours

The palette is called Glacier.

| Role | Colour | Used for |
|---|---|---|
| Background | `#0A1113` | Every page and section |
| Raised | `#111C1F` | Second buttons, fields, current page |
| Line | `#2A3F44` | Dividers and button borders |
| Field line | `#5F7A7E` | Borders of form fields |
| Main accent | `#8FE0D0` | Main buttons, links, logo, lanyard strap |
| Second accent | `#FFB073` | Small highlights, thin focus outline on links and buttons, journey trail |
| Text | `#EDF2F0` | Headings and body |
| Quiet text | `#A5B8B8` | Supporting text |
| Error | `#FF8F87` | Form errors only |
| Mid tone | `#4E8F8A` | 3D objects and the Tools card |

Text contrast (WCAG AA needs 4.5:1):

| Pair | Contrast |
|---|---|
| Text on background | 16.8 |
| Quiet text on background | 9.2 |
| Main accent on raised | 11.4 |
| Second accent on raised | 9.7 |
| Error on background | 8.6 |
| Background colour on main accent | 12.5 |

### Logo

A single M drawn as two mountain peaks, on a rounded square. It replaces the name in the header, links home, and will also be the favicon and app icon. File: [mark.svg](docs/design/logo/mark.svg).

### Type

One variable typeface, **Instrument Sans**, self-hosted through `next/font`.

| Role | Weight | Size |
|---|---|---|
| Page title | 600 | 42–78px, fluid |
| Section heading | 600 | 28–40px, fluid |
| Small heading | 600 | 22px |
| Body | 400 | 18–19px, line height 1.6 |
| Small text and buttons | 400–600 | 16px |

### Layout and shape

- Every section uses the same background, spacing, dividers and buttons. No colour bands.
- Thin dividers separate rows. No grid of cards.
- Side padding from 20px on phones to 88px on desktop. Content is at most 1400px wide and centred on wider screens.
- On a phone held sideways, the lanyard sits beside the introduction, so both fit on the first screen.
- Buttons have 12px corners and are at least 44px tall.
- Technology icons in one colour and one optical size. No emoji.

## 3. Pages

Every page has the same header: the M logo (links home), Projects, Stack, Experience and Contact, then LinkedIn, GitHub and LeetCode icon buttons. Up to 1060px wide, the navigation becomes a menu icon. The open menu covers the page, hides the lanyard, and also holds Home and the profile links. At those sizes the three links appear in the footer too, except on Contact, which already lists them. The footer is otherwise one quiet line.

Existing URLs stay the same: `/`, `/project`, `/experience`, `/stack`, `/contact`. There is no About page.

Each page opens with a heading and one sentence saying what the page is about. They never explain how to use the 3D.

| Page | Heading | Sentence |
|---|---|---|
| Home | Hello! I'm Mohsin. | The introduction |
| Projects | Things I've built | A selection of projects I’ve designed and built, with the code behind them. |
| Stack | What I build with | The languages, frameworks and tools I use, from the interface through to deployment. |
| Experience | My journey so far | The roles, studies and milestones that have shaped how I work. |
| Contact | Let's talk | Whether it's a role, a project or just a question, I'd be glad to hear from you. |

### Home

1. The introduction with the lanyard and mountains. **Download CV** is the only action button.
2. Side by side: **How I work** (problem solver, adaptable, self-motivated) and **Away from the keyboard** (football, reading, writing, each with a soft 3D picture). They stack on phones.
3. "Kind words from people I've worked with": the full testimonials from Manfred Mayer and Sameer Bhat, word for word, each with a 3D avatar.

### Projects

One row per project, all laid out the same way: soft 3D picture, what it does, technologies and links.

1. **Sports Management System** (a trophy): Angular, NestJS, Prisma, MySQL.
2. **Weatherly360** (a sun and rain cloud): JavaScript, OpenWeather API, PWA, Cypress.
3. **WebQR Generator** (a QR tile being scanned): JavaScript, qrcode.js, HTML5.

### Stack

On the left, the four categories with every technology listed. On the right, the same four as a deck of upright cards. Every card's title always shows, and the front card shows its technologies with icons.

- Pick a category or a card and it lifts out and comes to the front.
- Drag the front card aside to send it to the back. A small tug springs back.

- **Frontend:** Angular, TypeScript, RxJS, JavaScript, HTML, CSS, Sass, Tailwind CSS, Bootstrap
- **Backend:** Java, Spring Boot, NestJS, MySQL, Prisma
- **DevOps and testing:** Nx, Docker, Jenkins, GitLab CI/CD, Cypress, Jest
- **Tools:** Git, GitHub, GitLab, Jira

### Experience

The only page with CV content.

1. **Journey at a glance:** a mountain trail with five stops (2020, September 2022, December 2022, 2023, today). Picking a stop moves the marker along the trail and shows what happened there.
2. **Experience:** the current role, then the internship.
3. **Education:** the degree, then certifications.

### Contact

The form, then email, LinkedIn, GitHub and LeetCode as a list with icons, under a soft 3D envelope in the same style as the project pictures.

The form keeps using EmailJS, with these changes:

- Keep the visitor's message if sending fails, and tell them. Today the form clears and shows nothing.
- Give every field a visible label, and make all three required so Mohsin can reply. Spaces alone don't count.
- A focused field has one thin mint line, or a coral one if it has an error.
- Show errors under their fields in our own style, all at once. Each goes away as soon as its field is right.
- Show the result of sending in a message that flies in and stays until closed. A failed one has a Try again button.
- Confirm in plain words once the message is sent.

## 4. 3D features

| Feature | Page | What it does |
|---|---|---|
| Lanyard badge | Home | Pull it anywhere on the screen and the strap stretches. Let go and it springs back and bounces, staying within the sides of the screen. Tap to flip. |
| Contour mountains | Home, Experience | Turn slightly with the pointer. Experience adds the trail and its moving marker. |
| Soft 3D pictures | Projects, Home, Contact | Seven smooth, softly lit objects: trophy, weather, QR tile, football, book, pen and envelope. Each tilts towards the pointer and spins when clicked, and has one small movement of its own: rain falls, a page turns, the pen writes. |
| Avatars | Home | Two illustrated characters that turn towards the pointer. They are not likenesses. |
| Card deck | Stack | Cards come forward when picked and can be pulled out. |

### Rules for all 3D

- **It is never the only way.** Everything it shows or does is also available as text, links or buttons.
- **Text first.** Pages are readable before any 3D code loads.
- **Quiet when unseen.** Scenes pause off screen and in background tabs.
- **Touch-friendly.** The page scrolls normally everywhere except on the badge itself.
- **Reduced motion.** Scenes hold still and nothing bounces. The badge can still be dragged and flipped.
- **No WebGL, or a weak device.** Show a still image of the same scene.

## 5. How to build it

### Approaches

| Approach | For | Against |
|---|---|---|
| **Plain Three.js (chosen)** | The approved mockups already use it, so the site will match them. Smallest download. | We write setup and clean-up ourselves, once, in a shared engine |
| React Three Fiber | Each scene is a React component | Every scene would need rewriting, plus one more library |
| Hosted 3D tool, such as Spline | Quick visual editing | Less control over size, offline use and physics |

An earlier draft recommended React Three Fiber 8 on React 18. That changed because Next.js 15 already runs these pages on React 19, which version 8 isn't made for.

**Physics:** use a small spring simulation of our own, as in the mockup, instead of a physics engine. Only the badge needs physics, so an engine is a lot to download for one object.

### Technical choices

- Keep Next.js 15 (App Router), TypeScript, Tailwind and EmailJS.
- Update to Next.js 15.5 and React 19, and pin Three.js 0.147, the version used in the mockups.
- Load scenes only in the browser, and only on pages that use them.
- Put colours and type in the Tailwind theme, not in individual components.
- Keep page content in typed data files, extending the pattern in `src/utils`.
- Remove what the redesign leaves unused, likely daisyUI, Swiper, react-slick, slick-carousel and next-fonts. Check each one first.

## 6. SEO

- A unique title and description for each page. All five current pages share one title today.
- `lang="en"` on the page, one main heading per page, and headings in order.
- Canonical URLs, a sitemap and `robots.txt`.
- A link preview image for each page, in the new style.
- Structured data describing Mohsin: name, job title, location and profile links.
- All text rendered on the server, never only inside a 3D scene.

SEO work makes the site easier to find. It can't guarantee a ranking.

## 7. PWA

The live site has no manifest or service worker. An unused `public/images/site.webmanifest` is still named "MyWebSite" and points to icon paths that don't exist.

- Replace it with `app/manifest.ts`, using the right name, colours and icons (including maskable ones and an Apple touch icon).
- Add a service worker so pages open offline after the first visit, plus an offline page for anything not saved.
- Offline, disable sending on the contact form and show the email address instead.
- Publish updates without leaving visitors on an old version.
- Don't show an install pop-up. The browser's own option is enough.

Use Serwist for the service worker and save all five pages on the first visit. A trial build confirmed this works with Next.js 15.5.

## 8. Targets and checks

| Area | Target |
|---|---|
| Largest Contentful Paint | Under 2.5s on a mid-range phone on 4G |
| Interaction to Next Paint | Under 200ms |
| Cumulative Layout Shift | Under 0.1 |
| Lighthouse, mobile | 90+ performance; 95+ accessibility, best practices and SEO |
| 3D code | Loaded after the text and never blocks it |
| Accessibility | WCAG 2.2 AA; everything works by keyboard |

Before launch, check:

- Widths of 320, 390, 768, 1024 and 1440px, in portrait and landscape.
- Safari on a real iPhone, Chrome on a real Android phone, and desktop Chrome, Safari and Firefox.
- Reduced motion on, WebGL off, and offline.
- Installing on iPhone and Android.
- A real contact form message, sent and received.
- Every fact against the current CV.

## 9. Open decisions

| # | Decision | Used unless it changes |
|---|---|---|
| 1 | Typeface | Instrument Sans |
| 2 | Logo | The M made of two peaks |
| 3 | Avatars | Generic illustrated characters. Manfred and Sameer could send photos instead. |
| 4 | Job title | "Software Developer" on the badge, "Frontend Engineer" on Experience |
| 5 | Photo | Current photo until the new one arrives, expected 26 December 2026 |

Decided on 25 December 2026:

- **Sports Management System:** links to its [public repository](https://github.com/MohsinFarooq/asc-sports-manager). It has no live site, so it shows only **View code**.
- **Weather app:** called Weatherly360.
- **Phone number:** not on the site. Email, the form and LinkedIn cover first contact, and Mohsin can share the number in a reply. Hiding it behind a button wouldn't keep it private, because it would still be in the page's code.
- **CV:** stays on Google Drive, using the current public link.

## 10. Next steps

1. Start the [build plan](docs/plans/2026-12-25-portfolio-revamp.md) on the `redesign/3d-portfolio` branch.
2. Mohsin sends the new photo and answers section 9 along the way. None of it holds up the start.
3. Test a preview link on real phones, then go live once Mohsin approves it.
