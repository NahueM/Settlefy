# Skill Registry

**Delegator use only.** Any agent that launches sub-agents reads this registry to resolve compact rules, then injects them directly into sub-agent prompts. Sub-agents do NOT read this registry or individual SKILL.md files.

See `_shared/skill-resolver.md` for the full resolution protocol.

Generated for project: `Settlefy` on 2026-07-04.

## User Skills

| Trigger | Skill | Path |
|---|---|---|
| Premium brand-guidelines boards, logo systems, identity decks, and visual-world presentations. | `brandkit` | `/home/nahuelinux/dev/Settlefy/.agents/skills/brandkit/SKILL.md` |
| Landing pages, portfolios, and redesigns that should not look templated. | `design-taste-frontend` | `/home/nahuelinux/dev/Settlefy/.agents/skills/design-taste-frontend/SKILL.md` |
| Exact backward compatibility with original v1 frontend taste behavior. | `design-taste-frontend-v1` | `/home/nahuelinux/dev/Settlefy/.agents/skills/design-taste-frontend-v1/SKILL.md` |
| Exhaustive, unabridged output for complete files or multi-deliverable tasks. | `full-output-enforcement` | `/home/nahuelinux/dev/Settlefy/.agents/skills/full-output-enforcement/SKILL.md` |
| High-end agency UI, premium motion, expensive-feeling visual design. | `high-end-visual-design` | `/home/nahuelinux/dev/Settlefy/.agents/skills/high-end-visual-design/SKILL.md` |
| Brutalist/industrial dashboards, tactical telemetry, Swiss print interfaces. | `industrial-brutalist-ui` | `/home/nahuelinux/dev/Settlefy/.agents/skills/industrial-brutalist-ui/SKILL.md` |
| Clean editorial minimalist interfaces with warm monochrome palettes. | `minimalist-ui` | `/home/nahuelinux/dev/Settlefy/.agents/skills/minimalist-ui/SKILL.md` |
| Writing React 19 components/hooks in `.tsx`; React Compiler rules, hook patterns, refs as props. | `react-19` | `/home/nahuelinux/dev/Settlefy/.agents/skills/react-19/SKILL.md` |
| UI/UX design, SaaS dashboards, layouts, typography, accessibility, theming, landing pages. | `saas-ui-master` | `/home/nahuelinux/dev/Settlefy/.agents/skills/saas-ui-master/SKILL.md` |
| Writing, reviewing, installing, or refactoring shadcn/ui, Radix, Tailwind, forms, data tables, theming. | `shadcn` | `/home/nahuelinux/dev/Settlefy/.agents/skills/shadcn/SKILL.md` |
| Google Stitch semantic DESIGN.md files with premium anti-generic UI standards. | `stitch-design-taste` | `/home/nahuelinux/dev/Settlefy/.agents/skills/stitch-design-taste/SKILL.md` |
| TypeScript/JavaScript, type-level programming, strict typing, migrations, performance, tooling. | `typescript-expert` | `/home/nahuelinux/dev/Settlefy/.agents/skills/typescript-expert/SKILL.md` |
| Vite config, plugins, Vite projects, SSR/library builds, Rolldown migration. | `vite` | `/home/nahuelinux/dev/Settlefy/.agents/skills/vite/SKILL.md` |
| Tests, mocking, coverage, fixtures, filtering, Vitest config. | `vitest` | `/home/nahuelinux/dev/Settlefy/.agents/skills/vitest/SKILL.md` |
| Creating, opening, or preparing PRs for review. | `branch-pr` | `/home/nahuelinux/.config/opencode/skills/branch-pr/SKILL.md` |
| PRs over 400 lines, stacked PRs, review slices. | `chained-pr` | `/home/nahuelinux/.config/opencode/skills/chained-pr/SKILL.md` |
| Writing guides, READMEs, RFCs, onboarding, architecture, or review-facing docs. | `cognitive-doc-design` | `/home/nahuelinux/.config/opencode/skills/cognitive-doc-design/SKILL.md` |
| PR feedback, issue replies, reviews, Slack messages, or GitHub comments. | `comment-writer` | `/home/nahuelinux/.config/opencode/skills/comment-writer/SKILL.md` |
| Finding or installing agent skills. | `find-skills` | `/home/nahuelinux/.agents/skills/find-skills/SKILL.md` |
| Go tests, coverage, Bubbletea teatest, golden files. | `go-testing` | `/home/nahuelinux/.config/opencode/skills/go-testing/SKILL.md` |
| Creating GitHub issues, bug reports, or feature requests. | `issue-creation` | `/home/nahuelinux/.config/opencode/skills/issue-creation/SKILL.md` |
| Judgment Day, dual/adversarial review, `juzgar`. | `judgment-day` | `/home/nahuelinux/.config/opencode/skills/judgment-day/SKILL.md` |
| New skills, agent instructions, documenting AI usage patterns. | `skill-creator` | `/home/nahuelinux/.config/opencode/skills/skill-creator/SKILL.md` |
| Implementation, commit splitting, chained PRs, reviewable work units. | `work-unit-commits` | `/home/nahuelinux/.config/opencode/skills/work-unit-commits/SKILL.md` |

