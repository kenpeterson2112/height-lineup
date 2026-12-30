# Height lineup

A prototype sorting game. You get a line of face circles that share a name, drag them into order from shortest to tallest, and submit one guess. The faces shuffle into the right order, then silhouettes rise under them against a height chart, at true relative scale. "Height lineup" is a working title.

## Run it

Open `index.html` in a browser. There is no build step and nothing to install.

## Change the characters

Edit the `CAST` list near the top of the script in `index.html`. Each entry has:

- `name`: full name
- `short`: label on the line
- `inches`: height, which sets the correct order (ties count either way)
- `figure`: a key from `FIGURES`, the list just below
- `estimate`: `true` marks the height as an estimate in the reveal
- `note`: where the height comes from
- `photo`: optional image for the face circle, in place of the drawn one. This repo is public, so use only pictures you have the right to publish

The silhouettes of real people are traced from artwork made for this game. Fictional characters use original, generic figures by design: don't trace or imitate the real characters.

## Test

With [Playwright](https://playwright.dev) and its Chromium installed:

    node test/phone.js

It checks touch dragging, the move buttons, arrow keys, the reveal, true scale, scoring and replay at two phone sizes. Set `SHOTS=folder` to save screenshots.

## Still undecided

- One guess, or several tries with hints
- What goes in the face circles long term (drawn busts for now)
- Whether hats, hair and ears count toward height (for now hair and ears do, hats don't)
- Public, or just friends and family
- Who writes the daily puzzles
- How mug shot badges are earned
- The game's name

Not built yet: daily schedule, accounts, sharing, badges.
