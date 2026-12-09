# Blackline — playtest notes for Josh

What to run, what to look at, what only eyes can judge, and what is known
to be wrong. The routine updates this with every Block C, D and E job;
the date at the top of each section is the last time it changed. The
checks named in backticks are AUTO checks (`F4` then `Y`, or `npm run
suite`) - they hold the mechanics; you hold the rest.

## Run it

**Play it at https://papasauce11.github.io/blackline/** — the working branch, rebuilt on
every push the routine makes (H2, 2026-09-27), so it is always the last
green commit. Send that link to anyone; it needs a desktop browser with
WebGL2 and a keyboard and mouse. The rest of this section is for running
it from this PC:

```bash
npx serve -l 5173 .
```

Open `http://localhost:5173`. That is the **playtest build**: no debug
keys, no overlay, no assertions. Add **`?debug=1`** for the F3 overlay and
the F4 test panel (or turn on *debug tooling* in the settings menu);
`?seed=12345` replays a match - the same seed is the same patrol order and
the same shots. **`?map=yard`** opens the second map (D1, 2026-09-17), or
click the *map* row on the main menu, which reloads the page on the next
map and keeps the seed. The menu names the map you are on; the briefing
names it after the sites. The yard is **blocked out** (D2, 2026-09-17):
a ring of one-high containers round a 60 x 42 working yard with a gate
north and south and a container laid across each as an arch, three bays
(A and B either side of the lane from the gate, C across the south),
stacks one to three high, pallets, a skip, a flatbed trailer, a
gatehouse. A container is 2.9m: a jump and a grab from the ground, and
the second tier needs the first. Every one-high top connects to every
other - along the rows, up a stack and down again, over the arches - so
once you are up you can cross the whole yard without touching the
ground, and the Warden can never follow. **Night** (D4, 2026-09-18):
four floodlights on masts over the sites and the gate, a fifth under
the walkway, and dark between the stacks; the walkway is up (D3); the
Warden patrols it on a 21-node graph and defends every bay (D5).
The settings menu has the difficulty (easy / medium /
hard), the match length (best of 5 or 11), the round briefing on or off,
mouse sensitivity and volume. Controls, gadget slots and the climbing
rules are in `README.md`.

The AUTO suite, from the F4 panel: **Y** runs everything (about seven
minutes on this PC's software GL; seconds on a GPU), **U** the regression
set. `npm run suite` is the same thing headless, **on both maps** since
D6 (2026-09-19): the page is loaded once per map, the suite run twice on
each, and every map the registry lists is in the gate the day it is
added. Both are green at every commit; if one is red in your tab, the F3
overlay's *gl context lost* row says whether the GPU was taken away
mid-run. On the yard, Y runs only the checks that are not about the
substation's geometry (23 are, and the banner counts them as *not for
this map*); every one of the rest is green there. **U runs the whole
regression set on both maps** since D7 (2026-09-19): 29 checks on
each, none of them the other map's - the five that named the plant's
walls, ducts and rooms are still in Y on the plant, and the set holds
what they held by searching whatever map it is on (a body driven into
every solid from every site and spawn, every declared route driven to
its landing, the brightest site and the darkest ground, cover found
among the solids). **One number only your tab can give:** the queue
asked for the regression set to run in under 20 seconds; headless it
is about a minute on the plant and half that on the yard, all of it
software GL. On each map, in the console with `?debug=1`:
`console.time('U'); await BLACKLINE.debugTools.runRegressionSet();
console.timeEnd('U')` - if a GPU tab is under 20s the bar is met, and if
not, say so under D6 in `QUEUE.md`.

**`npm run shot`** (F6, 2026-09-20) writes PNGs of both figures side by
side from five eyes - front, side, three-quarter, 8m and 25m - to
`shots/`, one map or every map, without opening the game. It is how the
routine looks at what it built; if a figure note below says "the pixels
say" and you want to see the same frame, that is the command. **`npm run
shot -- --pose all`** (F7, 2026-09-20) does the same for a pose: the
Shade driven into each state (walk, sprint, crouch, slide, rise, fall,
landing, vault, mantle, grab, hang, pullup) and the Warden aiming, one
PNG each, `--pose vault,aim` or `--pose vault --pose aim` for a few (H58).

**`npm run bench`** (H11, 2026-10-07) is the one that needed you until now.
Everything else here is measured headless on software GL, which draws a frame
in about 400ms and so cannot say anything about a frame budget; this opens a
**real Chrome on this PC's GPU** (the window placed off the desktop, so it only
takes focus for a second), runs the frame-budget checks on both maps at all
three quality levels, prints the numbers and writes them to
`bench/<date>.json`. About two minutes. It refuses to run if `npm run suite` is
still going — a frame timed beside a sustained all-core load is a reading about
a busy machine — and it refuses to run at all if the browser comes up on a
software rasteriser, because that would be the gate's number wearing the word
bench. `--quality medium` or `--map yard` narrows it; `--onscreen` puts the
window where you can watch it.

## What to look at

Newest first. Each item says what the checks already prove and what is
left for you.

### The volume you saved is the volume the game starts at (H142, 2026-12-01)

Open Settings, pull **master volume** well down - say a third of the way - and
reload the page. Before this job the slider came back showing a third (H7 has
persisted that number since October) and the game played at **0.7**, the design
gain, until you touched the slider again. Every session started loud, and the
only way to get your own level back was to move a control that already said it
was there.

The master now comes up at whatever the slider was left at, because the graph is
built from the mixer's own target rather than from the design gain. The same
rule the slider has always followed also applies at startup: if the window is
blurred and **mute while unfocused** is on, a graph built in that moment comes
up silent and the level arrives when you click back in, instead of the page
shouting once before the mute catches up.

`the-mixer-sets-each-bus-through-the-graph-and-a-blur-mutes-the-master` now
builds a second audio graph in the page, after writing a saved level of 0.31,
and reads the master off the node: 0.31 when the window is present, 0 when it is
away and muting, and 0.31 again with the mute turned off. Reading it off a fresh
graph is the whole point - the page's own graph was built before any setting was
written, so it cannot answer the question.

**What is left for you:** whether 0.7 is still the right *default* for a new
install. Nothing is wrong with it as a number, and it is what every session has
played at until now, so it has never been heard against anything else. An
offline render is deliberately unaffected either way: a rendered sound is held
against what Section 14 describes, not against where you left a slider.

### A controller works (L1, 2026-11-29)

Plug in a standard pad (Xbox layout; most others in XInput mode), click the
page so it has focus, and press any button - the browser does not show a pad
until it is touched. Then click to lock the mouse as usual: **the look is still
behind pointer lock**, so a pad-only start is not here yet. There is **no aim
assist** (Section 20.34): the right stick turns the camera and nothing else.
Unplugging mid-game lets go of everything it held.

| Pad | Shade | Warden |
|---|---|---|
| Left stick | walk (a half push walks slower) | walk |
| Right stick | look | look |
| A | jump | |
| B | crouch | |
| Left stick click | sprint | sprint |
| X | interact (hold to plant) | reload |
| Y | night vision | torch |
| Left bumper | x-ray | |
| Right trigger | melee | fire |
| Left trigger | | aim down sights |
| D-pad up / right / down / left | gadgets 1 / 2 / 3 / 4 | gadgets 1 / 2 / 3 / 4 |
| Start | pause | pause |

`a-synthetic-pad-climbs-and-plants-through-the-real-input-path` drives a climb
and a plant from a synthetic pad, and holds the deadzone and curve to their
formula, the hot-plug, the look rate and that the frame polls the pad. What it
cannot hold is how any of it feels. **What is left for you**, all of it in
`CONFIG.pad` and all first guesses that are yours to tune (D84):

- **The dead spot** (`deadzone` 0.15): does a resting stick drift the camera or
  the body, and does a deliberate nudge do nothing before it does something?
- **How fast a full right-stick turn is** (`lookYawRate` 3.2 rad/s, about half
  a turn in a second; `lookPitchRate` 2.2) and whether the curve (`lookCurve`
  2: fine near the middle, quick at the rim) lets you place the view precisely.
- **Walking slower on a half push** (`moveCurve` 1, linear): is half a stick
  half the pace, and is that what you want from a stealth game?
- The trigger point (`triggerThreshold` 0.5) for fire and aim.

Menus still need the keyboard and mouse until L3, the briefing is dismissed by
a key or a click and not a pad button, and the on-screen prompts still show
keys until L2. Rebinding the pad and a stick-sensitivity setting are L4.

### The sprint widens the lens (J9, 2026-11-24)

Sprint in a straight line, as the Shade and then as the Warden, and watch the
edges of the screen rather than the middle. The lens opens by **4 degrees** over
a **quarter second** and gives them back over another quarter when you stop -
that is your own answer to D90 ("not much"), against the 8 degrees the
recommendation asked for. It eases in and out rather than snapping, and it comes
back to exactly where it started, so a sprint should read as speed and never as
a lurch.

It is off while the Warden has his sights up, and it fades out as he raises them
rather than fighting the aim. It has its own switch in the menu under **look**,
*sprint fov kick*, on by default.

`the-sprint-kick-widens-the-lens-by-four-degrees-and-gives-it-back` holds the
size, the ease, the give-back, the 60Hz/30Hz agreement and the switch, so the
numbers are not what needs your eyes.

**What is left for you:** whether 4 degrees is enough to feel at all - it is
deliberately subtle and may be invisible in motion - and whether a quarter
second is the right length, or whether the lens should open faster than it
closes. Feel it on the live site.

### The maps have a sound, and so does the floor (I1, I2, 2026-11-22)

Turn the sound up. The plant hums - a transformer under everything, a drip
now and then, the ventilation breathing - and the yard has wind that gusts,
a ship's horn far off and the odd clank. Both get louder as the room gets
bigger: quiet in the offices, full in the turbine hall or out on the yard.
No music, as you asked.

Your footsteps now sound like what you stand on: a dull thud on concrete, a
ring on metal (the plant's painted gantries, the yard's containers), a splash
on the yard's wet ground. **Metal carries:** walking on it, the Warden hears
you from 6m instead of 4, so a gantry is a place to crouch.

**What to listen for.** Whether the bed is too loud or too busy under play,
whether the hum gets tiresome, and whether metal steps make the gantries feel
dangerous in a good way or just annoying. Each is one number.

### A hit lands on the body now (J7, 2026-11-22)

When the Warden is knifed or caught by a frag, his head and arms jerk away
from where it came from and settle in a quarter of a second. Tase him and he
rocks back before he sags into the stun, where before he just snapped to the
slumped pose. The Shade flinches the same way in third person when a round
hits her. Nothing moves the camera - a screen shake is a separate question
(J2), still yours.

**What the checks prove.** A real knife hit and a real taser shot on both
maps, the head and arms read off the drawn body within three frames and back
to nothing by half a second; the camera held to a billionth of a metre through
her flinch.

**What is left for you.** The size is a guess: 0.18 radians at his head is
about ten degrees. **What to look for:** whether a knife hit reads as a hit
or as a twitch, and whether the stagger is too theatrical. Say "bigger",
"smaller" or "fine" and it is one number each.

### The Warden stops walking off the deck (K14, 2026-11-20)

Send the Warden across the plant’s west deck to the stairs and it used to
walk 24 metres along the deck edge, drift ten centimetres, and fall into the
hall. It was not a bug in the walking. The map is divided into little squares
the Warden is allowed to stand on, and a square counted as standable if *any
sliver* of its footprint was over real floor - so the row of squares right
along the void’s rim counted, and they were the shortest way round. The body
really could stand on them. It just could not stay on them.

Routes are now planned over squares whose **centre** has floor under it, and
only fall back to the old set if there is no such route at all - so no walk
the Warden could take before has been taken away from it.

**What the checks prove.** The exact walk that failed, driven every run on the
plant: 1813 frames over 177 route points, the lowest the feet ever got on the
deck 6.00m against the deck’s 6m, arrived. And the old soak alongside it: 4200
steps of a real match, never once off its ground.

**What is left for you.** Nothing is wrong that I can see, but the routes the
Warden takes around the plant have all shifted a little inboard, away from
edges. **What to look for:** whether it now hugs the middle of walkways in a
way that reads as timid, or walks a longer way round than you would. If it
does, that is a tuning question and worth saying - the margin is a number.

### A crouch lowers your eye a little (J18, 2026-11-29)

Crouch (hold Ctrl) and stand again, in third person, on both maps. Your view
should sink about **0.18m** - a hand's width, most of the horizon kept - and
ease down smoothly, then ease back up on release, with **no jump up first**
(J16 fixed that pop; before J18 the eye did not move at all). Say if 0.18 is
too little or too much: `camera.crouchDrop` is the one number (D107).
`the-camera-settles-onto-a-crouch-without-popping-up-first` holds it.

### The camera no longer has a blind spot beside you (J10, 2026-11-20)

In third person the camera checks for walls twice - once from your centre,
once from over your shoulder. The shoulder check started from a point up to
0.45m out to the side, and when you ran along a wall closer than that, the
starting point was **inside the wall** - where the test it uses reports
nothing at all. So beside a wall, half the camera’s eyes were shut. It never
showed as the camera going through a wall, because a second, cruder test
caught it every time; it showed as the camera being yanked in by that cruder
test instead of easing.

The shoulder point now steps back in until it is in open air, and the final
check is re-run at the shoulder the camera actually ends up at rather than the
one it guessed at.

**What the checks prove.** The run along the fence, 1820 frames at seven
distances on each shoulder: the start point was inside the wall on **576** of
them, and on **572** the rays saw nothing and the crude test was all there was.
The camera never entered the world on any frame. And the eight poses J1
measured read exactly as they did before - nothing in the open changed.

**What is left for you.** Run along a long wall in third person, on either
shoulder, and say whether the camera now slides rather than snapping. That is
the part no check can judge.
### The alarm camera has a picture now (M5, 2026-11-19)

Play the **Warden**, place your camera (gadget 3) on a wall, and look at the
top-left of your HUD: a small panel, bordered and labelled **CAM**, showing
what the lens sees, live. Walk away from it and watch the panel rather than
the room - that is the point of it. Then have the Shade taser the camera: the
panel goes near-black and the label reads **CAM - NO SIGNAL**, and the game
stops rendering it rather than drawing you a black rectangle every frame.

What the checks already prove: that the panel carries a real picture (its
brightness spreads 61.6 of 255 on the plant and 72.8 on the yard, against a
floor of 6), that it goes dark and **stops** when the camera dies, that the
Shade never sees the panel at all, that it costs 81 draw calls of a 203-call
frame on the plant and 88 of 172 on the yard, and - the one that matters most -
that the one camera the game owns is **exactly** where it was after a frame
that drew the feed, and after one whose render deliberately threw mid-borrow.
There is only ever one camera in this game and the feed borrows it.

**What the feed means.** The feed is on the Warden's HUD for a *human* Warden to watch, and
spotting the Shade on it is that player's own job. The AI never reads the feed: the AI Warden finds
the Shade exactly as it did before the feed existed, by its own eyes, its ears and the camera's
proximity trip. (M6, 2026-11-20.)

**What is left for you**, and all of it is look rather than rule: whether the
panel is in the right corner, the right size (22% of the width) and opaque
rather than translucent; whether 70 degrees is the right field of view for a
wall camera; and whether a feed makes the Warden's job better or just busier.
Those numbers are marked PROVISIONAL and are yours to overrule. **Note the
spec said this was forbidden** - Section 9.2 read "renders no live camera
feed" - and amendment 20.36 withdraws that line, because you asked for the
feed by name in D50 and Section 19 already admitted it.

### The camera stops going through walls (J1, 2026-11-19)

Play the **Shade** in third person and back yourself into a wall, a fence, a
door frame, a pipe - then look up and down while you are pressed against it.
The camera should pull in and keep a little air behind it, and never show you
the inside of the world.

It used to. Pressed flat to a wall the camera sat **0.21m inside it**, because
the rule that stops the camera coming closer than 0.55m to your body won
against the rule that keeps it out of geometry. Now the boom sweeps with five
rays instead of one (twice - once down the middle, once from where your
shoulder offset actually puts the camera), and then the camera's own volume is
box-tested and pulled in until it is genuinely clear.

What the checks prove: over 720 frames of backing into a face at eight
different yaws and pitches, the camera is never inside a collision box and
never has less than its own radius of air - worst reading 0.220m against a
0.215m bar. The box test is what saves it on 233 of those frames.

**What is left for you, and it is a real question**: when you are pressed
*flat* against a wall the camera now sits about 0.24m from the centre of your
body, which is **inside your own body**. Backfaces may simply cull and the
Shade vanish, or you may find yourself looking at the inside of her chest. No
check can judge that - the body is not world geometry - so please jam yourself
into a corner and tell me what you see. It is queued as J11 and the fix, if it
needs one, is to fade or hide the body at that range.

### The Warden gives up, and is quicker the second time (K5, 2026-11-04)

Break line of sight and hide. The Warden sweeps the hiding spots and the tops
near where it last saw you, and it used to do that for fifteen seconds on
every difficulty, then walk off in silence. Now its patience is its
difficulty's: **easy gives up after 10 seconds, medium after 15 - the number
it always had - and hard after 22.** Set hard and hide somewhere obvious: you
should feel it staying too long.

Then let it find you a second time. **Every search it gives up makes the next
one easier to trigger**: the suspicion it needs drops to 70% of the base each
time, down to a floor of 40%. So the second time you clip a sightline it
should come looking off far less than the first.

What the checks prove: the three timers to within two frames, that the sweep
had not merely run out of places to look, and that the same accumulator leaves
a fresh Warden patrolling and sends a Warden that has given up once to
investigate (`the-warden-gives-up-sooner-on-easy-and-re-alerts-faster-the-second-time`).
What is left for you is whether **hard's 22 seconds is oppressive or correct** -
it is nearly half again medium's, and it is the number to disagree with - and
whether the compounding needs to **reset** on anything: today only a new round
clears it, so a Warden you have shaken three times is still carrying all three
at the ten-minute mark. D85 in `DECISIONS.md` says what the alternatives were.

**It also barks when it gives up** - `ai:bark`, `kind: 'giveUp'` - but nothing
voices it yet, so you will not hear anything. N2 is that job.

### Medium and hard now part at close range (K6, 2026-11-03)

Set difficulty to **medium**, then **hard**, and let the Warden see you from
about eight metres on either map with nowhere to go. Up close the two presets
used to kill in the same time - both put every round on you at that range, so
the aim cone could not tell them apart, and the clock said 0.49s for each. Each
preset now spends a **beat getting the gun onto you** before its first round:
**hard spends none** (it should still read like a machine, exactly as before -
its time did not move by a hundredth), medium spends 0.16s and easy 0.42s.

What the checks prove: the kill time falls from easy to medium to hard at 8m
and 16m on both maps, and by at least most of the beat config claims
(`each-difficulty-is-quicker-to-see-you-and-quicker-to-kill-you`). What is left
for you is whether **medium's extra 0.17s reads as a fair fight or as a Warden
that hesitates** - that is the number to disagree with, and D80 in
`DECISIONS.md` says what the alternatives were. Easy at eight metres is now a
little over a second, which is a long time to be shot at and survive; say if
that is too generous.

### Seven tests were each downloading the whole codebase to read it (H96, 2026-10-19)

**Nothing in the game changed. The test suite stopped doing the same job
fifteen times.**

A lot of the checks work by reading the game's own source: *which modules
actually ran, and what does each one say* — that is how the 600-line ceiling,
the two bans the spec carries, and half a dozen censuses decide what they are
about. Each of them was asking the browser for the list and then downloading
all 193 files for itself. Fifteen modules doing it, fourteen places in the
code, the same four lines copied over and over.

**It was never slow** — the browser serves the second and third copy out of
its own cache, which is the honest reason nobody caught it. What it cost was
fifteen places to get the filter subtly wrong in, and about a third of the
request log the suite keeps for exactly this purpose, filled with re-reads of
files already in hand.

One module owns it now. The check that polices the request log went from
declaring **seven** readers to **three**, and it holds a new rule: nothing
else may read a source file for itself. The break test put one of them back
and the check named it.

**Nothing is left for you on this one.**

### Four of the tests were telling a reader the wrong thing about their own evidence (H95, 2026-10-19)

**Nothing in the game changed. Five sentences did.**

The suite reads its own source in two different ways, and which one a check
used decides what its complaint means. One way takes the comments *and* the
quoted strings out, and is the right reader for *does this file make this
call*. The other takes only the comments out and keeps the strings, and is
the right reader for *does this file mention this id, this URL parameter,
this wording* — things that **are** strings.

Four checks reported a problem saying the evidence was *"in code"* when they
had used the second reader. That is not pedantry: it is the sentence a human
reads at 2am. Told a hard-coded id is in `bench.mjs`'s code, you go and read
the code; the check had actually found it in a quoted string, and you do not
find what it found. The fifth place that says *"in code"* really does read
code, and its sentence is unchanged — it is the control.

**The fix is that the phrase now belongs to the reader.** There is one file
that owns both ways of reading, and it now owns both phrases too; a check
asks it for the words rather than typing them, and a new clause has to pick
one. A test holds that nobody types either phrase by hand again, and says in
its own header what that does *not* buy: it cannot tell you the right phrase
was picked, only that picking it is now one import away from picking the
reader.

**Nothing is left for you on this one.**

### The settings page is in four groups now, and it fits your window (H22, 2026-10-19)

**Nothing you can do changed. Fourteen rows got four headings and two
columns.** Settings is now **look** (both sensitivities, both fields of view,
head-bob, invert Y, post-processing, quality), **audio** (master volume),
**match** (match length, difficulty, round briefing) and **system** (debug
tooling, reset to defaults). Every row does exactly what it did; the arrow
keys walk them top to bottom, group by group, and skip the headings — and the
page is the same 900px-wide card the Controls page has been since H20.

**It had outgrown a 720p window and nobody had said so**, because nothing was
measuring it: the flat list is **919px** tall at 1280x720, so the last two or
three rows were below the fold on a laptop. Grouped and two abreast it is
**532px**. The Controls page came down too, 642px to **627px**, because the
two pages now share one stylesheet rule and the browser balances the columns
rather than a grid giving each row the height of its tallest cell.

`every-main-menu-row-is-reachable-and-actionable-from-the-keyboard` gained
the settings half of what H20 gave the controls page: the rows drawn under
the headings are exactly the ones the table names, in that order, the ring
walks them in that same order, and **both** pages are now held under 720px
with their heights in the line it prints.

**What is left for you:** whether these are the four groups you would have
picked — `invert Y` under *look* rather than beside the sensitivities is the
one I went back and forth on — and whether two columns reads as tidy or as
wide. Both are one line in `SETTINGS_GROUPS` and `menucss.js`.

### A setting stored out of range is pulled back to the nearest end, and the rest is kept (H21, 2026-10-19)

**Nothing you can do in the menu changed. A hand-edited setting can no longer
break the camera.**

Both mouse sensitivities, both fields of view and master volume each have a
range — the one their slider already draws (sensitivity 0.0004 to 0.008, field
of view 60 to 100, volume 0 to 1). If the stored record holds a number outside
it, the game now loads the **nearer end** and keeps every other setting
exactly as it was, instead of loading a broken value or throwing the record
away. A value that is not a finite number is ignored, as a wrong type always
was.

**To see it:** play for a second so the game has written its settings, then
run this in the browser's console:

```js
const r = JSON.parse(localStorage['blackline.settings.v1']);
r.values.fovShade = 500;
r.values.masterVolume = 9;
localStorage['blackline.settings.v1'] = JSON.stringify(r);
```

Reload. Settings should show the Shade's field of view at 100 and volume at
its maximum, and everything else — difficulty, match length, the briefing —
where you had left it.

`bounded-settings-load-clamped-and-keep-the-rest` holds it: every bounded key
is a setting with two ends in order and a default between them, then a record
with all five past their ends loads each at its nearer end, keeps the eleven
other settings (two moved off their defaults so a reset could not pass for
keeping them) and reports five clamped.

**What is left for you:** nothing to judge. Clamping instead of resetting was
the job's own call — one bad value costs that value, not the record — so say
so if you would rather a bad record started you from the defaults.

### The controls page is in four groups, and it fits a 720p window (H20, 2026-10-19)

**Nothing you can do changed. Seventeen rows got four headings and two
columns.** Settings → **Controls** is now **move** (forward, back, left,
right, jump, crouch, sprint), **fight** (fire, aim down sights, reload,
interact, melee), **gadgets** (the four slots) and **system** (pause), two
groups abreast on a 900px card. Every row, every rebind and the keyboard ring
work as before: the arrow keys walk the rows in the order they always did and
pass over the headings.

**It had outgrown a small window and nothing was measuring it.** The flat list
is **911px** tall at 1280x720, so the bottom rows were under the fold on a
laptop; grouped and two abreast the card is **642px**, measured in the suite
and in the pane, with no scroll. (H22 brought it to 627px when the settings
page shared its stylesheet rule.)

`every-main-menu-row-is-reachable-and-actionable-from-the-keyboard` gained two
clauses: every action is under exactly one heading, in the map's order — an
action added without a heading is red rather than a row the page silently
drops — and every page in its `FITS` list is no taller than 720px, with the
height in the line it prints.

**What is left for you:** open Controls in a window about 720px tall and see
whether everything is visible without scrolling and whether these are the
groups you would have drawn. `interact` sits under fight because plant and
defuse are the round's own verbs; it is one line in `BINDING_GROUPS` to move.

### Every round is recorded, and a recording plays back to the same end (H13, 2026-10-19)

**New for you: replays. Pause → Save replay writes the round so far as a small
file; drop a file on the page, or open `?replay=<path>`, and the game plays it
back.**

- **Record one.** Play a minute of either map, press Esc and pick **Save
  replay**. The browser saves `blackline-<map>-seed<seed>-r<round>.json` and
  the pause page says *saved … drop it on the page to watch it*.
- **Watch it.** Drag that file onto the game window. The round plays itself —
  the same map (a replay of the other map reloads the page onto it first and
  then plays), the same seed, your keys and your look direction as you gave
  them. Move the mouse while it plays: nothing should move, the playback owns
  the aim.
- **The two that ship.** `?replay=tests/replays/plant.json` and
  `?replay=tests/replays/yard.json`, 960 steps each against the live Warden.
  The hosted build serves the repository, so the same paths should work there.

**What to look for:** the game stops where the recording ended and the pause
page comes up; with the console open you will see `[REPLAY] playing …` at the
start and `[REPLAY] ended at its recorded end state` at the end. A line saying
it **differs from its recording** is a finding — send the file. There is no
on-screen banner and no scrub bar; that was out of the job's scope, and
whether you want one is yours to say.

**One honest limit:** the death camera's guard runs on the wall clock (spec
Section 8.3), so a round in which the Shade dies can end differently when
watched live than in the suite. The two shipped recordings do not hit it; a
recording of your own death that differs at the very end is that limit and not
necessarily a bug.

`every-shipped-replay-replays-to-its-recorded-end` proves three things,
because a matching end alone can prove nothing: both bodies, the health, the
Warden's state, the score and the random-number count end where the recording
did; the playback's own journal equals the file's events; and **the same file
with its first key press taken out ends somewhere else**, so the end is about
the input. It runs on both maps after the rest of the suite in the same page,
which is the determinism question asked the hard way. Re-recording a replay on
purpose is a command in `HANDOFF.md`'s index entry for H13 and has to be said
in the job that does it — a replay re-recorded whenever it goes red asserts
nothing.

### A key you rebind is still rebound after a reload (H19, 2026-10-19)

**This closes the gap the rebinding entry below (H8) said was open.** Settings
→ Controls, click a row, press a key, reload: the row shows the key you chose
and the game uses it. A row's own **reset** puts that action's shipped keys
back, and that is kept too. It is a second record, `blackline.bindings.v1`,
beside the settings one (H7) — so the settings page's *reset to defaults* does
**not** touch it; each row's own reset is how a rebind is undone.

**To see it:** rebind jump to `J`, reload, and climb a ledge with `J`; Space
should no longer jump. Then reset that row and reload again — Space is back.

A record from another build is read with the settings rule: an action this
build does not have, or codes that are not a list of names, loses **that row**
and keeps the rest. To try it, after a rebind run this in the console:

```js
const r = JSON.parse(localStorage['blackline.bindings.v1']);
r.bindings.teleport = ['KeyZ'];
r.bindings.crouch = 5;
localStorage['blackline.bindings.v1'] = JSON.stringify(r);
```

Reload: your rebind stays, crouch is at its default, and the Controls page
reads normally.

`a-rebind-survives-a-reload-and-a-dead-action-drops-alone` does exactly that
and drives a climb on the rebound key through the input layer. One thing it
cost: the two H8 checks rebind through the page, so once a rebind is saved
they would have written **your** store and put back only the live map — an F4
run in the pane would have left your next reload with jump on `J`. Both now
put back the live map **and** the stored record in their `finally`.

**What is left for you:** nothing new to judge. If you run the F4 suite in a
tab you also play in and find a key rebound afterwards, that is a bug in the
restore, and worth a line.

### npm run notes writes release notes from the progress log (H16, 2026-10-19)

**New for you, at the terminal: `npm run notes` rebuilds `RELEASES.md` whole
from git.** A release is the span between two tags, and its notes are the
`PROGRESS.md` entries that span added — every `## ` heading the later end has
and the earlier lacks, each with its first sentence (a phase entry's status
line and sub-headings are skipped for the first paragraph that says something;
a sentence over 300 characters is cut at a word). The top section is
everything since the last tag, which is what your next merge ships.

