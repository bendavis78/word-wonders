# Word wonders

A browser word puzzle inspired by Wordscapes and Words of Wonders. Swipe across a wheel of letters to spell words that fill a crossword, set over illustrated scenes of six famous places. It has 36 levels, a daily puzzle, bonus words and hints.

Open `index.html` in a browser to play. There is no build step and nothing to install. Progress is saved in the browser's local storage.

## Files

- `index.html`: page and styles
- `game.js`: game logic
- `scenes.js`: the six SVG scenes, their colours and facts
- `levels.js`: generated puzzles, do not edit by hand
- `tools/build-levels.cjs`: generates `levels.js`

## Rebuilding the levels

Edit the word lists at the top of `tools/build-levels.cjs`, then:

```sh
mkdir -p words && cd words
curl -sSfO https://raw.githubusercontent.com/dolph/dictionary/master/enable1.txt
curl -sSfO https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_50k.txt
curl -sSf "$(npm view wordlist-english dist.tarball)" | tar xz
cd .. && node tools/build-levels.cjs "$PWD/words"
```

Word sources: ENABLE, FrequencyWords by Hermit Dave, and SCOWL through the `wordlist-english` package.
