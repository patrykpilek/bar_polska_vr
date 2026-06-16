# Bar Polska VR 

- email - mailtrap.io


Read CLAUDE.md and activate relevant skills before starting.


---

## 1. Rozpoczęcie sesji

```
Use the laravel-inertia-react skill.
Use the laravel-best-practices skill.
Use the laravel-simplifier skill.

Read CLAUDE.md and activate relevant skills.

I want to build: [opisz feature]

Before starting:
1. Check existing routes with php artisan route:list
2. Check database schema with php artisan db:show
3. Read relevant .claude/rules/ files
4. Propose a plan first, wait for my approval before implementing
```

---

## 2. Plan mode

```
Use the laravel-inertia-react skill.
Use the laravel-best-practices skill.
Use the laravel-simplifier skill.

Read CLAUDE.md and activate relevant skills.

I want to build: [opisz feature]

Think carefully. Create an implementation plan only.
Do not write any code yet.
Wait for my approval before implementing.
```

---

## 3. Implementacja (po akceptacji planu)

```
Approved. Implement the plan now.
Follow all rules in CLAUDE.md and .claude/rules/.
Write tests for every change.
Run tests when done with: php artisan test --compact
```

---

## 4. Zakończenie sesji

```
Session complete. Do the following in order:

## Step 1 — Update memory files
Update .claude/CLAUDE.md and relevant .claude/rules/*.md to reflect 
what was built in this session:
- Add new routes, models, components, hooks
- Remove items from "What's Not Built Yet" if completed
- Add any new patterns or conventions discovered
- Keep CLAUDE.md under 200 lines

## Step 2 — Run final checks
1. php artisan test --compact
2. vendor/bin/pint --dirty
3. npx tsc --noEmit
Fix any issues before committing.

## Step 3 — Git commit
Stage and commit all changes with a detailed commit message.

Commit message format:
- First line: short summary max 72 chars (imperative: "Add", "Fix", "Build")
- Blank line
- Body: what was built and why, bullet points
- Blank line
- Footer: files changed, tests added

## Step 4 — Show summary
After committing, show me:
- Commit hash and message
- List of files changed
- Test results summary
- What was updated in .claude/ memory files
```

---

## Snippet — kompletny workflow w jednym miejscu

Zapisz to jako plik `workflow.md` w projekcie dla własnej referencji:

```markdown
# Claude Code Workflow

## START SESSION
Use the laravel-inertia-react skill.
Use the laravel-best-practices skill.
Use the laravel-simplifier skill.

Read CLAUDE.md and activate relevant skills.

I want to build: [opisz feature]

Before starting:
1. Check existing routes with php artisan route:list
2. Check database schema with php artisan db:show
3. Read relevant .claude/rules/ files
4. Propose a plan first, wait for my approval before implementing

---

## PLAN MODE (opcjonalnie)
Use the laravel-inertia-react skill.
Use the laravel-best-practices skill.
Use the laravel-simplifier skill.

Read CLAUDE.md and activate relevant skills.

I want to build: [opisz feature]

Think carefully. Create an implementation plan only.
Do not write any code yet.
Wait for my approval before implementing.

---

## APPROVE & IMPLEMENT
Approved. Implement the plan now.
Follow all rules in CLAUDE.md and .claude/rules/.
Write tests for every change.
Run tests when done with: php artisan test --compact

---

## END SESSION
Session complete. Do the following in order:

Step 1 — Update memory files
Update .claude/CLAUDE.md and relevant .claude/rules/*.md to reflect 
what was built in this session:
- Add new routes, models, components, hooks
- Remove items from "What's Not Built Yet" if completed
- Add any new patterns or conventions discovered
- Keep CLAUDE.md under 200 lines

Step 2 — Run final checks
1. php artisan test --compact
2. vendor/bin/pint --dirty
3. npx tsc --noEmit
Fix any issues before committing.

Step 3 — Git commit
Stage and commit all changes with a detailed commit message.
Format:
- First line: short summary max 72 chars (imperative: Add/Fix/Build)
- Blank line
- Body: bullet points of what was built and why
- Blank line
- Footer: files changed, tests added

Step 4 — Show summary
- Commit hash and message
- List of files changed
- Test results summary
- What was updated in .claude/ memory files
```

Session complete. Do the following in order:

Step 1 — Update memory files
Update .claude/CLAUDE.md and relevant .claude/rules/*.md to reflect
what was built in this session:
- Add new routes, models, components, hooks
- Remove items from "What's Not Built Yet" if completed
- Add any new patterns or conventions discovered
- Keep CLAUDE.md under 200 lines

Step 2 — Git commit
Stage and commit all changes with a detailed commit message.
Format:
- First line: short summary max 72 chars (imperative: Add/Fix/Build)
- Blank line
- Body: bullet points of what was built and why
- Blank line
- Footer: files changed, tests added

Step 3 — Show summary
- Commit hash and message
- List of files changed
- Test results summary
- What was updated in .claude/ memory files


Session complete. Do the following in order:

Step 1 — Git commit
Stage and commit all changes with a detailed commit message.
Format:
- First line: short summary max 72 chars (imperative: Add/Fix/Build)
- Blank line
- Body: bullet points of what was built and why
- Blank line
- Footer: files changed, tests added

Step 2 — Show summary
- Commit hash and message
- List of files changed
- Test results summary
- What was updated in .claude/ memory files