Both ends are read from **commits, never the working tree**, so an entry is a
release note once it is committed and not before, and the file you committed
is always one commit behind the moment it was written; rerunning it is the
remedy. It says not to edit it by hand. First run: **177 unreleased entries
since `phase-04`** (2026-07-27) and a section for each of the four tags before
it, 215 lines.

**What is left for you:** run it before you tag and read the top section as a
friend would. It lists every progress entry with its first sentence,
test-suite jobs among the game ones, so tell me whether it is the release note
you would send or whether you want it cut to the player-facing jobs only. Tag
when you merge and the next run's top section starts from that tag.

### The pause menu restarts the round, restarts the match, changes map and quits — and asks first (H15, 2026-10-19)

**New for you, on the pause page (Esc mid-round): Restart round, Restart match
and Change map,** beside Resume, Settings, Copy report, Save replay and Main
menu.

- **Restart round** is the same round number and score on **the seed the match
  was opened with**, so a restarted round is the round it was — the Warden
  patrols the same order — and the briefing comes up again, as it does on
  every route into a round.
- **Restart match** is round 1, nil–nil, with the briefing.
- **Change map** ends the match and takes you to the main menu with the ring
  on another map's card; Enter there switches (a map change reloads the page,
  as it always has). It is not a second map picker — the cards are the way to
  pick a map (D55), and H18 would remove a second one.
- **Each of those and Main menu asks first while a round is live** — *Restart
  the round?*, *Restart the match?*, *Leave for another map?*, *Quit to the
  main menu?* — and the first row of the question is **No**, so the Enter that
  opened it, or a stray one, loses nothing; Esc from it resumes. In free roam,
  or on a round that is already decided, there is nothing to lose and they go
  straight through.

**What to look for:** that the question is asked exactly when you would lose
something and never when you would not (try free roam, and the end-of-round
screen); that a restarted round is the round you were in; and whether the
order of the buttons on the pause page is the order you reach for them in.

`the-pause-menu-restarts-changes-map-and-quits-and-asks-first-mid-round`
drives every button for real: round 2 at 1–0 refused once with No, then
restarted to round 2 at 1–0 with its clock at zero; restart match is round 1
at nil–nil with the briefing up; change map puts the ring on the other map's
card from either map; quit is the main page unpaused; free roam restarts
without asking.

### If the game throws, it stops and says so instead of freezing on a still frame (H14, 2026-10-19)

**New for you: a Something broke page. You should never see it; if you do, it
is the most useful thing a friend can send you.**

Before, a throw inside a frame killed the loop *after* it had already asked
for the next frame, so the same error went to the console sixty times a second
over a picture that never moved again. Now the loop stops, the match pauses
and the page names **the error, where it came from (frame, window or promise)
and the seed**, with three buttons: *Copy report* (the H12 report, which now
carries `crashes: N` and a line per crash), *Try to continue* (the loop
restarts and you land on the pause page, from which Resume and Main menu are
yours) and *Reload the page*. A second throw while the page is up is counted
in the report, not a second halt.

**To see it without breaking anything:** with a match running, open the
console and run:

```js
window.dispatchEvent(new ErrorEvent('error', { error: new Error('a test crash') }));
```

The page should come up over the match naming that error, with *window* as
where it came from and the seed beside it. Press Try to continue and you
should be on the pause page with the game still runnable.

**What to look for:** that the page is readable, that *Copy report* in it
fills the box, and that *Try to continue* gets you back to a game that still
moves. The boot's own *failed to start* panel in `index.html` still owns a
throw that happens before the game exists; this page takes over once there is
a game to stop.

`a-throw-inside-a-step-stops-the-match-and-the-crash-page-says-so` throws for
real — the Shade's step is replaced by one that throws and a frame is run
through the loop's guard — and drives the other two routes with real events.
It logs as a console *warning*, deliberately, so the gate's console-error
count is not a count of this check's own probes.

### The pause menu can copy a bug report for you to paste into a message (H12, 2026-10-19)

**New for you: Pause (Esc) → Copy report.** One block of plain text appears in
a box under the buttons and is also put on the clipboard if the browser lets
the page — it does on the hosted https page and on localhost, and does not on
a plain-http address, which is why the text is shown as well. The line above
the box says which: *copied — paste it into a message*, or *select the text
below and copy it*.

It holds: the build (commit and date — the footer's stamp from H3), the URL,
the map, **the seed** (`?map=` and `?seed=` on that URL replay the match: the
same patrol order, the same shots), the match mode, role and round, the
assertion failures, the crashes (H14), the browser, your current settings,
**the last 30 seconds of keys** (`+KeyW` is W going down, `-KeyW` coming up,
each with its simulation second) and **the last 20 console lines**, each cut
at 200 characters. It is short — 855 characters and 13 lines on a fresh plant
in the check — and carries no account or personal data beyond the URL, your
browser's own name and your settings.

**What to look for:** paste one into a message to yourself and read it as a
stranger who has never seen the game. Can you tell the build, the map, the
seed and what they were pressing? Is there something you would ask a friend
for first that is not in it? H3's note asked whether the build stamp should
also be on the pause overlay; the report carries it either way.

`copy-report-on-the-pause-menu-says-the-build-the-match-and-the-last-thirty-seconds`
presses the button and reads exactly the box a player copying by hand would.
The console tap that fills the log is switched off under automation (a wrapper
is the top frame of every line it passes on, and the gate's own console list
would name it for all of them); in your DevTools the wrapper shows as the
source of a line — add `bugreport.js` to DevTools' ignore list and the real
caller comes back.

### The audio-device check has a pass mark for how long the sound card can go unfed in one stretch (H92, 2026-10-19)

**Nothing in the game changed.** The test that watches the sound card used to
print how long the card had gone unfed as a reading, with no pass mark on it.
Now **one stretch of more than 60 seconds** with the card unfed is red.

Why 60: the worst healthy stretch on record is **2.2 seconds** (the line is 27
times above it), and every fault we simulate — a card that died, one that
stopped halfway, a one-buffer card — runs **252 to 815 seconds** (4 to 14
times over the line). And it cannot invent a red: a stretch is bounded by two
readings of one monotonic clock, so a blind spot can only make it shorter,
never longer. It is a floor on the truth, not a guess at it.

It is checked both ways every run — 59 seconds stays green, a healthy run with
its worst stretch raised to 61 goes red — and moving the line to 900 turns all
five fault rows red by name. D74's refusal of a pass mark on the *fed* pair
stands; this is a different quantity. The test report's vocabulary for a timed
reading gained a fifth word, *span*, for an interval that brackets no draw and
is a lower bound by construction.

**Nothing is left for you on this one.**

### The sound-card test's rulebook moved into its own file (H93, 2026-10-19)

**Nothing in the game changed.** `audiodevice.js` was at 597 of the 600-line
guideline and the next job (H92) had to add to it. The readers and constants
that say what the sound card's numbers *mean* — the window and sample floors,
the line between concentrated and spread out, the case tables — moved verbatim
into `deviceclock.js` (271 lines, importing nothing, registering nothing); the
original is **346** now. Every argument moved with its number.

The three readers answer identically — their case tables run inside the device
check every suite, and it is green on both maps — and the count of files
within 50 lines of the ceiling went from **eleven to ten**. Taken ahead of H92
on purpose, so the new floor landed beside the readers rather than past 600.

**Nothing is left for you on this one.**

### A line in the test report that was being cut off now has to fit, or it is red (H91, 2026-10-19)

**Nothing in the game changed.** The suite's report keeps 400 characters of
each check's detail line and cuts the rest without an ellipsis. The census of
which bodies' poses are held was **461** characters even after its list of
names was taken out of it, so its last readings — the Warden's chest and the 8
m hood — were past the cut again, as they had been before H60 first found it.

The fix is that **a census's list of names is a second field**: it goes uncut
into the file the jobs read their numbers from, and the detail line is left
for the measurements. The seven censuses carry a flag, and the runner makes
one red if it passes with a line over 400 — the pose census is **385** now,
and two others sit close under the budget, so the next sentence added to
either is red instead of silently cut.

**Nothing is left for you on this one.**

### Four tests that try every move on a map now agree on what a refused move means (H90, 2026-10-19)

**Nothing in the game changed.** Four tests drive the Shade through each of
her moves on each map. H59 set one rule for a move the map genuinely cannot do
— it is declared, or it is red — and two of the four still answered it their
own way, in the safe direction: a move declared as impossible would have
stayed red anyway.

That could not be seen while the declaration lists are empty, so the job was
the break as much as the change. With `vault` declared on the plant: struck,
**all four red**; refused, **none**; refused and undeclared, **all four red**;
declaration taken out again, all four green. The proof also found a second
instance — a state nobody reached was being called stale, when unreached and
closed are different things.

**Nothing is left for you on this one.**

### The pixel floors are also checked with the Warden in the pose the pinned seed never photographs (H89, 2026-10-19)

**Nothing in the game changed.** Since H81 every photograph of the settled
scene opens one patrol circuit, which made twelve checks a better instrument
and a blind one: the minority poses (17 in 400 circuits on the plant, 37 on
the yard) stopped being looked at at all.

`the-pixel-floors-hold-at-a-settle-pose-the-pinned-seed-never-photographs`
takes the largest non-dominant pose from the census every run — never a seed
written down — and re-runs the post's bloom, the key light's wall and the
yard's pools at it: **seed 36 on the plant** (the Warden 0.37 m off its
spawn), **seed 4 on the yard** (on its spawn, facing 130 degrees the other
way). Every floor held, with the **same readings** as at the dominant pose, so
those floors are about the Shade and the scene and not about where the Warden
stands. On its first run it found a check in its list that quiesces nothing
and so could not be moved — it came out of the list instead of reporting a
pass.

**Nothing is left for you on this one.**

### Every place the tests take an absolute value was counted, and one hid a left turn from a right turn (H88, 2026-10-19)

**Nothing in the game changed.** H81 lost a job to a test that grouped by an
absolute turn, so this counted every place the test code does it: **213**
absolute values in `src/tests/` — 181 plain bounds, 13 helpers whose callers
are bounds, 19 read one by one. Two of the nineteen compare two magnitudes
inside one case on purpose and say why.

**One** compared across cases on an absolute value: the settle census held two
seeds that drew the same first patrol node to one settle by the size of their
turn, so a Warden that turned 1.13 radians left and one that turned 1.13 right
agreed. That turn is signed now, and
`a-reading-grouped-or-compared-across-cases-keeps-its-sign` holds the two
places that group or compare across cases by name — putting the absolute value
back turns it red, naming the line.

**Nothing is left for you on this one.**

### Each place the tests count the game's dice now says what the dice feed (H87, 2026-10-19)

**Nothing in the game changed.** The census of who draws from the simulation's
shared random stream compared bare method names per file, so the ragdoll's
three *unit* spins were three identical rows, and a reorder or a fourth spin
was a change it could not see.

Each of the **23** declared draws now names what it feeds — `_pauseTimer`,
`recoilYaw`, `slot.vx` and so on, read off its own line — and
`the-simulations-stream-is-drawn-from-only-by-a-decision` compares them as
pairs and says which draw is extra or missing by name. Adding a fourth spin to
the effects reds it as *draws unit->spinW that this census does not declare*.

**Nothing is left for you on this one.**

### A budget on how often a test may spend the game's dice beside a live Warden (H86, 2026-10-19)

**Nothing in the game changed.** H77 counted what every check draws from the
simulation's stream under a live Warden and left the reading without a rule.
Measured over a full run of each map: ordinary checks draw **1 to 9** values
(the worst ever seen is 10), and the five gunfight checks draw **71 to
19,513** — because for them the draw is the subject.

So a check that draws more than **25** under a live Warden without saying why
is red. The count is the runner's, written after the check's own result, so a
check cannot clear itself; the five gunfight checks carry their reason where
they are registered. The line is 2.5 times above the ordinary trickle and 2.8
times under the lightest declared check.

**Nothing is left for you on this one.**

### A test was printing a negative number of route segments, and the number belonged to another route (H85, 2026-10-18)

**Nothing in the game changed.**
`the-last-leg-to-every-legal-plant-is-planned-and-short` drove a route, then
reset the match to write its report line — and the Warden that reset plans its
own patrol route from the clock. The line subtracted one route's index from
the *other* route's length, which is how a green check came to print *tails in
-1 segments*.

The route is copied the moment it is built and the tail counted by the loop
that walks it, so the count cannot go negative by construction. Read twice a
map: **3 segments of 6 points on the plant, 3 of 9 on the yard**, the same
both runs — so the sampled route needs no seed, it never moved.

**Nothing is left for you on this one.**

### The overnight build's prompt now knows what to do when the machine is busy (H49, 2026-10-18)

**Nothing in the game changed, and nothing in the repository: the file is the
scheduled task's own prompt, which lives outside it.** The suite runner exits
0 when it is clean, 1 when a check is red, 2 when it crashed and 3 when
another runner is still alive. The prompt had one sentence for all of them.

It is now a four-line table. **1** is the only code that writes a broken-base
note. **2** is read first: a browser-launch message earns one re-gate before
any verdict (H80 showed it is Chrome failing to come up, not the base) and a
page crash is recorded at once. **3** means the base is fine and the machine
is busy: the run finds the stray suite's process, confirms it really is the
suite, ends it and gates again — and never passes the flag that lets a gate
run beside another runner.

