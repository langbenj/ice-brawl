# Ice brawl: notes for Claude Code

Greybox prototype of a 3D skating brawler. Three.js r128 (vendored), plain HTML, CSS and JS, no build step or framework.

## Run and test
- Play: open `index.html`, or `python3 -m http.server`.
- Test: `python3 tests/playtest.py` (Playwright with Chromium). It drives a fake gamepad, checks every move, plays full matches with a bot and saves screenshots in `tests/shots`. An `ERR` line or `ESCAPE` means something broke. `python3 tests/kitten.py` checks the kitten's model, poses and skins (`BAD` or `ERR`).

## Layout
Files in `js/` are plain scripts sharing one global scope, loaded in the order listed in `index.html`.
- `tuning.js`: sliders and defaults (`TUNE`, `T`), saved in localStorage
- `stats.js`: player stats (`STATS`, `ST`), a fixed points budget saved in localStorage. `withStats` turns them into the player's `K`; 5 in everything is neutral
- `scene.js`: renderer, lights, the grey rink
- `arenas.js`: the pit, and `ARENAS`
- `effects.js`: skate marks, ice chips, shock rings
- `fur.js`: shell fur (`growFur`): layers of strands drawn over a mesh in one instanced call
- `damage.js`: rips and stuffing on the kitten. `growDamage` adds one painted map to the body and fur shaders, so it works on every skin; each rip has a cotton tuft on a bone. `hurtSides` in `kitten.js` turns lost health into damage
- `kitten.js`: the player's look. `catPose` gives joint angles for each state; `poseCat` applies them after `pose()`, springs the skirt, tail, wings and ears, and keeps the blades on the ice. `CATS` lists the skins. A new move needs a pose here as well as in `pose()`
- `skaters.js`: `KIND` stats, `WAVES`, block character builder
- `state.js`: `G` game state, sound, reset, spawning
- `combat.js`: damage, `act()` for starting moves
- `showstopper.js`: the Showstopper's run of tricks (`SHOW`), one entry per trick; poses are in `pose()` in `main.js`
- `counter.js`: the three timed-block counters and their timing window
- `items.js`: things the crowd throws (`ITEMS`), pickup, and thrown items in flight
- `stars.js`: stars (pick up, spill, burst), and the shockwave from a double or triple axel
- `critters.js`: the giant dog called by the whistle (`DOG`), the moth swarms from the jar, loose stuffing (`fluff`)
- `ice.js`: flaming skates, cutting the ice, falling slabs, water, and drowning. The floor is a grid (`cell`); `iceMat` in `scene.js` draws it. Any ice floor must use `iceMat`
- `simulation.js`: skating physics, move hits, boards, collisions, enemy AI
- `input.js`: keyboard, touch, gamepad. `BIND` holds the controller buttons, saved in localStorage; don't hardcode button numbers for moves
- `menus.js`, `main.js`: menus and the button remapping popup; poses, camera, HUD, main loop

## The kitten's files
`assets/kitten.js` (model and fur mask), `assets/cat-*.js` (skins) and `assets/cat-damage.js` (where it rips, made by `damage.py`) are base64 in plain scripts so the game runs straight from disk. Don't edit them: they are made by `docs/characters/angel-kitten/model/tools/pack.py`. They load after the game starts; the blocky skater plays until then, or if they fail.

## Adding an arena
Add an entry to `ARENAS` with `bound` (push a skater back inside and report the wall normal), `posts`, `clamp` (a safe target for AI), `spot` (spawn points; an optional fifth value makes the skater wait in a tunnel, then skate in, see `enter` in `simulation.js`), a Three.js group and lighting. The menu picks it up. Some pit-only features check `ARk==='pit'`: board materials, intro shot, crowd, gates.

