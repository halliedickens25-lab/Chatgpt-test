# FELTBOUND — Edition 06

A phone-first pixel-art maze RPG about a living billiard ball rolling through a locked tournament hall while the Marker patrols the centre seam.

## Run

```sh
npm start
```

Open the preview URL (the local server listens on port `4176` and binds to `0.0.0.0`). No install or external service is required.

## Play

- Tap the large direction buttons, or swipe the table with one thumb.
- Desktop fallback: arrow keys or `WASD`.
- Reach the mint rack. Touching the coral Marker fouls the run; tap **TAKE THE BREAK** to retry.
- No sound is used or needed.

## Verify

```sh
npm test
```

All game rules are deterministic and live in `src/game.js`; rendering and input are in `src/main.js`.