**What is left for you:** nothing to try. No check can hold a file outside the
repo, so the done-when was the prompt's text read back. If you ever find a
morning that recorded a broken base after a code 3, the prompt has drifted.

### The weekly audit says how old the last real-GPU benchmark is (H37, 2026-10-18)

**Nothing in the game changed. The weekly audit's report gained a line.** It
gives the date of the newest `bench/<date>.json` (the file is named in UTC, so
the audit puts a local time beside it), the commit it was taken at, the GPU,
how many readings it holds, **how many commits ago** that was, and whether any
check that only the bench can run has no reading. It recommends `npm run
bench` when the file is over 7 days or 30 commits old or a check is missing —
never red, and never a job (D69).

Dry run against this repo: **2026-10-09**, a GTX 1060, 12 readings, **91
commits behind**, nothing missing — so the first audit to run it recommends a
bench on the commit count alone.

**What is left for you:** that recommendation is yours to act on. `npm run
bench` takes about two minutes on this PC's GPU, the window is placed off the
desktop, and it refuses to run while a suite is running.

### A test that was one step from failing on a coin flip now counts from a known place (H84, 2026-10-18)

**Nothing in the game changed. Two tests changed how they measure the walk.**

Both figures' legs swing by the ground they cover, not by the clock — that is
the thing worth having, and two tests check it by walking down a lane and
counting how often the left leg passes the vertical. They wanted **two or
more**, and they were reading **two or three** depending on the run, because
90 frames of walking covers 2.19 strides and where it starts inside a stride
was left over from whatever the rest of the suite had done first.

**So the count was one away from failing**, and nobody had found out which way
it would fall on a given morning. The Shade's sprint was the same thing from
the other side: three crossings nine times out of ten and two once.

**The fix is to start counting at a crossing.** Walk until the leg passes the
vertical once — which pins where in the stride the measurement begins, whatever
came before — and count from there. Measured at ten different starting phases
on both maps: every reading is now **two crossings, at exactly 2.00m and 4.00m**
for the Warden and the same to the centimetre for the Shade. And the test now
asserts something stronger than "two or more": the number of crossings must
equal the number of strides in the ground covered, which is the claim the
test's name makes and which only holds if the swing really is by the ground.

**One thing worth knowing**, because it nearly fooled the check on the check:
driving the leg off the clock instead of the ground **passed**, because the
Warden happens to walk at almost exactly the speed at which those two are the
same number. The break that works moves the quantity, not the formula.

**Nothing for you to do.**

### Every test that puts a body somewhere now says what keeps it there (H83, 2026-10-18)

**Two tests changed what they check. Nothing in the game changed.**

A test that wants to photograph something puts a body on a chosen spot first.
The problem found three times now — once in the plant rules, once in the defuse
rules, and last week in the death camera — is that the test then measures the
body **wherever it ended up**: the camera follows it, so the picture looks right
whether the body stayed on the spot or wandered off, and the test passes either
way. Each time, somebody found it by hand.

**So this is the count.** There are 186 of these placements in the suite, in 115
test-and-body pairs across 42 files, and most of them cannot have the problem:
87 never look at the body again, 6 draw no frame between putting it down and
looking, 9 are driving that body on purpose, and 2 are a Warden in a round with
no AI in it, which cannot move. **Three of them turn out to do something better
than checking** — they put the position back on the body every single step, so
it cannot drift, and nothing in the record had said so.

**That leaves eight, and two of them were real.** The outline test and the
dim-with-the-meter test both stand the Shade at a lit site because they need the
light, and both take their camera from the body — the exact shape of last week's
death-camera bug. They now check she is still on the spot, to a millionth of a
metre, which the measurement says is exactly what she is: zero drift at every
step count on both maps. The other six are fine for reasons that are now written
down beside them: four compare two live positions to each other, so a body that
moved moves both halves, and two are measuring a body that is *meant* to move —
one is being hit by a grenade and one is being killed.

**Nothing for you to do.**

### A note in the test code was arguing from a number that was about something else (H82, 2026-10-18)

**Nothing in the game changed.**

Fourteen of the suite's tests step the game forward a few frames and then
photograph it. Each of them has to account for where the Warden is while that
picture is taken, and the note at the top of the file that keeps score of them
argued the death camera's case with a measurement about a *different*
situation: how long a Warden stands still at the very start of a round before
it begins to walk — four frames on the plant, seventeen on the yard.

**That number does not apply to any test that puts the Warden somewhere
itself.** A Warden on its starting mark has a corner to turn before it has
anywhere to go, and that turn is the four and the seventeen. A Warden picked up
mid-patrol and set down on a chosen spot has already turned, so it starts
walking on the very first frame — 13.5cm by the sixth, the same on both maps.
The old note read as though the yard had seventeen frames of slack. It had
none, and the note was wrong in the one direction that would have let somebody
relax about it.

**The note now says which number is about what, and the suite sorts the
fourteen into the two kinds itself**: four of them put the Warden on a spot of
their own (the death camera's killer, both figures at 25m, the Warden's chest
in the breath census, the Warden aiming down the sights) and ten leave it where
their own round opened. All four are declared by name, so the next test that
moves a Warden has to say so rather than quietly borrow a margin that was
never about it.

**Nothing for you to do.**

### The tests for the climb key moved into their own file, and the suite now notices that shape by itself (H70, 2026-10-18)

**Nothing in the game changed, and no test changed what it drives.**

One test file had reached 599 lines of a 600 limit. It is the file that proves
the mechanical half of the movement checks you walk through by hand - sprint
into a wall and stop clean, slide into a vent, survive an eight-metre fall - and
the two tests that had pushed it to the line were about something else entirely:
**the climb key**. One proves a climb only ever happens when Space is pressed
and never as a side effect of walking into a wall; the other proves a *tap*
grabs the lip and hangs while a *hold* carries on over.

Those two are `src/tests/climbpress.js` now, and the two helpers that walk the
Shade up to a ledge and press the key for her went with them - because seven
other test files borrow those helpers and **none of the three tests left behind
used them at all**. That is the real reason for the cut: the file was holding
machinery for other people's tests.

