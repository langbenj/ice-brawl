# Ice brawl: notes for Claude Code

Greybox prototype of a 3D skating brawler. Three.js r128 (vendored), plain HTML, CSS and JS, no build step or framework.

## Run and test
- Play: open `index.html`, or `python3 -m http.server`.
- Test: `python3 tests/playtest.py` (Playwright with Chromium). It drives a fake gamepad, checks every move, plays full matches with a bot and saves screenshots in `tests/shots`. An `ERR` line or `ESCAPE` means something broke. `python3 tests/kitten.py` checks Zoey's model, poses and damage and all skins (`BAD` or `ERR`); `kitten.py persian` and `kitten.py crochet` do the same for the other two models, so run all three after changing a pose. `python3 tests/film.py` plays the opening film, in parts at the same time (`film.py 2` runs one part). The three can run at the same time.

## Layout
Files in `js/` are plain scripts sharing one global scope, loaded in the order listed in `index.html`.
- `tuning.js`: sliders and defaults (`TUNE`, `T`), saved in localStorage
- `stats.js`: player stats (`STATS`, `ST`), a fixed points budget saved in localStorage. `withStats` turns them into the player's `K`; 5 in everything is neutral
- `scene.js`: renderer, lights, the grey rink
- `arenas.js`: the pit, and `ARENAS`
- `effects.js`: skate marks, ice chips, shock rings
- `fur.js`: shell fur (`growFur`): layers of strands drawn over a mesh in one instanced call
- `damage.js`: rips and stuffing on the kitten. `growDamage` adds one painted map to the body and fur shaders, so it works on every skin; each rip has a cotton tuft on a bone. `hurtSides` in `kitten.js` turns lost health into damage
- `claws.js`: the steel claw gloves from the intro, on both front paws by request, built from plain shapes on the hand joints so they fit every skin. Only a look: reach and damage are unchanged. `fur.js` leaves out the hair under them (`glove`); `tests/kitten.py` checks that they never reach the ice or the face
- `kitten.js`: the player's look. `catPose` gives joint angles for each state; `poseCat` applies them after `pose()`, springs the skirt, tail, wings and ears, and keeps the blades on the ice. `MODELS` has what differs between Zoey, crochet Zoey and the first kitten (contact points, paw frame, brightness), `CATS` lists the skins and the model each uses; `loadCat` loads a model once, `catSkin` switches. A new move needs a pose here as well as in `pose()`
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
- `rounds.js`: the slow-motion shots of the final hit and the banner, then the next opponents (`G.round`); rounds are `WAVES` in the code
- `finisher.js`: the blow in that slow-motion shot (`FIN`, one entry per kind of hit): wind-up (`coil` pose), strike, and the skate placed exactly on the other skater's body
- `menus.js`, `main.js`: menus and the button remapping popup; poses, camera, HUD, main loop