## Compact Rules

Pre-digested rules per skill. Delegators copy matching blocks into sub-agent prompts as `## Project Standards (auto-resolved)`.

### brandkit
- Start with brand strategy: category, audience, function, promise, position, trust level, symbolic metaphor, and what to avoid.
- Generate a coherent brand world, not random logo/mockup panels.
- Default to one 3x3 brand-kit overview image with consistent gutters, sparse typography, and connected panels.
- Logo marks must be simple, symbolic, scalable, ownable, and connected to product meaning.
- Use at most two logo concept methods: monogram, product action, metaphor fusion, negative space, geometry, or wordmark logic.
- Avoid generic symbols, fake luxury crests, copied marks, clipart, meaningless sparkles, and inconsistent variants.

### design-taste-frontend
- Use for landing pages, portfolios, and redesigns; not dashboards, data tables, or multi-step product UI.
- First infer page kind, audience, vibe, references, assets, and constraints; output one-line “Design Read” before code.
- If the design direction is ambiguous, ask exactly one clarifying question.
- Do not default to AI-purple gradients, centered dark mesh heroes, three equal cards, generic glassmorphism, or Inter/slate defaults.
- Check `package.json` before importing any third-party dependency; output install command if missing.
- Prefer Tailwind v4 unless project setup proves otherwise; do not use v4 PostCSS patterns in v3 projects.
- Use Motion via `motion/react` for new motion work; never track continuous pointer/scroll values with React state.
- Never use `h-screen` for full-height heroes; use `min-h-[100dvh]`.
- Use CSS Grid over flex percentage math; maintain one palette and one radius system per page.
- Implement loading, empty, error, focus, hover, and active states when building interactive UI.

### design-taste-frontend-v1
- Verify dependencies in `package.json` before importing libraries; never assume Framer Motion, icons, Zustand, etc. exist.
- Use Tailwind for most styling and check version before using v3/v4-specific syntax.
- Ban emojis, generic names, fake round numbers, AI copy clichés, neon glows, excessive gradient text, and broken Unsplash URLs.
- Prefer asymmetric, split, or offset hero layouts when design variance is above 4.
- Use `min-h-[100dvh]`, mobile-first collapse below 768px, and CSS Grid over flex math.
- Use cards only when elevation communicates hierarchy; dense dashboards should use dividers and whitespace.
- Animate only `transform` and `opacity`; avoid scroll listeners and React state for continuous motion.

### full-output-enforcement
- Treat partial output as broken output for full-file or exhaustive deliverables.
- Never use placeholder code such as `// ...`, `TODO`, “rest of code”, “similar to above”, or skeletons when full implementation is requested.
- Count required deliverables before writing and cross-check that all are present before final response.
- If token limits approach, stop at a clean breakpoint and state exactly what remains.
- Do not compress, skip, or describe code that should be written.

### high-end-visual-design
- Avoid banned defaults: Inter/Roboto/Arial/Open Sans/Helvetica, generic icons, gray 1px borders, harsh shadows, template grids, and default easing.
- Choose one vibe archetype and one layout archetype based on context before coding.
- Major cards/containers should use double-bezel nested architecture when pursuing premium agency feel.
- Use generous macro-whitespace, eyebrow tags, massive calibrated type, and button-in-button CTA icon patterns.
- Use custom cubic-bezier/spring-like motion; never linear/ease-in-out defaults.
- Animate only `transform` and `opacity`; restrict backdrop blur to fixed/sticky elements.
- On mobile, remove overlaps/rotations and collapse asymmetric layouts to single-column.

### industrial-brutalist-ui
- Pick exactly one mode per project: Swiss Industrial Print or Tactical Telemetry/CRT; never mix substrates.
- Use rigid CSS Grid, visible compartmentalization, sharp 90-degree corners, and solid structural borders.
- Use extreme type contrast: massive uppercase sans for structure, small uppercase monospace for data.
- Keep palette uncompromising: no gradients, soft shadows, glassmorphism, or modern translucency.
- Use one accent red; terminal green only for one purposeful element.
- Prefer semantic technical tags such as `data`, `samp`, `kbd`, `output`, and `dl`.
- Add analog degradation carefully via halftone, scanlines, or low-opacity global noise.

