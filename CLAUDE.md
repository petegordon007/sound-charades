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

How we work

    For anything bigger than a small fix, show me a plan and wait for my OK.
    One feature at a time; keep changes small.
    After a change, tell me exactly how to test it in the browser.
    When a feature works, suggest a git commit message.
    I'm learning git. For every Git or GitHub task, show me the commands
    you used and say in a few words what each one does.
    Use one branch per phase. When it's finished, merge it into main with
    git merge --no-ff, so the graph shows each phase, then delete the branch.
    Mobile-first, portrait, tap targets at least 48px, smallest screen 375 × 667.