## Design decisions
- Hockey-style controls: left stick skates, right stick flick body checks. Tricks have their own buttons; LB is the Showstopper.
- The player is the angel kitten, orange by default (`persian` in `CATS`, a short-haired ginger tabby); Orange, Calico and Persian (`tortie`) are painted after photos of real cats, by request; opponents are still blocky. The kitten is only a look: hits, speed and timing come from the plain body. Fur layers drop with distance and on slow devices (`furPace`).
- At random in plain skating, with nobody near, the kitten turns round and skates backwards for a few seconds (`backSkate` in `kitten.js`). Only the look turns; aim and hits don't.
- Damage shows on the kitten: rips with stuffing, a tattered skirt, a sewn patch on a leg (none on the wing, by request) and a hanging wing tip, after the five damage sheets. By request, cuts open straight away (never a stitched seam first), there is no plaster on the forehead and both ears stay up. The stuffing should read as pulled cotton with loose fibres and shaded folds, not white blobs: it sits down in the rip, strands of fur fall over its edge (never a clean cut-out round it), and it must never look like blood, by request: the shade round a rip stays faint and neutral (dark shade on orange fur turns rust red), with no reds or browns. The five sheets' worst state comes at a bit over half damage (`MID`); from there the holes keep growing and new tears keep opening, by request, rather than more stuffing from the same few.
- Damage is directional, by request: front, back, left and right each have their own level (`hitSide` and `hurtSides` in `kitten.js`, `sideLevels` in `damage.js`), from where each hit lands on the kitten as it is seen to face. A side that was never hit stays whole, with no stuffing at all, by request; each rip belongs to the side it faces (`side` map from `damage.py`). Damage from no one direction (moths) goes all round. A new rip is a `more(...)` line in `damage.py`. It follows health, so healing mends it. It must stay cute and cartoony, by request: nothing ever touches the eyes, nose or mouth.
- No punch. Death spiral (X / J) grabs, swings and throws; flying camel (RB / Y key) is the long leaping kick. Takeoff speed decides a single, double or triple axel (`AXEL` in `combat.js`).
- Blocking never stops movement: it caps speed at `BLOCK` (`simulation.js`), and no attack can start while it is held.
- Damage scales with speed. Moves that connect can cancel into a different move. Variety pleases the crowd (`please`, `G.mood`, never shown), and a pleased crowd throws gifts more often.
- The fight camera is high, never rolls, and moves on soft springs (`ease` in `main.js`): small zooms, slow tilts and swings of the angle. Jerky or constant zooming was tried and rejected. It has its own momentum (`slide`): on a sudden turn it keeps going briefly, then catches up. Steering is relative to the view (`camYaw`). To react to something, call `cine(strength, skater, seconds)` (`state.js`) for a moment worth zooming and panning to. Zoom grows much faster than strength, so a knockout goes in to about half distance while small hits barely move it, by request. The player's Showstopper opens on a slow-motion close-up facing the camera, then pulls back for the tricks (`C.su`). `camera()` in `main.js` always keeps the player in frame; the Camera action slider scales it. A thrown crowd item (`flown` in `items.js`) is followed with a slight zoom. The player always stays in frame; the item can briefly leave it on long throws, mostly on narrow phones. Arena art should be mostly ice, horizontal, with little crowd.
- Crowds are tough looking stuffed animals, rowdy rather than cute.
- Flaming skates last 3 s (`FIRE`). Any piece of ice cut off from the rest falls, and the largest piece always stays. Water kills anyone at once, bosses included, except the player while the skates burn. Opponents avoid holes, so they must be knocked in. Cuts and holes stay for the whole match, and a later pair can finish an earlier cut; only a new match or arena gives fresh ice (`freeze`). Opponents leap over water in front of their gate (`leapIn`).
- Stars replaced the hype meter, by request. There are exactly 3 in a match, by request: on the ice at the start (`startStars`), never expiring, never added to. After a Showstopper they burst back across the arena (`burstStars`). Anyone holding all 3 can do the Showstopper, opponents included. Losing 10% of your health in one chain of hits spills all your stars nearby. Stars show under the name, above the health bar. A block softens an opponent's Showstopper and a timed block stops it. An opponent's is shorter, to keep matches winnable.
- Only thrown items are carried; everything else goes off on pickup, by request.
- Opponents use crowd items and fire boots too (`armed`, `fetch1` in `items.js`; the ring cutting is in `ai()`). Same rules for both sides, by request: same speed and damage, no wind-up warning, a clean hit disarms whoever takes it, and a timed block returns a throw (`guard` is the opponents' chance to do it).
- The dog fills about half the screen, comes in from off screen, and a timed block sends it after whoever called it. Moths nibble without staggering and can be outrun.
- Pit boards: steel 1.3x slam damage, rusty iron 1.15x, timber 1x, quilt 0.6x.

## Not verified
Real controller feel and rumble, frame rate on a real phone, and difficulty for human players.

## Ideas discussed, not built
- Arena shapes from the concept art in `docs/arenas`: figure eight, cross, hourglass, airship hull
- Something in the middle of the pit to slam people into
