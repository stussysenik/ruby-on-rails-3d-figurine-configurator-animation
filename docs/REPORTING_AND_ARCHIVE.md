# Reporting and Archive

## Purpose
Ensure every work cycle can be reconstructed from:
- commit history
- logs
- screenshots
- CI artifacts

## Local reporting
Run:

```bash
bin/worklog
```

This creates a timestamped report in `docs/reports/archive/` containing:
- branch and HEAD SHA
- git status
- latest commits
- test command guidance

## CI reporting
CI keeps reproducible evidence by uploading:
- unit test logs
- system test logs
- failure screenshots

Artifacts are retained per repository artifact settings and can be downloaded from each workflow run.

## Recommended cadence
- Generate one worklog before opening a PR.
- Generate another after final verification.
