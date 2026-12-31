<!-- PR Title format: type: brief description of changes (e.g., feat: add editor route) -->

### Description
Summarize what changed and why.

### Related Issue
<!-- Use "Closes #<number>" to auto-close on merge, or "Refs #<number>" if partially addressed. -->
Closes #<issue-number>

### Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Refactor / Chore (no functional change)
- [ ] Documentation update
- [ ] CI / Tooling update

### Implementation Details
- Change 1
- Change 2

### Testing Instructions
1. Ensure `.env` is configured and MongoDB and Redis are running.
2. Run `npm run build` and verify TypeScript compiles cleanly.
3. Start the app with `npm run dev` (or `npm start` after building).
4. Follow these steps to verify the change:
   - Step 1
   - Step 2
   - Expected result

> Note: No automated test or lint scripts are currently configured in `package.json`. Describe all manual checks performed and any untested edge cases honestly.

### Screenshots
<!-- Attach screenshots or a brief recording for UI changes. Remove or write "N/A" if not applicable. -->

### Contributor Checklist
- [ ] Changes are scoped to a single issue and do not modify unrelated files
- [ ] Code follows the project's existing style and conventions
- [ ] Tested locally with relevant edge cases checked
- [ ] `npm run build` succeeds without errors
- [ ] No secrets, `.env` values, or leftover debug logs are included
- [ ] Documentation (`README.md`, `CONTRIBUTING.md`, `.env.example`) is updated if applicable