**The suite now notices this shape on its own.** The check that counts the suite
(it makes sure every test file's tests are actually registered) gained a clause:
a file that holds tests may not hand out a helper none of **its own** tests use
without saying so in a declared list. There are exactly two of those today and
both are fine, listed with the reason. It is not a ban - it is the difference
between a decision and a surprise, because every one of the eight splits this
project has done was found by a file hitting its line limit rather than by
anyone noticing the shape first.

**Two tempting rules were measured and refused.** A tighter line limit for files
that have been split once is a number nobody has argued - that is **D77**, and
it is yours to decide. And "only one place presses the climb key" turns out to
be false: fifteen test files press Space, most of them for good reasons.

**What is left for you: nothing.** The suite's own report now says ten files are
within fifty lines of the limit, and names a different leader -
`audiodevice.js` at 597, which is the next job on that thread.

### A test file was two thirds explanation, and the explanation moved to what it explains (H69, 2026-10-18)

**Nothing in the game changed, and no test changed what it measures.**

One of the suite's bigger tests - the one that proves every check reading a
position off the *drawn* body knows how far behind the real body it is - had
grown to 593 lines of a 600 limit, and almost none of that was test code. It was
the argument: a hundred lines at the top of the file explaining measurements
taken by five earlier jobs, sitting a long way from the things they were about.

Those paragraphs now live beside what they explain. The two about mechanisms sit
directly above the patterns that *are* those mechanisms, so anybody who finds
the pattern finds the measurement with it. The two about one module each sit in
that module's row of the table, where a reader of the row will look. The file is
**548** lines instead of 593, and the suite's own report now says **eleven**
files are within fifty lines of the limit where it said twelve.

**The test's reading is identical**, compared character for character against
the run before the change rather than looked at - which is the only thing that
makes a move like this safe to do.

**One new rule is held, and two were deliberately not.** The rule: every pattern
in the table file must name the job that measured it, in the comment above it -
so an argument cannot drift away from its subject again without a failed run. I
also measured and dropped two ideas: a "no sentence appears in both files" check
(it catches nothing - the duplication was paraphrase, not copying) and a tighter
line limit for files that have been split once (a number nobody has argued, and
this project's rule is to report those rather than fail on them).

**What is left for you: nothing.**

### One of the test suite's two readers was going by the other one's name, in four places (H68, 2026-10-18)

**Nothing in the game changed.**

A lot of the tests prove things by reading the project's own source code - "this
module really does make this call", "the bench really does ask for nine
samples". There are **two ways** to read source for that, and the difference
matters:

- **as code**: comments *and* quoted text taken out, for "does this module make
  this call", because a call inside a string is not a call;
- **with the comments out only**: quoted text left in, for the clauses whose
  evidence *is* quoted text - a web address, a command-line flag, the exact
  wording of an error.

A reader cannot tell you which of the two it is, so the project's rule is that
the **name** says it: the strong one is called `code`, the weak one
`uncommented`. Four places were breaking that rule - the weak reader, called
`code`. Three of them were not even using the shared reader: they had their own
private copy of it, pasted in, which is why the sweep that was meant to end the
copies (two jobs ago) had not seen them.

**Nothing was reading the wrong thing** - every one of those clauses wanted the
weak reader and got it. What was wrong is what the code says to the next person
to touch it: a clause reading `code(...)` looks like a clause about code, so
anybody adding one beside it would write it in the wrong register, and the
reviewer would agree with them.

**Fixed, and held.** The private copies are gone, the four names say which
reader they are, and a new test,
`only-sourcetext-owns-the-two-source-readers-and-no-name-claims-the-wrong-one`,
fails if a module grows a copy of either reader or binds one to a name claiming
the other. It also fails if its own patterns go blind, because it counts how
many it finds and holds a floor.

**What is left for you: nothing.** This is housekeeping inside the test suite.
One side note that might amuse: the strong reader cannot read its own
definition - it strips quoted text, and its own definition is a pattern *about*
quoted text, so it erases itself. The new test had to ask the weak reader
instead.

### Three quarters of every test run was invisible to the tests (H67, 2026-10-17)

**Nothing in the game changed.**

Browsers keep a list of every file a page asked for, and this project leans on
it hard: six tests read that list to find out **which code actually ran**,
rather than trusting the list of imports at the top of each file. One of them
checks that the game never talks to any server but the one Three.js comes
from - which is the test that would catch a stray tracker or a leaked API call.

**The list has a default size of 250 entries and nobody had raised it.** The
test that reads it had started reporting *"250 requests"*, which looked like a
count and was actually the ceiling. Measured properly, one test run of one map
asks for **991 files** - so **741 of them, three quarters, were falling off the
end of the list unseen**, and had been for some time. The historical figure
written down in the project notes was 47.

**Nothing had actually broken**, and the reason is worth knowing: the game's own
code loads first and sits at the *front* of the list, so the five tests that
only want "which modules ran" were reading intact data by luck of ordering. The
one that was really affected is the network check, because its whole job is to
see **every** request, and it could not see the last 741.

**Fixed, and fixed so it cannot come back quietly.** The page now asks for a
list of 16,384 entries before it loads a single file, and it listens for the
browser's "the list is full" event. A new test,
`the-resource-timing-buffer-has-room-for-every-request-the-page-makes`, fails if
that event ever fires, if the page stops asking for a bigger list, or if a sixth
test starts reading the list without being declared. So the next time this line
is crossed it is a failed run and not another silence.

**What is left for you: nothing.** This is about the tests being able to see
what they are testing. One side effect you might notice in a test report: the
network check now prints about a thousand requests where it used to print 250,
and that number will wobble run to run, because it is a running total.

### The sound-card pass mark turns out to be writable, and the obvious version of it does not work (H66, 2026-10-17)

**Nothing in the game changed.**

This is the fourth job on one thread, and the first one with good news in it.
The suite measures how much of a test run your sound card was actually being
fed for - on this PC, 52% to 75%, which sounds alarming and is not - and the
obvious next step was always to turn that into a pass mark, so a run with a
genuinely dead sound card would fail. Two jobs refused to write it. This one
was sent to write it, and found that the version everyone had in mind is the
wrong one.

**The test that settled it.** The suite already carries eight worked examples
of what a sound card reading looks like: this PC healthy, this PC twice as
busy, a card that died halfway, a card fed for a single buffer, a dead one, and
so on. The proposed pass mark - *fail when the card was fed for less than 45%
of the run **and** the time it lost came in one lump* - was put to all eight
before anything was written. It gets seven right and **misses a card that
died**, because that case happens to read the same 57% a healthy run reads, and
57% is above the 45% line, so the rule never fires. That is exactly the case
the whole thread exists to catch.

**What does work is simpler.** *Fail when the card is known to have gone
quiet for more than about a minute without a break.* No percentage in it at
all. That answers all eight examples correctly, and the margins are
comfortable rather than borderline: the longest single quiet stretch ever
recorded on this PC is **2.2 seconds**, so a one-minute line sits **27 times**
above the worst thing this machine has ever done, and every faulty example is
six to fourteen times past it.

**And the thing that had been treated as the obstacle points the other way.**
The suite only gets to look at the card when a test draws a frame, so there are
multi-minute stretches of a run it never watches - and the blind spot is as
long as the whole loss, which looked like a reason not to trust the number. It
is the opposite. The quiet stretch the suite reports is one it has **proved**,
so a bigger blind spot can only make that number *smaller*, never bigger. A
pass mark on it could miss a fault; it cannot invent one. And a fault that
happens entirely inside a blind spot is still caught, because the marks either
side of the gap pin it. What the blind spot costs is knowing **when** the card
went quiet, never **whether** it did.

**So this job measured, wrote the readings down, and queued the pass mark**
rather than writing a rule of the wrong shape in the last hour of a session.
Every run now prints what its blind spot is worth, and
`the-audio-device-keeps-its-clock-and-journals-the-states-it-enters` carries
the two worked examples built out of this morning's own numbers. Four
deliberate breaks proved each new line does its job.

**What is left for you: the same one thing.** Play with the sound on for a few
minutes and say if it ever cuts out, crackles, or goes quiet and comes back -
and if it does, roughly how long for. A blink is this PC being busy; a second
or more of silence is something new. Your PC will not be running a test suite
while you play, so it should be better off than any number above.

### The sound-card log was being read one test too early (H65, 2026-10-17)

**Nothing in the game changed.**

The suite keeps a log of your sound card's own clock, a mark per drawn frame,
and it is read near the end of a run so that the log covers as much of the run
as possible. The heaviest test in the suite draws **210 frames in a row** - the
densest block of marks anywhere in it, and the only block dense enough to tell
a stalled sound card from a merely busy machine - and it was running **after**
the log got read.

**The two were one line apart and in the wrong order.** Worse, the list of
imports at the top of that file says the opposite of what the file does, which
is where half an hour went the last time somebody looked. The two lines are
swapped now, and `the-device-journal-is-read-after-the-frames-that-feed-it`
holds the order so it cannot drift back the next time an import moves.

**What it bought is in the numbers**, which is why the job existed: the log now gets **401 marks a run on the plant and 396 on the yard**, against 191 and 186 before - **exactly 210 more**, on both maps and in both runs of each, which is the frame count that one test draws. The longest blind spell did *not* shrink, and that is worth knowing too: those 210 frames arrive in one dense burst, and the longest stretch with no mark in it is the quiet *between* bursts, which runs to minutes because nothing draws a frame unless a test asks for one.

**Nothing for you to do.** This matters only for the long-running question of
whether this machine's sound card is being starved or going away — the error
that has shown up in a few of the test logs. The wider the window and the
denser the marks in it, the better the chance that question gets a real answer
rather than another guess.

### Five tests print a total and a breakdown, and one of them did not add up (H60, 2026-10-17)

**Nothing in the game changed.**

Some of the tests are *censuses*: instead of checking one thing, they go
through every other test in the suite, sort them into groups, and report the
tally. One of them has been ending every run with a sentence like *"15 pose a
body: 2 held at the worst phase, 4 measured, 6 out of reach"* — fifteen, and
then a breakdown of twelve.

**Nothing was actually wrong.** The fifteen counted every test the tree was
found to pose a body in; the twelve counted the ones the table describes, and
the other three are the census files themselves, excluded three lines further
up for a good reason. But the line invited you to do one subtraction with it
and got it wrong, which is the second time this project has met that shape: a
total counted over one set and its parts over another.

**The line says where the others went now**, and more to the point the
arithmetic is checked rather than written: the groups have to add up to the set
they describe, and any group name the census does not count is a failure rather
than a number quietly missing from a sum. The other four censuses were read for
the same fault. One prints a total and the three groups over the same set and
now holds the sum. One prints two groups over its set and holds the sum. One
sorts its subjects four ways, prints three, and holds the fourth empty by its
own rule — so its sentence has always added up, and it now says so. One prints
a total and a named part of it, which is honest arithmetic and needed nothing.

**Nothing for you to do.** This is the suite grading its own reports: the point
of a census is that somebody later trusts its number without re-counting, so a
number that cannot be added up is worse than no number.

### The tests now say which of their numbers wander, and two of them should not (H79, 2026-10-16)

**Nothing in the game changed.**

Every test runs twice on each map. Until now the suite only compared the
*verdicts* - pass or fail - so a test could report 19,228 pixels one run and
19,260 the next and nobody would ever know. That matters because a threshold
set just under one run's number is a threshold that goes red on a Tuesday for
no reason.

**The suite now prints, per map, every test whose answer changed between its
two runs and by how much.** It is a reading and not a failure: nothing goes
red because a number moved. On a clean tree that is about **34 tests on the
plant and 35 on the yard**, which is a lot more than anybody expected.

**Most of them are fine, and sorting them is the real result.** Thirteen
report a clock or a running total on purpose - the second run of a map
inherits the first run's clock, so of course they differ. Seventeen are
photographs taken at whatever point of the breathing cycle the run happened to
reach, which is known and harmless.

**Two are not fine, and both are now written down as jobs.**

- One test counts how many times the Warden's leg crosses the vertical while
  walking, and wants at least two. It read **three then two** - one away from
  failing for no reason at all. Worth knowing: an earlier job recorded this
  happening on the plant; this session it happens on the yard and not the
  plant, so it is a coin rather than a property of a place.
- One test has been printing **"tails in -1 segments"** - a negative count of
  something you cannot have a negative number of - while passing. The
  arithmetic has no floor on it, and nothing in the suite could see a green
  test printing nonsense until this report existed.

**Nothing for you to do**, but if you ever see a test's numbers quoted in the
record, this is the thing that says whether that number is a fact or a mood.

### The test of the death camera was not checking the thing it was about (H78, 2026-10-16)

**Nothing in the game changed.**

When you are killed, the camera cuts to whoever killed you. The test for that
puts the Warden on a chosen spot a couple of metres away, kills the Shade, and
then counts how many pixels of the Warden are on screen and how close to the
middle of frame it is.

**Both of those are true of any Warden anywhere**, because the camera follows
the killer. If the Warden had strolled off the spot the test chose for it, the
camera would have gone along and the test would have counted the same pixels
in the same place and passed. It was measuring a Warden, not *that* Warden.

**It now also checks the body is still on the spot it was put on**, to a
millionth of a metre. That is not a generous allowance - with no AI in the
match the Warden has no reason to move at all, and the measurement says it
moves exactly nothing. Turning the AI back on moves it 13.5cm and the test goes
red, while the two older checks in it stay green, which is the proof that the
old version really would have passed on a body somewhere else.

**One thing worth knowing came out of it.** An earlier job measured how long a
Warden takes to start walking at the beginning of a round - four frames on the
plant, seventeen on the yard - and that number had been used to argue this test
was safe. It is the wrong number for this test: it is about a Warden standing
on its starting mark, and this test teleports one that is already mid-patrol,
which starts moving immediately. On both maps. The number was the same on both
maps to ten digits, which is how you can tell it is about the walk and not
about the place.

**Nothing for you to do.**

### A promise a dozen tests were leaning on is now checked rather than written down (H76, 2026-10-15)

**Nothing in the game changed**, and this is the last of the four jobs that
have been going over how the picture-taking tests work.

A dozen tests work by photographing the scene at one instant and counting
pixels. They are only meaningful if taking the photograph does not itself move
anything - and that was true, but it was true in a comment rather than in a
test, so a future change to the photograph machinery could have quietly made a
dozen measurements be about a different moment than their descriptions claim.

**It is now a test.** It reads what the photograph function is allowed to call
out of the source, takes three photographs in a row, and requires the clock not
to have ticked, the Warden not to have moved, and all three pictures to be
identical - 3,686,400 bytes each, and they are. It also checks the comparison
can actually see a difference, by moving the camera and requiring the picture to
change, which it does by about 2.5 million bytes.

**One thing worth knowing came out of it.** Advancing the game by one step does
*not* change the picture, because the drawn body only updates when it is
redrawn, and a step is not a redraw. So "taking a photograph moves nothing" is
really two separate promises, and the obvious way to break it only trips one of
them. The test now checks the clock as well, which is what catches it.

**Nothing for you to do.**

### The test code that drives the Shade through her moves lives in its own file now (H75, 2026-10-15)

**Nothing in the game changed at all**, and this entry exists only so the record
is complete.

One test file had grown to hold two unrelated jobs: the checks that say every
pose is drawn differently from every other, and the machinery that drives the
Shade into a named state - a walk, a vault, a hang - which four *other* test
files borrow. It was eight lines under the length this project caps a file at,
so the machinery moved out to a file of its own.

**The interesting part is that two tests refused it.** Two of them do not take
the driver's word for anything: they read its source code and check that the
three lines which make a strike repeatable are still there, and that the
sentence it uses to report a killed body has not been quietly reworded. When the
code moved, both went red on both maps and said so - *"the mechanism has moved
and this clause wants rewriting with it"*. That is the suite catching a change
nobody told it about, which is what those two tests are for.

**What was checked.** Every one of the twelve tests that use the driver was
measured before the move and after it. Fourteen of the twenty-four readings came
back **identical**, and the other ten were already different between two runs of
the same map before the move was made - so they were compared against their own
spread rather than against a single number, and every one landed inside it. The
largest change in any of them was a handful of pixels in a photograph that
varies by two hundred on its own.

**Nothing for you to do.**

### A test was failing about once a dozen runs, and the reason was a coin the clock was tossing (H80, 2026-10-15)

**Nothing in the game changed**, and this one closes the thread the last four
jobs have been pulling on.

**What was happening.** The Warden's patrol route is shuffled fresh at the start
of every round, from a number taken off the computer's clock, so no two rounds
walk the stops in the same order. That is deliberate and it is how it should
stay. One of the tests measures the third of a second the round is allowed to
settle before a photograph is taken, and its rule was *the Warden should still be
standing on its mark at the end of it*. That rule held because the Warden's first
act is almost always to turn on the spot to face its first stop, which takes
longer than the third of a second it is given.

**Almost always.** Each map has exactly **one** patrol stop that sits straight
ahead of where the Warden spawns, and when the shuffle happens to put that one
first the Warden has nothing to turn and simply walks off — **0.84m in the yard,
0.37m in the plant**. The rule then fails, the suite reports a red, and the next
run passes because the clock has moved on. Driven once for every one of 400
shuffles on each map, that is **15 times in 400 in the yard and 17 in 400 in the
plant** — about 4% a run, or one full verify in seven. The plant's half had never
been seen, because there the Warden turns *and* walks and so only trips half the
rule.

**What was done.** The test now measures every route the shuffle can produce,
picks one it has shown only turns, and takes its reading in that one — so the
thing it assumes is something it has established rather than something the clock
handed it. A new test keeps that census honest:
`the-settle-is-a-function-of-the-circuit-and-the-helper-names-the-seed`
drives the settle once per route, requires every route to settle the same way
every time it is drawn, and requires both kinds of route to still exist.
Breaking the Warden's turn-before-step on purpose reds both of them with the
right sentence.

**Nothing for you to do.** There is one note in *Known issues* below about the
photographs this affects.

### A test that could not do its job was saying so in a line nobody reads (H59, 2026-10-16)

**What this was.** Twelve movement states - walk, sprint, crouch, slide, vault,
grab and so on - are driven for real by four different tests, each of which
walks the Shade down a lane or up to a ledge and checks what her body did. Once,
months ago, one run reported that two of the twelve *"did not happen on this
map"*, and three other runs of the same thing that day struck all twelve. It was
written down as a mystery to look into.

**What it turned out to be.** Two things, and neither was the one suspected.
The cause was the **Warden**: the test walks a real Shade several metres down a
lit lane in a live match, a hunting Warden shoots her, and a dead body does not
move - so the test reported a walk that never swung a leg rather than a Shade
that had been killed. That was already found and already fixed, by accident, in
a different job; all four tests now run with the Warden switched off, and all
twelve states struck on six runs in a row of each map.

**The second thing is the one worth telling you about.** Of the four tests, two
treated "I could not do this one" as a **failure** and two printed it as a
**note in a line that only shows up when the run passes** - which nobody reads.
So the same event was a loud failure in half the suite and invisible in the
other half, and that is the only reason the original report sat unexplained for
a month. All four now fail on it, and if a state ever genuinely cannot be done
on a map it has to be written down with its reason, which is checked both ways:
an undeclared refusal fails, and a declaration that is no longer true fails too.

**What only eyes can judge:** nothing new. **Nothing for you to do.**

### The route the Warden takes is now the same one every run, and finding that out found a worse bug (H81, 2026-10-16)

**What this was.** The note above fixed the *test* and left the twelve
photographs alone: the Warden's patrol route was still drawn from the clock
every time the tests set the world up, so those twelve pictures were of
whichever route it happened to get. This job pinned it, and the measurement
that justified pinning it turned up something the note above got wrong.

**The bug.** The note above says the settling leaves the Warden on its mark for
twenty routes out of twenty-one. That was measured as a **distance** - how far
the Warden ended from where it started - and a distance cannot tell you which
way a body is facing. Measured again as a **pose**, over four hundred routes a
map, the yard has a third case nobody had seen: a route that leaves the Warden
on its mark to a thousandth of a millimetre and **facing 130 degrees the other
way**. It is 22 of 400, so about **one yard run in eighteen** took those twelve
photographs of a Warden turned a third of a circle from the one the other
seventeen photographed, and every test passed, because the only thing being
looked at was the distance - which was zero in both.

**What was done.** The setup now names a fixed route, chosen to be the one the
overwhelming majority of runs were already getting - 96% on the plant, 91% on
the yard - so this is the removal of the odd run out rather than a change to
what the tests measure. A test holds that choice honest: if a map's waypoints
ever move and the named route stops being the common one, it goes red and says
so. Every one of the thirty-one tests involved was re-read afterwards and not
one number needed changing.

**What only eyes can judge:** nothing new. **Nothing for you to do.**

### Fourteen tests were photographing a Warden that was free to walk off, and their numbers wander more than I knew (H74, 2026-10-15)

**Nothing in the game changed**, and this is the end of a thread that has run
through the last three jobs.

**The background.** A lot of the tests work by pointing a camera at something,
rendering, and counting pixels. Nearly all of them start from the same helper,
which puts both figures back on their starting marks and lets the round settle
for a third of a second. Two jobs ago that helper turned out to leave the
**Warden fully alive and hunting** while the test measures. Last job measured why
that had never caused trouble: the Warden spends its first few frames turning on
the spot before it takes a step — four frames' worth in the plant, seventeen in
the yard — and most tests take their picture inside that window.

**The question this job asked.** Is that actually true of every one of them? It
is not something anyone had read. So each place the helper is used was sorted
into two groups: the ones that **step the round forward** before they take their
picture, and the ones that take it immediately. There are thirty-one such places;
fourteen step the round on first, and seventeen do not.

**Then I tried to measure how much it mattered, and found something else.** The
eleven affected tests were run on both maps with the Warden's brain on and off,
and most of the numbers came out slightly different — which looked like the
answer. It is not. Those same eleven tests are **already run twice on each map
every time**, and when I compared the two runs against each other, **ten of them
answer differently run to run** on an unchanged game: a body that covers 19,228
pixels one run covers 19,260 the next, a smoke cloud 794,510 then 861,269. Putting
the old code back and running it twice gives the same spread, so this is not new
and not something this job caused.

**The cause is known and is not a bug.** The Shade breathes, and the breath runs
on real elapsed time rather than on the game's own clock, so a test that
photographs her catches a slightly different moment of the breath each time. The
two tests that *don't* drift are the two that were deliberately built not to —
one eases the pose a fixed number of frames, the other photographs all eight
phases of the breath and reports the worst. That was the fix for this same thing
years of jobs ago.

**So the honest answer is that my before-and-after couldn't tell me anything**,
because the thing I was measuring moves around by more than the effect I was
looking for. One exception: the **death camera** test, which deliberately places
the Warden 2.5m from the Shade so it is in shot, and then lets fifteen frames
pass — and there the Warden really was walking out of its own photograph, by a
margin a hundred times bigger than the drift.

**What changed anyway, and why.** The fourteen places now switch the Warden's
brain off for the length of the measurement — one line each — not because of a
pixel count but because of what a test should be able to promise: if it moves the
world forward and then takes a picture, it should know where the Warden is in
that picture. A new test,
`a-check-that-drives-the-world-after-a-quiesce-owns-the-warden`, counts both
groups every run and fails if a fifteenth is ever written without that line. The
seventeen that photograph immediately are left alone on purpose: rendering does
not move the world, so a Warden standing still appears identically in two shots
and cancels out of the comparison between them.

**The thing worth knowing is the drift.** The suite checks that a test's
*verdict* is the same in both runs, and it was, every time — but nothing checks
that its *numbers* are. A measurement could wander by a fifth and stay green, and
a pass mark set just under one run's reading will fail on some future Tuesday for
no reason at all. That is written up as the next job to do here.

**Nothing for you to look at.** The pictures a friend sees are unchanged.

### The Warden's first move is a turn, not a step (H73, 2026-10-14)

**Nothing in the game changed**, and this one is a small fact about the Warden
that happens to hold twenty of the tests together.

**The question.** Yesterday's job found that the tests which set up a shot leave
the Warden fully alive and hunting, and that it does not matter, because at the
moment the setup finishes the Warden is still standing exactly where it spawned.
That looked like luck — the setup waits twenty frames, the Warden seemed to take
about twenty-five to get going — so it went in the record as something to
measure rather than something to rely on.

**What the measurement found.** It is not a delay at all. The Warden is awake on
the very first frame; what it does first is **turn on the spot** to face the
first point on its patrol, at a steady 0.0567 radians a frame, and it does not
take a single step until it is facing the right way. So the pause is a turn, and
how long it lasts depends on which way the Warden happened to be facing when the
round started — which is map data. In the plant it is round after about four
frames; in the yard, where the first patrol point is further off its nose,
seventeen.

**What is now guaranteed, and what is only reported.** The test asserts the part
that is the same everywhere — during that setup the Warden **turns** (so the AI
really is running) and **does not move an inch** (so the picture is the same
every time). The frame it first steps on is printed in the results each run but
not required to be any particular number, because it is four or five in one
place and seventeen in another, and a test that demanded one number would be
wrong somewhere.

**If you ever watch this.** Start a round and watch the Warden for the first
quarter of a second: it pivots before it walks. That is the behaviour above, and
it is the reason the test pictures are reproducible.

**Nothing for you here** — but if the Warden ever looks like it slides off its
spawn without turning first, that is worth telling me, because twenty tests now
lean on it turning.

### A test that said "her legs did not move" now says "she was shot" (H72, 2026-10-14)

**Nothing in the game changed.** This is the test harness telling the truth
about why it failed.

**What was wrong.** Several tests drive the Shade into a particular pose — a
walk, a sprint, a vault — by holding the real keys, and then check what was
drawn. When one of those fails, it says what the body did not do: *"the walk
never swung a leg"*. But it drives her down a lit corridor in a live round, and
four rifle rounds kill her. A dead Shade does not move, so **a test whose
subject had been shot reported a problem with her legs**, and the job before
this one spent an afternoon looking at her legs.

**What it says now.** The report opens with the cause and keeps the symptom
behind it:

> *the Shade was killed during the strike (health 0 of 100, ragdolled); the walk
> did not bring a leg furthest forward...*

**How it is tested, which is the part worth knowing.** You cannot ask the Warden
to kill someone on cue — whether four rounds land inside a second and a half
depends on where it is standing and what it can see, so a test that waited for
it would pass on a fast machine and fail on a slow one. Instead the test lands
the round itself, twenty steps into the walk, through the same damage call the
Warden's rifle goes through, and then reads what the strike reported. And it runs
the same strike again with nobody shooting, to prove the sentence only turns up
when somebody was shot.

**Nothing for you here** — it is a test about tests. It does mean the next
mysterious failure in the record will say what actually happened.

### A comment in the test code said the opposite of what the code did (H71, 2026-10-14)

**Nothing in the game changed.** This is about a helper the tests use to set
up a shot — the thing that puts the two characters somewhere tidy before a test
takes a picture and measures it.

**What was wrong.** The note at the top of that helper said it *stops the
computer-controlled Warden from interfering*. It does not. It starts a fresh
round with the Warden fully alive and hunting, and it has always done that. One
note, false, sitting above the one piece of code that twenty different tests
lean on — and last night's job is what it cost: a test walked the Shade down a
lit corridor, the Warden shot her dead in the middle of it, and the test
reported that her legs had not moved. An afternoon went on her legs.

**What was done, and why it was the note rather than the code.** The note now
says what the helper does. Changing the *code* instead — actually switching the
Warden off — would have changed what twenty tests measure in order to fix a
sentence, and there is a measured reason it was not needed: when the helper
hands control back, **the Warden is still standing exactly on its spawn**, to
the millimetre, because it takes about twenty-five frames to start walking and
the helper waits twenty. So the picture those tests take is the same picture
either way.

**That margin is now the interesting part.** Five frames is the whole reason
those twenty tests give the same numbers every run, and nothing was watching
it. It is written down in the record as **H73** to decide whether it should be
pinned, and the new test prints it in its own result line every run so a change
would at least be visible.

**What the new test does.** It reads the flag out of the code and the sentence
out of the comment above it, and makes each name the other's answer — so a
future change to one without the other goes red and says which. Then it checks
the claim for real: the Warden walked **8.6m to 15.3m** in seven seconds with
nobody touching the controls, and **0.000m** in a round the test starts with the
AI switched off. Four deliberate breaks, each reverted, each going red on its
own line.

**Nothing for you here** — it is a test about tests, and the game is byte for
byte what it was.

### A test that checked a list of command-line options now reads the list off the tools (H64, 2026-10-14)

**Nothing in the game changed, and nothing you run changed either.** This is
about the little command-line tools in `scripts/` - the ones behind `npm run
suite`, `npm run shot`, `npm run bench`, `npm run probe` and `npm run stamp` -
and a test that checks each option they accept has been thought about.

**What was wrong.** The test held a list of twenty-seven options, typed out by
hand. Anything on that list was checked properly. Anything *not* on it was
invisible - so when seven options had been added to the tools over the months,
nothing noticed they were missing from the list, and four of the nine files in
that folder were not being checked at all. The test was passing and it was
right about everything it looked at; it simply was not looking at everything.

**What it does now.** It works the list out for itself. It reads `package.json`
to find which tools exist, follows what each one imports to find the rest - five
commands lead to all nine files - and then reads each file to find every option
it actually accepts. Then it checks that list against the written-down one in
**both** directions: an option a tool accepts and nobody has classified is a
failure, and so is a classification for an option no tool accepts any more.

**What it found, which is the point.** Seven options nobody had classified:
`--url`, `--regression`, `--query`, `--pre` and `--allow-other-runners` on the
suite, and `--onscreen` and `--window-position` on the bench. **All seven were
already being handled correctly** - every one of them refuses a second value, as
it should - so nothing was broken and nothing needed fixing in the tools. The
only thing out of date was the list, which is exactly the way a hand-written
list goes wrong and a worked-out one cannot. The count went from 27 options
across 5 files to **34 across 9**.

**Nothing for you here** - it is a test about tests. It is in the record as
H64 because the next person to add an option to one of those tools will now be
told to say what it does, instead of finding out years later.

### For your eyes: the walk and sprint pictures stopped moving (H57, 2026-10-14)

**Nothing in the game changed.** This is the **pose gallery** again — the
pictures the tests take of the Shade mid-move, which `npm run shot -- --pose
walk --pose sprint` writes to `shots/` in about a minute.

**What was wrong.** A picture of the Shade walking was never the same picture
twice. The tests drive the body into a walk and photograph it at the moment the
leading leg reaches furthest, and *which* leg that was, and how far down the
lane it happened, depended on what the test before it had left behind. Two
walks inside one run came out exactly half a stride apart — the same shape with
**the other leg forward** — and the body was anywhere from 0.3m to 1.2m further
along. Every number the pixel checks took of those two poses carried that in it.

**What it does now.** The walk and the sprint are driven to the leg furthest
*forward*, put back at the start of the lane, and then walked a fixed number of
frames — 37 for the walk, 27 for the sprint. So the photograph is taken at the
same point of the same stride with the same leg leading, every run, on both
maps. Measured over five different starting conditions, the leg lands within
**0.00000 rad** at the walk and **0.00145** at the sprint, where before it moved
by a quarter of the whole silhouette.

**So the walk and sprint pictures moved once, deliberately, and will not move
again.** If you have older copies, they will differ; this is why.

**What is left for you, and it is one look.** On the **yard**, the walk is now
photographed from the **other front corner** — `front-right` where it used to be
`front-left`. Nothing about the camera changed: a walking body's drawn position
trails its real one by 0.35m, the picture is now taken 2.04m down the lane
instead of wherever the old test happened to stop, and at that spot the trail
crosses between the two front cameras. It is the fourth pose this has happened
to and the first that is not a climb — the other three are in the H52 note
below, and the tests said they would tell us if a fourth ever joined.

    npm run shot -- --pose walk --pose sprint

Four PNGs: `look-plant-pose-walk.png`, `look-plant-pose-sprint.png`,
`look-yard-pose-walk.png`, `look-yard-pose-sprint.png`. The question is only
whether the yard's walk reads better from the new side or the old one. Either
answer is fine and leaving it is a real answer; it is written up as **D76**.

### For your eyes: which side a climb gets photographed from (H52, 2026-10-10)

**Nothing in the game changed.** This is about the **pose pictures** — the
gallery `npm run shot` writes, which exists so you can look at the figures
without playing — and it is a small question with a one-line answer either way.

**The setup.** A pose picture is taken from one of six camera positions around
the body, and the code picks whichever one frames the body best. It picks using
where the body is **drawn**. During a climb the drawn body lags behind where it
actually is by up to half a metre (that is the H44 item further down, the one
you still have frames for), and on three of the twelve poses that lag is enough
to change which camera gets chosen:

| map | pose | chosen | what it would be without the lag |
|---|---|---|---|
| plant | vault | front-left | front-right |
| yard | mantle | right | front-right |
| yard | pull-up | left | front-left |

All three are climbs. The other nine poses are unaffected.

**What to look at.** One command, since H58 fixed the flag that only kept the
last pose you gave it:

    npm run shot -- --pose vault --pose mantle --pose pullup

Each writes both maps into `shots/`. The three in the table are
`look-plant-pose-vault.png`, `look-yard-pose-mantle.png` and
`look-yard-pose-pullup.png`.

**The question: does the climb read better from that side, or from the other
one?** There is no wrong answer here — the picture is honest either way, because
the camera is chosen off the same body it then photographs. Choosing off the
body's *real* position instead would frame a climb from where the move is
**going** rather than from where the body **is**, which might be the better
picture of a climb or might not. It is one line to change, it moves those three
galleries and nothing else, and it is written up as **D75**.

**What is left for you: one look, no hurry.** If you have no opinion, leaving it
is fine and the checks will tell us if a fourth pose ever joins the list.

### The file the build report was warning us about has been split (H56, 2026-10-13)

**Nothing in the game changed and there is nothing to judge here.** This is the
job H63's new line asked for, one run later, and it is here because every job in
this block gets a line.

**What it was.** There is a rule in this project that a file over about six
hundred lines gets split, and since last run the build report says which file is
closest. It said this, every build:

> ceiling: 12 modules within 50 of 600, nearest src/physics.js at 600 (0 left)

`physics.js` is the collision solver - the code that stops the Shade walking
through a wall, and the busiest code in the game. Nought left means the next
person to add a line to it has to stop and split it first, in the middle of
whatever they were doing, in the one file where getting it wrong changes how the
game plays.

**What it is now.** The two parts of it that only ever *read* the world - "what
does this ray hit" and "can these two points see each other" - moved into a file
of their own, and the five little reusable vectors both halves scribble in moved
into a third. `physics.js` is 520 lines now, and the report says:

> ceiling: 11 modules within 50 of 600, nearest src/tests/movement.js at 599 (1 left)

**Nothing that calls them had to change**, which was the point of doing it this
way: there are 53 places in the game that ask the world one of those two
questions, and all 53 still read exactly as they did. The methods are handed
back to the world at the bottom of `physics.js`, which is the same trick already
used for the Shade's climbing and the Warden's navigation.

**The part worth saying out loud.** The one way a move like this could have
*broken* something is subtle, and it is what the new test is mostly about. Those
five little vectors are shared on purpose - reusing them is why asking the world
a question costs no memory - so if the new file had quietly made its own copies,
the game would have behaved differently in a way no existing test would have
caught and nobody would have thought to look for. So the new test drives the
solver and both queries in turn and checks that all three wrote *the same*
vectors, which is a fact about the running game rather than about how the files
are arranged.

**What is left for you: nothing.**

### The build report now tells us when a file is getting too long, without being asked (H63, 2026-10-13)

**Nothing in the game changed and there is nothing to judge here.** This one is
about the build report rather than a test, and it is here because every job in
this block gets a line.

**What it was.** There is a rule in this project that a file over about six
hundred lines gets split, and a test that measures every file and says which
ones are close. It said so in a place almost nobody looks: the full report,
which only prints if you ask for it with an extra switch. The short summary at
the end of a build - the part anyone actually reads - said nothing, because it
only ever showed what had **failed**. A test that passes has had nothing to say
for as long as the project has existed.

**What it is now.** The short summary carries one extra line per build:

> ceiling: 12 modules within 50 of 600, nearest src/physics.js at 600 (0 left)

So the file that is one line from the limit is the first thing a build tells
you, instead of something you find out by going looking. It is the same number
the test measured - passed along rather than counted again, which matters
because two separate counts of the same thing eventually disagree, and a new
test now holds the two to each other so they cannot.

**The surprising part.** It turned out to cost nothing to plumb: the machinery
for a test to hand numbers to the build report had been there all along and
nobody had used it. What was wrong was the written description of how a test
reports, which promised less than the code actually did.

**And one honest note.** One of the five deliberate breakages written to prove
the new test works **did not** break it - the test was looking for a name, and
the broken version used a longer name that happened to start with the same
letters, so a dead line looked alive. That is the second time in two jobs the
same kind of mistake has turned up, and it is fixed; it is written down because
a test that cannot fail is worse than no test, and finding one is the point of
trying to break it.

**What is left for you: nothing.**

### A test that was reading comments as if they were code now tells the two apart (H62, 2026-10-13)

**Nothing in the game changed and there is nothing to judge here.** Another
piece of one test's bookkeeping, here only because every job in this block gets
a line.

**What it was.** One test keeps a register of every other test that measures
where a character's *drawn* body is, because the drawn body arrives a fraction
of a second after the body the game actually simulates, and a measurement taken
in that gap is a measurement of the wrong thing. To decide who belongs on the
register, it searched each file's text for the names of those measurements - but
with the **comments** stripped out and the **quoted words** left in. That is a
real distinction: a file that merely *mentions* a measurement in the sentence it
prints when something goes wrong is not a file that takes one.

**What it is now.** The register is decided off what each file actually does,
with both the comments and the quoted words out of the way. The handful of
places that genuinely are looking for a quoted phrase - and there are four of
them, including the one that has to find a test's own name - now say so on the
line, and a new check holds both kinds of reading to what they are for, so
neither can quietly start answering the other's question.

**The surprising part, and it is the same surprise as last time.** The register
did not change by a single entry. The same fifteen files belong on it under
either way of reading, so this is paperwork that was right by luck and is now
right on purpose. The one thing that did have to change was a piece of
arithmetic: one entry proved its point by comparing *where* two things appear in
a file, and once the two were being read two different ways those positions
stopped being comparable. It counts lines now instead.

**What is left for you: nothing.**

### A test that decides which other tests it watches now works that out for itself (H61, 2026-10-11)

**Nothing in the game changed and there is nothing to judge here.** This is
about one test's bookkeeping, and it is here only because every job in this
block gets a line.

**What it was.** One test keeps a register of every other test that poses a
character's body, so that nobody can quietly add a test whose measurements are
thrown off by the breathing or the walk cycle. To decide who belongs on that
register it searched each test for two things by name. Searching **by name** is
the problem: the day somebody writes a new helper that poses a body on another
test's behalf, every test using it joins the register silently or misses it
silently, and nothing says which.

**What it is now.** It works out the list for itself by looking at what each
file actually does, so a new helper is accounted for the day it is written.

**The surprising part.** Everything written down about this said there was one
such helper. There are **five, in three files**. The register itself did not
change by a single entry - everything that uses those five was already on it
for another reason - so this is a case of the paperwork having been right by
luck and now being right on purpose.

**What is left for you: nothing.**

### The sound device is being starved in thousands of blinks, not going away (H54, 2026-10-11)

**Nothing in the game changed and there is nothing to judge here either.** This
finishes the question the two sections below opened, and it is the first good
news in it.

**What was missing.** The section below refused a pass mark because the number
was a *total*: "the device was fed 57% of the time" cannot tell you whether it
lost that time in one long outage or in thousands of blinks. One of those is a
sound card that died; the other is a busy PC. So the test now also records the
**longest single stretch** where the device went quiet, and that one number
tells them apart — a card that has died has one stretch running to the end of
the run, and a starved one has many short ones however bad the total.

**What it says about this PC, and it is reassuring.** Four full test runs:

| run | fed | longest single quiet stretch |
|---|---|---|
| plant, first | 52% | **0.08s** |
| plant, second | 58% | **2.21s** |
| yard, first | 74% | 0.08s |
| yard, second | 64% | 0.15s |

So the device loses nearly half of a test run **a fraction of a frame at a
time**, thousands of times over — and the worst single interruption in any of
it was 2.2 seconds, with the usual worst being under two tenths. A card that
had actually quit would show one stretch hundreds of seconds long. It does not.
**This PC's sound device is not failing; it is being out-competed** by a test
suite drawing a 3D game on four pinned processor cores with no graphics card
helping. That is a far better explanation of the error message than anything
about the game's code.

**One number got worse, and it is worth knowing.** The lowest "fed" reading on
record is now **52%**, under the 57% the section below was argued from. That
makes the pass mark it refused *less* safe rather than more, which is why there
still is not one.

**What is left for you: the same one thing, and now with a size on it.** Play
with the sound on for a few minutes and say if it ever cuts out, crackles, or
goes quiet and comes back. If it does, the interesting question is **how long
for** — a blink you could mistake for nothing is this PC being busy, and a
second or more of silence is something new. Your PC is not running a test suite
while you play, so it should be better off than any number above.

### The sound-device number stays a reading, and here is why it cannot be a pass mark (H50, 2026-10-10)

**Nothing in the game changed and there is nothing here to judge.** This is the
last paragraph of the H35 section further down, and it is a *no*.

**The question.** H35 found that this PC starves its sound device while the
test suite runs — on a full plant run the device was being fed for only 57% of
the time, and it never once said so. That number is printed in every run now.
The obvious next step was to make it a **pass mark**: if the device is being fed
for less than, say, 45% of a run, call the run broken. Fifteen runs' worth of
readings exist to set the line from, between 57% and 75%, and a device that
quit halfway through a run would read about 28% — so 45% looked like a clean
line between "the device stopped" and "the morning was busy".

**Why it was refused.** Because the number is a **total**, and a total cannot
tell you *when* the time was lost. 28% is what you would read from a device
that stopped once and never came back — and 28% is also what you would read
from a perfectly healthy device on a PC twice as busy as this one. The test
cannot tell those two apart, and the healthy readings already swing by a
third with nothing explaining the swing. A pass mark set there would go red on
a busy Tuesday and, because the morning routine treats any red test run as a
broken build and stops, it would cost a whole session's work to learn nothing.

**What it got instead, which is the honest version.** The run now fails if the
sound device's clock has not moved **at all** over a window of minutes — a
device that played nothing. That is the one thing a total genuinely proves: it
catches a device that is gone, and it stays quiet about a device that is merely
starved. Eighteen worked examples are written into the check itself, including
the eleven real readings and the "stopped halfway" case, and that case is
deliberately recorded as **passing**, so that anyone who later tries to write a
pass mark trips over it and has to read the argument first.

**What is left for you: nothing new.** The one thing still worth your ears is
the line already in the H35 section — play with the sound on for a few minutes
and say if it ever cuts out, crackles, or goes quiet and comes back.

### A test that guarded the death camera was watching the wrong body (H47, 2026-10-10)

**Nothing in the game changed and there is nothing here to judge.** The death
camera behaves exactly as it did. This is about a test that has been passing for
weeks while being unable to fail.

**The guard.** When you die you get a camera that looks at whoever killed you,
and you can turn it with the mouse. The obvious thing that must never happen is
that turning the camera also drags your corpse around the floor. A test has
checked that since the death camera was built.

**What it was actually checking.** There are two copies of every body: the
physics one, which is where the game thinks you are, and the drawn one, which is
what you see, trailing slightly behind so movement looks smooth. The test was
reading the **drawn** body - and in that particular test nothing ever redraws,
so the drawn body cannot move no matter what happens. The guard was real, the
code it guards is fine, and the test could not have caught the thing it was
named after.

**How we know, rather than think.** The death camera was deliberately broken to
shove the body three quarters of a metre sideways every time you turn the
camera. The old test did not notice. The new one says *"free-look moved the body
0.7500m"*.

**It now watches both** - the physics body, which is what a mistake like that
would move, and the drawn one, in case something ever writes straight to what
you see. Nothing was weakened to make this pass; a test that could not fail was
given something it can fail on.

**What is left for you: nothing.** Worth knowing only because it is the sort of
thing that would have been found the hard way, by you, in a round where the
corpse slid off down a corridor.

### For your eyes, eventually: a vault is photographed from whichever side the lag lands on (H46, 2026-10-10)

**Nothing in the game changed.** This is about the pose gallery - the pictures
the tests take of the Shade mid-move, which `npm run shot -- --pose vault`
writes - and there is a small decision in it for you, but not yet and not
urgently.

**The mechanism, in one go.** The drawn body is always slightly behind the
physics body, by design, so movement looks smooth. When the tests photograph a
pose they put the camera 4.5m from the body and try six positions around it -
front-left, front-right, left, right, back-left, back-right - taking the first
one that is in open air and can actually see the body. Because the camera is
placed relative to the **drawn** body, and the drawn body can be up to 0.8m
from where the physics body is, the lag can change **which of the six** gets
picked.

**It does, in three cases, and all three are climbs** - which makes sense,
because a climb is the one time the Shade is pressed up against a crate, so a
camera position 4.5m away is the one time something is in the way. On the
plant it is the **vault**, photographed from front-left where the physics body
would have chosen front-right. On the yard it is the **mantle** and the
**pull-up**. The other nine poses are photographed from the same side either
way, on both maps.

**It is not a bug and nothing is broken.** The picture is always of the body it
framed, from a camera that can see it - it is self-consistent whichever side
wins. What it means is only that a vault gets photographed from whichever
three-quarter angle the lag happens to land on, rather than from one somebody
chose. A test now records exactly which three poses this happens to, on which
map, and complains if a fourth joins them or one stops.

**What is left for you, when you next look at the pose pictures:** take a look
at `vault` on the plant and `mantle` on the yard and say whether the angle
reads well. If it does, nothing needs doing and I will write that down. If
you would rather the camera always picked the side the physics body would
have, that is a one-line change - but it would move every pose picture in the
gallery, so it wants your word first rather than mine.

### The audio error: the sound card is being starved, and that closes the guessing (H35, 2026-10-10)

**Nothing in the game changed and there is nothing here to judge.** This
finishes the story the H32 section further down started, and it ends somewhere
nobody expected.

**What was asked for.** That line in the test output — *"The AudioContext
encountered an error from the audio device or the WebAudio renderer."* — had
been written off once and brought back once, and the plan was to settle it by
writing down the error count from the test run that happens at the **start** of
each session, on a cold machine, three times. Six of those now exist and **all
six are clean.** The error sits at three runs out of thirty-six, and the clean
ones are no longer bunched anywhere, so "the machine is warm by then" was never
really an explanation — it was a description of where three occurrences
happened to sit.

**What was built instead, and what it found.** The game now keeps a small
logbook of the sound device while it runs: when it changed state, what rate it
is running at, and — the useful one — **how much of the time it was actually
being fed sound.** A sound device advances its own clock only while it is
playing, so comparing that clock to a wall clock says what fraction of the time
it kept up.

On a full test run of the plant, **the sound device was unrendered for 353 of
815 seconds. Forty-three per cent.** It never reported an error and it never
said it had stopped; it simply did not keep up. On a 16-second version of the
same test it lost 0.8 seconds, so this is not a slow start — it builds up as
the run goes on.

**Why that is the answer.** A test run is half an hour of this PC drawing the
whole game in software on four pinned cores, which is about the most hostile
thing you can do to a sound device that wants a steady trickle of work. A
device being starved like that, occasionally, for a moment too long, is
*exactly* a device that occasionally complains — intermittent, no explanation
attached, always mid-run, never in the first seconds, and invisible to the
code. That is now the leading explanation, and it is written down rather than
guessed at.

**It is not "fixed" and it is not "closed."** It is explained, and the game now
carries the instrument that would catch it in the act. If it ever happens again,
the device's own logbook will be sitting right next to it.

**What is left for you: one thing, and it is small.** Play with the sound on for
a few minutes. **Does the audio ever cut out, crackle, or go silent and come
back?** Everything above is about this machine under a test load, not about you
playing — a real browser doing nothing but running the game should never be
short of room. If you do hear a drop, that is worth telling me, because it would
mean the starvation reaches ordinary play too.

### For your eyes: the Shade trails her own climb by a quarter of her height (H44, 2026-10-09)

**Changed since (H48, 2026-11-19): she does not trail it any more.** D72 was
decided for option 3 and H48 is it. While a grab, vault, mantle or pull-up is
carrying her, the drawn body is exactly where the simulation has her — no
easing at all — and the gloves are on the lip for the whole of the grab: the
drop below reads **0.000m at frames 1 to 10 on both maps**, where it was up to
0.46m. The hang begins at frame 11 and there she is drawn 2.5cm *above* where
the simulation settles her and eases down, 1.3cm at frame 15. (In the real look
the body is not put on the capsule at frame 1: it starts the grab 0.116m under
it, the lag the ease had left, and `takeOver` hands that back over its 0.15s, R8:
0.116m, 0.055m at frame 4, 0.005m at 7, then the same hang as above.)
Everywhere else
the easing is exactly what it was: a walk on a 144Hz screen still trails the
simulation by 0.34m and still moves a little on every draw instead of jumping a
whole step on one in two and a half (the test now drives that too).
`npm run shot -- --slide` shows it: frame 7 is the one that was worst, and the
gloves are on the lip in it. The table and the rest of this section are what it
was **before** H48, kept because they are what the new test is measured against.

**What follows is how it was before H48:** a measurement and a question, left
alone on purpose until you had looked — D72 has the options written out.

Every climb moves the Shade a long way quickly, and the drawn body eases toward
where the simulation has her (the section below this one says why that easing
exists and why it is right in general). The question was whether that reads
badly when you **grab a ledge**. It was expected to look like the body starting
a metre low and rising. It does not. A grab does not teleport her; it carries
her up over about a fifth of a second, so the drawn body falls **further and
further behind while she is climbing** and only catches up after she stops:

| frames after the grab | 1 | 4 | **7** | 10 | 15 | 45 |
|---|---|---|---|---|---|---|
| how far low, plant | 0.16m | 0.36m | **0.46m** | 0.36m | 0.15m | 1.5mm |
| how far low, yard | 0.16m | 0.33m | **0.42m** | 0.31m | 0.13m | 1.3mm |

Sixty frames is a second. The grab lifts her 0.81m to 0.90m, the worst of it is
in the **middle** of the climb, and it is a quarter of a second before it is
back under 0.15m. She is 1.8m tall, so the peak is about a quarter of her own
height.

**There is a good argument that you will not see it.** The camera follows the
same smoothed position the body does, so the body holds its place on screen —
nothing wobbles, nothing stutters, and what is displaced is the body against
the world behind her rather than against the frame.

**And a good argument that you will.** Her gloves are part of her body, so they
carry the lag too: for about a quarter of a second the hands drawn gripping the
ledge are **up to 0.46m below that ledge**. For comparison, once she has
settled a test holds those gloves to within 0.15m of the lip, and would fail
the game if they were not. She also reaches the hang *state* at frame 11 with
0.28m still to close, so she is hanging, drawn short of it, for a sixth of a
second after the climb is over. This happens on every grab, vault, mantle and
pull-up, which is most of what she does.

**What to run, and what to look at:**

```
npm run shot -- --slide
```

One PNG per frame of the first fifteen, into `shots/look-<map>-slide-f01.png`
upward, each line printing how far low she is in that frame. **Frames 5 to 10
are the ones to look at, and frame 7 is the worst.** Compare any of them with
`shots/look-<map>-slide-f15.png`, which is nearly settled.

**What to say.** Just whether it reads wrong. If it does, D72 has three ways to
fix it and recommends one — no smoothing at all while a timed climb owns the
body, because the smoothing is there to hide a 60-per-second step and a climb
has no step to hide. It is queued as **H48** and nobody should do it until you
have looked, because four measured numbers in three tests rest on today's
behaviour and all four would have to be taken again.

### The drawn body is always a little behind itself, and the pose photographs catch it (H43, 2026-10-09)

**Nothing visible changed, and nothing was broken.** This is a measurement, and
one line of it is for your eyes rather than for a test.

The bodies are drawn where they were a moment ago, on purpose. The simulation
runs at a fixed 60 steps a second, and if the drawing followed it exactly then
on a 120Hz or 144Hz screen you would see the same position twice and then a
jump. So the drawn body eases toward where the simulation has it — about 14% of
the remaining distance each frame — which on a fast screen reads as smooth
motion instead of a stutter. That part is doing its job correctly.

What it also means is that whenever the game moves a body a long way *at once*,
the drawing takes about three quarters of a second to catch all the way up.
H40 found that while measuring something else, and H43 went through every
automated test that reads where a body is *drawn* to see which of them were
reading one that had not arrived yet. Twelve do; eleven of them turn out not to
care, for reasons the test now proves one by one rather than asserts.

**The one that does care is the pose gallery** — `npm run shot`, the thing that
photographs the Shade in each of her twelve states so you can look at the
animation. It photographs the instant the state begins, deliberately, so that a
vault is caught part way over rather than finished. Measured, every one of those
twelve photographs catches the body still travelling:

| the shot | how far behind the body is |
|---|---|
| landing | **0.79m** |
| slide | 0.68m |
| sprint | 0.65m |
| mantle, pull-up, grab, vault | 0.40m to 0.50m (**0.00m since H48**: no easing while a climb carries her) |
| walk | 0.35m |
| jumping up, falling | 0.16m to 0.21m |
| hanging, crouching | under 1.5cm |

The *pictures are still honest about the pose* — the camera is placed relative
to the drawn body, so the figure is the right size in the right part of the
frame and the limbs are where they really are. What is off is the body's
position in the **world**: in the landing shot the Shade is drawn about 0.79m
below the floor she is actually standing on, catching up.

**For your eyes.** If you have looked at a pose gallery and thought a body
seemed to be sunk into the ground or hanging in the air, that is what you were
seeing, and it is the photograph rather than the game. **H44** asked the related question that is
genuinely about play, measured it the same day, and **the shape turned out to
be different from what was expected** — the section above this one has it, and
the frames to look at.

### The speed test on your graphics card now refuses to average one reading (H42, 2026-10-09)

**Nothing visible changed.** This is about `npm run bench`, the thing that
measures frame times on your actual GTX 1060 rather than on the software
renderer the automated suite uses.

That test walks the camera to ninety-odd places on each map and times nine
frames at each one, then takes the middle number — nine, because two benches
agreed to within a fifth of a millisecond at nine (H36). But it also has a time
limit per place, on purpose, so that a *slow* card is not asked to sit through
nine frames when nine would take forever. On your card nine always fit. On a
much slower one, fewer would, and the number would still have been filed under
the word "median" — which at one or two readings it simply is not.

So the bench now reads back how many frames each place actually got, writes
that number beside every reading in `bench/<date>.json`, and **stops with an
error if any place came back on fewer than five**, naming which map, which
quality level and what it got. It is a judgement about the *count* and never
about the milliseconds: a slow card is allowed to be slow, and what is not
allowed is one frame filed as a median.

**What your card does**, from today's run: all nine frames at every one of the
ninety-two places, on both maps, at all three quality levels — 828 timed draws
on the plant, and the busiest view costs **2.6ms against the 8.3ms a frame is
allowed**. Nothing to look at, and nothing to do.

**Nothing for you to look at.**

### The stress test was judging a number it cannot see (H41, 2026-10-09)

**Nothing visible changed and nothing was broken** — this is about who is
allowed to judge a stopwatch. Two tests in this project time how long a frame
takes. One of them, the sweep that walks the camera to ninety-odd places on
each map, has only counted on the real graphics card since H11, for exactly the
right reason. The other is the big stress test: smoke, a flashbang, sustained
gunfire and a ragdoll all at once, 180 frames timed, judged against half the
budget a 60fps frame gets. That one has been judged in the automated suite at
every single run.

**The catch is the one H36 found.** When the suite draws without a graphics
card, asking the page "how long did that frame take?" gets you the time it took
to *hand the frame over*, not the time to draw it — a couple of milliseconds,
where the real cost of that frame is about two thirds of a second. So the test
was clearing its limit by 2.7x on a number that leaves out almost everything
the frame actually cost. It could not have failed for the reason it exists.

**So the verdict moved to the machine that can see it.** The suite now
*reports* the frame cost and says so on the line; `npm run bench`, which runs in
a real window on your GTX 1060 and refuses to run without a graphics card,
*judges* it. On that card the same test reads **0.9ms to 2.0ms of CPU with
0.95ms to 2.1ms of GPU beside it, against 16.7ms** — four to five times inside
the budget, on both maps at all three quality levels. Everything about that test
that does not need a clock is still judged every run: that the smoke, the
flashbang, the gunfire and the ragdoll really did all happen at once, that the
sprite cap held under them, that the pools drained to zero, that nothing went
non-finite.

**And a census, so this cannot quietly come back.** Nine clauses in the suite
read a duration of some kind. Every one of them now declares what it does with
it: one judges how big it is (the sweep — the bench's), one reports, two assert
only that a number exists at all, and five cannot reach a clock. A new check
that starts timing a frame is red until it says which it is, the same way
`every-check-that-poses-a-body-declares-what-the-breath-and-the-gait-do-to-it`
holds the breathing census.

**Nothing for you to look at.**

### The Shade breathes, and that is now a number the suite holds (H33, 2026-10-07)

**Nothing changed; this is one look detail you have never been told about,
because it only became visible by being measured.** Standing still, the Shade's
torso rises and falls **4cm on a 7-second cycle** — so over a whole breath the
body rides 8cm. You will see it if you stand still and watch her from the side;
at 25m it is worth about a pixel row, which is how it was found at all (it was
moving a pixel reading between two runs of one suite).

H33 took the census of everything that reading could affect: twenty-three test
modules, eight phases of the breath, both maps. **Everything passes at every
phase**, and the one clause spending real margin is a test's own (a hanging
glove against a ledge, 0.075m of a 0.15m tolerance) rather than anything you
would see. It also turned up a second thing with the same property — the
**gait**, the leg-swing phase, which moves a silhouette far more than the
breath does: a walking frame covers 24% more or fewer pixels depending on where
the legs are, which is as it should be and is only worth knowing if you ever
compare two screenshots of a walk.

**The one thing to be aware of:** the breath's depth is one number, and a test
now pins it at the 4cm the census measured everything else against. If you want
a deeper or shallower breath, say so — it is a one-line change plus a
re-measurement of the figure checks' margins, and **D70** explains why it is
worth that rather than being free.

**And a footnote the same day (H34), because it is the honest kind.** The
census first reported the Shade's neck at 8m as 10–12 pixels wide across the
breath, with a comfortable margin. A denser sweep — 32 phases instead of 8, on
both maps — found 13 and then 14, so the real margin is smaller than first
recorded (still 33% clear of its bar, and nothing shipped changed). The reason
is worth one line because it has now bitten three times: **how finely you
sample is part of what you measure.** At 25m the breath moves the body about
one pixel row, so eight samples find the worst case; at 8m it moves it about
three, the reading spreads over five values, and the extreme turns up once in
thirty-two. Nothing to look at here — it is on this page because the number in
the previous paragraph's neighbourhood changed, and this file should not quietly
hold the first version of a measurement.

**And the glove that was holding the ledge (H38, same day).** The one clause
above that was spending real margin — a test's own, a hanging hand measured
against the ledge it holds — now has a test that checks it at **every** point
of the breath rather than at whichever point the run happened to reach, and it
clears its limit with **56% to spare**. Two things came out of it worth one
line each. The margin is a little tighter than the census first said (2.26
times clear, not 2.75), because the census had read the hand while the Shade's
arms were **still swinging up into the hang** rather than once she was hanging
— nothing about the game changed, only when the ruler was held up. And the
grab itself takes about **a third of a second** for the arms to come from down
at her sides to straight overhead; that is the animation blend doing its job
and no test complains about it, but it is the kind of thing only your eyes can
call, so if a grab ever reads as an arm *snapping* up rather than reaching,
that is the number to change. `the-hanging-glove-holds-the-lip-at-every-phase-of-the-breath`
is the new one, and it runs in a hundredth of a second.

**And the rest of it is closed (H39, same day).** The breath question has been
running for four days across five jobs, so here is the end of it in one
paragraph. Twelve more tests looked at the Shade through a rendered frame and
nobody had checked whether her breathing moved what they measure. Ten of them
**cannot** be affected, for two reasons that are now tested rather than assumed:
a test that photographs the game does not advance the animation, so everything
it compares is the same instant; and the leg-swing is switched off entirely
while she stands still, which she does in all of these. The two that *are*
affected are nowhere near their limits — the closest is a test of the rim light
around her silhouette, which passes with about a third more margin than it
needs. **Nothing to look at and nothing changed.** The one thing worth knowing
if you ever read these numbers yourself: the amount her breathing shifts a
measurement depends on *where* on the body it is taken, and it is largest at the
hands, because they are furthest from the point the breath pivots on. That is
why the hanging-hand test was the only tight one in the whole census.

### Two tests were reading the Shade's hands at two different moments (H40, 2026-10-08)

**Nothing changed in the game, and nothing was broken — but two tests disagreed
about when to look, and only one of them was looking at the right thing.**

When the Shade grabs a ledge, the drawn body does not snap to the new position;
it slides there, so that a 60-a-second simulation does not look steppy on a
faster screen. That slide takes about **three quarters of a second** to finish,
and a grab moves her about a metre. One of the two tests about her hanging hands
was reading them **half a second** after the grab — while the body was still
sliding, about **9mm** below where it was going — and the other was waiting a
full two and a half seconds, which is settled. So the two were measuring the
same hands in two different states, and the earlier one was quietly reading the
slide.

They both wait the same time now, and the test says *why* that time is enough:
it is three times the slowest of the two animations feeding into it, and the
test watches the body arrive for itself and goes red if it ever stops arriving
in time. That matters because the previous explanation blamed the wrong
animation — her arms swinging up, which finishes in a fifth of a second and was
never the problem — and a test argued from the fast one looks settled when it is
not.

**Nothing for you to look at.** If you want to watch it anyway: hang from a lip
and look at the hands. They should sit on it, rising and falling about 8cm over
a seven-second breath, and the body should slide up into the hang rather than
snapping — that slide is the thing all of this was about.

### The frame budget holds on the real GPU, and you no longer have to check (H11, 2026-10-07)

**This closes the oldest thing on this page's "only you can judge" list.**
Since Section 2 was written the project's whole claim about performance was a
CPU number taken on a software rasteriser, and the one check that actually
times the draw was dropped from every gate because headless draws a frame in
400ms. `npm run bench` takes that reading properly. The first one, on this PC:

| | plant | yard |
|---|---|---|
| 92/96 viewpoints, mean draw | 1.27–1.83ms | 1.12–1.72ms |
| worst single viewpoint | 1.90–5.50ms | 2.60–3.90ms |
| check 29's load (smoke + flash + gunfire + ragdoll) | CPU 1.50–2.00ms, GPU 1.59–2.08ms | CPU 0.90–1.40ms, GPU 0.98–1.45ms |

against an **8.33ms** ceiling on the draw and a **16.67ms** budget for the
whole frame, at `low`, `medium` and `high`, two runs each. Twelve readings,
every one green, nothing closer than **1.5x** to its ceiling and most of them
4x or better. Peak 387 draw calls against a 600 cap, 10,950 triangles.
GPU: `NVIDIA GeForce GTX 1060 6GB` through ANGLE/D3D11.

**Three things in there are worth your eye.**

- **`high` is nearly free on this card.** Mean draw 1.71ms at `high` against
  1.75ms at `medium` on the plant, and check 29 costs 2.08ms of GPU against
  2.01ms. So on hardware like this the quality row is not a performance
  decision at all, which bears on **D60** — if you have been playing at
  `medium` out of caution, there is no reason to.
- **`auto` picks `high` here, and both maps now agree.** The probe read
  3.2–4.1ms of CPU across all six scenes, against the 8.33ms a CPU frame is
  allowed. That is the same probe that read **8.70ms on the plant and 5.30ms
  on the yard** under software GL — the disagreement **D68** is about. It is a
  3.4ms gap there and a 0.2ms gap here, so on this machine the map you open
  first no longer changes anything even before H25's fix; on a weaker one it
  still could, so the fix stands.
- **The "worst viewpoint" number does not reproduce and the mean does.** Over
  two runs the means agree to 0.12ms, and the worst moved 5.50ms → 2.60ms at
  `medium` and 2.60ms → 4.60ms at `high`, naming a different place on the map
  five times out of six. The sweep times **one frame per viewpoint**, so the
  worst is a single sample and a scheduling hiccup looks like a hot corner.
  Nothing to do about it on this GPU, where everything is 1.5x under at worst —
  queued as **H36** because on a weaker machine a one-sample worst is what
  would decide the check.

**What is still only yours:** whether 60fps *feels* like 60fps with the post
on, and whether a friend on weaker hardware agrees. The bench answers for this
PC and no other.

### The speed test no longer fails because of one unlucky frame (H36, 2026-10-07)

**This one is a real fix, and it had already bitten.** The test that walks the
camera to ninety-odd places around each map and times how long a frame takes
used to time **one** frame per place and judge the whole map on the slowest of
them. A frame is not always given the machine when it asks: once, while
measuring, a single frame took **13.8ms** at a spot by the yard's north bay -
against a limit of 8.3ms - and the test went **red on the real graphics card**.
The same spot measured again takes **2.3ms**. Nothing was wrong with the game;
one frame got pushed aside by something else on the PC, and the test called it a
performance failure.

It now times **nine** frames per place and takes the middle one, so a frame the
machine stole cannot decide anything - nine when `npm run bench` runs it on the
real graphics card, which is the only place the number means anything at all.
Two things worth knowing. The worst *place* on a map turns out not to be a real
thing - a dozen places are tied within a fraction of a millisecond, so which one
is "worst" changes every run, and the test now reports the busiest **three**
instead of crowning one. And the number that matters is unchanged and healthy:
the busiest views cost **1.9ms to 4.8ms** against the 8.3ms a frame is allowed,
on both maps at all three quality levels.

**Finished now, and the delay bought something.** What was left over on
2026-10-08 was the big automated suite agreeing, and it had stalled three times
getting there. The cause turned out to be about this project's test machinery
rather than about the game: when the suite draws without a graphics card, a
frame does not cost the millisecond or two the clock reports - it costs about
**two thirds of a second**, and no clock in the page can see that, because the
question "has this frame finished?" comes back "yes" while six seconds of work
is still queued behind it. So the test no longer tries to work out how many
readings it can afford. It is simply **told**: nine on the real card, one in the
automated suite, where its verdict is thrown away anyway. Nothing about the
readings above was ever in doubt, and the suite now agrees on both maps.

**Nothing for you to look at** unless you want the names: the busiest corners are
`deck-office-door` and `stair-hall-foot` on the plant, and `gate` and
`store-west-lane` on the yard. If the game ever feels like it hitches in one
specific spot, those are the ones already known to be working hardest.

### If quality is on Auto, the map you open first no longer decides it (H25, 2026-10-06)

**This one a friend could actually have felt**, and it is worth knowing about if
you have ever played on `auto`.

**What was wrong.** On `auto` the game measures a couple of seconds of frames
when it starts and picks `low`, `medium` or `high` from that. The catch is that
it measures your machine **and the map you happen to be in** — the plant is the
heavier of the two, and on this PC the plant measured 8.70ms and chose `low`
while the yard measured 5.30ms and chose `medium`. Same machine, two answers.

And the choice was remembered **the first time only.** So if a friend opened the
yard first, their browser wrote down `medium` and kept it — and then they played
the plant at a level their machine could not hold, for as long as that browser
kept its site data. If they had opened the plant first they would have got
`low` and been fine.

**What it does now.** It keeps the **lower** of the two. Open the yard, get
`medium`; open the plant later, and it quietly drops to `low` and stays there.
Open the plant first and nothing raises it afterwards.

**The cost, and tell me if you disagree.** The level can now only go *down* on
its own. If your machine happens to be busy when you start — a download, a
compile, something else closing — it gets measured as slower than it really is
and remembers that. One click on the quality row in Settings fixes it, and
`auto` is meant as a starting guess rather than a promise, so I would rather err
towards a level that definitely plays. But if you would rather it recovered on
its own, that is a real thing to build and D68 says what it would take.

**What is left for you:** if you play on `auto` and it ever feels blurrier or
flatter than you expect, check what the quality row says — and if it says `low`
on a machine you think should manage `medium`, that is this rule being cautious
and one click undoes it.

### The audio error in the test logs is the machine, and now we can prove half of it (H32, 2026-10-06)

**Nothing in the game changed and there is nothing here to judge.** The sound is
exactly as it was. This is about a line that keeps appearing in the test output,
because it has now been written off once, brought back once, and it was time to
stop guessing.

**The line.** *"The AudioContext encountered an error from the audio device or
the WebAudio renderer."* It has turned up in two of the last six full test
runs, once each time, and never in a way that made a sound check fail — all
sixteen sounds render correctly every time, on both maps.

**What was ruled out.** The obvious suspect was the game building its audio
system twice, because a second audio connection on a machine with no sound is
exactly this message. It does not: there is **one** place in the whole codebase
that opens the audio device, it refuses to do it twice, and a new check now
makes sure no future code sneaks a second one in. The other suspect was the
offline sound rendering the tests use — seventeen of those happen per run — and
every single one has produced correct audio every time, which it could not do if
the renderer were failing.

**So it is the sound hardware, or Windows' view of it**, under a headless
browser that has been running for hours. Worth knowing: the browser *does* give
the game a working 48kHz audio device, so this is not "no sound card" — it is a
sound device that occasionally complains.

**What is still open, and why it is slightly funny.** Nobody has ever checked
whether this happens on a *freshly started* machine, because every observation
came from a test run at the **end** of a long session. The test run at the
**start** of each session would answer it, and that has been happening twice a
day for weeks with nobody writing the number down. It is written down from now
on, and after three of them the question closes.

**What is left for you:** nothing. If you ever see this line in your own browser
while actually playing, that *would* be worth telling me — none of the above
applies to a real browser on a real machine.

### The Shade breathes, and that is why the checks kept changing their minds (H31, 2026-10-06)

**Nothing in the game changed and there is nothing here to judge.** This closes
the loose end the section below it left, and it is a better answer than that
section expected.

**The loose end.** The check that proves the Shade reads as a hooded figure
compares the width of the hood against the width of the neck beneath it. The
same body kept reading a 5-pixel neck in one run and a 6-pixel neck in the next,
and at 7 the check would have gone red — so it was running on about 11% of
margin that nobody had measured.

**It was measured, and it is fine.** 48 readings, six runs, both maps: the hood
came out at **10 pixels every single time** and the neck at **4, 5 or 6 — never
7**. So the check is calibrated rather than lucky, and nothing about it needed
changing.

**And the reason it wobbles is that he is breathing.** Standing still, the
Shade's torso rises and falls four centimetres. At 25 metres his whole body is
only forty pixels tall, so one pixel row is about four and a half centimetres —
**the breath is most of a row.** It slides his body past the pixel grid, so the
narrow part of his neck lands inside one row or straddles two, and the
measurement comes out a pixel different. Nothing is wrong with the figure; the
ruler is just nearly as coarse as the thing it is measuring.

**What is new.** A check now takes that reading at **eight points across a whole
breath** and requires the hood to hold up at the worst of them, rather than at
whichever moment the run happened to arrive at. That is a stronger promise than
the two older checks make, and it caught a second clause in the same place
running on the same thin margin.

**It also corrects something written yesterday.** The previous section explained
the wobble by saying the measuring band slid onto the Shade's shoulders. It
does not — the arithmetic says the band lands on the same rows either way. The
body moved, not the band. The conclusion that section reached is unaffected and
if anything stronger, and **the one thing it asks of you is unchanged**: the look
at a Shade at 25 metres on a small screen, described below.

**What is left for you:** nothing new. The one open look is in the next section.

### The checks now mean the same thing at any window size (H30, 2026-10-06)

**Nothing in the game changed and there is nothing here to judge.** This is a
note about how much to trust the checks, because two jobs running have been about
the same mistake and it is now closed.

**The mistake.** A check that counts pixels was comparing them against a fixed
number. But the frame is drawn at 70% of its size at `low` quality and 125% at
`high`, and at whatever your window is times your display's pixel ratio
everywhere else - so a figure covering 3,014 pixels on the reference frame covers
1,455 on a smaller one. Same figure, smaller frame, and a floor of 2,000 fails
it. H28 fixed the six of these that had actually gone off; H30 went looking for
the rest and found **twelve floors in total**, of which eight needed fixing.

**Three were left alone on purpose**, and they are the interesting ones: the
checks for *"tripping the camera changed something on screen"* and *"the hit
marker is visible"* and *"the damage arc is visible"*. Those do not measure how
big anything is - they measure that it is **not missing**. Scaling such a number
would make it easier to satisfy on a small screen, which is the wrong direction
for a tripwire. D65 has the argument if you want to disagree with it.

**What it buys you.** If you play at `low`, or on a small laptop, or on a
high-density display, the checks are now measuring the same things they measure
on the reference frame rather than silently becoming stricter or looser. And a
new check watches for the next fixed number somebody writes, so this does not
have to be found a third time.

**What is left for you:** nothing.

### A question for your eyes: does the Shade read at 25m on a small screen? (H29, 2026-10-06)

The section below this one left one question open, and this job tried to answer
it with a measurement and **found that it cannot be measured**. So this one is
genuinely for you, and it is a small specific thing to look at rather than an
open worry.

**The ask.** Open the game with `?quality=low` on the URL, in a window about
1366x768 (a small laptop screen). Find a Shade about 25 metres away. **Can you
tell it from a Warden?** If you can, nothing needs doing and you can say so. If
you cannot, that is a real finding about weak machines and there is a decision to
make about a minimum resolution.

**Why the suite cannot tell you.** At that window and that quality level the
Shade at 25 metres is drawn **30 pixels tall and 8 pixels wide**. The check that
reads a hooded figure works by comparing the width of the hood against the width
of the neck beneath it, taking the neck as a band between 14% and 22% of the
body's height - which on a 30-pixel body is only **three rows of pixels**. The
same body read as 2.00x in one run of the same suite and 1.33x in the other.
*(Corrected by the section above, written the day after this one: the reason is
that the Shade is breathing and the body slides past the pixel grid, not that
the measuring band moved. The band lands on the same rows either way.)* A hood
cannot be told from a neck inside eight pixels of width, by this instrument or
any like it.

**What the checks do still guarantee at that size**, because these held in every
run: the body is drawn, it covers the share of the frame it should, and it keeps
its tall narrow proportions (3:1 or better). So it is not a case of the figure
vanishing or going squat on a small screen. The open question is only whether
*you* can read a hood at that size.

**What this does not say.** An earlier draft of this section said the hood reads
fine at every size and there was no minimum resolution to worry about. That was
wrong and rested on the run that happened to measure the neck correctly; it is
corrected here rather than quietly removed. D64 has the numbers and the retraction.

**What is left for you:** the one look described above. That is all.

### The suite judges low and high too now, and five of its "level" bugs were not (H28, 2026-10-05)

The section below this one told you **low is a picture the suite does not
judge**. It is out of date by one job: the suite is now green at `low` and at
`high` on both maps, so if you play at low and something looks wrong, the
checks are at least watching.

**What the six "low is a different picture" reds turned out to be.** Five of
them were one bug and it had nothing to do with quality: a check that counts
pixels was comparing them against a **fixed number**, while `low` draws the
frame at 70% of the size and `high` at 125%. A figure that covers 3,014 pixels
at medium covers 1,455 at low — same figure, smaller frame — and a floor of
2,000 fails it. The same reds would have appeared on a resized window or a
different display. They are fractions of the frame now.

**The one that was diagnosed wrong twice.** The wall-banding check was written up
(by the last job, and by the queue) as a *"1024-only reading"* — a sharper shadow
map banding more. It was not. It reads a fixed rectangle of the frame, columns
700 to 1270, and at low the frame is only 896 wide: it was reading the end of one
row and then part of the row above, assembling a staircase out of two rows and
calling it shadow stripes. At high the columns were all in range and all in the
wrong place, landing on the bay instead of the wall. Nothing was wrong with the
wall at either level.

**Nothing in the game changed.** Every fix here is in the checks. No threshold
was loosened, nothing was added to the skip list, and the gate still runs at
`medium`.

**One thing for you, and it is in D63.** Two checks that read the Shade's and
Warden's *shape* at 25m now read it at the resolution medium ships, whatever
level you are playing at — because at low in a 1280x720 window the Shade at 25m
is **28 by 8 pixels**, and a hood cannot be told from a neck inside eight of
them. That red was about the window, not the level: at low on a 1080p screen the
game draws 1344x756, which is *more* pixels than the checks now use. But it does
mean **nothing currently asks whether a small laptop screen keeps a body legible
at 25m**, and that is a fair question about playing on a weak machine — it is
queued as H29. If you would rather the checks stayed at whatever you are playing
at and held `low` to the silhouette, say so at D63.

**What is left for you:** nothing to judge here. If you want to try it, the game
runs at `?quality=low` and `?quality=high` on the URL as before, and a low run of
the suite is about three times cheaper than a medium one if you ever want a quick
check.

### The quality row is cosmetic again, and a seed means what it says (H27, 2026-10-05)

Nothing here changes how the game plays, and that is the whole point: until
today **the quality row changed what the Warden did**, and now it cannot.

The game has one seeded random number generator, which is what makes
`?seed=12345` replay a match. The problem H24 found is that the spark particles
drew from it, and the quality preset decides how many sparks an impact makes —
so the level you played at decided how far along that stream the Warden's next
decision came from. There are **two** streams now: one for the simulation and
one for everything you only look at (sparks, smoke, footprints, a ragdoll's
tumble). Both come off the seed you type, so a seed still replays exactly; the
difference is that drawing can no longer reach the game.

`the-quality-level-cannot-move-the-simulation` holds it, and the half worth
knowing about is that it also insists the levels **still light different
numbers of particles** — otherwise the check would be satisfied by quietly
making every level draw the same sparks, which would "fix" the bug by deleting
the feature.

**One thing to know:** a given seed now produces a *different* match than it
did before today. It reproduces itself perfectly; it is just not the same match
that number gave you last week. If you had written a seed down because something
interesting happened, that match is gone. Nothing in the repo recorded one.

**What is left for you:** D62, if you would rather `low` kept all its sparks
and paid for them.

### What the suite judges is the medium picture, and now we know by how much (H24, 2026-10-05)

Worth knowing before you trust a green suite: **the checks are calibrated to
`medium`, and only to medium.** Nobody had ever run them at another level. Now
somebody has, once on each map at each level, and here is the honest shape of
it:

- At **low**, eight checks go red — six of them because low is a different
  picture on purpose (no post, no outlines, a 512 shadow map, 70% of the
  pixels), which is them working rather than failing. One was a check reading a
  constant that stopped being the answer, and that is fixed. **The eighth is a
  real bug, and it is not about pixels at all** — see below.
- At **high**, two go red. One is the same fixed constant. The other is the
  wall-banding check, which turns out to be a **1024-only** reading: a 2048
  shadow map has sharper steps and bands *more*, not less.
- So: **low was a picture the suite did not judge.** That changed the same day —
  **H28 closed it**, and the next section is what it found. If you are reading
  this bullet for the state of things, read that one instead.

**And the bug it found, which is fixed.** At low the Warden used to fire
differently — a measurably illegal pause between bursts. The cause had nothing
to do with drawing: the quality preset scales how many spark particles an impact
makes, every particle took three numbers from the game's one seeded random
stream, and the Warden takes its burst pause from that same stream. So fewer
sparks meant the Warden's next decision was a different number. One impact was
15 draws at medium and 6 at low. The quality row was not cosmetic, and
`?seed=12345` only replayed a match at the level it was recorded at.

**H27 fixed it the same session** by giving the effects their own random stream,
so drawing cannot reach the simulation at all — see the next section.

**What is left for you:** nothing to judge here. If you played at low before
2026-10-05 and the Warden felt different from what these notes describe, that is
why, and you were not imagining it.

### The map cards are all one picture of one game (H23, 2026-10-05)

Nothing to look at here unless it is wrong, which is the point of saying it.
The main menu bakes a card per map at boot, one after the other, and on your
**very first visit** the `auto` quality probe finishes measuring somewhere in
the middle of that — about one card in. So the strip could have come out with
the plant drawn at one level and the yard at another. It cannot now: the level
is held still until the whole strip is done, then released, so the cards are
one set drawn one way and the game catches up with whatever `auto` picked a
frame later.

While building it I measured something that makes this smaller than it sounds:
**a card's picture does not depend on the level at all.** With the renderer
provably at `low` — a 896x503 buffer, a 512 shadow map, every outline off, no
post — a card comes back pixel-for-pixel identical to the same card at
`medium`. None of the five knobs is actually inside a card: a card is a fresh
copy of the map in its own little scene with its own light, drawn at a fixed
480x270. So the hold is insurance rather than a repair.

Which leaves one question that is yours (**D61**): should a card preview the
level you are about to play at? I took *no* — a card is where you decide which
map to play, and deciding that from the dimmest version of it is a worse card,
and everyone you send the link to seeing the same strip is worth something. If
you would rather the card showed you your own game, that is **H26** and it is
one line in `DECISIONS.md`.

`every-menu-card-is-baked-at-one-quality-level` holds it, and the half of it
worth knowing about is that it **drops the hold and insists the strip then
breaks** — otherwise the check would be agreeing with itself.

**What is left for you:** D61, above. And whether the cards read as the places
they are of at all, which is D55 and older.

### There is a quality row, and it can measure your machine (H10, 2026-09-29)

Settings, one new row: **quality**, cycling `low`, `medium`, `high`, `auto`.
It ships on **auto**, which means the first time you open the page the game
watches fifty of its own frames and picks; the row then reads `auto (high)` or
whatever it settled on, and it remembers that pick so it never measures twice.

Five things move with it, and **medium is exactly the game you have been
playing**: a 1024 shadow map, your display's own pixel ratio, full spark
bursts, the outlines on, the post on. Every screenshot and every number in
`PROGRESS.md` was taken there.

| | shadow map | resolution | sparks | outlines | post |
|---|---|---|---|---|---|
| low | 512 | x0.7 | a third | off | off |
| medium | 1024 | x1 | all | on | on |
| high | 2048 | x1.25 | all | on | on |

Two honest warnings. **High does nothing on a high-DPI display** - the game
caps its pixel ratio at 1.75 and a 2x screen is already there, so the row
moves and the picture does not; on an ordinary 1080p monitor it is a real
supersample and the shadow edges tighten. And **low turns the outlines off**,
which is the change you will notice most and the one I am least sure is right:
it is the cheapest thing in the frame to keep and the most useful thing to
see. That is **D60**, and it is one line.

The post row now reads `on, off at low quality` when the level has overruled
it, rather than saying `on` while nothing glows.

You can also pin a level on the URL: **`?quality=low`** opens the page at low
whatever the row says, which is how to see one without changing your settings
(the row then reads `medium (low)` - the level you asked for and the level you
are getting). The headless suite runs pinned to medium for exactly that
reason: auto picks `low` under software WebGL every time, and a suite that
quietly drew with the post and the outlines off would have recalibrated
thirteen pixel-reading checks against a picture nobody chose.

`the-medium-preset-is-what-the-game-drew-before-there-were-presets` pins every
number in the medium row to the constant it came from;
`each-quality-preset-changes-what-a-frame-costs` draws one frame at each level
and reads the drawing buffer, the key light's shadow map, the post passes, the
draw calls and the particles a burst lit;
`the-quality-probe-picks-the-level-its-frame-times-ask-for` feeds the probe
three machines' worth of frame times and also reads what the real boot's own
probe recorded; `a-quality-pin-decides-what-is-applied-and-the-probe-only-records`
holds the pin against every row.

One thing auto gets wrong, and it is queued (**H25**): what it measures is your
machine *times the scene it measured on*. This PC reads 8.70ms on the plant and
picks `low`, and 5.30ms on the yard and picks `medium` - and because the pick is
remembered from the first boot that answers, whichever map you open first
decides it for good. If auto lands somewhere that feels wrong, that is probably
why, and the row still lets you say.

**What is left for you:** whether low should keep the outlines (**D60**).
Whether high is worth having at all on your monitor - if you are on a 2x
display it is a row that does nothing and I would rather drop it than ship a
lie. Whether auto's pick on your machine is the one you would have chosen: the
main menu's footer does not say, but `?debug=1` then **F3** does, and so does
the line the suite prints. And the settings page is fourteen rows now.

### The camera is yours now (H9, 2026-09-29)

Settings, five new rows at the top.

**Look sensitivity, turn** and **look sensitivity, pitch** are separate
sliders. They ship equal, so nothing changes until you move one; drag the
pitch one down if the vertical feels twitchier than the horizontal, which on
a wide monitor it usually does. Both are scaled the same way while the Warden
aims, so the aim still tracks 1:1.

**Field of view, shade** and **field of view, warden**, 60 to 100 degrees,
both shipping at the 70 the game has always drawn at. Two of them because
they are two pictures: a boom 2.2m behind the Shade and an eye in the
Warden's head. Set one and look through the other role to see that it did not
move.

The Warden's **aim** narrows to 52 degrees whatever you set — so a wide FOV
buys a bigger zoom and the same sight picture, which is the way every shooter
does it. Worth a minute with the FOV at 100 and then at 60 with the right
mouse button down.

**Head-bob**, and it ships **off**. Turn it on and sprint: the camera rides up
a couple of centimetres as each foot plants, 1.8cm on the Shade and 3.5cm on
the Warden's eye. It never goes *below* where it rests, because down on this
camera means a landing or a mantle taking its weight (B8) and a stride
borrowing that would make both harder to read.

`look-sensitivity-is-per-axis-and-invert-y-turns-only-the-pitch` moves a
mouse at the two sliders' ends and reads the camera's own world aim;
`each-role-draws-with-the-field-of-view-its-setting-asks-for` reads the
**projection matrix** the renderer draws with, holds the aim down through
forty blends, and dirties the FOV mid-frame to prove a frame puts it back;
`head-bob-rides-the-stride-only-when-it-is-switched-on` sprints each body
down the same lane twice, off and on, and the difference between the two
camera traces is the bob with the ground, the dip and the pullback cancelled
out — which also proves the bob moves the body not at all.

**What is left for you:** whether 60–100 is the right range, or too generous
for a game where one side is hiding — **D59**, one line. Whether the bob
should ship on rather than off. Whether 1.8cm on a third-person boom reads as
weight or as a wobble; it is the one of the two I am least sure of, because a
boom swings the whole picture where an eye swings only itself. The settings
page did outgrow the window, which **H22** has since fixed — the entry at the
top of this file has the numbers.

### You can rebind every key (H8, 2026-09-28)

Settings → **Controls**. Seventeen rows, one per action. Click a row (or put
the ring on it and press Enter), then press the key you want: that key
becomes the action's first binding. Six actions ship with two keys — forward
is `W / Up` — and a rebind replaces the first and leaves the second, so
forward becomes `T / Up`. **Escape** backs out of a capture without binding
anything, which is also why Escape is the one key nothing can be moved onto.
For a mouse button, press it *on the cell that is waiting* — that is how
`fire` goes back to Mouse0 by hand.

Every row has its own **reset**, which puts that action's shipped keys back
and touches nothing else.

**A key on two actions is shown, not refused.** Put melee on Space and both
rows say `also jump` / `also melee`, and the game will genuinely do both. If
you would rather it refused the second bind, that is one line — **D58**.

The controls card at round start and the *How to play* page both read the
live keys, so a rebind moves them with it; that was already true before this
job and is checked.

**A rebind does not survive a reload yet** — that is **H19**, the next
settings job. Everything else in Settings does (H7).

`a-rebound-key-is-the-key-that-climbs-and-the-card-says-so` rebinds jump to J
from the page the way you would, then climbs a ledge on J and requires Space
*not* to;
`a-key-bound-twice-is-shown-on-both-rows-and-a-row-restores-its-own-default`
does the conflict and the per-row reset.

**What is left for you:** thirty-five rows was a long flat list and **H20**
has since grouped it (and **H22** the settings page beside it) — tell me if
it reads badly at your window size. And whether the *also jump* note is loud
enough to be a warning, or should be.

### The game remembers you now (H7, 2026-09-28)

Change anything in Settings, reload, and it is still there: sensitivity,
volume, match length, difficulty, invert Y, the briefing, post-processing —
and the three from the last two jobs, the **role** row, the **map** you last
picked (a URL with no `?map=` opens on it) and whether you have been offered
the **tutorial**. Since H8 the two sliders keep their value when you set them
with the arrow keys too, which they did not: that was the one gap in this. So H6's "once per browser" is now actually once per browser,
and the tutorial will not come back when you refresh.

There is a new **reset to defaults** row at the bottom of Settings. It clears
the stored record rather than writing today's defaults into it, so if a later
build changes one you get the new one.

The **debug gate is deliberately not kept** — it is the only setting that is
not. `?debug=1` is a property of the page load, and a persisted debug flag
would quietly turn your friends' builds into debug builds with the test keys
live.

`a-setting-changed-now-is-the-setting-a-reload-reads`,
`a-blocked-store-degrades-to-defaults-and-never-throws` and
`the-persisted-settings-are-a-census-and-name-what-they-leave-out` hold it.

**What is left for you:** whether anything in that list should *not* follow
you around — difficulty is the one to think about, since it is the setting
most likely to have been changed for one evening rather than for good (D57).
And if you play in a private window or with site data blocked, the game should
run exactly as it always did and simply forget; that path is checked but has
never been walked by a person.

### The first time you press Play, eight moves (H6, 2026-09-28)

On the plant, with a fresh browser, Play does not start a round — it drops you
into free roam as the Shade with one line at the bottom of the screen, and
eight of them in a row: move, sprint, crouch, slide into a duct, jump, climb,
tap to hang, plant. Each clears when you **do the thing**, never when you press
the key, which is the whole point: `C` standing still is a crouch, not a slide,
and a slide that stops at the duct's mouth has not got you in. There is a
*Skip the tutorial* button under the line. Finish it or skip it and you go
straight into the round you pressed Play for, with the usual briefing.

The yard does not offer it, and that is deliberate rather than unfinished: the
chain needs a duct a crouched body fits into and a standing one does not, the
plant has two at grade and the yard has none, so it would be a prompt you
could never clear.

`the-first-run-tutorial-clears-every-prompt-on-the-act` drives all eight
through the real controller and
`the-tutorial-is-offered-once-and-can-be-skipped` holds the offer, the Skip
button and the second time.

**What is left for you:** whether the order is the right order, whether eight
is too many before someone just wants to play, and whether the line at the
bottom of the screen is where your eyes are. Also, right now it is offered
once per **page load**, not once per browser — `SETTINGS` does not survive a
reload until **H7**, the next job — so it will come back if you refresh.

### The main menu has a card per map (H5, 2026-09-28)

Open the menu and wait a second. Two cards fill in, each a picture of that
map rendered out of its own geometry at boot — there are no image files in
this project and these are not an exception; they are drawn with the game's
renderer and handed to the page as data. The plant's card is a lit building
in a fenced compound, the yard's is plainly a container yard. Click the other
one to switch (still a page load, by design); the one you are on is outlined
and says *selected*.

Also new: a **role** row, which is what Play starts — `shade` is the
competitive match and `warden` is free roam, because those are the two the
game has (D56 asks whether a competitive Warden should exist). **How to play**
and **Credits** pages. And the whole menu is **driven by the keyboard**:
arrows walk the rows and wrap, left and right change a value or nudge a
slider, Enter activates. That is worth a minute of your time because there was
no keyboard path into this menu at all before — `Tab` is switched off
game-wide on purpose.

`the-main-menu-draws-a-rendered-thumbnail-for-every-map` decodes what each
card is actually showing and proves it is a picture of that map and not of
the other one or of nothing; `the-main-menu-title-is-drawn-above-the-cards`,
`every-main-menu-row-is-reachable-and-actionable-from-the-keyboard`,
`the-menu-remembers-the-map-and-role-it-last-played` and
`the-drawn-slices-are-every-slice-that-puts-anything-in-the-scene` hold the
rest.

**What is left for you:** whether the plant's card reads as a place or as a
grey box. It is a sealed shell from outside and every exterior eye gives you
its roof — three were tried. Showing its *inside* needs the roof hidden for
the render, which is **H17** and waits on your word (D55). Also: whether the
cards are bright enough (they carry their own key light, because the maps are
lit for a dark interior and an unlit roof reads as black), whether the map
row under the cards should stay now the cards do its job (**H18**), and how
long the cards take to appear on a real GPU — 4 of the 5 seconds here is the
software rasteriser.

### The page says Blackline before the game exists (H4, 2026-09-27)

Reload and watch the first second. You should see the title and a line
naming what is being built — `geometry · 1 of 6`, then collision, the climb
rule, rooms, the Warden's ground, checking the map — and then the menu. The
map bake is 827ms on the plant and 336 on the yard, and until H4 it held the
main thread for all of it, so a loading screen would have been correct and
never once drawn; it hands the browser a turn between the six slices now.
`the-bake-yields-the-page-a-frame-to-paint` proves the turn is real.

Two refusals you should not see and might want to provoke. A browser without
WebGL2 gets *WebGL2 required* and a sentence, instead of a black page and a
stack trace — in Chrome you can produce it with `chrome://settings` →
hardware acceleration off, or `--disable-gpu --disable-software-rasterizer`.
A phone or tablet gets *Keyboard and mouse* with a **Continue anyway**
button, and the game does boot behind it; there are no touch controls, so
you can look at it and not play it.
`a-browser-without-webgl2-is-told-so-plainly` and
`a-touch-device-is-told-and-the-game-boots-behind-it` hold both.

**What is left for you:** whether the loading screen is long enough to read
or a flicker on a real GPU, and whether the two messages say the right
thing — the wording is provisional (D53) and changing it changes no rule.

### The menu says which build you are on (H3, 2026-09-27)

Bottom of the main menu, under the *map* row, small and dim. On
https://papasauce11.github.io/blackline/ it reads a short commit and a
date — `97354db · 2026-09-27` — and that is the line to ask a friend for
when they report something, because it says exactly which push they were
playing. Run it from this PC and it opens with `dev` instead, because the
host decides that, not a field in the file (D52). `build unknown` means
`version.json` did not load; that also shows as a console error, on
purpose. `the-build-stamp-is-a-real-commit-the-site-serves` proves the
file is served and well formed and that the page loaded it;
`the-main-menu-footer-names-the-build-it-is-running` proves the footer
draws it, at a size and opacity a check measures. **What is left for
you:** whether it is legible at that size, and whether you would rather
it were on the pause overlay too (H12's *Copy report* will carry the
commit either way).

### The plant is concrete, paint and glass (E4, 2026-09-21)

The plant only (`?map=plant`, the default); the yard is still flat until
E5. Walk the Turbine Hall and the Loading Bay and look at the surfaces
rather than the bodies. Every solid is now drawn in one of three
finishes by what it is: concrete (the walls, floors, the deck, the
ground, the roof) is matte, its toon ramp softened to five bands with
no hot top, and blotched with a grime that darkens it here and there
and pools in the odd larger stain; painted metal (the crates, the
ducts, the gantries, the racks, the light housings, the roller
shutters) is glossy, its body flat with one narrow bright band where a
light is nearly square to it, and streaked with fine scratches; glass
(none on the plant yet - the walkway's panes are the yard's) would
never fall to black. The grime is projected in world metres, so a
crate and the slab under it share one grain and no box has a stretched
or a seamed texture. Then the marks: wheel tracks in through both
roller doors and on the apron outside the north one, an orange-and-
dark kerb painted across each door's threshold, leaks on the floors of
the bay, the hall, the corridor, the deck and the vault, rain drips
from the roof line down the hall's west wall above the catwalk, and
drips from the deck's underside down the bay's north wall and the
hall's east wall. None of them is on or near a climb, a duct mouth or
a site ring. The checks prove: every material is on its finish's ramp
and grime and the ramps differ as configured; a concrete wall and a
painted crate vary across their faces with the grime and not without
it; every decal sits on the face of a solid clear of the sites; a stain
darkens the floor under it; a kerb is drawn; the lot costs two draw
calls; and the readings of every pixel check that was green before are
within a few levels of where they were
(`the-plant-is-dressed-in-three-finishes-and-the-grime-is-on-the-wall`,
`the-plant-wears-its-decals-on-its-faces-in-two-draw-calls`). What only
eyes can judge: whether the grime reads as concrete or as dirt on a
render; whether paint's hot band reads as gloss or as a stripe; whether
the blotches tile visibly (six metres a repeat on concrete, three on
paint - look along the 60m shell wall for a rhythm); whether the
stains and drips read as leaks or as smudges; whether the kerbs read as
paint on the floor or float; whether the whole is darker than you want
(the grime takes about a tenth off concrete on average, and the
lit-pools numbers moved a level or two). The numbers to turn are
`CONFIG.map.finishes` and `CONFIG.map.decals` in `src/config.js`, the
places in `src/maps/plantdecals.js`, argued under D43.

Since F8 (the same day) the key light gives nothing to a face it lights
from behind: the fine diagonal stripes E4's probe found on the east
shell wall from inside the bay were the shadow map comparing that wall
with itself, and they are gone; the price is that every face with the
key behind it and nothing else shading it - the shell walls' inner
faces, the exterior's west and north faces - is about a third darker
(luma 25 to 17 on that wall), lit now only by the fill, the sky and
the lamps. What only eyes can judge: whether those faces read as the
shadow side of a wall or as a hole; look along the east and south
walls from inside, and at the building's north-west corner from the
apron. The check is `a-wall-the-key-lights-from-behind-reads-plain`.

### The frame is post-processed (E6, 2026-09-21)

Either map. The lamps glow, the route-lit strips glow a little, the
corners of the frame are a shade darker; the settings menu has a
*post-processing* row, and off is the frame as it was. The checks prove:
a lamp's halo (a ring ten pixels round a fixture reads three to four
times brighter), the corners darker by a sixth and the centre untouched,
the hit marker no bigger, seven passes a frame and none off, the row
switching (`post-processing-blooms-the-emissives-darkens-the-corners-
and-is-a-switch`). **The frame budget is answered** since H11: `npm run
bench` times the post-processed frame on the real GPU, and D10's "if the
frame budget allows" has its answer - it allows it, 3x to 6x over, at
every level on both maps (the numbers are under *What to look at*). What
only eyes can judge: whether the glow reads as light or as haze
(`render.post.bloomStrength`, 0.8; 0.4 is barely there, 1.5 flares);
whether the vignette reads as a frame or as dirt on the lens
(`vignetteStrength`, 0.3); whether the site tint, now multiplied in
linear light and turned down to 0.13, still reads as the site. D46
argues the numbers.

### The yard is dressed (E5, 2026-09-21)

`?map=yard`, either role, a competitive round or free roam. Every
container is corrugated - vertical ridges, 27cm apart, under streaks
and a stain - the ground is wet concrete with puddles, the rows wear
rust at the foot, four boxes carry a number, the trucks' tracks run
through both gates with a kerb inside the south one, oil lies under
the trailer and in the west store, a drip runs down bay A's south row.
The checks prove: every material is on its finish, the ridges are on
screen as ridges (the difference row across a container face crosses its mean 19-23 times, a dozen wanted), the puddles are on screen, every
decal sits on a face clear of the sites, the rust and the stencil are
drawn, the lot costs two draw calls, and the yard's pools, gaps, masts
and walkway read as they did (`the-yard-is-corrugated-wet-and-
numbered`, `the-yard-wears-its-decals-on-its-faces-in-two-draw-calls`).
What only eyes can judge: whether the ridges read as corrugation or as
stripes (the pitch and depth are `yardFinishes.corrugated.grime.ridges`);
whether wet reads as wet or as dark; whether the rust reads as rust at
3m and as a band at 20m; whether a number on four boxes reads as a
yard's stencil or as a copy; whether the walkway in the containers'
sheet reads as steel. D45 argues it; `CONFIG.map.yardFinishes` and
`src/maps/yarddecals.js` are the places to turn.

### The bodies move (E3, 2026-09-20)

Either map. As the Shade, in a competitive match or free roam: walk,
sprint, stop; crouch; sprint and tap crouch for the slide; jump; run at
a crate and press Space for the vault, at a chest-high ledge for the
mantle, jump-tap at a high lip for the hang and press Space again for
the pull-up; drop off the deck or a stack for the landing. Every one of
those is now drawn as its own pose, and the body moves INTO each pose
over a fifth of a second rather than being replaced by it: the crouch
leans forward with the thighs bent and the hands ahead; the slide leans
back with the legs out and one hand trailing; a jump holds a stride
with the arms back and, falling, spreads the arms; a press at a face
puts both arms up for it; the vault plants the hands and tucks the
legs; the mantle reaches over the lip and brings a knee up; the pull-up
brings the hands over the front of the body as it rises; a hard
landing squats with the arms out while the legs take it (B8's
recovery). The legs swing by the ground covered - once a stride, so a
foot plants about when the step sounds - and further at a sprint. As
the Warden in free roam (or watching one): the walk rolls and bobs, a
sprint leans; hold the right mouse button and both arms rise, the
rifle comes level and follows where you look; let go and the carry
comes back; the stun drops the arms and sags the body. The checks
prove: every state at least a quarter radian from standing and from
every other, the leg across the vertical once a stride at a walk and a
sprint, no swing standing, the pull-up's hands in front, the sights
raising the right hand 0.15m and the aim's pitch raising it further
(`the-shade-has-a-pose-for-every-state-and-a-stride-for-every-step`,
`the-warden-walks-heavy-and-raises-the-rifle-to-where-it-looks`). What
only eyes can judge: whether a vault reads as a vault or a flail with
straight limbs; whether the pull-up's arms going over the front read as
a pull or a windmill; whether the fifth-of-a-second blend is a body
moving or a body underwater; whether the crouch's raised boots (the
squash shortens the legs, the pose bends them) show; whether the
Warden's raised rifle reads as aimed AT you from down a lane; whether
the feet still slide anywhere (a foot that plants once a stride is
the claim). The numbers to turn are `POSE` at the top of
`src/entities/agentvisual.js` and of `src/entities/enforcer.js`,
argued under D42.

