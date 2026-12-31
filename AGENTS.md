# AGENTS.md

Guidelines for coding agents working in this repository when drafting or opening GitHub/Git issues and pull requests.

## Core Rules

- **Conventions:** Always follow the conventions defined in `templates/CONVENTIONS.md`. Read it before writing code, drafting issues, or opening pull requests.
- **Reuse before creating:** Always search the codebase and check for existing methods, helpers, utilities, or implementations before creating a new one. Extend or reuse existing code whenever possible instead of duplicating logic.

---
## Repository Layout & Templates

Look inside the `templates/` directory before generating an issue or pull request body:

- `templates/` — Source templates for issues and pull requests. Check the directory first rather than guessing filenames.
- Always read the matching template file in `templates/` and follow its structure, headings, and checklist items.
- Do not leave unfilled placeholder text (such as `TODO`, `<fill in>`, or `[insert ...]`) in final output unless a template explicitly marks a field optional.

---

## Skill: Create an Issue

Use this workflow when asked to file, draft, or format an issue (bug report, feature request, task, or general issue).

### Steps
1. **Locate the template:** Inspect `templates/` for the closest matching issue template (for example, bug, feature, or default issue template). If multiple match, pick the closest fit and note any assumptions.
2. **Gather facts from the repo/context:** Check relevant code paths, error messages, logs, reproduction steps, or requirements before writing.
3. **Populate the template:**
   - Preserve headings, sections, and required labels/metadata from the template.
   - Include clear reproduction steps, expected vs. actual behavior, and environment/context details when applicable.
   - Keep scope focused on one problem or feature per issue.
4. **Deliver the result:**
   - If creating via CLI (such as `gh issue create`) is requested or permitted, run the command with the populated body; otherwise output the ready-to-paste Markdown issue clearly.

### Guardrails
- Never invent stack traces, logs, or reproduction steps that were not observed or verified.
- Link related issues or PRs only when confirmed.

---

## Skill: Create a Pull Request

Use this workflow when asked to prepare, write, or open a pull request.

### Steps
1. **Locate the template:** Inspect `templates/` for the pull request template.
2. **Review changes:** Inspect `git status`, `git diff`, and recent commits so the summary matches the actual code changes.
3. **Populate the template:**
   - Summarize *what* changed and *why* concisely.
   - Reference related issues (for example, `Closes #<number>` or `Refs #<number>`) when known.
   - List verification steps taken (tests run, manual checks, edge cases) and call out any gaps honestly.
   - Complete or update any checklist items in the template accurately.
4. **Deliver the result:**
   - If opening the PR via CLI (such as `gh pr create`) is requested or permitted, verify the branch and push state first; otherwise output the ready-to-paste PR title and Markdown body.

### Guardrails
- Do not claim tests passed if they were not run or if they failed.
- Keep PR descriptions aligned with the diff—do not bundle unrelated changes or unverified follow-ups as completed work.