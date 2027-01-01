# Ice brawl: notes for Claude Code

Greybox prototype of a 3D skating brawler. Three.js r128 (vendored), plain HTML, CSS and JS, no build step or framework.

## Run and test
- Play: open `index.html`, or `python3 -m http.server`.
- Test: `python3 tests/playtest.py` (Playwright with Chromium). It drives a fake gamepad, checks every move, plays full matches with a bot and saves screenshots in `tests/shots`. An `ERR` line or `ESCAPE` means something broke.

## Layout
Files in `js/` are plain scripts sharing one global scope, loaded in the order listed in `index.html`.
- `tuning.js`: sliders and defaults (`TUNE`, `T`), saved in localStorage
- `stats.js`: player stats (`STATS`, `ST`), a fixed points budget saved in localStorage. `withStats` turns them into the player's `K`; 5 in everything is neutral
- `scene.js`: renderer, lights, the grey rink
- `arenas.js`: the pit, and `ARENAS`
- `effects.js`: skate marks, ice chips, shock rings
- `skaters.js`: `KIND` stats, `WAVES`, block character builder
- `state.js`: `G` game state, sound, reset, spawning
- `combat.js`: damage, hype, `act()` for starting moves
- `showstopper.js`: the Showstopper's run of tricks (`SHOW`), one entry per trick; poses are in `pose()` in `main.js`
- `counter.js`: the three timed-block counters and their timing window
- `items.js`: things the crowd throws (`ITEMS`), pickup, and thrown items in flight
- `ice.js`: flaming skates, cutting the ice, falling slabs, water, and drowning. The floor is a grid (`cell`); `iceMat` in `scene.js` draws it. Any ice floor must use `iceMat`
- `simulation.js`: skating physics, move hits, boards, collisions, enemy AI
- `input.js`: keyboard, touch, gamepad. `BIND` holds the controller buttons, saved in localStorage; don't hardcode button numbers for moves
- `menus.js`, `main.js`: menus and the button remapping popup; poses, camera, HUD, main loop

## Adding an arena
Add an entry to `ARENAS` with `bound` (push a skater back inside and report the wall normal), `posts`, `clamp` (a safe target for AI), `spot` (spawn points; an optional fifth value makes the skater wait in a tunnel, then skate in, see `enter` in `simulation.js`), a Three.js group and lighting. The menu picks it up. Some pit-only features check `ARk==='pit'`: board materials, intro shot, crowd, gates.

## Design decisions
- Hockey-style controls: left stick skates, right stick flick body checks. Tricks have their own buttons; LB is the Showstopper.
- No punch. Death spiral (X / J) grabs, swings and throws; flying camel (RB / Y key) is the long leaping kick. Takeoff speed decides a single, double or triple axel (`AXEL` in `combat.js`).
- Blocking never stops movement: it caps speed at `BLOCK` (`simulation.js`), and no attack can start while it is held.
- Damage scales with speed. Moves that connect can cancel into a different move. Variety fills hype for the Showstopper.
- The fight camera is high, never rolls, and moves on soft springs (`ease` in `main.js`): small zooms, slow tilts and swings of the angle. Jerky or constant zooming was tried and rejected. It has its own momentum (`slide`): on a sudden turn it keeps going briefly, then catches up. Steering is relative to the view (`camYaw`). To react to something, call `cine(strength, skater, seconds)` (`state.js`) for a moment worth zooming and panning to. `camera()` in `main.js` always keeps the player in frame; the Camera action slider scales it. A thrown crowd item (`flown` in `items.js`) is followed with a slight zoom. The player always stays in frame; the item can briefly leave it on long throws, mostly on narrow phones. Arena art should be mostly ice, horizontal, with little crowd.
- Crowds are tough looking stuffed animals, rowdy rather than cute.
- Flaming skates start on pickup and last 3 s (`FIRE`). Any piece of ice cut off from the rest falls, and the largest piece always stays. Water kills anyone at once, bosses included, except the player while the skates burn. Opponents avoid holes, so they must be knocked in. Cuts and holes stay for the whole match, and a later pair can finish an earlier cut; only a new match or arena gives fresh ice (`freeze`). Opponents leap over water in front of their gate (`leapIn`).
- Pit boards: steel 1.3x slam damage, rusty iron 1.15x, timber 1x, quilt 0.6x.

## Not verified
Real controller feel and rumble, frame rate on a real phone, and difficulty for human players.

## Ideas discussed, not built
- Arena shapes from the concept art in `docs/arenas`: figure eight, cross, hourglass, airship hull
- Something in the middle of the pit to slam people into