- `intro.js`: the opening film, live in the engine ("Watch intro" in the menu): actors, poses, panels 1 to 4 and the film's loop. `SHOTS` has one entry per panel of `docs/intro/storyboard-nub.png`, 24 in all. `loadActor` loads a character, `twin` copies one, `act3` poses it (`sit`, `lie` and `turn` for those not on their skates), `pawTo` puts a paw on a point. The kitten is the player's own model, lent without her claws (until the forge) and with a whole skirt (`tulle`, as her model's hem is ragged), and handed back by `endFilm`. `cutTo` resets everything, so any shot can be played alone; a new prop or light must be reset there
- `intro-shots.js`: panels 5 to 24 and `loadCast`. Shots with `away` are drawn in the second scene (`F.away`); `tv` ones also draw the arena for the television and the viewfinder (`F.snapshot`). `F.hurt` is her damage for a shot (kept small, as in the concept art), `F.warm` the light on the two coats alone, as blue night light turns orange fur grey
- `intro-places.js`: the family's living room, alley, desk, cave and shack. `intro-props.js`: cameras, crane, broadcast desk that breaks, signs, helmets, dizzy stars, roses
- `intro-look.js`: film-only finish to match the concept art, by request: glow, lens blur, colour grading (`LOOKS`, one entry per shot), beams of light, mist, hot claw tips. Steps down by itself on slow devices
- `hair.js`: real hair for the film only, by request: each hair is its own ribbon (`growHair`), gathered in tufts and lit as a hair; hairs in a rip or under the steel gloves are left out. Too heavy for the fights, which keep `fur.js`; the kitten swaps between the two in `filmCat`. Length by body part is `headCoat` in `intro.js`
- `intro-sets.js`: the film's stadium and arena, in their own scene; suggested cameras are in its header. `F.hang` moves the scoreboard for a shot

## The kitten's files
`assets/kitten.js` (model and fur mask), `assets/cat-*.js` (skins) and `assets/cat-damage.js` (where it rips, made by `damage.py`) are base64 in plain scripts so the game runs straight from disk. Don't edit them: they are made by `docs/characters/angel-kitten/model/tools/pack.py`. They load after the game starts; the blocky skater plays until then, or if they fail.
`assets/nub.js` (Nub, the kitten's partner), `assets/hockey.js` (one bear for the whole team) and `father`, `mother`, `cub`, `owl`, `guard`, `fox`, `walrus` and `wolf` (the film's other parts) are generated the same way, with the kitten's joint names, and load only when the film is played.

Zoey: `assets/zoey.js` (model, fur mask) and `assets/zoey-damage.js`. Made from Meshy's model (`docs/characters/zoey/model/meshy-original.glb`, kept out of git, copied to a work folder as `src.glb`) by `docs/characters/zoey/tools`: `mesh.py` (34,000 triangles, new texture layout; needs npm `meshoptimizer` and `watlas`), then `rig.py` (paint, seams, fur, joints, packing; `parts.py` says which part each point is), then `angel-kitten/model/tools/damage.py <assets> zoey`. Same joint names as the first kitten.

Crochet Zoey (`crochet` in `CATS` and `MODELS`), a second look by request: the same kitten in yarn, in the Cat menu. Built with Zoey's tools: `docs/characters/zoey-crochet/tools/look.py` (takes the yarn colours from `model/crochet.js`, which her viewer page also uses), then `mesh.py`, `rig.py <assets> crochet` and `damage.py <assets> crochet`; her own `parts.py` says which part each point is. She has no fur, only a few loose fibres (`yarn` in `fur.js`).

## Adding an arena
Add an entry to `ARENAS` with `bound` (push a skater back inside and report the wall normal), `posts`, `clamp` (a safe target for AI), `spot` (spawn points; an optional fifth value makes the skater wait in a tunnel, then skate in, see `enter` in `simulation.js`), a Three.js group and lighting. The menu picks it up. Some pit-only features check `ARk==='pit'`: board materials, intro shot, crowd, gates.

## Design decisions
- Hockey-style controls: left stick skates, right stick flick body checks. Tricks have their own buttons; LB is the Showstopper.
- The player is Zoey, by request: an orange tabby angel kitten who must read as a stuffed toy, not a real cat (short even plush pile, sewn seams down the head and behind the ears, button eyes). The first kitten and its seven coats stay in the Cat menu, and the opening film still uses it (`F.was` in `intro.js`).
- The first kitten is orange by default (`persian` in `CATS`, a short-haired ginger tabby); Orange, Calico and Persian (`tortie`) are painted after photos of real cats, by request; opponents are still blocky. The kitten is only a look: hits, speed and timing come from the plain body. Fur layers drop with distance and on slow devices (`furPace`).
- At random in plain skating, with nobody near, the kitten turns round and skates backwards for a second or three, often but not constantly, and stays backwards through changes of direction, by request (`backSkate` in `kitten.js`). Only the look turns; aim and hits don't.
- Damage shows on the kitten: rips with stuffing, a tattered skirt, a sewn patch on a leg (none on the wing, by request) and a hanging wing tip, after the five damage sheets. By request, cuts open straight away (never a stitched seam first), there is no plaster on the forehead and both ears stay up. The stuffing should read as pulled cotton with loose fibres and shaded folds, not white blobs: it sits down in the rip, strands of fur fall over its edge (never a clean cut-out round it), and it must never look like blood, by request: the shade round a rip stays faint and neutral (dark shade on orange fur turns rust red), with no reds or browns. The five sheets' worst state comes at a bit over half damage (`MID`); from there the holes keep growing and new tears keep opening, by request, rather than more stuffing from the same few.
- Damage is directional, by request: front, back, left and right each have their own level (`hitSide` and `hurtSides` in `kitten.js`, `sideLevels` in `damage.js`), from where each hit lands on the kitten as it is seen to face. A side that was never hit stays whole, with no stuffing at all, by request; each rip belongs to the side it faces (`side` map from `damage.py`). Damage from no one direction (moths) goes all round. A new rip is a `more(...)` line in `damage.py`. It follows health, so healing mends it. It must stay cute and cartoony, by request: nothing ever touches the eyes, nose or mouth.
- Opening film, by request: follows the storyboard with Nub. Only one hockey team, in black, is on screen; the other has not come out yet. No puck. Every character is a proper rendered model, never blocky; only the kitten and Nub need fur. She has no claws and no damage before the fight; the claws come with the forge. Everyone in the living room and the crowd shot is one of the eight side characters.
- No punch. Death spiral (X / J) grabs, swings and throws; flying camel (RB / Y key) is the long leaping kick. Takeoff speed decides a single, double or triple axel (`AXEL` in `combat.js`).
- Blocking never stops movement: it caps speed at `BLOCK` (`simulation.js`), and no attack can start while it is held.
- Difficulty, by request: opponents deal 0.75x damage (`dmg` in `KIND`), except with thrown items, which hit as hard as the player's (`hurt` in `combat.js`); the Bruiser has 100 health, the Boss 270, and the player gets 50 back after each round. Bots rated the earlier values too hard; round 3 is still harder than round 4. Not yet checked with people.
- Damage scales with speed. Moves that connect can cancel into a different move. Variety pleases the crowd (`please`, `G.mood`, never shown), and a pleased crowd throws gifts more often.
- The fight camera is high, never rolls, and moves on soft springs (`ease` in `main.js`): small zooms, slow tilts and swings of the angle. Jerky or constant zooming was tried and rejected. It has its own momentum (`slide`): on a sudden turn it keeps going briefly, then catches up. Steering is relative to the view (`camYaw`). To react to something, call `cine(strength, skater, seconds)` (`state.js`) for a moment worth zooming and panning to. Zoom grows much faster than strength, so a knockout goes in to about half distance while small hits barely move it, by request. The player's Showstopper opens on a slow-motion close-up facing the camera, then pulls back for the tricks (`C.su`). `camera()` in `main.js` always keeps the player in frame; the Camera action slider scales it. A thrown crowd item (`flown` in `items.js`) is followed with a slight zoom. The player always stays in frame; the item can briefly leave it on long throws, mostly on narrow phones. Arena art should be mostly ice, horizontal, with little crowd.
- The final hit, by request: when a hit ends a round or the match, for either side, the whole attack is shown in slow motion, wind-up, impact and carry-through: about a second of action in 3 s (`FINAL` in `rounds.js`). The wind-up is a replay: `remember` always records where every moving part was, and `replayOn` shows it over the real scene; from the impact (`HIT`) on it is the real fight, slowed. A new kind of moving object must be added to `snap` or it won't move in the replay. Three camera angles, then it pulls back out, the banner names the next round and the gates open; no opponent comes out before that. A Showstopper finishes before the gates open. By request the blow winds up visibly, the skate is seen to touch the other skater, and time is slowest right at that contact: fights count hits in a circle, so `finisher.js` poses the attacker again and moves the victim to where the blade ends, then `pickSide` stands the camera where nothing hides it. The pose holds briefly after the impact, then eases into the real fight (`holdFinish`), so nothing snaps. A new attack with limb contact needs a `FIN` entry; `tests/kitten.py` checks the contact. With no attacker near (drowning, moths) it shows the loser alone. Here the two fighters are framed, not always the player. Not in practice; with reduced motion, banner only.
- Little loose stuffing flies off on a hit, by request: one bit for each new rip, three at most. The stuffing on the kitten itself stays full.
- Crowds are tough looking stuffed animals, rowdy rather than cute.
- Flaming skates last 3 s (`FIRE`). Any piece of ice cut off from the rest falls, and the largest piece always stays. Water kills anyone at once, bosses included, except the player while the skates burn. Opponents avoid holes, so they must be knocked in. Cuts and holes stay for the whole match, and a later pair can finish an earlier cut; only a new match or arena gives fresh ice (`freeze`). Opponents leap over water in front of their gate (`leapIn`).
- Stars replaced the hype meter, by request. There are exactly 3 in a match, by request: on the ice at the start (`startStars`), never expiring, never added to. After a Showstopper they burst back across the arena (`burstStars`). Anyone holding all 3 can do the Showstopper, opponents included. Losing 10% of your health in one chain of hits spills all your stars nearby. Stars show under the name, above the health bar. A block softens an opponent's Showstopper and a timed block stops it. An opponent's is shorter, to keep matches winnable.
- Only thrown items are carried; everything else goes off on pickup, by request.
- Opponents use crowd items and fire boots too (`armed`, `fetch1` in `items.js`; the ring cutting is in `ai()`). Same rules for both sides, by request: same speed and damage, no wind-up warning, a clean hit disarms whoever takes it, and a timed block returns a throw (`guard` is the opponents' chance to do it).
- Opponents with fire boots (`cutIce` in `ice.js`), by request: if the player is close enough to be looped and locked in, they do that; otherwise they cut the biggest uneven ring they can, never a perfect circle.
- The dog fills about half the screen, comes in from off screen, and a timed block sends it after whoever called it. Moths nibble without staggering and can be outrun.
- Pit boards: steel 1.3x slam damage, rusty iron 1.15x, timber 1x, quilt 0.6x.

## Not verified
Real controller feel and rumble, frame rate on a real phone, and difficulty for human players.

## Ideas discussed, not built
- Arena shapes from the concept art in `docs/arenas`: figure eight, cross, hourglass, airship hull
- Something in the middle of the pit to slam people into