### The Warden has a helmet and a rifle (E2, 2026-09-20)

Either map, a competitive match as the Shade: watch a patrol from a
container top or the deck. The Warden is rebuilt: a domed gunmetal
helmet with a brim and a dark visor sat straight on the shoulders, no
neck, an orange chest with vest plates front and back, a belt of hips
over short splayed legs, heavy pauldrons, and a rifle held at the low
ready in front of the belly, pointing ahead and a little down - both
arms forward and pulled in to it (they were held behind the back
before; nobody had noticed). It is still the six groups the controller
poses (since E3, above, the walk is by the ground covered, the sights
raise the rifle, and the stun sags); each group is one merged mesh on
one material, twelve draw calls where there were sixteen. The checks prove: at 25m as flat shapes, the Warden
is broad (1.5:1) with a helmet narrower than the shoulders under it
and, from the side, a middle that reaches 0.8m ahead of the helmet,
while the Shade is narrow (3.3:1) and hooded and reaches nothing
(`the-warden-and-the-shade-are-told-apart-by-silhouette-at-25m`); the
hulls still sit on their parts (`outlines-sit-on-the-body-they-outline`).
What only eyes can judge: whether it reads as the Warden - a guard, not
a barrel with a gun; whether the rifle reads as a rifle at 25m in a dark
lane, or as a stick; whether the arms, which cannot bend, look like
they hold it or like they point at it; whether the stunned Warden with
its arms dropped and the rifle pointing at the floor reads as "not a
threat"; whether the walk's body roll looks right with the wider
shoulders. The numbers to turn are all in `WARDEN_FIGURE`
(`src/entities/wardenmesh.js`), argued under D41.

