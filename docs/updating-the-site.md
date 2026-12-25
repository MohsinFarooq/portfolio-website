# Updating the site

All wording lives in `src/content/`. Change a file there, check it with `npm run dev`, then run:

```bash
npm test
npm run build
npm run stills
```

`npm run stills` retakes the still pictures that show before the 3D loads. It's only needed after changing your photo, name, job title, stack or a 3D scene, and always after `npm run build`.

| To change | Do this |
|---|---|
| **Your photo** | Replace `public/images/me.jpg`. Use an upright photo, 3 wide by 4 tall, at least 510 × 680 pixels and under 200 KB, with your face near the top. Then build and run `npm run stills`. The badge, link preview and search data all use it. |
| **Your CV** | In Google Drive, open the current file and use **Manage versions** to upload the new one. The link stays the same. For a different file, share it as "Anyone with the link" and change `cvUrl` in `src/content/profile.ts`. |
| **Job title, introduction or email** | `src/content/profile.ts`. The page descriptions for search engines are in `src/lib/seo.ts`. |
| **LinkedIn, GitHub or LeetCode link** | `socials` in `src/content/profile.ts`. |
| **How I work, or Away from the keyboard** | `howIWork` and `interests` in `src/content/profile.ts`. |
| **A project** | Add or edit an entry in `src/content/projects.ts`. Leave out `liveUrl` or `codeUrl` and that button disappears. |
| **A project's picture** | Set `picture` to `trophy`, `weather`, `qrTile`, `football`, `book`, `pen` or `mail`. For a new one, copy a file in `src/three/pictures/`, then add its name to `PictureName` in `src/content/types.ts` and to the list in `src/components/scenes.tsx`. |
| **The stack** | `src/content/stack.ts`. A new icon also needs adding to `src/components/tech-icon.tsx`. |
| **Jobs, education or certificates** | `src/content/experience.ts`. `journey` is the trail: `at` runs from 0 (start) to 1 (summit). |
| **A testimonial** | `src/content/testimonials.ts`. The avatar's hair and clothes colours are set there too. |
| **A testimonial's avatar to a real photo** | With their permission, save the photo in `public/images/` and, in `src/app/page.tsx`, replace `<Avatar … />` with an `<img>` that has a `src`, an `alt` with their name and the class `h-full w-full object-cover`. |
| **Colours** | `tailwind.config.ts` for the pages and `src/three/palette.ts` for the 3D. Keep the two in step. |

Some tests check facts on purpose, such as the project names and the testimonials being word for word. If you change those, update `src/content/content.test.ts` as well.

## Checking everything

```bash
npm run lint
npm test
npm run e2e
```

The last one opens the site in a desktop browser and three phone sizes, including offline. The first time, run `npx playwright install chromium webkit`.

## The contact form

It sends through EmailJS and needs three values, in `.env` on your computer and in the Vercel project settings:

- `NEXT_PUBLIC_EMAIL_JS_SERVICE_ID`
- `NEXT_PUBLIC_EMAIL_JS_TEMPLATE_ID`
- `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`

With `npm run dev` the form only pretends to send.
