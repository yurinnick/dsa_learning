# Stepwise

Learn data structures and algorithms by watching them run. Each topic is an interactive, step-by-step trace with a visualization, a plain-language explanation, a Python template and a curated list of LeetCode problems to practice.

Live at <https://dsa.yurinnick.dev>.

## Stack

React 19, React Router, TypeScript and Vite. Tests run with Vitest. It deploys as a static site on Cloudflare Workers.

## Development

```bash
npm install
npm run dev       # local dev server
npm test          # run tests
npm run build     # type-check and build to dist/
npm run preview   # serve the production build
```

## Deployment

`wrangler.jsonc` serves `dist/` as static assets, with a single-page-app fallback for client-side routes, on the custom domain `dsa.yurinnick.dev`.

```bash
npx wrangler login   # once
npm run deploy       # build and deploy
```

## Project layout

| Path | Contents |
|------|----------|
| `src/data/` | Curriculum, categories and patterns |
| `src/lessons/<slug>/` | One folder per interactive lesson (model, visual, copy) |
| `src/components/` | Shared UI, trace player and visual building blocks |
| `docs/lesson-authoring.md` | How to add a lesson |
| `docs/lessons-plan.md` | Roadmap |
| `docs/dsa-leetcode-reference.md` | Pattern and problem reference |

Lessons are discovered automatically, so adding one does not require editing shared files. See [docs/lesson-authoring.md](docs/lesson-authoring.md).

## License

Apache-2.0. See [LICENSE](LICENSE).
