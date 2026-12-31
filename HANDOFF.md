# Portfolio V2 — Handoff Doc

**Last updated:** 2026-12-31  
**Session:** New projects  
**Repo:** github.com/Mehulparekh144/PortfolioV2  
**Live:** https://mehulparekh.vercel.app

---

## What Was Built

Full redesign of Mehul's Next.js portfolio from scratch. Previous version was outdated (reflected internship/student era). New version reflects his current role as SWE at Meta on Instagram Interactive Media.

### Design System
- **Fonts:** JetBrains Mono (`font-mono`, the default) for headings, labels, dates and tags. Bricolage Grotesque (`font-sans`) for paragraphs, bullets and card descriptions. It has no italic, so the browser slants the normal letters. Both load via `next/font/google` in `layout.tsx`
- **Text sizes:** paragraphs and blog text 16px, bullets and card descriptions 14px, labels 12px
- **Icons:** lucide for the interface (16-18px). `devicons-react` for the skill logos, drawn in the text color. A new skill needs an entry in `logos` in `SkillsSection.tsx`
- **Site icon:** `public/images/icon.png`, purple mark on `#1a1a1a`, so it shows on dark and light browser tabs
- **Theme:** Dark only (`#1a1a1a` bg), no toggle
- **Aesthetic:** Terminal/code style inspired by sammieyisau.dev — `//section-labels`, `<Name>` angle bracket hero, flat borders
- **Colors:** `terminal.bg`, `terminal.border`, `terminal.muted`, `terminal.comment`, `terminal.accent` (#7c6af7 purple), `terminal.accentBlue` (#4f8ef7)
- **Ambient glow:** `body::before` with two radial gradients (purple top-left, blue bottom-right, ~5% opacity)
- **Inspo images:** stored locally in `claude-inspo/` (gitignored)

### Key Components
| File | Purpose |
|---|---|
| `src/components/TopBar.tsx` | Sticky header — contact row (email/github/location) + nav row (Home/Projects/Blog) |
| `src/components/home/HeroSection.tsx` | Animated `<Mehul Parekh>` char-by-char reveal, `//about` pitch |
| `src/components/home/ExperienceSection.tsx` | Grid layout, `Company //role` boxes, BorderBeam on active Meta role |
| `src/components/home/ProjectsSection.tsx` | 2-col grid, BlurFade stagger |
| `src/components/home/SkillsSection.tsx` | 3-row pill layout with small logos |
| `src/components/home/Footer.tsx` | Minimal — name + icon links |
| `src/components/ProjectCard.tsx` | Hover lift (`y: -2`), flat border, `// desc` comment style |
| `src/components/blog/BlogCard.tsx` | Blog post preview card |
| `src/app/not-found.tsx` | 404 page, for every unknown address |
| `src/components/AnimatedSection.tsx` | `useInView` scroll-reveal wrapper (client) |
| `src/components/ui/border-beam.tsx` | Custom `requestAnimationFrame` beam traveling around border |
| `src/components/ui/blur-fade.tsx` | MagicUI-style blur+fade entrance animation |

### Data Files
| File | Purpose |
|---|---|
| `src/data/experience.ts` | Typed array of work + education entries |
| `src/data/projects.json` | All projects. The home page shows the first 6, so the order matters. Keep these 6 the same as in the GitHub profile README |
| `mehul_portfolio_context.md` | Resume context (gitignored, local only) |

### Blog System
- **File-based MDX** — add `.mdx` files to `src/content/blog/`
- **Frontmatter:** `title`, `date` (YYYY-MM-DD), `description`, `tags[]`, `readTime`
- **Routes:** `/blog` (list), `/blog/[slug]` (post)
- **Auth:** implicit — only git push access = only owner can publish
- **Tables:** `remark-gfm` is on, so Markdown tables work. `blog/[slug]/page.tsx` wraps each table in a horizontal scroll box for mobile.
- **Images:** put post images in `public/blog/`
- **Animated diagrams:** use `<Diagram name="..." height="..." alt="..." caption="..." />` in MDX (`src/components/blog/Diagram.tsx`). The SVG animates itself (SMIL). Give moving parts `class="m"`. Reduced motion and the pause button (`#still`) hide them.
- **Share image:** a page that sets its own `openGraph` or `twitter` replaces the layout's object, so it must set `images` again.
- **Posts:** `how-i-used-ai-this-year.mdx` (2026-12-28). Source is a Claude Doc. The post has extra content that is not in the doc: the automated critic loop, 3 examples and 3 SVG diagrams in `public/blog/` (`ai-harness`, `debugging-loop`, `task-graph`).

### Analytics
- Vercel Web Analytics: `<Analytics />` in `layout.tsx` counts page views on every page. No cookies.
- It sends data only after Web Analytics is enabled for the project in the Vercel dashboard. See the views there, under Analytics.

### Animations
- `src/lib/animations.ts` — shared Framer Motion variants (`fadeUp`, `staggerContainer`, `charReveal`)
- Lenis smooth scroll initialized in `src/components/providers/provider.tsx`
- **Critical:** `transpilePackages: ['lenis']` in `next.config.js` — required because Lenis is ESM-only. Without this the page is blank (JS crash, all Framer Motion elements stay at `opacity: 0`)

### SEO
- Full OG + Twitter card metadata in `layout.tsx`
- JSON-LD Person schema (name, employer Meta, education, socials)
- `src/app/sitemap.ts` → `/sitemap.xml`
- `src/app/robots.ts` → `/robots.txt`
- Per-post canonical + article OG in `blog/[slug]/page.tsx`
- OG image: `public/og.png` (1200×630, dark terminal aesthetic)
- **TODO:** Submit sitemap to Google Search Console once live

---

## Known Issues / Decisions

- **NextUI removed** — was injecting `:root { color-scheme: light; --nextui-background: white }` via its Tailwind plugin, overriding the dark background. Removed from both `provider.tsx` and `tailwind.config.ts`. No NextUI components are used.
- **MagicUI CLI broken** (v0.1.6 crashes with PostHog API key error) — `border-beam.tsx` and `blur-fade.tsx` were written manually instead.
- **BorderBeam** uses `requestAnimationFrame` to move a radial-gradient glow around the border element. Not CSS-only (the CSS approach rendered as a solid gradient block).
- **Profile picture removed** by user request.
- **Stat pills removed** from hero (were Meta-specific metrics — user wanted them gone).
- **Post dates use UTC.** `new Date("YYYY-MM-DD")` is UTC midnight, so US time zones showed the day before. Keep `timeZone: "UTC"` in `BlogCard.tsx` and `blog/[slug]/page.tsx`.
- **Meta bullets replaced (2026-12-28)** with shorter resume text. `**text**` in a bullet renders bold.
- **Canonical and `og:url`** are `"./"` in `layout.tsx`, so each page points to itself.
- **Text colors** `terminal.muted` and `terminal.comment` were made lighter to pass WCAG AA (4.5:1). The same values are in `globals.css`.
- **PR screenshots** are in the git ref `refs/pr-assets/screenshots`, not in a branch, so Vercel does not deploy them. Keep the ref: the PR images load from it.
- **Domain:** `mehulparekh.vercel.app` — hardcoded in `layout.tsx`, `sitemap.ts`, `robots.ts`, `blog/[slug]/page.tsx`.

---

## What's Left / Nice To Haves

- [ ] Add a real, shareable result or story to the post
- [ ] Stock Portfolio has no GitHub link, because the repo returned 404. Add the link to `projects.json` if the repo becomes public
- [ ] Submit sitemap to Google Search Console
- [ ] Verify OG image at opengraph.xyz once deployed
- [ ] Consider adding a `og.png` generation route using `next/og` for blog posts (currently blog posts use the global `og.png`)
- [ ] Update `src/data/experience.ts` bullets if role/project details change at Meta
- [ ] Add more projects to `src/data/projects.json` as they ship

---

## How To Run

```bash
npm install
npm run dev       # localhost:3000
npm run build     # production build check
npm test          # builds, starts the site and checks the pages (stop `npm run dev` first)
```

## How To Add a Blog Post

1. Create `src/content/blog/my-post-title.mdx`
2. Add frontmatter:
```mdx
---
title: "Post Title"
date: "2026-06-14"
description: "One line summary"
tags: ["tag1", "tag2"]
---

Your content here...
```
3. `git push` → Vercel auto-deploys
