# ASTRO Portfolio

My personal portfolio, built with Astro, React and Tailwind CSS and deployed to GitHub Pages.

## Sections

- **Home**: intro, availability, CV download, social links and a tech logo wall
- **About**: who I am, a skills list and a radar chart
- **Experience**: a scroll timeline of my work and education, adapted from my [Reacteca](https://github.com/Andrada31/Reacteca) component library
- **Projects**: project cards that play a preview clip on hover and open a detailed modal
- **Contact**: location and what I'm looking for (the form is closed for now)
- **Footer**: social links, a like counter, the stack and a Spotify playlist

## Featured projects

- [Transfer Learning in Astronomy](https://github.com/Andrada31/Transfer-Learning-in-Astronomy): my Bachelor's thesis on detecting and classifying deep-space objects
- NEXUS Ecosystem: the West University of Timișoara's academic request platform
- [Reacteca](https://github.com/Andrada31/Reacteca): my React component library
- [Blackboard](https://github.com/Andrada31/Blackboard): a digital drawing app (in progress)
- [Japan Parallax](https://github.com/Andrada31/Japan-Parallax): a parallax scrolling website

## Tech stack

- Astro 5, React 19, TypeScript
- Tailwind CSS
- Motion (animations), Lottie, Three.js, Recharts
- Firebase Firestore (like counter)

## Getting started

```bash
git clone https://github.com/Andrada31/ASTRO-Portfolio.git
cd ASTRO-Portfolio
pnpm install
pnpm dev
```

Then open http://localhost:4321/ASTRO-Portfolio/.

## Scripts

```bash
pnpm dev      # Start the dev server
pnpm build    # Type-check and build for production
pnpm preview  # Preview the production build locally
```

## Where things live

| What | File |
| --- | --- |
| Availability, CV path and timeline entries | `src/data/profile.ts` |
| CV PDF | `public/cv/Andrada-Paraczki-CV.pdf` |
| Link preview image (1200×630) | `public/og.png` |
| Page metadata and link previews | `src/layouts/Layout.astro` |
| Hero | `src/components/Home.astro` |
| Project cards | `src/components/Projects.astro` |
| Footer and Spotify embed | `src/components/Footer.astro` |

## Project structure

```text
public/
  cv/            # CV download
  png/  svg/  videos/
  og.png         # link preview image
  transformer.json
src/
  assets/        # images optimized at build time (astro:assets)
  components/    # Home, About, Experience, Projects, Contact, Footer, Nav, LogoWall
  data/          # profile.ts
  layouts/       # Layout.astro
  pages/         # index.astro, 404.astro
  React/         # interactive islands (ProjectCard, ExperienceTimeline, LikeButton…)
  scripts/       # motion.ts: scroll and load animations
```
