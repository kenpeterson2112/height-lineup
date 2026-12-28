# Height lineup

A prototype sorting game. You get eight characters who share a name, put them in order from shortest to tallest, and submit one guess. The reveal lines them all up as silhouettes against a height chart, at true relative scale. "Height lineup" is a working title.

## Run it

Open `index.html` in a browser. There is no build step and nothing to install.

## Change the characters

Edit the `CAST` list near the top of the script in `index.html`. Each entry has:

- `name`: shown on the card
- `short`: label under the silhouette
- `inches`: height, which sets the correct order (ties count either way)
- `figure`: a key from `FIGURES`, the list just below
- `estimate`: `true` marks the height as an estimate in the reveal
- `note`: where the height comes from

The silhouettes are original, generic figures by design. Keep them that way: don't trace or imitate the real characters.

## Test

With [Playwright](https://playwright.dev) and its Chromium installed:

    node test/phone.js

It checks touch dragging, the arrows, scoring, true scale and replay at two phone sizes.

## Still undecided

- The last two Georges (Curious George and George Jetson are stand-ins)
- One guess, or several tries with hints
- Names only, or pictures too
- Whether hats, hair and ears count toward height (for now they do)
- Public, or just friends and family
- Who writes the daily puzzles
- How mug shot badges are earned
- The game's name

Not built yet: daily schedule, accounts, sharing, badges.
