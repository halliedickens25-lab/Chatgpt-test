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
- From a diamond cushion, rolling into a rail banks two squares clockwise if both are open.
- **Free Cushion:** your first banked roll while the Marker is at either end of its lap makes it hold for one beat.
- **Third Rail:** once per run, a mid-lap bank with three open squares reaches the third square.
- **Short Rail:** once per run, a mid-lap bank with only one open square still reaches it.
- **Double Pocket:** entering the rack while the Marker is at a lap end gives a distinct finish.
- No sound is used or needed.

## Verify

```sh
npm test
```

All rules are deterministic: turn resolution is in `src/game.js`, the cushion rule is in `src/maze.js`, and the four authored nodes are in `src/edges.js`. The test suite exhaustively covers 92 finite rule combinations; rendering and input are in `src/main.js`.