### minimalist-ui
- Use warm monochrome/editorial palettes with scarce muted pastel accents.
- Ban Inter/Roboto/Open Sans, generic thin-line icons, heavy Tailwind shadows, gradients, neon, emojis, and generic placeholder copy.
- Prefer premium sans/serif/mono pairings with charcoal instead of pure black and relaxed body leading.
- Use flat bento grids, crisp 8-12px cards, 1px `#EAEAEA` borders, generous padding, and almost no shadow.
- Buttons should be dark, flat, slightly rounded, with subtle active/hover feedback.
- Use IntersectionObserver for scroll entry; never continuous `window` scroll listeners.
- Animate only `transform` and `opacity`; use subtle texture/depth without clutter.

### react-19
- Use named React imports; do not use default `React` or namespace imports.
- Do not add `useMemo`/`useCallback` by default; React Compiler handles memoization unless measurement proves otherwise.
- Use `ref` as a normal prop in React 19 instead of `forwardRef` unless a legacy library boundary requires it.
- Use `use()` for promises/context where appropriate; it can be conditional unlike `useContext`.
- Use `useActionState` for form actions with pending state where applicable.
- Add client-side hooks/browser APIs only where needed; local-first browser storage implies client-side boundaries in Vite components.

### saas-ui-master
- Start UI work with a design system, not individual screens.
- Prioritize accessibility, touch targets, layout architecture, and performance before polish.
- Use a 4-layer color system: neutral foundation, functional accents, semantic colors, theming engine.
- App backgrounds should be off-white/light neutral; use white surfaces to create hierarchy.
- Dark mode needs larger lightness gaps and lighter accent ranges than light mode.
- Consolidate account/admin navigation; hide secondary row actions behind ellipsis menus.
- Use centered modals for simple forms; avoid empty full-height flyouts.
- For charts, choose chart type by decision task and keep color contrast accessible.

### shadcn
- Configure `components.json`, TypeScript path aliases, CSS variables, and `cn()` before adding components.
- Use the shadcn CLI instead of copy-pasting components.
- Preserve Radix primitive hierarchy, ARIA attributes, keyboard navigation, focus traps, and `DialogTitle` requirements.
- Use `asChild`, CVA variants, `cn()`, compound components, and slot patterns for composable components.
- Integrate forms with React Hook Form and Zod; associate labels, `aria-invalid`, and appropriate validation timing.
- Use CSS variables, mobile-first Tailwind patterns, and WCAG contrast for theming.
- Use TanStack Table/Virtual for complex or large data tables; provide skeleton loading and actionable empty states.

### stitch-design-taste
- Generate semantic `DESIGN.md` files for Google Stitch with descriptive visual rules plus exact tokens.
- Use maximum one accent below 80% saturation; ban AI purple/blue neon, pure black, and palette drift.
- For dashboards/software UIs, use sans + mono only; serif is banned.
- Avoid centered heroes when variance exceeds 4; use split/asymmetric layouts and no overlapping elements.
- Ban emojis, Inter, generic serif defaults, neon glows, fake names/numbers, AI copy clichés, and broken Unsplash links.
- Use `min-h-[100dvh]`, mobile-first collapse, 44px touch targets, and CSS Grid over flex math.
- Animate only `transform` and `opacity`; use spring physics and staggered reveals when motion is required.

### typescript-expert
- Inspect TypeScript version, Node version, package scripts, tsconfig, tooling, paths, and monorepo markers before changing code.
- Use internal read/search tools before shell; shell is for diagnostics/validation.
- Respect existing import style, path aliases, project references, scripts, and module system.
- Prefer branded/domain types for critical IDs, money, hours, dates, invoice numbers, and units.
- Use `satisfies`, const assertions, type-only imports, and explicit exported types to preserve inference and avoid cycles.
- Remember TypeScript `paths` are compile-time only; do not assume runtime resolution without bundler/runtime support.
- Validate with one-shot commands like `npm run -s typecheck`, `npx tsc --noEmit`, or `npx vitest run`; avoid watch/serve.

### vite
- Prefer `vite.config.ts` with ESM config.
- Use Vite native ESM, React plugin, path aliases, and `defineConfig` intentionally.
- Align Vite aliases with TypeScript and shadcn configuration.
- Use one-shot build/test/typecheck commands for validation; avoid dev server/watch in automation.
- Use `import.meta.env`, `import.meta.glob`, and asset queries only when they clarify architecture.
- Treat Vite 8/Rolldown guidance as version-sensitive; verify installed versions before applying beta-specific behavior.

### vitest
- Use Vitest for Vite-native unit tests, mocking, fixtures, snapshots, type tests, and coverage.
- Prefer `vitest run` in automation; avoid watch mode.
- Use built-in V8/Istanbul coverage only when dependencies/config exist.
- Use jsdom/happy-dom only for component/browser behavior; pure domain tests should remain environment-light.
- Use `vi` utilities for mocks, spies, fake timers, and hoisted mocks.
- Use `expectTypeOf`/type tests for critical TypeScript contracts where useful.

