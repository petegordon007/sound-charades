Sound Charades

A pass-and-play party game in the phone browser. A player makes the sound
of a secret prompt (no words, no miming) and their team guesses before
the timer runs out. 2 to 6 teams (a team can be one person), three
difficulty levels. The game ends at a target score or after a fixed
number of rounds, chosen at setup.
Project plan

The full plan is in PLAN.md: rules, screens, folder structure and
roadmap. Read the relevant section before starting a new phase.
About me

I'm learning to build software with AI. When you use a concept for the
first time, explain it in one or two sentences. Prefer simple, readable
code over clever code.
Tech

    Plain HTML, CSS and JavaScript (ES modules). No frameworks or build

tools unless I ask.

    Game rules and state live in js/game.js with no DOM code.
    Prompts live in data/prompts.json.
    Colours, fonts and spacing are CSS variables in css/styles.css.

Prompts are private

The prompts are the game's main IP. This repo is public, so no new work on
the prompts goes in it.

    Treat data/prompts.json as frozen: don't add, reword, re-level or remove
    prompts there. The prompts already in it were public before this rule.
    Prompt work means new prompts, edits, drafts, ideas for packs, and notes
    or playtest results about particular prompts.
    It goes only in the separate private prompts repo: the folder
    ../sound-charades-prompts beside this one (GitHub:
    petegordon007/sound-charades-prompts). Never save it in this folder.
    This covers every file here, including PLAN.md, code comments, tests and
    sample data, and also commit messages, branch names, issues and pull
    requests. Use prompts that are already public as examples.
    Before every commit, check git diff --staged for prompt work. If you find
    any, stop and tell me. Once pushed, it can't be made private again.

How we work

    For anything bigger than a small fix, show me a plan and wait for my OK.
    One feature at a time; keep changes small.
    After a change, tell me exactly how to test it in the browser.
    When a feature works, suggest a git commit message.
    For every Git or GitHub task, show me the commands you used. I know
    commit, branch, switch, merge, push and diff now: explain only a command
    I haven't seen before, in a few words.
    Work on main when it makes sense: small fixes and one-step features are
    committed straight to main. Make a branch only when it helps, for example
    a phase of several steps where main should keep working in between.
    Merge branches with a fast-forward (git merge --ff-only), so the history
    stays one straight line; if main has moved on, rebase the branch onto it
    first. Then delete the branch.
    Mobile-first, portrait, tap targets at least 48px, smallest screen 375 × 667.
