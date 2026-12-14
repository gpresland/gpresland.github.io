# Writing (Markdown → Static HTML)

Drop any `.md` file into this folder with frontmatter like:

```markdown
---
title: Designing Enterprise AI Skill Registries
date: 2026-12-15
summary: Practical lessons from governing and scaling internal AI skills across engineering teams.
draft: false
---

Your Markdown content here...
```

When you run `pnpm build`:

1. Published posts (`draft: false`) are compiled into static HTML at `dist/writing/<slug>/index.html` plus `dist/writing/index.html`.
2. The `Writing` link automatically appears in the site header when at least one published post exists.