### branch-pr
- Every PR must link an approved issue; verify `status:approved` first.
- Branch names must match conventional prefixes like `feat/`, `fix/`, `docs/`, etc.
- Every PR needs exactly one `type:*` label.
- PR body must include linked issue, type, summary, changes table, test plan, and checklist.
- Commit messages must use Conventional Commits and never include AI attribution.

### chained-pr
- Split PRs over 400 changed lines unless maintainer explicitly accepts `size:exception`.
- Keep each PR reviewable in about 60 minutes or less with one deliverable work unit.
- Keep tests/docs with the code they verify or explain.
- Every chained PR must state start, end, dependencies, follow-up work, and out-of-scope items.
- Every child PR needs a dependency diagram marking the current PR.
- Do not mix chain strategies once chosen; fix polluted diffs by retargeting/rebasing.

### cognitive-doc-design
- Lead with the answer: decision, action, or outcome first.
- Use progressive disclosure: happy path first, details and edge cases later.
- Chunk related information into short sections, flat lists, tables, checklists, and examples.
- For review docs, state what to review first and what is intentionally out of scope.
- Link previous/next PRs when work is chained.

### comment-writer
- Start with the actionable point.
- Be warm and direct, not corporate.
- Use 1-3 short paragraphs or a tight bullet list.
- Explain the technical reason when asking for a change.
- Focus on the highest-value issue, not every tiny preference.
- Match the thread language; in Spanish use Rioplatense voseo.
- Avoid em dashes.

### find-skills
- Use when the user asks how to do a specialized task or wants skills/tools.
- Understand domain, specific task, and whether a reusable skill likely exists.
- Check quality before recommending: install count, source reputation, GitHub stars.
- Prefer trusted/high-install sources over unknown low-install skills.
- If no skill fits, say so and offer direct help or suggest creating one.

### go-testing
- Prefer table-driven tests with `t.Run` for multiple cases.
- Test behavior and state transitions, not implementation trivia.
- Use `t.TempDir()` for filesystem tests.
- Keep integration tests skippable with `testing.Short()`.
- For Bubbletea, test `Model.Update()` directly; use `teatest` only for interactive flows.
- Golden files must be deterministic and updated only through the repo update path.
- Use small mocks/interfaces around system or command execution boundaries.

### issue-creation
- Search existing issues before creating a new one.
- Use the correct issue template and fill all required fields.
- New issues get `status:needs-review`; maintainer must add `status:approved` before PR work.
- Questions belong in Discussions, not issues.
- Bug reports need reproduction, expected, actual, environment, and logs when available.
- Feature requests need problem, proposed solution, affected area, and alternatives.

### judgment-day
- Use only when explicitly requested for Judgment Day, adversarial review, dual review, or `juzgar`.
- Resolve project standards before launching judges.
- Launch two blind judges in parallel with identical target and criteria; do not self-review.
- Wait for both judges before synthesis.
- Confirmed issues require both judges to find the same critical or real warning.
- Ask before fixing Round 1 confirmed issues, then re-run both judges.

### skill-creator
- Create skills only for reusable AI guidance, not trivial one-offs.
- A skill is a runtime instruction contract for an LLM, not human documentation.
- Use frontmatter with `name`, one-line quoted `description`, `license`, `metadata.author`, and `metadata.version`.
- Keep `SKILL.md` concise; move examples, schemas, fixtures, and edge cases into local references/assets.
- Required sections: Activation Contract, Hard Rules, Decision Gates, Execution Steps, Output Contract, References.
- Do not add a Keywords section; keep trigger words in `description`.

### work-unit-commits
- Commit by deliverable work unit, not by file type.
- Keep tests with the code they verify.
- Keep docs with the user-visible change they explain.
- Each commit should have one clear purpose and reasonable rollback scope.
- Commit messages should explain the outcome, not the file list.
- If SDD forecasts more than 400 changed lines, group work into chained PR slices before implementation.

## Project Conventions

| File | Path | Notes |
|---|---|---|
| `README.md` | `/home/nahuelinux/dev/Settlefy/README.md` | Project direction and planned architecture. |
| `.gitignore` | `/home/nahuelinux/dev/Settlefy/.gitignore` | Includes `.atl/`, dependency, build, coverage, env, editor, and local tooling ignores. |
| `skills-lock.json` | `/home/nahuelinux/dev/Settlefy/skills-lock.json` | Project skill lockfile. |
| `AGENTS.md` | `/home/nahuelinux/dev/Settlefy/.agents/skills/shadcn/AGENTS.md` | Skill-local shadcn compiled guide; not a root convention file. |

Read the convention files listed above for project-specific patterns and rules. All referenced paths have been extracted — no need to read index files to discover more.
