# How to use these files

1. Create your project folder (or open your existing empty repo) and
   copy this entire structure into its root:

```
your-project/
├── AGENTS.md
├── GEMINI.md
├── PROJECT_KICKOFF_PROMPT.md   (not read by Antigravity — just for you to paste from)
├── README_SETUP.md             (delete once you're set up — not needed by Antigravity)
└── .agents/
    ├── rules/
    │   └── data-privacy.md
    ├── skills/
    │   └── visit-logging/
    │       └── SKILL.md
    └── workflows/
        └── build-feature.md
```

2. Open the folder in Antigravity.

3. Set the autonomy profile to **Review-driven development** (see the
   settings notes below) before doing anything else.

4. Open agent chat in **Planning Mode**, and paste the contents of
   `PROJECT_KICKOFF_PROMPT.md` as your first message.

5. Once the project exists, you can trigger the feature-build discipline
   any time with `/build-feature <name>` in agent chat.

## Global rules (optional, one-time, applies to every project you open)
If you want personal preferences applied everywhere, not just this
project, add them to `~/.gemini/GEMINI.md` on your machine — e.g.
"always use TypeScript," "never hardcode API keys." Keep this file
short; project-specific rules belong in the project's own AGENTS.md, not here.
