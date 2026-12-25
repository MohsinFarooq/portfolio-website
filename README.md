# Mohsin Farooq's portfolio

The code behind [mohsinfarooq.vercel.app](https://mohsinfarooq.vercel.app): five pages built with Next.js, TypeScript and Tailwind CSS, with small interactive 3D scenes in Three.js. It can be installed as an app and works offline.

## Run it

```bash
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

| Command | What it does |
|---|---|
| `npm run build` | Builds the site |
| `npm run start` | Serves the built site |
| `npm run lint` | Checks the code style |
| `npm test` | Runs the unit tests |
| `npm run e2e` | Builds the site and tests it in a desktop browser and three phone sizes |
| `npm run stills` | Retakes the still pictures shown before the 3D loads (build first) |

## Where things are

- `src/content`: all the wording, projects, stack and experience
- `src/app` and `src/components`: the pages
- `src/three`: the 3D scenes
- `public/images`: the photo, app icons and stills

[Updating the site](docs/updating-the-site.md) explains how to change the photo, projects, CV and more, and how to set up the contact form. [DESIGN.md](DESIGN.md) records the design.
