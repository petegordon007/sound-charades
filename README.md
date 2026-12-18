# Sound Charades

A pass-and-play party game for one phone. Make the sound of a secret
prompt, with no words and no miming, and get your team to guess it before
the timer runs out.

**Play it now: <https://petegordon007.github.io/sound-charades/>**

- 2 to 6 teams. A team can be just one person.
- Three levels: Easy (1 point), Medium (2) and Hard (3).
- Turns of 15, 30, 60 or 90 seconds.
- Play to a target score, or for a fixed number of rounds.

The game is for everyone, and the teams wear the colours of the Pride flag.

See [PLAN.md](PLAN.md) for the rules and the roadmap.

## Run it on your computer

The game is plain HTML, CSS and JavaScript, so there is nothing to install
or build. It does need a small local web server, because browsers don't
load JavaScript modules from a file opened directly.

With Python 3 installed, run this in the project folder:

```
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## License

Copyright (C) 2026 Rainbow Spider Ltd

This program is free software: you can redistribute it and/or modify it
under the terms of the GNU General Public License as published by the Free
Software Foundation, either version 3 of the License, or (at your option)
any later version.

This program is distributed in the hope that it will be useful, but WITHOUT
ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
FITNESS FOR A PARTICULAR PURPOSE. See the [GNU General Public
License](LICENSE) for more details.

The GPL covers everything in this repository, including the starter
prompts in `data/prompts.json`. Other prompt decks for this game are
separate works owned by Rainbow Spider Ltd, all rights reserved, and are
not part of this repository.

Ideas and bug reports are welcome. Please don't send code or prompts, as
they can't be accepted at the moment.

The fonts, Bricolage Grotesque and Inter, are loaded from Google Fonts and
have their own licenses.
