# Sound Charades: project plan

Dec 11, 2026

## The game

Sound Charades is a pass-and-play party game for one phone: a player sees a secret prompt, makes the sound of it, and their team guesses before the timer runs out. It is inspired by [Soundiculous](https://gamelygames.com/products/soundiculous) (3 to 10 players, ages 8+, easy/medium/hard sounds), but the name, prompts and look are our own.

**Rules for version 1**

1. Choose how to play:
   - **Teams:** split into 2 to 6 teams. When it's your turn, your team guesses, and your team scores.
   - **Players (3 to 6):** everyone plays for themselves, and everyone else guesses. Whoever guesses first scores 1 point, and the player making the sound scores the prompt's points too, so everyone races to guess. If two people guess at once, the player making the sound decides who was first.
2. On your turn, pick a difficulty: Easy (1 point), Medium (2) or Hard (3).
3. The app shows a prompt only you can see, such as "monkey" or "roller coaster".
4. Make the sound. No words, no letters, no miming. Your team must say **the main idea, in their own words**: for "dragon with a cough", "a dragon that's ill" counts, but "dragon" alone doesn't.
5. Your team has 60 seconds (or 15, 30 or 90, chosen before the game starts). Tap **Got it** to score (in Players mode, tap the name of whoever guessed), or **Skip** to draw a new prompt at the same level. If time runs out just as they guess, the app asks whether they got it in time (in Players mode, who got it).
6. Pass the phone to the next team. A round is one turn for each team, so every team gets the same number of turns.
7. Before the game, choose how it ends:
   - **Target score:** when a team finishes a turn on or above the target (for example 15), this becomes the last round. Any team that hasn't played yet this round still gets its turn, then the game ends.
   - **Fixed rounds:** the game ends after the last round (for example round 5).

   Either way, the team with the most points wins, even if another team reached the target first. If two or more teams share the top score, they draw. There is no tie-break.

**Scope**

| In version 1 | Later |
| --- | --- |
| 2 to 6 teams on one device | Online play, each person on their own phone |
| Players mode: 3 to 6 people, each playing for themselves; 1v1 for exactly 2 | Up to 8 players or teams |
| 3 difficulty levels, about 280 prompts | Custom decks you write yourself |
| Timer (15, 30, 60 or 90 seconds), Got it and Skip | Record the sound and play it back for laughs |
| Scoreboard and winner screen | Categories (animals, machines, actions) |
| Works in a phone browser | Installable app (PWA) that works offline |

## Decisions and assumptions

Build it as a plain web page that runs in a phone browser: nothing to install, easy to share, and every line of code is readable while you learn.

| Decision | Choice | Why |
| --- | --- | --- |
| Platform | Web app in the phone browser, portrait | No app store; test on any device |
| Smallest screen | 375 × 667 (iPhone SE 2020/2022) | The 2016 SE (320 px wide) is too old to shape the design. Browser toolbars make phones shorter than their screen, so short-screen CSS still matters |
| Language | Plain HTML, CSS and JavaScript | No framework hiding what happens; easy to read |
| Play mode | Pass-and-play on one device | No server needed; online play is a big later jump |
| Prompts | A JSON file in the project | Easy to edit and to grow with AI help |
| Saving | Browser localStorage | Remembers settings and a game in progress |
| Version control | Git and GitHub from day one | Lets you undo anything Claude Code changes |
| Hosting | GitHub Pages (free for public repositories) | One link to share with players |
| License | GPL v3 or later | Anyone can use and change the game, but versions they share must stay open source |

Confirmed:

- **Audience: family and friends.** Prompts must suit mixed ages, from 8 up to grandparents. They should be safe to act out in front of anyone, with lots of silly ones.
- **One shared phone.** Online play is out of scope, so the game needs no server or accounts.

## How to learn with AI

Use every feature as one lap of the same five-step loop, and never accept code you cannot explain back.

1. **Describe** the feature in plain words: what the player sees and does.
2. **Plan first.** Ask Claude Code for a plan before any code (or switch on plan mode). Question the plan, then approve it.
3. **Build small.** One feature per session, a few files at a time.
4. **Read and run.** Ask "explain what you changed and why", then test it in your browser yourself.
5. **Commit.** When it works, save it with git so you can always go back.

Three ways to use Claude, and when:

| Role | Ask it to | Use it when |
| --- | --- | --- |
| Tutor | Explain a concept, quiz you, compare two approaches | Something new or confusing appears |
| Pair programmer | Plan and write code with you | Building a feature |
| Reviewer | Check code you wrote yourself | You want to practise and get feedback |

Habits that speed up learning:

- Keep CLAUDE.md up to date: Claude Code reads it at the start of every session.
- Start a fresh session (`/clear`) for each new feature so old context doesn't confuse it.
- Break things on purpose, then fix them with Claude's help: debugging teaches the most.
- Every few features, write a small piece yourself first, then ask for a review.

## Roadmap

Seven phases take you from an empty folder to a game you can share, and the rest improve it after playtests; each one ends with something you can play or show.

| Phase | What you build | What you learn | Done when |
| --- | --- | --- | --- |
| 0. Setup | Project folder, git, CLAUDE.md, a hello page | Claude Code basics, git commits | The page opens in your browser |
| 1. Design | Sketches, then mockups of the key screens | Prompting for design, iterating on visuals | You've picked one visual direction |
| 2. Core turn | Prompt card, 60-second timer, Got it and Skip | HTML, CSS, JavaScript events, timers | One player can play one full turn |
| 3. Teams and scoring | Setup screen, turn rotation, scoreboard, winner | Game state, data structures | A whole game runs start to finish |
| 4. Content | About 150 prompts in 3 levels | Using AI to generate and check content | Every prompt has been read by you |
| 5. Polish | Home screen, sounds, animations, settings, accessibility | Debugging, testing on a real phone | Friends play without asking how |
| 6. Ship | Live on GitHub Pages, fixes from a playtest | Deploying, using feedback | You've sent the link to players |
| 7. Playtest fixes | Clearer team names, one end screen, game commentary | Designing from feedback, small UX changes | Players rename teams and read out the commentary unprompted |
| 8. Players mode | A mode where every player scores for themselves: tap who guessed it | Designing a rule change, bigger state changes | A game of 3 to 6 players is fun for everyone |
| 9. Winners screen | Suspense, a rainbow, fireworks, new commentary and sounds at the end of a game | Mockups, CSS animation, SVG, making sounds in code | Players cheer at the end, and can still read the scores easily |
| 10. Setup journey | Which game? › Who's playing? › Pass, with time estimates and one top row | Mapping a user journey, designing on a canvas | A new group starts playing without help, and a group playing again starts in two taps |
| 11. One turn | A third way to end a Teams game: every player makes one sound | Adding a rule without changing the others | A group plays a One turn game without asking how many rounds it is |
| 12. Players first | Who's playing? (with Teams or Players) before Which game?, from playtest feedback | Changing a design when a playtest disagrees with you | Groups get through setup without going back |
| 13. Play style | A What play style? screen with a card per style, and a 1v1 style for two players | Explaining choices on screen, playtesting a new rule | Two players pick 1v1 and choose Medium and Hard to win |
| 14. How does the game end? | Which game? redesigned: a card per ending with the goal as its title and a picture of how it plays, and steppers | Prototyping interactions, CSS transitions | A new group picks an ending without asking what it means |
| 15. Commentary cue | A cue that tells whoever holds the phone to read the commentary out and show the winner | Designing for a behaviour, not a screen | A group of new players reads the commentary out and sees the winner, with no help |
| 16. Performers | A play style where a few people make the sounds and everyone else guesses | Turning something players did into a feature | A big group picks Performers and the guessers stay keen to the end |

Phases 0 to 3 are the heart of the project; aim for one or two short sessions each.

### Phase 3 steps (finished)

Build in this order. Each step leaves the game playable and gets its own commit.

0. Create a branch. Steps 1 to 3 were built on `phase-3-teams-scoring` (merged into `main`); steps 4 to 6 are on `phase-3-game-end-and-setup`.
1. **Two teams and turn rotation.** (Done.) "Pass to Team Red" (or Blue) in the team's colour. The result screen shows this turn's points and both team totals, then **Next turn**. The teams are Red and Blue until step 5.
2. **Any number of teams (2 to 6).** (Done.) Six team colours as CSS variables: red, orange, yellow, green, blue and purple. These are the six stripes of the Pride flag, in order, to show that the game and its developer are LGBTQ+ friendly, so keep the colours and their order. The scoreboard builds one row per team from the state. The Pass screen shows just the name ("Pass the phone to Red"), so a one-person team reads well. Default names are the colour names. Test by temporarily starting a game with 4 teams.
3. **Pick level.** (Done.) After **I'm ready**, three cards: Easy 1, Medium 2, Hard 3. The cards are neutral, not colour-coded, so they can't be mistaken for team colours: each has a big point number and a sound wave that gets taller with the level. Skip draws from the same level. Prompts already don't repeat within a game (done in step 1). Add about 6 medium and 6 hard prompts to test with.
4. **Equal turns and the end of the game.** (Done.) The target is fixed at 15 until step 5. Scores are checked only when a turn ends, never during one. When a team reaches the target, the result screen says this is the last round, and the teams still to play take their turns. After the last team's turn, the game ends: the result screen's button says **See final scores** instead of **Next turn**, and opens the final screen. The final screen shows the winner ("Red wins!") or the draw ("Red and Blue draw!"), every team's score, and **Play again**. Only teams that share the top score draw.
5. **Team setup screen.** (Done.) Starts with Red and Blue, which are easy to tell apart. New teams are Yellow, Green, Orange, then Purple, each slotting into its place in the rainbow. Teams play in the order they are listed. **+ Add team** up to 6 and **×** to remove one, down to 2. Each name box is in its team's colour. Target score: 10, 15 or 20 (default 15). A short message encourages fair play, because rivals could stay quiet to stop a one-person team scoring: "Team of one? Everyone guesses. Play fair!" (shortened in Phase 6). **Play again** returns here with the teams kept. On a small phone (375 × 667, iPhone SE size) the main button always stays visible; only the setup screen with 6 teams needs scrolling.
6. **Fixed rounds option.** (Done.) On the setup screen, players choose how the game ends: **Target score** (the default) or **Fixed rounds** (3, 5 or 7; default 5). In fixed rounds the screens show "Round 2 of 5", and the game ends after the last round, with the same winner and draw rules as step 4. The setup screen shows roughly how long the game will take, since a round is one turn per team (5 rounds with 6 teams is about 30 minutes).

Decided for Phase 3: a shared top score is a draw (no tie-break round), the timer stays at 60 seconds (the setting moves to Phase 5), the app opens on Team setup (Home moves to Phase 5), and a refresh starts a new game (saving comes later).

### Phase 4 steps (finished)

Built on the branch `phase-4-content`, one commit per step.

1. **Rules and checker.** (Done.) Write the prompt rules below, and `tools/check-prompts.mjs`, which checks the deck for mistakes.
2. **Easy:** (Done.) 60 prompts. Claude suggests more than we need, grouped by theme; each one is kept, cut or moved to another level. Only the keepers go in the file.
3. **Medium:** (Done.) 50 prompts, the same way.
4. **Hard:** (Done.) 40 prompts, the same way. Two were cut afterwards, leaving 38.
5. **Read and tidy.** (Done.) Every prompt fits the screen at three iPhone sizes. Testing the prompts in a real game moves to the playtest (see Playtest questions).

**Prompt rules**

- **It makes a sound.** You can perform it with your voice, mouth or breath alone.
- **You could guess it with your eyes closed.** Choose things people hear, not scenes they would see: "tennis match" works, "mouse in the kitchen" doesn't. (Added in Phase 6.)
- **Everyone knows it**, from age 8 to grandparents. No brands, celebrities, films or slang.
- **It's comfortable to act out in front of anyone.** Silly is good. No toilet humour, because it can offend, and nothing scary, rude, or mocking of people or accents. Avoid anything that could be acted or guessed in a way that isn't family-friendly.
- **It's clearly different from the others.** If two prompts sound almost the same, keep one.
- **It's in British English**, in lowercase.
- **It fits the screen.** 1 to 4 words, none over 10 letters. Words of 9 or 10 letters can still break if the letters are wide ("woodpecker" breaks on some phones, "helicopter" doesn't), so check them on a phone.

| Level | Meaning | Example |
| --- | --- | --- |
| Easy, 1 point | One thing with one famous sound | cow |
| Medium, 2 points | Needs a few sounds, or could be mistaken for something else | popcorn |
| Hard, 3 points | A noise-maker with a twist, where you can hear both halves; a scene made of famous sounds; or a tune everyone can hum | ghost with hiccups |

**Prompts are private from now on.** This repo is public, so `data/prompts.json` is frozen. New or changed prompts, drafts, and notes about particular prompts go only in a separate private repo (not created yet). The full rule is in `CLAUDE.md`.

### Playtest questions

- Which prompts work well, and which are impossible, boring, awkward or at the wrong level? Frequent skips are a clue. Replace any that fail. (Write the answers in the private prompts repo, not here.)
- Do the Home screen messages raise a smile? Which should be cut, changed or added? Do players see them often enough?
- New teams slot into rainbow order, so one can appear in the middle of the list. Do players find that confusing? If so, highlight the new row or put the cursor in its name box.
- Do players read the commentary out without being asked? In the first playtest after Phase 13, nobody did. Now it's a tilted lime sticker that pops in (see "Commentary sticker" below): does that get it read out? Which lines fall flat?
- In Players mode, does everyone try to guess? Is picking the guesser quick enough in the middle of a turn? (After Phase 8.)
- Is the suspense before the winner exciting, or too long? (After Phase 9. It's `REVEAL_DELAY` in `js/main.js`.)
- Do players read out the new lines on the winners screen? With 2 teams, do the comeback lines come up too often?
- Can everyone hear the drum roll and the firework pops over a noisy room?
- Does anyone miss the last turn's "+N" on the winners screen, especially guessers in Players mode?
- Do players open How to play, and does someone read it out? Do they bother reading the rules for a mode they aren't playing that day?
- Does it matter to players that they see their full name on the name buttons? Pete's hypothesis: yes, so long names shrink to fit instead of being cut off.

### Phase 5 steps (finished)

Built on the branch `phase-5-polish`, one commit per step. Each step leaves the game playable.

1. **Last-second guesses.** (Done.) When the timer reaches zero, the prompt stays on screen and the app asks "Did they get it in time?" before showing the turn result.
   - **Yes** scores the prompt at its normal points and counts it as guessed. **No** scores nothing and doesn't count as a skip. Either way the turn then ends, with no new prompt.
   - **Yes** sits where **Got it** was and **No** where **Skip** was, so a tap that lands a moment late still does what the player meant.
   - In `js/game.js` this is a new `timeUp` phase between `acting` and `turnEnd`. The turn's points are added to the team after the answer, so the target score check includes the last guess.
2. **Home screen.** (Done.) Title, Play and How to play. How to play includes the "main idea" rule. Team setup gets a Back button.
3. **Settings** (done), opened from Home. Timer length: 15, 30, 60 or 90 seconds (default 60), remembered in localStorage. Very short turns may lead to interesting strategies. The game length estimate on Team setup uses the chosen length. Adds `js/storage.js` for saving and loading. (Phase 6 moved the timer length to Team setup, so Settings now only has Sound.)
4. **Fewer repeats between games.** (Done.) Before this step, **Play again** started with full decks, so a prompt could come back in the next game. The used prompts are now remembered in localStorage; a level starts again only when it runs out.
5. **Resume a game.** (Done.) The game in progress is saved, so after a refresh Home offers **Resume game**. A refresh in the middle of a turn starts that turn again with a new prompt. A resumed game keeps the turn length it started with, so every team gets equal turns.
6. **Home button on the Pass screen.** (Done.) **‹ Home** leaves the game without losing it: Home then offers **Resume game**, and **New game** keeps the same teams. It's only on the Pass screen, between turns, so nobody can leave by accident while the timer is running.
7. **Changing messages.** (Done.) Home shows a different message each time it appears.
   - Messages are picked at random from a list in `data/messages.json`, so they're easy to edit without touching the code.
   - The last message shown is remembered in localStorage, so the same one never appears twice in a row, even after a refresh.
   - Keep each message to two lines on a small phone (about 70 characters), and suitable for ages 8 and up.
   - The fair play message stays on Team setup all the time, because that's where one-person teams are made.
   - To check once it's built: is Home the right place? **Play again** goes to Team setup, so players don't see a new message between games.
8. **Sound.** (Done.) Ticks for the last 5 seconds, a time's up sound, a "got it" ding and a winner fanfare, made in code (Web Audio), with an on/off switch in Settings. Vibration was removed in Phase 6: it didn't work in the phone test, and the game doesn't need it.
9. **Animation and accessibility.** (Done.) Prompts pop in, the final screen gets confetti in the six team colours, and Wake Lock keeps the screen on during a turn. Screen readers and keyboards move to each new screen's heading. All movement is switched off if the phone's "reduce motion" setting is on.
10. **Red timer.** (Done.) The ring and the number turn red for the last 10 seconds.

**Moved to Phase 6: the phone test.** (Done: everything below passed.) Pete's phone couldn't reach the local server over Wi-Fi. Once the game is on GitHub Pages, the phone can open it directly, and Wake Lock needs https anyway. Check:

- Sounds: loud enough over people making noises, helpful rather than distracting, and still working after locking and unlocking the phone.
- The screen stays on for a whole 90-second turn.
- Every screen fits, the buttons are easy to reach with one thumb, and a refresh offers **Resume game**.

### Phase 6 steps

1. **Go live and phone test.** (Done.) The game is at https://petegordon007.github.io/sound-charades/, with an icon and a preview for shared links.
2. **First playtest.** (Done.) Two players on a bus, 3 rounds of 60 seconds, Easy prompts only. What it showed:
   - Players looked for the turn length at the start of a new game, not in Settings.
   - They scored almost 50 points together (Pete scored 26, nearly 9 a turn), and Easy ran out of new prompts.
3. **Turn length on Team setup.** (Done.) It sits between the teams and how the game ends, and is still remembered for next time.
4. **More prompts.** (Done.) Claude added 132, so there are now 120 easy, 90 medium and 70 hard. They all fit the screen at four iPhone sizes.
5. **Better Hard prompts.** (Done.) Half of them were scenes you see rather than hear, so 35 were swapped for ones that pass the "eyes closed" test.
6. **Better Medium prompts.** (Done.) The same test: 29 out and 27 in, so Medium has 88. The prompts don't need to be perfect yet: playtests will show which ones to edit.
7. **Second playtest.** (Done.) What it showed:
   - Nobody changed their team name: it isn't obvious that you can tap a name to change it.
   - Players read the last-round message ("Last round! The score to beat is 12.") out loud without being asked, and it built tension.
   - The last turn's result screen already shows who won, so the final scores screen after it felt like a repeat.
   - The biggest lesson: with one-person teams, the other players have no reason to guess well. "Play fair!" isn't enough.

**Still to decide:** are the target scores (10, 15 and 20) too low? At nearly 9 points a turn, a team reaches 15 in two turns. Check this in the next playtest, alongside Phase 7.

### Phase 7 steps

Built on the branch `phase-7-playtest-fixes`, one commit per step. Smallest first; the end screen comes before commentary, because commentary will appear on it too.

1. **Make team names look editable.** (Done.) Nobody renamed a team, because the name boxes look like labels. Show that you can type in them, for example with a pencil icon in each box and a hint: "Tap a name to change it". Check on a phone that it reads well. (Mostly `css/styles.css` and `createTeamRow` in `js/ui.js`.)
2. **One screen at the end of the game.** (Done.) Before, the last turn showed the turn result, where players could already see who won, and then **See final scores** opened a second screen with the same scores.
   - Now **Yes** or **No** on the last turn goes straight to the final screen. From the top, it shows that turn's result ("Time's up · Blue", "+6 points", "3 guessed · 1 skipped"), then the winner or the draw, then the final scores. (Option C of three mockups.) Every other turn keeps the turn result screen.
   - The confetti and scores appear with the screen. After **Yes**, the "got it" ding plays and the fanfare follows half a second later; after **No**, the fanfare plays straight away.
   - The sound wave was taken off the final screen to make room. On short screens (under 600 px tall, e.g. a small phone with browser toolbars) the guessed and skipped line is also hidden, so 6 teams still fit. (Step 3 replaced the "We have a winner" label with commentary, which is hidden there too.)
   - `endTurn` in `js/game.js` now goes to `gameOver` after the last turn. `nextTurn` can still go there, for a game saved on the last result screen by the older version.
3. **Game commentary.** A line about the race, for players to read out if they want to. It grew out of the last-round message, and builds tension for everyone.
   - **On the turn result screen.** (Done.) `getCommentary` in `js/game.js` works out which situation applies, and returns only facts (no wording, no screen code). When several apply, the first in this list wins:
     1. Last round: "Last round! The score to beat is 12." A target score game shows no rounds, so there it says "Target reached! Last chance to beat 21." instead (fixed in Phase 8).
     2. New leader: the team that just played went into the lead.
     3. A tie at the top: two teams by name, three or more by count ("3 teams are level on 6!").
     4. A close race: the leader is 1 or 2 points ahead.
     5. Nearly there: in a target score game, the leader needs 3 points or fewer.
     6. A big turn: 10 points or more.
     7. Otherwise, who leads and by how much. Nobody having scored yet gives no line.
   - The numbers (2, 3 and 10) are constants at the top of `getCommentary`, to tune after playtests.
   - The wording is in `data/commentary.json`: three versions of each line, with placeholders such as `{team}` and `{points}`. The version depends on the round and team, so it changes every turn but stays the same if the screen is drawn again. If the file doesn't load, the game carries on with no line.
   - The line is 20 px, the size of team names, so players notice it. At 375 × 667, six teams with 16-letter names fit; only the tie line with two such names wraps to three lines, which still fits.
   - **On the final screen.** (Done.) The line sits under the winner ("Thundering Hippo wins!"), and the "We have a winner" or "It's a draw" label above it was removed, because it repeated the heading. Pete chose this from mockups. Three situations: a draw ("Honours even!"), a win by 1 or 2 points ("Only 2 points in it!"), and a clear win ("7 points clear at the end!"). The heading already names the winner, so these lines leave names out. 6 teams fit at 375 × 667, except a draw between two long names, where the last row needs a scroll.

### Phase 8 steps

Built on the branch `phase-8-players-mode`, one commit per step. Each step leaves the game playable.

**The problem.** With one-person teams, only the person making the sound can score. Everyone else has no reason to guess well, and a rival even has a reason to stay quiet. The "Play fair!" message on Team setup doesn't fix that.

**The fix: Players mode**, alongside today's Teams mode. Everyone plays for themselves. Instead of **Got it**, the sound-maker taps the name of whoever guessed, and both of them score. Now everyone races to guess first.

1. **Design.** (Done.) Decided with mockups on Dec 16, 2026:
   - **Choosing the mode:** a **Teams | Players** choice at the top of Team setup, just under "Who's playing?". In Players mode the button says **+ Add player**, and the fair play line becomes "Everyone scores: guess first!".
   - **Points:** the sound-maker scores the level's points (1, 2 or 3) for each prompt guessed; the guesser always scores **1 point**. Guessers race each other, and making the sounds stays the main way to score. Scores grow faster than in Teams mode, so the target scores may need changing after a playtest.
   - **Picking the guesser: one tap** (option 3A of two mockups). On the Act screen, **Got it** is replaced by one button per player, except the sound-maker, in their colours, two to a row; **Skip** takes the last place. The timer never pauses. The timer ring is smaller (about 170 px) to make room. At time's up the question is "Who got it in time?", with the same name buttons and **Nobody** where Skip was, so a late tap still does what the player meant (the Phase 5 rule).
   - **Two people guess at once:** the sound-maker decides who was first. Only one guesser per prompt. **Skip** works as before: no points for anyone.
   - **Turn result, final screen and commentary:** each row that scored this turn shows its points in green beside the total ("+9", "+2"). Commentary lines already read well with a person's name ("Sam takes the lead!"). "New leader" must check everyone who scored this turn, not just the sound-maker, and "3 teams are level" needs a players version.
   - **How many players: 3 to 6**, in the same six Pride colours and order as teams. Not 2: with two players, every points rule gives one of them a reason to hold back (see Versus mode below).
2. **A bolder turn result screen**, in both modes. (Done.) Pete chose this while looking at the mockups. The whole result block is centred: "Time's up · Red", the points ("+9 points"), the guessed and skipped line and the commentary. The commentary is bigger (26 px, in the heading font, like button text) so it grabs attention.
   - Commentary looks the same on the final screen too, so players always know they're looking at commentary. Both lines share the `.notice` class in `css/styles.css`.
   - At 375 × 667 with six 16-letter team names, the longest line (a tie between two long names) takes 3 lines and still fits. On the final screen, a draw between two long names already needed a scroll; the bigger line adds 6 px to it.
   - The next playtest comes after Phase 8, so it tests this along with Players mode.
3. **Mode choice on Team setup.** (Done.) The state has `mode: 'teams'` or `'players'`. The **Teams | Players (3+)** buttons sit under "Who's playing?". Players mode changes the button to **+ Add player** and the line at the bottom to "Everyone scores: guess first!".
   - After Pete tested it: the Players button says **(3+)**, because Versus mode will cover 2 people later. In Teams mode the old fair play line ("Team of one? Everyone guesses. Play fair!") no longer applies, since one-person teams belong in Players mode, so it said "Teams of one? Select Players". After Phase 8, Pete changed it to "We are all unique! Try Player mode for teams of one."
   - Players mode can't go below 3 rows (`MIN_PLAYERS` and `getMinTeams` in `js/game.js`).
   - **Changed after Phase 8** (Pete found both confusing in use): the app always opens on **Teams**; the mode is no longer remembered after a refresh. And changing the mode starts the rows again with no names: Red and Blue for Teams, Red, Yellow and Blue for Players. Before, switching to Players added Yellow and switching back kept it, which looked like a bug to people flicking between modes to explore. Tapping the mode that's already chosen changes nothing. After a game, **Play again** (or ‹ Home and **New game**) still keeps the same mode, players and names. Playtest: does anyone lose typed names by switching mode by accident?
   - A saved game without `mode` resumes as Teams. The game itself still plays as Teams mode after this step.
   - At 375 × 667 the new row adds 62 px, so Team setup now scrolls a little even with 2 teams (the target score numbers sit just below the fold). **Start game** stays fixed at the bottom. Pete is happy with a small scroll here at the smallest size.
4. **Who guessed it, in `js/game.js`.** (Done.) `gotIt(state, guesser)` and `endTurn(state, inTime, guesser)` take the guesser's row (0, 1, 2 …). `endTurn` keeps `inTime` (Yes or No), because Teams mode has no guesser; in Players mode, **Nobody** is `endTurn(state, false)`.
   - Each turn keeps a list of who guessed each prompt (`turn.guessers`, e.g. `[2, 4, 2]`). `getTurnPoints` turns that into each row's points for the turn: the sound-maker gets `turn.score`, and each guesser `GUESSER_POINTS` (1) per guess. `endTurn` adds those to the scores, and step 6 will use the same function for the green "+N".
   - The sound-maker can't be named as the guesser, and nor can a row that doesn't exist: the tap is ignored. A guess with no guesser named only scores for the sound-maker, so a Players game stays playable until step 5 adds the name buttons. Teams mode ignores the guesser and works exactly as before.
   - A game saved before this step gets an empty `guessers` list when it resumes.
5. **Name buttons on the Act screen.** (Done.) In Players mode, the name buttons replace **Got it**, with **Skip** last, and the timer ring is about 170 px. At time's up: "Who got it in time?" and **Nobody**, with the name buttons in the same places, so a late tap still counts.
   - Decided with Pete, without mockups: name buttons and Skip are 56 px tall (`--name-button-height`), so 6 players fit without scrolling. With an odd number of names, Skip sits alone, half width, on the left.
   - **Long names shrink to fit** on one line, down to 10 px (`fitName` in `js/ui.js`), so 16 W's still show in full. Pete's hypothesis: seeing your full name matters to players. Test it at the playtest.
   - The buttons are rebuilt only when the sound-maker changes, never on a timer tick, so a tap can't be lost. One click listener on the button row handles every name button (event delegation).
   - Team setup: the "About 3 minutes" line (fixed rounds) and the mode line are now one line at the bottom ("About 3 minutes · Everyone scores: guess first!"). It saves space, and nothing above it moves when it changes.
6. **Results, final screen and commentary.** (Done.) The green "+N" on each row that scored. `getCommentary` checks everyone who scored for a new leader, and `data/commentary.json` gets a players version of the three-way tie line.
   - Decided with Pete from mockups on Dec 16, 2026: the "+N" is in the lime accent (`--color-action`), not the Green team's colour, so it can't look like it belongs to the Green player. It sits just before the total, a little smaller. It shows in **both modes**, so the same information looks the same everywhere; on the final screen it also shows who just played after the rows are sorted.
   - **Long names shrink to fit** in the score rows, like the name buttons (option B of three mockups; the others were cutting names with "…" and putting the "+N" above the total). Names are personal, so they shouldn't be cut. Before this, 2 of six 16-letter names were already cut at 375 × 667; now they shrink to about 22–24 px and all fit.
   - After a review with the Frontend Design plugin (version D of four mockups): the "+N" is smaller (16 px, body font) with a wider gap, so "+8 13" can't read as one number. Totals sit in a 2-digit column with same-width digits, so every "+N" lines up. Every name uses the size the longest one needed, so the list reads as one block (19–20 px with six long names; short names keep 26 px). Screen readers hear "Red, +6 this turn, total 10".
   - The review also found a name cut by half a pixel: the browser rounds `scrollWidth`, so `fitName` now measures the text exactly (with a Range). This covers the name buttons too.
   - Built in three parts, one commit each: A, the "+N" and shrinking names; B, the new leader check; C, the players tie line.
7. **Update the rules.** (Done.) Rule 1 in "The game", and the Players mode buttons in rule 5. (The fair play message was changed in step 3.) (The How to play screen was going to wait for Versus mode; see "Getting ready for the alpha" for why that changed.)

**After Phase 8: setup split into two screens** (Dec 16, 2026). On Pete's Pixel 9 the one setup screen scrolled: about 90 px with 2 teams and 260 px with 6. The team list was the main cause, so moving the message alone wasn't enough. From mockups, Pete chose two screens: **Game settings** (seconds per turn, how the game ends, **Next**), then **Who's playing?** (Teams | Players, the names, **Start game**). Game length depends on the number of teams, so Game settings shows "About 5 minutes per team" and Who's playing? shows the total, "About 30 minutes" (fixed rounds only). The mode lines ("We are all unique! Try Player mode for teams of one." and "Everyone scores: guess first!") were dropped: on two lines they made 6 teams scroll at 375 × 667. Now nothing on setup scrolls, at 375 × 667 or on the Pixel 9. Playtest: does anyone miss the nudge towards Players mode?

### Getting ready for the alpha

Next comes a closed playtest with friends, who then get the link to play with other people. So the rules have to work without Pete in the room.

1. **How to play for each mode.** (Built on the branch `how-to-play`.) The rules no longer wait for Versus mode.
   - A **Teams | Players** switch shows one mode's rules at a time. It starts on the mode being played, or from Home, the mode last chosen (Teams when the app opens). Switching it never changes the game. Versus mode will need one more button and one more list.
   - A **How to play** button sits above **I'm ready** on the Pass screen. Pete chose this over a small link at the top, because almost every game has someone who hasn't played before.
   - **Back** returns to the same turn. The saved game isn't touched while the rules are open.
   - On very short screens (375 × 553) the rules scroll, and **Back** stays in view.
   - **Redesigned as a contents screen and pages** (Dec 26, 2026, before a playtest). A long page with a switch halfway down was hard to use on a phone, so Pete chose, from mockups, a **contents** screen with one card per page: What is Sound Charades?, Pick a play style, Who's playing?, Which game?, Playing Teams, Playing Players, Playing 1v1, and Fair play and tips. Each page has **‹ Contents** and **Close**, and its top row stays pinned while the text scrolls.
   - **The script and the text.** Words someone reads out to the group are the **script**; everything else is **text**. What is Sound Charades? is the script: one page that scrolls, like the others, with a lime "Script: read this out loud" sticker under the heading and bigger text. It ends with the house rules: be silly, play fair (the sound-maker decides who guessed first), be kind. (It was first built as story pages with dots, Next and Back, but that didn't work well and didn't match the other pages.)
   - **Each Playing page is complete on its own**, so someone who opens the help between turns gets the whole of their style without jumping between pages.
   - **Pictures**: mini copies of real screens (Pass, Pick a level, the timer, Who's playing?), built from the same classes and scaled to 30%, so they change when the screens do; and a drawing of the room for Teams. No screenshots, because they'd go out of date.
   - **It opens at the page you need** (`getFirstHelpPage` in `js/game.js`): Home at the contents, each setup screen at its own page, and the Pass screen at Playing for the style being played.
   - Playtest: do players find the page they need? Does anyone read the script out? Is anything missing from the Playing pages?
2. **Prompt log**, in a Google Sheet only Pete can open: which prompts are guessed, skipped or left when time runs out, and how long they take. No names. (Built Dec 23, 2026; switched on Dec 24.)
   - Each time a prompt is guessed (**Got it**, a name, or **Yes**), skipped (**Skip**), or not guessed in time (**No** or **Nobody**), `js/log.js` sends one row: the prompt, its level, **Got it**, **Skip** or **Time up**, the seconds it was on screen, and the play style. The sheet adds the time.
   - `getPromptLogRow()` in `js/game.js` makes the row. Each prompt remembers the seconds left when it appeared (`shownAt`).
   - The sheet's script is `tools/prompt-log.gs`. It ignores anything that doesn't look like a row from the game, because its web address is in the public code.
   - Sending never holds up the game: offline, the row is lost. Nothing is sent from `localhost`, so testing doesn't fill the sheet.
   - **To switch it on:** make a Google Sheet, paste `tools/prompt-log.gs` into Extensions › Apps Script, then Deploy › New deployment › Web app (Execute as: Me, Who has access: Anyone). Put the web address in `LOG_URL` in `js/log.js`.
3. **A quiet "Tell Pete" link** in Settings. No "Did you like this game?" question.

**Commentary sticker.** (Done Dec 24, 2026.) In the first playtest, nobody read the commentary out. From mockups of three styles (a speech bubble, a tilted lime sticker and a TV-style banner), Pete first chose the speech bubble, but players in a second playtest preferred the sticker: the tilt pulls their eyes to the words. So the `.notice` class in `css/styles.css` makes the line a lime sticker with dark text, tilted 2 degrees, with a shadow. It fades in, grows and untwists (`sticker-in`): after 0.9 seconds on the turn result screen, so the points are seen first, and after 2 seconds on the final screen, as before. With "reduce motion" on, it's just there. At 375 × 667 everything fits except 6 teams with 16-letter names on the tie line, which scrolls by 5 px (accepted, since it's rare). If it still isn't read out, the next ideas are: a "Read this out" label, naming who reads it ("Blue, read this out!"), lines in a commentator's voice, or the phone saying them aloud.

**"Hold the phone up" nudge** (Dec 26, 2026, before a playtest). The suspense screen ("And the winner is…") says "📱 Hold the phone up so everyone can see!", so whoever holds the phone shows the winner to everyone. It uses the commentary's `.notice` sticker: players who have been reading the commentary out are more likely to read this too. It pops in after 0.9 seconds, like the commentary on the turn result screen, and the winner appears at 2.2 seconds. Playtest: does anyone hold the phone up?

**Later: the rules as a story.** The rules could become a short script that someone reads aloud to a new group, as in *Forbidden Island*. Decide after seeing whether players read the rules out.

**Versus mode** for exactly 2 players was planned here, scoring like Teams mode (only the sound-maker scores). It became **1v1** in Phase 13, scoring like Players mode instead: see Phase 13 steps.

**Later: up to 8 players or teams.** Pete expects to allow 8 in both modes. It needs two more colours after the six Pride colours, and every screen checked again at 375 × 667.

**Later: teams playing in parallel** (Pete's idea, Dec 26, 2026). For very large groups, the teams could take their turns at the same time instead of one after another, so the whole game stays a reasonable length. Teams mode would need changes, for example a phone per team, or one phone that collects each team's score at the end of a round. To plan after the playtest.

**Later: choose your colour** (decided Dec 26, 2026). Who's playing? has no way to pick a colour: they're handed out in a fixed order, so the only way to get one is to add rows and remove the ones you don't want. Add a colour picker when the setup screens are redesigned, rather than explaining the workaround in How to play.

**Later: a structure that grows cleanly** (decided Dec 26, 2026). Keep plain HTML, CSS and ES modules with no framework or build tools. game.js → main.js → render(state) already works like a framework. Do these steps one at a time, straight on main, one commit each:

1. **Tests for `js/game.js`** using Node's built-in test runner (`tests/game.test.js`, run with `node --test`, nothing to install). Start with the end of the game (target score finishes the round, draws), scoring in Players and 1v1, and the help navigation (`openHowTo` opening at the right page).
   - **Done (Dec 26, 2026):** 177 tests covering every exported function, 100% of the lines, branches and functions in `game.js`. Run `node --test` (or `npm test`); `npm run coverage` adds the coverage report. `package.json` only says the project uses ES modules; it installs nothing. The tests drive the game through the same functions main.js calls, freeze every state to catch a function changing the state it was given, and use made-up prompts. A check that planted 46 small bugs in a copy of `game.js` saw the tests catch all of them.
   - **7 "todo" tests** marked gaps that didn't fail the run. All 7 bugs were fixed on Dec 27, 2026 (see "Bugs to fix" below), so there are now 183 tests and no todos.
2. **Split `js/ui.js` by screen** into `js/screens/` (`home.js`, `setup.js`, `turn.js`, `game-over.js`, `help.js`), with shared helpers (`showScreen`, `markChosen`, `fitName`) in `js/dom.js`. `render()` becomes a short lookup that calls each screen's draw function.
3. **Shared HTML functions** in `js/parts.js` for repeated markup. Candidates: the How to play link and its icon (4 screens), the rainbow wave, the level cards, the help page top row (8 pages), and the mini screens (`miniScreen()`, `miniPass()`, `miniPick()`, `miniActing()`).
4. **Move each screen's markup** out of `index.html` into its screen module as a template string, put into the page once when the app starts. `index.html` shrinks to the `<head>` and an empty `<main>`.

Reconsider Lit or Preact (no build step) only if components become needed. Consider React or similar only for online play or accounts. game.js would carry over either way.

### Bugs to fix

Found by the tests for `js/game.js` (Dec 26, 2026). **All fixed on Dec 27, 2026, before the playtest.** None could happen through the buttons, because the buttons only offer valid choices, but `game.js` now refuses bad values on its own. Each one had a **todo** test in `tests/game.test.js`; the `{ todo }` is gone, so they must pass from now on. A refused value leaves the state as it was. (The tests still play 1-round games and a target of 3 for speed: the `setUp` helper puts those straight into the state.)

1. [x] **`setTurnSeconds` accepts any length,** such as 0, -15, 45, `"60"` or NaN. Only `createHome` checks a saved length against `TURN_LENGTHS`. Fix: refuse anything not in `TURN_LENGTHS`. Test: "setTurnSeconds refuses lengths the game does not offer".
2. [x] **`setTargetScore` and `setTotalRounds` accept any value,** such as 0, -1, NaN, `"15"` or 1.5. A target of 0 would end the game after the first round; NaN would never end a target game. Fix: only accept the choices on Which game? (10, 15, 20 and 3, 5, 7), kept as lists like `TURN_LENGTHS` (`TARGET_SCORES`, `ROUND_COUNTS`). In Phase 14 these lists became ranges for the steppers (`SETTING_RANGES`). Test: "setTargetScore and setTotalRounds refuse values the game does not offer".
3. [x] **`setPlayersPerTeam` lets through values that aren't whole numbers.** NaN, `"4"`, 2.5 and `undefined` pass the 2-to-6 clamp. NaN rounds would make a One turn game never end. Fix: refuse anything that isn't a whole number before clamping. Test: "setPlayersPerTeam refuses a value that is not a whole number".
4. [x] **`pickLevel` crashes with a level that doesn't exist,** such as `'expert'`: `drawPrompt` finds no deck and throws. Fix: refuse a level that isn't in `POINTS` (checked with `Object.hasOwn`, so `'toString'` doesn't count). `handlePickLevel` in `main.js` no longer starts the timer when the level is refused. Test: "pickLevel refuses a level that does not exist".
5. [x] **A level with only one prompt shows `undefined`** on the second draw: `drawPrompt` keeps the last prompt out, so nothing is left. Fix: when the level has only one prompt, show it again. Test: "a level with one prompt keeps showing it".
6. [x] **An empty level shows `undefined`.** It can only happen if a deck file is broken. Fix: the new `canPickLevel` says whether a level exists and has a prompt. `pickLevel` refuses an empty level, so the player stays on Pick a level, and its card is greyed out like the stepper buttons at their limit. Test: "an empty level does not show undefined".
7. [x] **`renameTeam` doesn't limit names to 16 letters.** Only the name box on screen does (`maxLength` in `js/ui.js`). Fix: cut the name to 16 letters in `renameTeam`, with the 16 as a constant both files use (`MAX_NAME_LENGTH`). An emoji counts as one letter, so it's never cut in half. Test: "names longer than 16 letters are cut to 16".

Not from the tests:

8. [x] **The prompt checker no longer fits the decks** (Dec 26, 2026). `tools/check-prompts.mjs` treats any prompt in another deck that is also in `data/prompts.json` as a problem. Now that the decks are merged, it reports every shared prompt. Fix: check the merged deck on its own, with no repeats check against the starter deck. Done Dec 27: both `data/prompts.json` and the private deck report 0 problems.

### Phase 9 steps

Built on the branch `phase-9-winners-screen`, one commit per step. Designed from moving mockups on Dec 17, 2026.

**The feel:** Peggle 2: fun, cartoony, bright and joyful. We borrow the mood only; the art and sounds are our own.

**The rule behind it:** show things in the order players ask for them. Who won? What were the scores? Was I close, or how much did I win by? Movement stays out of the way of anything they're trying to read. Pete chose the dark background over a bright sky because it's less distracting, and swapped the confetti for fireworks because it felt like "peering round the confetti to read the scores".

1. **Suspense.** (Done.) After the last turn, "And the winner is…" shows for 2.2 seconds with that turn's result, then the winner appears by itself. In `js/game.js` this is a new `reveal` phase between `timeUp` and `gameOver`. It's saved like the others, so a refresh during it goes on to the winner.
2. **The winners screen.** (Done.) A rainbow in the six Pride colours, rays of light, the winner in big outlined letters, their points, the commentary, then everyone else's scores.
   - `fitTitle` in `js/ui.js` finds the biggest letters that fit. Names wrap between words and are never cut. Words with emoji or joined-up letters (such as Arabic) aren't split into separate letters.
   - The letters are drawn twice, outlines behind and colours in front, so no outline covers the letter next to it.
   - Two teams that draw are both named in the big letters. With three or more it says "3-way draw!" and everyone is in the table.
   - On short screens (under 600 px tall) the commentary is hidden only when there are 4 or more rows. A 6-way draw at 375 × 553 scrolls by 28 px.
   - **No "+N" here.** At the end only the totals matter, and the suspense screen has just shown the last turn's points. It stays on the turn result screen.
3. **Movement.** (Done.) All in CSS, under "Movement on the final screen": the rainbow shoots across (0 to 1 second), the letters bounce in, then the points (1.7), the commentary (2) and the scores (2.5).
4. **Fireworks.** (Done.) Seven rockets burst in the top half, from 1.5 to 5 seconds, then everything is still. The list `FIREWORKS` in `js/ui.js` says where and when. The first and last are in the winner's colour. They fly a shorter way when the table is tall, so they don't cross it.
5. **Commentary about how the winner won.** (Done.) The game remembers everyone's score after each round (`roundScores`). `getFinalCommentary` in `js/game.js` uses the first that applies:
   1. a draw
   2. won by 1 or 2 points
   3. a comeback: last, or joint last, after an earlier round
   4. always ahead: alone in front after every round, in a game of 3 rounds or more
   5. a big finish: 10 points or more in the last round
   6. otherwise, how much they won by

   A game saved before this step skips 3 to 5.
6. **Sounds.** (Done.) A drum roll during the suspense, a fanfare that runs up with the rainbow and lands with the name, and a soft pop for each firework. Drums and pops are made from random noise. **Play again** cuts them all off. Pete chose this fanfare over *Ode to Joy*, because Peggle 2 already famously uses that tune.

With "reduce motion" on, everything appears at once, with no fireworks or pops; the suspense, drum roll and fanfare stay.

### Phase 10 steps

Built on the branch `phase-10-setup-journey`. Designed on a Claude Design canvas on Dec 18, 2026, for three kinds of player: first-timers, the same group playing again, and a host who knows the game introducing it to a new group. Picture a busy parent with a group of kids in the cinema queue.

**The order was Pete's hypothesis** (overturned by playtest feedback in Phase 12), from years of family games: people open the app because they already want this game, so they work out the game first. Who's playing? is the moment of commitment, when a kid teams up with an adult or someone drops out.

1. **Which game?** (was Game settings). Three choices, top to bottom: **How do you want to play?** (Teams | Players (3+), with a line saying what the mode means), **How does the game end?** (Target score | Fixed rounds, the numbers, then "First to 15 points wins." or "Everyone gets 5 turns."), and **How long is a turn?** A one-tap design for the ending was dropped, because more endings are planned.
2. **Who's playing?** has only the names now.
3. **Time estimates** on both go buttons, for both endings: "About 3 minutes per team" (or per player) on Which game?, "About 5 minutes" for the whole game on Who's playing?. Target score uses about 0.15 points a second (9 in a 60-second turn, from playtests), plus 15 seconds to hand the phone over: `POINTS_PER_SECOND` and `HANDOVER_SECONDS` in `js/game.js`.
4. **Let's go!** on all three go buttons (Which game?, Who's playing?, Pass). Each button that appears where the last one was is paused for a second.
5. **One top row:** ‹ Back on the left, How to play on the right, on Which game?, Who's playing? and Pass. How to play opens the rules for the chosen mode and goes back to where it came from. How to play and Settings now have ‹ Back at the top too. This replaces the How to play button above I'm ready (Phase 9's How to play steps).
6. **Back or Pause game on Pass.** Before the first turn, ‹ Back goes to Who's playing? and forgets the game that hadn't started. After that it says **‹ Pause game** and goes Home, where **Resume game** carries on: for kids called away mid-game.
7. **Play again** goes to Who's playing?, with the same game and names: the moment people join or leave. ‹ Back changes the game.

Screens that start with a top row have less space above it (16 px), so Which game? fits at 375 × 667. Nothing on setup scrolls, even with 6 teams.

**Playtest:** do groups follow Which game? › Who's playing? without hesitating? Does anyone go back from Who's playing? to change the game? Do players notice or read out the time estimates, and are they about right? Does anyone use Pause game?

### Phase 11 steps

Built on the branch `phase-11-one-turn`. Designed on the Claude Design canvas on Dec 18, 2026.

1. **One turn** is a third button under How does the game end? (Target score | Fixed rounds | One turn). With three buttons in a row, "Target score" and "Fixed rounds" wrap onto two lines; the screen still fits at 375 × 667. More endings are planned, and a fourth button won't fit in this row, so this section will need a new layout then.
2. **Teams mode only.** In Players mode, One turn would always be a single round, so its button is hidden there. Switching to Players with One turn chosen goes back to Target score.
3. **Players per team** (− 3 +, from 2 to 6) shows in place of the numbers. A team of 3 plays 3 rounds, so everyone makes one sound. The line under it says "Teams of 3, everyone plays once." Who's playing? doesn't check the names against it: in Teams mode, each row is a team, not a player.
4. **Estimates.** Which game? says "About 4 minutes per team" as for the other endings. Who's playing? says "6 players · 3 rounds · about 8 min": players per team × teams, and every team's turns. For every ending, the whole game is now the rounded time per team × the number of teams, so the two screens agree (it used to round only once, so 2 teams at "About 2 minutes per team" showed "About 3 minutes"). Each turn counts 15 seconds for handing the phone over. The Pass and Scores screens show "Round 2 of 3", as Fixed rounds does.
5. In `js/game.js`, `getTotalRounds()` gives the number of rounds for both Fixed rounds and One turn, so the end of the game works the same way for both.
6. **Fixed rounds in Teams mode** now says "Each team gets 5 turns."; Players mode still says "Everyone gets 5 turns."

**Playtest:** do groups pick One turn when everyone wants a go? Do they set Players per team correctly, or leave it at 3? Do players try to work out the time estimates from the numbers on screen? The 15 seconds of handover per turn isn't shown, so "About 2 minutes per team" for 3 turns of 15 seconds can look wrong. If it needs explaining, count playing time only.

### Phase 12 steps

Built on the branch `phase-12-players-first`. Playtest feedback, on the Claude Design canvas on Dec 18, 2026: groups sort out who's playing before they choose the game. So Phase 10's order is reversed.

1. **The order is now Home › Who's playing? › Which game? › Pass.** Back goes one screen back: Who's playing? to Home, Which game? to Who's playing?, and Pass (before the first turn) to Which game?. Play again still goes to Who's playing?, with the same names and game.
2. **Who's playing?** starts with **How do you want to play?** (Teams | Players (3+)). Changing it starts the names again, as before. The line explaining each mode was dropped, and the gaps on this screen are 16 px instead of 24, so 6 teams still fit at 375 × 667. How to play explains each mode. Its Let's go! has no time estimate, because the game isn't chosen yet.
3. **Which game?** now knows the mode and the number of teams. One turn shows for Teams only, and Let's go! gives the whole game's time ("About 6 minutes", or "6 players · 3 rounds · about 8 min" for One turn). Its choices sit under the heading, like Who's playing?.

**Playtest:** do groups get through Who's playing? › Which game? without going back? Does anyone miss the line explaining Teams and Players?

### Phase 13 steps

Built on the branch `play-style`. Designed on the Claude Design canvas on Dec 23, 2026.

1. **What play style?** is a new screen between Home and Who's playing?: Home › What play style? › Who's playing? › Which game? › Pass. It has one card per style, each with a round dot, its name and a line on what it means, so the line explaining Teams and Players is back. The chosen card has the lime outline and a filled dot. Changing the style starts the names again, as before. Back goes one screen back, and Play again still goes to Who's playing?.
2. **Who's playing?** has only the names now. Its heading follows the style: **Name your Teams**, **Add your Players**, or **Who's playing?** for 1v1. The first two wrap onto two lines, and 6 rows still fit at 375 × 667.
3. **1v1** is a third style, for exactly 2 players (Red and Blue): no + Add player and no ×. It scores like Players mode: the sound-maker scores the level's points and the guesser scores 1 (Pete's rule, Dec 23, 2026). If both only pick Easy, every guess is 1 point each and the game ends in a draw, so the sound-maker has a reason to pick Medium and Hard, and both have a reason to do their best. This replaces the old rule that Players mode needs 3 because, with 2, one player would have a reason to hold back. In code, `isEveryoneForThemselves()` in `js/game.js` is true for Players and 1v1, and `getMaxTeams()` keeps 1v1 at 2. One turn is for Teams only, as before.
4. **How to play** has a third tab, **1v1**, with its own rules.

**Playtest:** do 1v1 players feel the pull to pick Medium and Hard, or do they play Easy and draw? Does the guesser try as hard as the sound-maker? Do groups read the line on each card, or still open How to play?

### Phase 14: How does the game end?

Which game? becomes **How does the game end?**. Designed from mockups and a clickable prototype (Dec 27–30, 2026), in the private artifact "How does the game end? mockups". Built on the branch `phase-14-game-end` (Dec 30, 2026).

1. **Cards like What play style?**, one per ending, sharing its card look (`.style-card`). The chosen card opens to show a **picture of how it plays**, a line of meaning and its stepper; the others show a short line. In code, the card is a box and its title row (`.end-pick`) is the button, because a button can't hold the stepper's buttons. A tap anywhere on a closed card chooses it.
   - **Opening and closing** move each fold's `grid-template-rows` between `0fr` and `1fr`, so the browser animates to the right height without measuring (`--fold-time`, 320 ms). With reduce motion on, cards switch at once.
   - **Pictures**, in the teams' or players' own colours (`drawEndPictures` in `js/ui.js`): lanes racing to a dashed finish line, a dot for each turn (about 2 in 5 filled in), a figure for each player. With 3 to 6 they're drawn smaller: thinner lanes, dots in columns of up to 3 teams, figures in rows of up to 3. The dots shrink to fit 10 turns. Each piece pops in when its card opens; a picture is only redrawn when its numbers change, or the pop-in wouldn't play.
2. **The goal is the title:** "First to 15 points", "5 turns each" ("1 turn each"), "Everyone goes once". The number follows the setting. In code the endings keep their names (`'target'`, `'rounds'`, `'once'`).
3. **Every setting is a stepper.** `SETTING_RANGES` in `js/game.js` holds each one's limits, and `isAllowed()` checks a value: Points to win 5 to 50, Turns each 1 to 10, Seconds per turn 15 to 120 in steps of 15, Players per team 2 to 6. Starting values are unchanged (15 points, 5 turns, 60 s). Saved turn lengths from before (15, 30, 60, 90) still load. The setters refuse anything else, and `ui.js` greys out − and + at the ends.
4. **Hold to count faster** (`js/hold.js`): a tap counts once; held, it counts once, then about 6 a second after half a second, and about 15 a second after 2 more seconds. It stops on lifting the finger, sliding off, or the end of the range. A keyboard press counts once.
5. **The time estimate stays on Let's go!**, as before.
6. Players and 1v1 show two cards, because Everyone goes once is Teams only.
7. **How to play** uses the new names and ranges, and says you can hold a button down.

At 375 × 667 every case fits without scrolling; the tightest (2 teams, turns each open) has 3 px to spare between the cards and Seconds per turn.

**Playtest:** do new groups pick an ending without asking what it means? Does anyone hold a button down, or only tap? Do big groups notice the time on Let's go! before choosing many turns?

**Idea:** a lower default number of turns for big groups. 6 teams at 5 turns each is about 42 minutes.

### Phase 15: Commentary cue (to plan)

From the playtest on Dec 27, 2026 (14 people, one phone, 5 had played the day before):
- Nobody read the commentary out unprompted, until a returning player did; then everyone did.
- At the final screen, the holder watched the winner themselves instead of holding the phone up. The "Hold the phone up" sticker was on the suspense screen, but only for about 1.3 seconds before the winner replaced it.

So the holder doesn't know it's their job to share the screen; the missing piece is a cue. Three moments to redesign, from mockups first:

| Moment | The cue has to get the holder to |
| --- | --- |
| End of turn | Read the commentary aloud |
| And the winner is… | Get everyone looking before the reveal |
| Final winners | Hold the phone up, and read the commentary aloud |

Ideas, not yet agreed: a **"Read this out loud" label** on the commentary itself; showing the cue only for the first few turns; making "And the winner is…" wait for a **Reveal the winner** tap, with the drum roll, fanfare and fireworks moved to that tap.

Check against: someone who hasn't played can tell what to do; a draw, 6 teams and long names; 375 × 667; the final screen readable across a room; 48 px tap targets; reduced motion and sound off.

**Done when**, in a group where nobody has played before and with no help: someone reads the commentary out in the first few turns, and the holder shows the winner screen to the room.

### Phase 16: Performers (to plan)

In the Dec 27 playtest, 14 people made 3 teams named after 3 people. Those 3 made all the sounds and kept their own points; everyone else guessed. It already works as Teams with people's names. **Idea:** give it its own card on What play style?. Questions first: did the guessers stay keen to the end, when they can't win anything? Was it chosen because 14 was too many for the other styles, or because it sounded more fun?

## UI design plan

Three of the game's screens (Pass, Act and Winner) decide whether it feels fun, so design those first.

| Screen | What's on it | Design note |
| --- | --- | --- |
| How to play | The rules for one mode at a time, chosen with Teams or Players; Back | New players get going without a host |
| Home | Title, Play, How to play, Settings | Sets the playful tone |
| What play style? | One card per style: Teams, Players (3+), 1v1; each with a line on what it means | The line explains the style, so nobody has to open How to play |
| Which game? | Teams or Players, with a line on what it means; how the game ends: target score or fixed rounds, with a line such as "First to 15 points wins."; how long a turn is | Sensible defaults; Let's go! with "About 3 minutes per team" |
| Who's playing? | 2 to 6 teams, 3 to 6 players, or 2 for 1v1, with names; the heading follows the style | Fits 6 teams with no scrolling; Let's go! with "About 15 minutes" for the whole game |
| Pass | ‹ Back (first turn) or ‹ Pause game, How to play, "Pass the phone to Red", big Let's go! button | Hides the prompt until the right player holds the phone |
| Pick level | Three big cards: Easy 1, Medium 2, Hard 3 | Neutral cards; a taller sound wave means harder |
| Act | Prompt in huge text, countdown ring, Got it, Skip (Players mode: a name button for each guesser instead of Got it) | Readable at arm's length; buttons reachable with one thumb |
| Turn result | Points this turn, Next turn (Next round after the last team's turn, See final scores after the last turn of the game) | Quick celebration, then move on |
| Suspense | The last turn's result, "And the winner is…" | No buttons; moves on by itself after about 2 seconds |
| Winner | The winner or draw in big letters under a rainbow, their points, commentary, everyone else's scores, Play again | Who won, then the scores; fireworks stay in the top half |

**Style direction**

- Playful and bold: chunky rounded headings, a sound-wave motif, one colour per team. The setup screen has a rainbow sound wave, so every game shows all six Pride colours, even with 2 teams.
- Big tap targets (at least 48 px) and high contrast for a noisy, dim living room.
- Portrait, one-handed, no reading needed mid-turn.

**Design process**

1. Sketch the three key screens on paper (5 minutes, no detail).
2. Ask Claude for two or three visual directions as mockups and compare them side by side.
3. Pick one and turn it into design tokens: colours, fonts and spacing as CSS variables.
4. Build the screens using only those tokens, so the look stays consistent.

## Technical plan

Keep the game rules in one file with no screen code, so the logic stays simple to read, test and change.

```
sound-charades/
  CLAUDE.md          instructions Claude Code reads every session
  README.md          the front page on GitHub: what the game is, how to run it
  LICENSE            the full text of the GPL v3
  index.html         the page and all screens
  css/styles.css     design tokens and layout
  js/main.js         starts the app, switches screens
  js/game.js         rules and game state (no screen code)
  js/timer.js        the countdown
  js/ui.js           draws each screen from the state
  js/sound.js        the sounds
  js/wakelock.js     keeps the screen on during a turn
  js/storage.js      saves and loads things in the browser (localStorage)
  icons/icon.svg     the icon in browser tabs
  icons/icon-180.png the same icon, for a phone's home screen
  icons/link-preview.png  the picture chat apps show with the link
  data/prompts.json  the prompt deck (frozen: new prompt work is private)
  data/messages.json the messages on the Home screen
  data/commentary.json  the lines about the race, on the result and winners screens
  tools/check-prompts.mjs  checks the deck for mistakes (not part of the game)
```

The game moves through a fixed cycle of phases: `home → setup → teams → pass → pick → acting → timeUp → turnEnd → pass … → reveal → gameOver`. The last turn goes from `timeUp` to `reveal` (the suspense), which moves on to `gameOver` by itself. `setup` is the Game settings screen and `teams` is Who's playing?; Back on Who's playing returns to `setup`. Home also leads to `howTo` (the rules) and `settings`, and back. **Play again** goes from `gameOver` straight to `setup`. One state object holds everything:

```json
{
  "phase": "acting",
  "mode": "teams",
  "teams": [{ "name": "Red", "score": 4 }, { "name": "Blue", "score": 6 }],
  "currentTeam": 0,
  "targetScore": 15,
  "prompt": { "text": "roller coaster", "level": "medium" },
  "secondsLeft": 42
}
```

Prompts are stored by level:

```json
{ "easy": ["monkey", "train"], "medium": ["roller coaster"], "hard": ["scuba diving"] }
```

Useful browser features for later phases:

- **Wake Lock** keeps the screen on during a turn.
- **localStorage** lets a game resume after a refresh.
- Time the countdown from the clock (`Date.now()`), not by counting ticks, so it stays accurate.

To test on your phone, run a small local server on your computer and open its address on the same Wi-Fi; Claude Code can set this up in one step.

## Starter kit

Export this plan as Markdown and save it as PLAN.md in an empty project folder. Put this CLAUDE.md beside it, open Claude Code there, and work through the five prompts in order.

```markdown
# Sound Charades

A pass-and-play party game in the phone browser. A player makes the sound
of a secret prompt (no words, no miming) and their team guesses before
the timer runs out. Two teams, three difficulty levels, first to the
target score wins.

## Project plan
The full plan is in PLAN.md: rules, screens, folder structure and
roadmap. Read the relevant section before starting a new phase.

## About me
I'm learning to build software with AI. When you use a concept for the
first time, explain it in one or two sentences. Prefer simple, readable
code over clever code.

## Tech
- Plain HTML, CSS and JavaScript (ES modules). No frameworks or build
  tools unless I ask.
- Game rules and state live in js/game.js with no DOM code.
- Prompts live in data/prompts.json.
- Colours, fonts and spacing are CSS variables in css/styles.css.

## How we work
- For anything bigger than a small fix, show me a plan and wait for my OK.
- One feature at a time; keep changes small.
- After a change, tell me exactly how to test it in the browser.
- When a feature works, suggest a git commit message.
- Mobile-first, portrait, tap targets at least 48px.
```

**Prompt 1: set up**

```
Read CLAUDE.md and PLAN.md. Create the folder structure from the
Technical plan section of PLAN.md, with a
placeholder index.html that says "Sound Charades". Initialise git and make
the first commit. Explain each file you create in one line.
```

**Prompt 2: plan the core turn**

```
Don't write code yet. Plan the core turn: show a random easy prompt, a
60-second countdown, and Got it / Skip buttons that update a score. List
the steps and the files each step changes.
```

**Prompt 3: build one step**

```
Do step 1 only. Then explain the code to me as if I'm new to JavaScript,
and tell me how to test it.
```

**Prompt 4: check understanding**

```
Quiz me with three short questions about the code you just wrote. Wait
for my answers before telling me if I'm right.
```

**Prompt 5: review your own code**

```
I changed the timer colour myself so it turns red under 10 seconds.
Review my change: what works, what you'd improve, and why.
```

## Learning checklist

Tick each skill off when you can explain it to someone else without Claude's help.

- [ ] Ask Claude Code for a plan and change it before approving
- [ ] Commit with git, and undo a change you don't like
- [ ] Explain how index.html, styles.css and main.js work together
- [ ] Lay out a screen with CSS flexbox and CSS variables
- [ ] Respond to a button tap with a JavaScript event listener
- [ ] Describe the game's state object and how a turn changes it
- [ ] Load data from a JSON file
- [ ] Find a bug with the browser's developer tools
- [ ] Save and reload data with localStorage
- [ ] Put the game online with GitHub Pages

## Where we left off

Phases 0 to 14 are done, and the game is live: three play styles (2 to 6 teams, 3 to 6 players, or 1v1 for two), three levels, three ways to end the game (Everyone goes once is for Teams only), 278 prompts (120 easy, 88 medium, 70 hard), game commentary, games you can pause and resume, and a setup journey of What play style? › Who's playing? › How does the game end? › Pass.

Next: finish "Getting ready for the alpha" (the "Tell Pete" link), then have a playtest. Before the link is shared, Pete will settle the licensing. The current thinking, not yet decided, is to keep the app open source and the prompts proprietary, in a separate private repo. It covers everything since Phase 7, so use the Playtest questions above. Still open: editing prompts after playtests (in the private repo), and up to 8 players or teams.

The project is on GitHub at https://github.com/petegordon007/sound-charades. Run `git push` after merging a phase into `main`, so the online copy stays up to date. Pushing to `main` also updates the live game, through GitHub Pages.

Testing tip: for a quick game, choose 15 seconds per turn on How does the game end?, and First to 5 points or 1 turn each.