### The Shade has a hood (E1, 2026-09-19)

Either map, any mode. The third-person camera is always on the Shade;
the free-fly camera (`?debug=1`, then `BLACKLINE.freefly.enabled = true`
in the console) walks round it. The body is rebuilt: a
narrow teal torso with a hood round the head, open at the face over a
dark lining, a short cowl over the shoulders, thin long charcoal limbs,
the big gloves and boots kept. It is still six groups the controller
poses (E3, above, gave every state its own and the run its stride);
what changed here is what each group holds: one merged mesh on
one material, twelve draw calls for the body where there were twenty.
The checks prove: tall and narrow (3.4:1) and a hood wider than the
neck under it at 8m and at 25m, on both maps, from a flat silhouette
(`the-shade-reads-as-a-hooded-figure-at-8m-and-25m`); the rim still
sits at the edge and the hull still owns the outline (`the-rim-light-
is-really-on-screen`, `the-outline-darkens-the-silhouette-edge`); the
meter still darkens the whole body (`the-shade-visibly-dims-with-the-
meter`). What only eyes can judge: whether it reads as the Shade - a
hooded figure, not a bottle with a collar; whether the hood's dark
opening reads as a face turned toward you or as a hole; whether the
4mm outline is enough on the thin arms at distance; whether the cowl
sits right when the arms swing. The numbers to turn are all in
`FIGURE` (`src/entities/agentmesh.js`), argued under D40.

