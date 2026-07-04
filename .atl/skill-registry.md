# Skill Registry

Generated for project: `Settlefy`
Generated on: 2026-07-04

## Scan Summary

- Project skill directories scanned: `.agents/skills/`, `.claude/skills/`, `.gemini/skills/`, `.agent/skills/`, `skills/`.
- User skill directories scanned: `~/.config/opencode/skills/`, `~/.agents/skills/`.
- Skipped SDD framework skills, `_shared`, and `skill-registry`.
- Project convention files found: none.

## User Skills Trigger Table

| Skill | Trigger | Path |
|---|---|---|
| `branch-pr` | Creating, opening, or preparing PRs for review. | `/home/nahuelinux/.config/opencode/skills/branch-pr/SKILL.md` |
| `chained-pr` | PRs over 400 lines, stacked PRs, review slices. | `/home/nahuelinux/.config/opencode/skills/chained-pr/SKILL.md` |
| `cognitive-doc-design` | Writing guides, READMEs, RFCs, onboarding, architecture, or review-facing docs. | `/home/nahuelinux/.config/opencode/skills/cognitive-doc-design/SKILL.md` |
| `comment-writer` | PR feedback, issue replies, reviews, Slack messages, or GitHub comments. | `/home/nahuelinux/.config/opencode/skills/comment-writer/SKILL.md` |
| `find-skills` | Finding or installing agent skills. | `/home/nahuelinux/.agents/skills/find-skills/SKILL.md` |
| `go-testing` | Go tests, coverage, Bubbletea teatest, golden files. | `/home/nahuelinux/.config/opencode/skills/go-testing/SKILL.md` |
| `issue-creation` | Creating GitHub issues, bug reports, or feature requests. | `/home/nahuelinux/.config/opencode/skills/issue-creation/SKILL.md` |
| `judgment-day` | Judgment Day, dual/adversarial review, `juzgar`. | `/home/nahuelinux/.config/opencode/skills/judgment-day/SKILL.md` |
| `skill-creator` | New skills, agent instructions, documenting AI usage patterns. | `/home/nahuelinux/.config/opencode/skills/skill-creator/SKILL.md` |
| `typescript-expert` | TypeScript and JavaScript expert with type-level programming, performance optimization, migration strategies, and modern tooling. | `/home/nahuelinux/dev/Settlefy/.agents/skills/typescript-expert/SKILL.md` |
| `work-unit-commits` | Implementation, commit splitting, chained PRs, reviewable work units. | `/home/nahuelinux/.config/opencode/skills/work-unit-commits/SKILL.md` |

## Compact Rules

### branch-pr

- Every PR must link an approved issue, no exceptions.
- Verify the linked issue has `status:approved` before opening a PR.
- Branch names must match `^(feat|fix|chore|docs|style|refactor|perf|test|build|ci|revert)/[a-z0-9._-]+$`.
- Every PR must have exactly one `type:*` label.
- PR body must include linked issue, PR type, summary, changes table, test plan, and checklist.
- Commit messages must use Conventional Commits.
- Never add `Co-Authored-By` trailers.

### chained-pr

- Split PRs over 400 changed lines unless a maintainer explicitly accepts `size:exception`.
- Keep each PR reviewable in about 60 minutes or less.
- Use one deliverable work unit per PR and keep tests/docs with that unit.
- Every chained PR must state start, end, dependencies, follow-up work, and out-of-scope items.
- Every child PR needs a dependency diagram marking the current PR with `📍`.
- Do not mix chain strategies after one is chosen.
- Treat polluted diffs as base bugs: retarget or rebase until only the current work unit appears.

### cognitive-doc-design

- Lead with the answer: decision, action, or outcome first.
- Use progressive disclosure: happy path first, then details and edge cases.
- Chunk related information into small sections and short flat lists.
- Use headings, labels, callouts, summaries, tables, checklists, examples, and templates.
- For review docs, state what to review first and what is intentionally out of scope.
- Link previous and next PRs when work is chained.

### comment-writer

- Start with the actionable point.
- Be warm and direct, not corporate.
- Prefer 1 to 3 short paragraphs or a tight bullet list.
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
- New issues get `status:needs-review`; a maintainer must add `status:approved` before PR work.
- Questions belong in Discussions, not issues.
- Bug reports need reproduction steps, expected behavior, actual behavior, environment, and relevant logs when available.
- Feature requests need problem, proposed solution, affected area, and alternatives if relevant.

### judgment-day

- Use only when explicitly requested for Judgment Day, adversarial review, dual review, or `juzgar`.
- Resolve project standards before launching judges.
- Launch two blind judges in parallel with identical target and criteria; do not self-review.
- Wait for both judges before synthesis.
- Confirmed issues require both judges to find the same critical or real warning.
- Ask before fixing Round 1 confirmed issues.
- After fixes, re-run both judges before terminal approval.

### skill-creator

- Create skills only for reusable AI guidance, not trivial one-offs.
- A skill is a runtime instruction contract for an LLM, not human documentation.
- Use frontmatter with `name`, one-line quoted `description`, `license`, `metadata.author`, and `metadata.version`.
- Keep `SKILL.md` concise and move examples, schemas, fixtures, and edge cases into local references/assets.
- Required sections: Activation Contract, Hard Rules, Decision Gates, Execution Steps, Output Contract, References.
- Do not add a `Keywords` section; keep trigger words in `description`.

### typescript-expert

- Inspect project setup first: TypeScript version, Node version, package scripts, tsconfig, tooling, paths, and monorepo markers.
- Use internal read/search tools before shell commands; use shell only for diagnostics or validation.
- Respect existing import style, `baseUrl`, `paths`, scripts, and monorepo project references.
- Prefer strict domain modeling with branded types for IDs, money, hours, and other critical primitives.
- Use `satisfies`, const assertions, type-only imports, and explicit exported types to preserve inference and avoid circular type issues.
- Diagnose slow or deep types with `tsc --extendedDiagnostics`; simplify recursion, large unions, and intersection-heavy types.
- TypeScript `paths` affect compile-time only; do not assume runtime resolution without bundler/runtime support.
- Validate with one-shot commands such as `npm run -s typecheck`, `npx tsc --noEmit`, or `npx vitest run`; avoid watch/serve processes.

### work-unit-commits

- Commit by deliverable work unit, not by file type.
- Keep tests with the code they verify.
- Keep docs with the user-visible change they explain.
- Each commit should have one clear purpose and reasonable rollback scope.
- Commit messages should explain the outcome, not the file list.
- If SDD forecasts more than 400 changed lines, group work into chained PR slices before implementation.
