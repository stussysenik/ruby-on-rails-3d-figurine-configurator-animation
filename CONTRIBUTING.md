# Contributing

## Collaboration standards
- Keep changes small, focused, and reviewable.
- Every commit message must be two lines:
  - line 1: concise imperative subject (`feat:`, `fix:`, `docs:`, `chore:`)
  - line 2: one-line rationale/scope
- Update `README.md` and relevant files under `docs/` for behavior changes.
- Add/adjust tests for user-visible behavior.

## Development workflow
1. Create or pick an issue with clear acceptance criteria.
2. Implement in traceable increments.
3. Run verification:
   - `bin/rails test`
   - `bin/rails test:system`
4. Attach screenshots/logs in PR when UI or runtime behavior changes.

## Reporting and archive
- Keep ongoing work reports in `docs/reports/archive/`.
- Generate a report with `bin/worklog`.
- Reference report files in PR descriptions.

## Pull request checklist
- [ ] Two-line commit messages used.
- [ ] Tests pass locally.
- [ ] Screenshots/logs attached for UI/runtime changes.
- [ ] Docs updated.
