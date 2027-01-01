---
paths:
  - ".github/**"
  - "package.json"
  - ".nvmrc"
  - ".python-version"
  - "mise.toml"
---

# Workflow rules

- `static.yml` publishes `_site/` on every push to `main`. Do not change what it builds or uploads without the owner's approval, and never trigger a workflow by hand.
- `check.yml` runs on pull requests. It never publishes and needs no secrets.
- Workflows call `package.json` scripts, never mise. A mise task wraps the same script.
- Both workflows read the Node version from `.nvmrc`, and `check.yml` reads Python from `.python-version`. They are exact versions: bump them there and nowhere else. After a Node bump, compare `_site/` before and after.