### The Warden plays the yard (D5, 2026-09-19)

`?map=yard`, a competitive match. The Warden patrols the lanes and the
bays, investigates a noise, hangs its camera on a container, defends a
plant in any bay from wherever it was. Two things changed on **both**
maps and you will see them on the plant too: a Warden investigating a
noise or a sighting within ten metres walks straight to it over the
ground rather than by way of the nearest waypoint (it used to walk
past you to a node beyond and come back), and a Warden kneeling over
your charge stays kneeling - until D5 its own stuck detector read the
eight-second defuse as "wedged" every two seconds, re-pathed it, and it
stood up, walked to the nearest waypoint and came back to start again
(the defuse took four to eight seconds longer than it should, in every
playtest so far). The checks prove: three matches on each map, every
round from a different spawn, the plant at a different site, every one
defused on the clock with the Warden's feet on its ground every step
and no re-paths (`the-warden-plays-three-matches-on-this-map-without-a-
stall`); the difficulty table holds on the yard's lit lane within a
third of a second of the plant's (D33); the state machine walks its
escalation on the yard (`tests/ai.js`, `tests/difficulty.js`,
`tests/aisoak.js`). What only eyes can judge: whether it reads as
patrolling a yard or pacing lanes; whether a defence across forty
metres of yard against a 45-second clock feels fair from the Shade's
side (the soak's longest was 25.5s from 40m); whether the Warden under
a mast, in the fifties on the meter, sees you the way the plant's
Warden does in the seventies; whether a Warden that now walks straight
at a noise is too sharp on medium. The numbers to turn:
`ai.directRouteRange` (10m) in `src/config.js`, and the presets as
before.

### The yard is lit at night (D4, 2026-09-18)

`?map=yard`. Stand in the gate lane and look: four floodlight masts, a
pole against a wall and an arm out over the site, in bays A, B and C
and beside the gate, and a lamp under the walkway's floor over the mid
lane. The sky is nearly nothing; one warm low light from bay C's mast
(the one that covers the most yard, by the checks' count) throws every
stack's shadow north-west and long; the pools under the lamps are the
sites. The checks prove: the lamps out-light the sky at every site
(`lit-pools-and-dark-gaps-are-actually-contrasty`, +13 to +22 of luma
over a sky of 3 to 8), a lane no lamp reaches and a stack's shadow read
under half the dimmest pool and above black, the sky alone lands under a
third of the brightest pool, and no mast is anything the rule lets you
climb (`tests/yardlight.js`). What only eyes can judge: whether it reads
as a *yard at night* or as a black screen with four spots - the fill is
less than half the day's and the shadows read at luma 3, which is navigable
by the number and may not be by the eye; whether the warm key on the
container faces sells "floodlit" or looks like sunset; whether the
meter's reading under a mast (in the fifties) matches how lit you look, and
whether standing in a shadow at the meter's floor looks as hidden as it
reads. Shoot a mast's lamp out and the pool goes; the sky stays. The
numbers to turn are `RIG`, `MAST.lift` and the masts' `dim` flag in
`src/maps/yarddata.js` (D39).

### The yard has the Warden's walkway (D3, 2026-09-18)

`?map=yard`, or the menu's *map* row. Free roam as the Warden: from the
gatehouse turn west, the stair is against bay A's lane row, 24 treads up
to a glazed run over the mid lane. The checks prove: the glass stops a
round and a knife and not your eye; the three slots (each end, the
middle of the south face) are the only way a round leaves, and each
looks down into its bay's open corner or bay C's gap; nothing climbs to
the run, by the rule, from anything within 4m; the Warden walks it end
to end. What only eyes can judge: whether the slots are usable at all
with a mouse - they are 0.4m wide and you have to put the muzzle in one
and aim down (D37 says why they are tall); whether 30% opacity reads as
glass or as haze; whether the run reads as *the Warden's* from the yard
floor. As the Shade: walk up the stair. You can, all the way into the
booth - that is D38, and it is yours.

### The Warden shoots straight now (C5, 2026-09-16)

Until 2026-09-16 the Warden aimed at your **feet** and fired one round a
burst - it could barely kill you. Now it aims at your chest, fires bursts
of 3-7 at 600rpm, and the difficulty presets mean what they say
(`each-difficulty-is-quicker-to-see-you-and-quicker-to-kill-you`): a lit,
still Shade at 8m is engaged 7.4 / 5.0 / 3.6s after it is first seen on
easy / medium / hard and dead 0.8 / 0.5 / 0.35s after that; at 16m, 13.6 /
9.3 / 6.7s and 3.9 / 1.4 / 0.9s. **This is much deadlier than any
playtest before it.** Look at: whether a fight at close range is over too
fast to read on medium; whether easy is easy; whether the difference
between medium and hard is felt at all up close (it is only in the fill
there). The levers are in D33 (`DECISIONS.md`).

**Easy's number at range moved on 2026-09-27** (F17, D54): its aim cone was
5.0 degrees and is 4.0, which took the 16m kill from 7.2s to 3.9s. At 5.0
the cone was wider than a body is at 16m, so a whole burst went the same
wrong way and one fight in sixty never ended at all — a fresh seed drew one
where the Shade stood lit and still in the open, took 119 rounds and lived.
**What to look at: whether easy still feels easy at range.** It should feel
like a Warden who misses a lot, not like one that cannot hurt you; if it now
feels sharp, the one line to turn is in D54.

### The round has a beginning and an end (C2, C4, 2026-09-15/16)

A briefing card opens every round (objective, sites, controls; any key
starts the round) and an end screen closes it 2.5s after the end, saying
who and how, with a five-line timeline. The mechanics are held
(`a-round-opens-on-a-briefing-that-any-key-dismisses`,
`the-end-screen-says-who-won-and-how-each-way`). Look at: whether the
briefing is worth its pause every round or only on round 1 (D30);
whether the timeline says the right five things (D32); the wording.

### Being hit, and hitting (C3, 2026-09-15)

A hit marker on the centre when your knife or taser lands (or your round,
as the Warden); an arc round the centre toward where damage came from;
the screen edge reddening with lost health. Drawn in the frame, so the
checks read the pixels (`damage-draws-an-arc-toward-where-it-came-from`).
Look at: whether the arc reads at a glance in a firefight; whether the
vignette is too much at one life; colours (D31).

### Climbing without markings (Block B, closed 2026-09-14)

No ledge stripes, no chevrons. If a top is standable and within reach
(2.6m standing, 3.8m from a jump) a press of Space climbs it; ducts are
metal, the stairless routes up are lit a step brighter with a pale strip
on the edge you go over; a press that finds nothing bumps you back with a
slap the Warden hears; a high ledge is a grab - tap to hang, hold to go
over; a vault keeps your speed, a landing has weight, the camera dips.
Every bit of that is measured (the census
`every-climbable-surface-can-actually-be-climbed`, the routes, the pixels
of the mouths and the strips, the 10,000-step traversal fuzz). What is
not: whether **you** can tell, walking the map for the first time, which
way is up - spec check 26 as the redesign rewrote it - and whether the
feel numbers (D29: vault carry, landing cut, the dips) feel right. The
hang at full stretch (B8) and the scuff (D24) are yours to judge too.

### Where you may plant (Block A, closed 2026-09-10)

Anywhere in a site's room - floor to ceiling - **where a Warden could
stand and defuse it**: not on the gantry, not in a duct, not in the
middle of a wide top. A refused spot says *cannot plant here* and nothing
else. Held by the census (`every-plant-spot-in-a-site-room-answers-to-the-defuse-rule`).
Look at: whether the refusal is understood the first time it happens;
whether the site ring, which still looks like *plant here*, misleads now
that it means *this room* (D8).

## What cannot be verified without eyes

The suite drives frames and reads pixels, so most of Section 16 is AUTO
now. What is not, and why:

- **Whether a hooded figure reads on a small screen** (H29, D64). At
  `?quality=low` in a 1366x768 window the Shade at 25m is **30 pixels tall and
  8 wide**, and the hood-over-neck measurement the checks use needs a band two
  rows deep - so it read the same body as 2.00x and 1.33x in two runs of one
  suite, because one row of body height slides the band onto the shoulders. The
  checks still hold that the body is drawn, covers its share of the frame and
  stays 3:1 narrow at that size; whether you can tell a Shade from a Warden
  there is the part only you can answer.
- ~~**The frame budget on a real GPU.**~~ **Answered, H11, 2026-10-07.**
  `the-frame-budget-holds-everywhere-not-just-at-site-a` is not a thing to
  read by hand any more: `npm run bench` runs it headed on this PC's GPU, on
  both maps at all three levels, and writes the numbers to
  `bench/<date>.json`. It holds everywhere, 3x to 6x under its ceiling, the
  smoke-flash-gunfire-ragdoll load included. The numbers are under *What to
  look at*. What is left is not a measurement: whether 60fps on **a friend's**
  hardware is 60fps, which wants a friend's bench and not yours.
- **How anything looks.** The checks measure contrast, luma steps and
  pixel counts; whether the result is *legible* - a duct reads as a duct,
  a lit route reads as a route, the strip reads as an edge, the Shade
  reads as dimmer in shadow (spec 27) - is a judgment.
- **How anything sounds.** Every sound is synthesised and rendered to
  samples the checks compare against Section 14, but nobody has said
  whether the scuff sounds like a scuff or the plant beep is too loud.
- **Feel.** Spec checks 1-7 (movement) and 13-16 (combat) as rewritten by
  the redesign: sprinting into a wall, vaulting, mantling, the hang, the
  fall; the takedown from behind and the finisher; the Warden's magazine
  in free roam. The mechanics are asserted; whether they feel good is not.
- **The Warden as an opponent.** The AI's states, its ground and its
  shooting are held by checks; whether it is fun to hide from - whether
  it searches where you would, gives up too soon, stands too still - is
  a playtest question.

## Known issues and open questions

- **The camera can end up inside the Shade when you are jammed beside a wall**
  (J11, measured by J10, 2026-11-20). When the camera has nowhere to go it
  pulls all the way in to the Shade’s own centre. J1 found it happening when
  you press flat into a corner; J10’s run along the fence found it happening
  while simply **walking** beside a wall at close quarters - four frames out of
  1820, at the closest distances tested. The camera is then inside her 0.34m
  body, not inside the world, so none of the wall checks have anything to say
  about it, deliberately. What a player actually sees there is unknown: the
  back faces of the model are not drawn, so she may simply vanish for those
  frames, or the inside of her chest may fill the frame. **What to look for:**
  walk the Shade along a wall in third person, as close as she will go, and
  say whether anything flickers. If it does, the fix is to fade or hide the
  body below a camera distance, and which of those two it should be is a look
  I will recommend rather than ask you about.
- **One way in is never on the Warden's camera** (K9, 2026-11-19). The Warden
  hangs its one alarm camera over the way in it thinks you will use (K4). On
  the plant one way in can never be watched: the climb that starts on the
  fire escape's roof. Of every spot the Warden can stand within the camera's
  eight metres of it, none has a wall from which the camera would see where
  that climb starts - the tests try 529 of them every run and find none. So
  going in over the roof is never caught by the camera. That may be right -
  it is the hardest way in, and one camera cannot be everywhere - or it may
  feel like a free pass. **What to look for:** whether the roof is the route
  you always take once you know. If it is, the fix is a wall the Warden can
  reach that faces the roof, which is a map change, not a rule.
- **The patrolling Warden almost never touches the shared dice** (H77,
  2026-10-16). One suspect for why the pixel counts wander between runs was
  that the game's one seeded source of random numbers is shared: the Warden
  draws from it, so a test that runs the game for a moment and then takes a
  photograph was thought to be measuring through a Warden that had been
  spending numbers underneath it. Measured rather than argued, and the answer
  is **almost never**. Starting a match spends exactly nineteen numbers on the
  plant and twenty on the yard, shuffling the patrol order, and then a
  patrolling Warden spends **one number a minute** - at the moment it reaches
  a patrol point and decides how long to stand there. With the Warden switched
  off the same minute spends none at all. The tests in question run the game
  for a fraction of a second, so the odds one of those draws lands inside one
  of them is about one in a hundred - which cannot explain a number that moves
  every single run. The breathing in the note below still can. The suite now
  prints what each run spent and which tests had a live Warden spending it,
  and **five tests account for almost all of it, every one of them a test
  about the gunfight** - where the Warden really is drawing, for every burst
  and every shot, which is the design. **Nothing for you to do** - a note
  about the instrument.
- **Twelve of the photographs used to be taken at the one moment the Warden
  might have walked** (H80, 2026-10-15; **closed by H81, 2026-10-16**). Twelve
  tests take their picture at the end of the settling third of a second
  described above, without advancing the round first, so the Warden in those
  twelve photographs was wherever that settle left it - and the route was the
  clock's, so about one run in twenty-four it had walked 0.37m (plant) or 0.84m
  (yard) off the mark their descriptions assume. H81 found that the real rate
  was worse than that, because a route that leaves the Warden on its mark
  **facing the other way** had been counted as harmless, and then pinned the
  route so all twelve take the same picture every run. No test was ever near
  failing on it and nothing in the game was wrong. **Nothing for you to do** -
  a note about the instrument, kept because the next one below is still open.
- **The suite checks that a test agrees with itself, but not that its numbers
  do** (H74, 2026-10-15). Every test runs twice on each map and the suite
  refuses a run where any test *changes its mind*. It does not look at the
  measurements: ten of the eleven pixel-counting tests H74 looked at report
  different numbers in the two runs - a body of 19,228 pixels then 19,260, a
  smoke cloud of 794,510 then 861,269 - because the Shade breathes on real
  elapsed time and a photograph catches a different moment of it. Old, not a
  regression, and nothing is near failing. But a pass mark set just under one
  run's reading will fail one day for no reason, so the next job here is to
  have the suite report which numbers moved and by how much, and then decide
  per test which ones should be pinned the way the breath test already pins
  its own. **Nothing for you to do** - this is a note about the instrument.
- **The Warden no longer defuses through the floor** (D27, decided
  2026-09-21: no; B5d the same day). The defuse reach is two distances
  and a clear line from the Warden's body to the charge, so the north
  duct's roof under the deck is no longer a legal plant and a Warden on
  the deck does nothing to a charge under it. What only eyes can judge:
  whether a Warden beside a crate top reaching up to a charge on it
  reads right, and whether anywhere you expect to be able to plant now
  refuses - the HUD says "cannot plant here" (D6); tell the routine
  where.
- **The duct roofs are routes up** (D25, decided 2026-09-21: as built).
- **The site is a tinted floor, and the HUD names it** (D8, decided
  2026-09-21; C7 the same day). The ring is gone; the site room's floor
  is a shade orange (a multiply at 0.28 - a warmth, not a paint), and
  while you stand in a site the HUD says "SITE A - Turbine Hall" above
  the plant prompt, for either role. What only eyes can judge: whether
  the tint reads as the site from the doorway or only underfoot (turn
  `map.marking.siteTintStrength`; 0.5 reads as paint), whether the
  vault's nine plates around the hatch read as one floor, whether the
  line is where you look; and whether the damage vignette, a deeper red
  since C7 (it darkened less over the darker floor, so the red went
  darker rather than the check), is too heavy at low health. D44 has the
  numbers.
- **Hard is a machine at 8m** (D33): 32 of 32 rounds hit. Medium and hard
  separate by aim only at range.
- **Difficulty and match length apply at the next match**, not
  mid-round, by design.
- **One console warning per suite run** is expected: the death-camera
  check fires its own wall-clock guard on purpose. In play, that guard
  fires only if a death camera has been up 16.5s - which the end screen
  now prevents (C4).
- **The Shade can walk up the Warden's stair** (D38, decided 2026-09-21:
  yes, and the Shade can do anything a human should easily be able to
  do). As built; the booth is open to a Shade that takes the 24 treads.
- **The yard is a blockout** (D2, D35): the shape is there and the
  checks hold it (`the-container-tops-are-one-connected-deck`,
  `one-high-is-a-jump-and-two-high-needs-a-stack`, and the census, the
  routes and the plant rule all run on it), the walkway is up (D3), it
  is lit at night (D4), and the Warden plays it (D5); it is not in the
  default gate until D6. What only eyes can judge: whether a 2.9m container feels like a
  jump-and-grab you would expect, whether the bays read as bays from the
  lane, whether the arches over the gates read as arches. Switching
  maps reloads the page; that is by design.

## How to answer

Every open question is in `DECISIONS.md`. Write one line after
`decided:` and the next scheduled run reads it; nothing else in the repo
needs touching. Provisional decisions (the routine's own calls on looks
and sounds - D24, D26, D28-D33) work the same way: a line overrides them.
Anything that changes what a player can *do* the routine will not decide
without you; anything that changes how a thing looks or sounds it has
already decided, provisionally, and told you where.
