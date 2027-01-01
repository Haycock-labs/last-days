# The Alder Road Outbreak

An autonomous zombie apocalypse world simulator. You watch; the people living there are the story.

**Status: phase 6 of 6, expansion: winter, the countryside, the long haul and a working farm.** A small British town on both banks of a river: 44 homes, two shops, two pubs, a cafe, a fish bar, surgery, police station, school, warehouse, garage and two greens, joined by a road bridge and a footbridge, with 163 residents who run their own lives.

## Run it

No build step. The page loads modules and art over HTTP, so opening `index.html` directly from disk will not work.

    npm start

Needs a browser with WebGL 2. It also works on any static host.

## Controls

| Action | Touch | Mouse and keyboard |
| --- | --- | --- |
| Move | Drag | Drag, arrow keys or WASD |
| Zoom | Pinch | Wheel, `+` and `-` |
| Look inside a house | Tap it (downstairs, upstairs, outside) | Click it |
| Follow someone | Tap them | Click them, `Esc` to stop |
| Next or previous person | People arrows | `N`, `Shift+N` |
| Next or previous zombie | Zombies arrows | `Z`, `Shift+Z` |
| Pause | Pause button | Space |
| Director camera | Film button, Director | `C` |
| Hide all buttons | Film button, Hide buttons | `H`, `Esc` to leave |

**Residents** (top left) finds anyone by name, job or address, and also has tabs for events, survivor groups and weapons. **Life** on a person's card shows their needs, personality, relationships and memories. Skipping ahead, weather, cutaways and restarting are under More. **Back to day 1** resets the same people to the first Monday; **New people** generates a different population. The town saves itself in your browser.

People inside a building with its roof on show as a cream outline, and the dead as a red one. **Indoors** under More turns the outlines off.

Sound starts with your first tap or key press, because browsers do not allow it sooner. The speaker button mutes it and sound and music volumes are under More.

## What is real

Everything below comes from the simulation. No person has a script.

- **Decisions:** each resident scores the things they could do now by need, duty, time of day, personality, weather and ambition, then walks there and does it (utility AI, no AI service calls).
- **Needs:** hunger, thirst, tiredness, stress, loneliness, boredom, grubbiness, plus illness and injury.
- **Work and school:** 46 jobs in town with real shifts and workplaces. Others commute by car or bus. Small children are walked to school.
- **Homes:** food runs out, so someone has to shop. Someone cooks and the household eats it.
- **Relationships:** every pair of people who have met has a history. Talking, comforting and arguing change it. People become friends, fall out, get together and split up.
- **Memories:** important events stay, trivial ones fade. They start with a generated past that matches their family, job and friends.

**Not built yet:** the rest of phase 6: survivors arriving from other towns. Births, ageing, money and crime are not simulated.

## The outbreak

Two or three random adult residents are bitten within the first few days. Every later case comes from someone being bitten or scratched, except that if the town contains it early, another resident may be bitten later. Once the town has fallen, infected strangers and herds also wander in from outside.

- **Infection:** a bad bite takes 2 to 6 hours, a limb bite 8 to 24, and a scratch may not infect. Age and illness shorten it. Some people hide the bite.
- **Fighting back:** depends on personality, weapon, health and who the attacker used to be. People freeze, run, fight, rescue others or shut the door on them.
- **Sight:** the dead see about 130 degrees in front of them, less at night and in rain, and notice what is close or noisy behind. Tap one to see its field of view.
- **Staying in:** once the news is serious, households keep the lights low and send one person out at a time, in daylight, when the street looks clear.
- **Barricades:** people nail boards over doors and windows with whatever wood they have, break up furniture and fetch planks. The dead look for the weakest way in and can climb through smashed windows.
- **Weapons:** stashes at the police station, garage, warehouse, shops, school and pub, plus gun cabinets and one hidden crate in random homes. Guns run out and their noise draws the dead. Weapons are dropped, picked up and shared.
- **The town:** 999 calls, police, news, panic buying, looting, boarding up, car escapes and crashes, an evacuation bus, power and water failure, and a temporary army checkpoint. These respond to what has happened so far.
- **The dead:** fast for the first couple of hours after turning, drawn to noise and to each other, and some get up again unless they are finished off with a gunshot.
- **Under-16s** are never attacked or infected. They hide, get taken in, or are evacuated by bus.

Outcomes vary from a contained scare to nobody left. `npm run check -- 7` prints one.

## Afterwards

Once the power, water and shops are gone, the people left have to keep themselves alive.

- **Hunger and thirst** can kill adults. People haul river water, fish, search empty homes and grow vegetables, which take about three days here.
- **Groups** form when people need each other. They vote for a leader, share supplies, take daily jobs and move somewhere stronger when a house is too small.
- **Trust** in a leader depends on temperament, food, water and deaths. People fall out, walk out, split off or vote the leader down.
- **Neighbours** trade what they have spare. A hungry group with a hard leader may raid instead, which can end in talk, theft or a fight.
- **Wounds** need medicine. A bitten arm can sometimes be taken off in time.
- **The dead** are buried in marked graves with the name of who lies there and who dug it.
- **Under-16s** are fed first and never starve.

How long people last varies a lot between towns: in 13 test runs on normal settings, between nobody and 21 were still alive after two weeks.

The **Events** box keeps the last 200 things that happened, newest at the top. Tap one to go there. It can be made bigger, hidden, or cut down to big news only.

Whoever you are following shows as a faint outline when something is in front of them.

## The farm

- **Wheat** grows in the two big fields south of Farm Lane: bare soil, shoots, tall, ripe, then cut stubble. It takes about a week, less with rain or watering. Hard frost kills young wheat and deep snow flattens ripe wheat.
- **Work** is done strip by strip: digging, sowing, watering, cutting with a scythe, then carrying the crop to the barn or home. Each has its own movement.
- **The tractor** ploughs the second field while the farmer is alive to drive it.
- **Survivors** near enough and hungry enough come for the wheat. If somebody lives at the farm they may get caught, and it sours things between the groups.

The code is in `js/farm.js`.

## The long haul

- **Food** goes off about a day after the power fails, sooner in warm weather. What is left in empty buildings spoils a little every day. People eat less when supplies are low.
- **The dead** keep coming. Strays and herds build up for about two weeks, and herds get bigger.
- **Buildings full of the dead:** strangers who hid together can all turn. They stand still in the dark until something disturbs them.
- **Ammunition and medicine** are scarcer. People who last get better at fighting.
- **The long haul** setting makes all of this easier or brutal.

The code is in `js/haul.js`.

## Life after

A group of three or more that lasts more than about a day starts to build, if it has food and somebody willing.

- **Walls:** timber is stripped from empty houses and carried home. The wall goes up a piece at a time, then the gate shuts. The dead have to break the gate, and people fight them from behind it.
- **Works:** rain barrels, a lookout tower, a sick bay and a radio mast. Each one does something: water, warning and better aim, healing, and contact.
- **Rules:** everyone votes on strangers, food and the bitten. The rules change what the group does. A new leader means a new vote.
- **Stealing:** some people take food at night. If they are caught, the others decide whether to put them out.
- **Radio:** settlements can reach each other, hear about herds early, and raise people in Thornley and Kirkfield, who may then come.
- **A name:** a place that is walled, lived in and has works of its own gets a name.

The Groups list shows what each has built and its rules. Small terraced gardens only have room for one or two works. The code is in `js/hold.js`.

## Playing as someone

**Play as someone** on the start menu, **Play as** on a person's card, or **More > Play as**. Watching the town still works exactly as before.

- **Make a character:** name, body, age, skin, hair, clothes, one of six backgrounds and two strengths. On day 1 they take over a house where somebody lives alone; later they arrive as a newcomer. The last character you made is remembered for the next town.
- **Or be a resident:** anyone over 18 who is in town.
- You choose whether the first bites come on day 1, about day 3 or after a week. Until then there is a shop with a daily limit, sheds, cupboards, tools and timber, and paid work for some backgrounds.
- What you can do depends on where you stand: eat, drink, sleep, search, buy, steal (people notice), board up, hold a door, go up and down stairs, talk, warn people, share food and weapons, finish off a body, wait for the evacuation bus or drive out.
- You live by the town's rules: the same hunger, thirst, tiredness, cold, stamina, bites and infection as everybody else. There is no cure to find.
- **Movement:** walking is about 2.5 metres a second, running 4.6, stepping while aiming 1.6 (1.3 backwards) and keeping low 1.15. Speed builds up and dies away. Your heading swings round to where you push and your feet follow it, so you never slide sideways; a sharp turn plants the feet first. While aiming, the body faces the aim and the legs go their own way.
- **The feel can be tuned** in `js/move.js`. Every number is in one block, and `LD.move.walk = 2` in the browser console changes it while you play.
- If you die or get out, carry on as somebody else in the same town, make somebody new, or watch.

| | Xbox controller | Keyboard and mouse | Touch |
|---|---|---|---|
| Walk, run | Left stick, push right over to run | WASD or arrows left and right, Shift | Left thumb, push further to run. Or tap the ground, twice to run |
| Do the highlighted thing | A | E | Tap it |
| Choose another | D-pad up, down | Up, down arrows | Tap it |
| Hit, shove, break free | X | Space or click | Hit button, or tap one of the dead |
| Aim | Hold LT, point with the right stick | Hold right mouse, point with the mouse | Hold the red button and drag |
| Shoot | RT | Click while aiming, or F for the nearest | Let go. Or just tap for the nearest |
| Hide, bag | B, Y | C, I | Buttons |
| Switch weapon | LB, RB | Q | Tap the weapon |
| Build, stop building | View, B | B, C | Build, Done buttons |
| Choose a piece, turn it, place it | D-pad, X, A | Up, down arrows, R, E | Tap the piece, Turn, Place. Tap the ground to move it |
| Eat, medical pack | D-pad left, right | 1, 3 | Bag |
| Look, zoom | Right stick | Mouse wheel | Right thumb, pinch |

A controller also works in the menus and while watching: left stick moves the camera, right stick zooms, bumpers switch people, triggers switch zombies, A plays as whoever you are following. Embedded pages can be refused controller access by the browser; the GitHub Pages address is not embedded.

### Skills, aims and the end

Open **Bag**, then **You**.

- **Skills:** fighting, shooting, building, crafting, lock picking, first aid, driving, keeping low and fitness, levels 0 to 10. They only grow by doing the thing, and each level changes a number the game already uses. Your work gives you a head start. Only people you play have these; residents get better at fighting by surviving, as before.
- **Aims:** choose up to two at a time, such as living in a shelter you built, getting your family under one roof, clearing the streets round home or lasting thirty days. Progress is measured from the town itself. Reaching one steadies your nerves and goes in your story; it does not hand you anything.
- **First steps:** a short list on your first day, ticked off as you do each thing. Shown once on each device.
- **The end:** when you die or get out you see how long you lasted, what you did and what happened to you, all from the town's own record. **Save as a picture** makes a tall image to post.

The code is in `js/skills.js`.

## Playing with friends

Up to four people can play in one town, over the internet.

1. One person plays as somebody, opens **Menu**, then **Play with friends**, and gets a five-letter code and a link.
2. The others choose **Join a friend** on the start menu and type the code, or open the link.

- **The host's browser runs the town.** The others send what they want to do and are sent what is near them. If the host closes the page, the game ends for everybody.
- **Everything works together:** searching, building, fighting, guns, animals and cars. Friends can sit in a car you are driving, give each other food and water, and patch each other up.
- **Nothing pauses.** Time only speeds up when everybody is asleep or waiting.
- **If you leave or drop out,** your character gets away from any danger and is then safe at home until you come back. They keep everything they carry, do not get hungry, and a bite does not get worse while you are away. If they led a group, they lead it again when they return. Join again from the same browser to take them back, or choose **Join as somebody new** and the old one stays on as an ordinary resident. The host can choose **Let them carry on alone** under Play with friends instead, where they can be hurt or killed.
- **The host's town remembers everybody.** Friends' characters are saved with it, so it can be closed and opened again another day.
- **If you die,** you can come back as somebody new.
- **Connections** go straight from browser to browser. The free PeerJS service introduces them using the code. Some mobile and work networks block this. Players' browsers can see each other's internet address.

It does not work inside Claude, which does not let pages connect to other players. The code is in `js/co.js` and `js/ride.js`.

## Things and cupboards

Stand next to a fridge, cupboard, wardrobe, bathroom cabinet, bedside drawer, desk, bookcase, locker, shop shelf, car boot, garden shed, crate or body and choose **Search**. The first look takes a moment. After that a window opens with the box on one side and your bag on the other, and the game waits while it is open.

- **It is the same food the town lives on.** Meals, water, planks, medicine and weapons in a building are the ones the people there use. Empty a fridge and that household goes hungry; fill it and they eat. When people use things up, they go from the shelves.
- **Put things back:** anything can be stored in any box, 60 spaces each, or left on the floor.
- **Keypad locks:** open your own cupboards, fridge or a crate you built and choose **Lock it**, then pick four numbers. The same code works on all your locks and your character always knows it, so it cannot be lost. Nobody in the town can open or break a locked box, and your household cannot eat from it. A friend playing with you can only get in if you tell them the code. Three wrong tries shuts the keypad for an hour. You can change the code or take the lock off.
- **Taking what is not yours** is stealing if somebody sees. Shops charge until the town falls.
- **Each thing does its own job:** 15 foods and four drinks with different values, bandages and first aid kits, painkillers, chocolate, paperbacks that calm you, a warm coat, a torch that lights the way and draws the dead, cloth and cord for making things, and loose rounds that load into the right gun.
- **Backpacks are made, not found.** Open your bag and choose **Make**. A small backpack holds 15 more and takes 4 cloth and 1 cord. It can be made into a hiking backpack (30 more), and that into a frame backpack (50 more). It shows on your back. Cloth is in wardrobes and bedside drawers, or comes from cutting up a coat. Cord is in sheds, car boots and storage racks.
- **Boots hold far more than you can.** A hatchback takes 150, an estate car 240, a van 450 and an army truck 800.
- Your bag holds 20 without a backpack. Weapons go in your hands: one held and three spare.

## Seeing doors, and how close the camera is

Doors near you are outlined, even behind a wall or a roof. Yellow is a way in or out, thin white is a door inside, dashed is open and red is boarded up. Turn it off in the menu with **Outline doors**.

**View** in the menu has Normal, Bigger and Biggest. You can also zoom with the mouse wheel, `+` and `-`, or by pinching, and the game remembers it. The camera cannot turn, because the buildings are pictures made from one side.

## Climbing

Face it and press `V`, or pick it from the list (the button on a phone, `A` on a controller).

- **Low walls and hedges:** vault them. Run at one and you go straight over.
- **Fences:** climb them. It takes longer and uses more stamina.
- **Cars, benches and tables:** climb over. Not vans, lorries or buses.
- **Windows:** go in or out. Somebody else's window has to be smashed, which is loud, can cut your hand, and people may see you. Boarded windows have to be cleared first. Broken ones you climb through just by walking at them.
- **Upstairs windows:** a last way out. The drop hurts.

If one of the dead grabs you half way, you end up back on the nearer side. The code is in `js/climb.js`.

## Making things

Open your bag and choose **Make**. Each thing shows what it needs and how much you have, and the list at the bottom says where to find it. What is in a car boot or crate close by counts too.

| Material | Where from |
|---|---|
| Sticks | Any tree, by hand. Each tree gives again after a day |
| Stones | By the river, in fields, and on gravel and dirt |
| Cloth | Wardrobes, bedside drawers, storage racks, or cutting up a coat |
| Cord | Sheds, car boots, storage racks, now and then from a tree, or made from cloth |
| Scrap metal | Wrecked cars, under sinks, sheds, car boots and storage racks |
| Planks | Trees, with a hatchet or an axe |

- **By hand:** stone hatchet, stone knife, lock picks, wooden club, stone spear, backpacks, warm coat, bandages, first aid kits, cord.
- **At a workbench:** axe, claw hammer, crowbar, spade, spiked club, kitchen knife, sledgehammer. Build a workbench for 6 planks (Build, then Outside), or use one in a garage or barn.
- **A stone hatchet** cuts down trees, but takes half as long again as an axe and gives one plank less.
- **Crafting** is a skill. It makes you quicker, and now and then something is left over.

The code is in `js/gear.js`.

## Getting people to join you

Once somebody knows what is going on, stand by them and choose **Ask to join you**. There are three ways to put it: give two meals, say you are safer together, or ask for their help. The game shows how likely each is and the main reason, taken from how well they know you, how hungry, scared or lonely they are, what they have at home, whether your doors are boarded and whether you are armed. If they say yes, their household comes too.

- **Bag > People** shows who is with you, how they are, what is in the stores, and lets you give each adult a job or send them away.
- **Ask them to come with you** and they follow you, fight beside you and eat from your bag when they have to.
- **Where you live:** your house, any empty building once the town has fallen (**Make this your camp**), or a shelter you built yourself with walls, a door and a ceiling.
- **People come to the gate.** You let them in or turn them away, and can check them for bites first. If one of your own is bitten, you decide what happens.
- Let them go hungry or lose people and they stop trusting you. They can vote you out or walk away.
- You can also ask another group's leader to take you in.

## Lighting

- **HDR and bloom.** The scene is drawn in high dynamic range, and bright things spill light evenly in every direction.
- **Light in the air.** Sunbeams are worked out by stepping through the air above each pixel and checking the town's own shadow map, so roofs and trees cut them. Street lamps, fires, headlights, muzzle flashes and flares each fill a real volume. The air is clear at midday, hazy when the sun is low, and thick in fog.
- **Ambient occlusion and contact shadows** where things meet.
- **Soft shadows** that blur the further they fall.
- **Lamps have a direction.** Street lamps, rooms and fires light the side of things that faces them.
- **Sharp scenery.** On computers the buildings, streets and ground are drawn from art with twice the detail. The game starts on the ordinary art and changes over within a few seconds. It is packed in the graphics card's own compressed form to save memory. Phones keep the ordinary art, and so does any computer that cannot hold it. **Scenery** in the main menu turns it off. The code is in `js/hd.js`.
- **Smooth outlines** where one thing stands in front of another, found from depth so that brickwork stays crisp.
- **Faces.** Jaw, cheeks, nose and chin differ from person to person. Brows and mouth follow how they feel, older people have lines, some have freckles, and heads turn towards what they are watching. Skin, lips, eyes and hair each take the light differently.
- **Car paint and glass.** Paint has a clear shiny coat, windows reflect sky and rooftops, and dust gathers low on the doors.
- **Wet roads.** Rain leaves puddles, and roads and pavements mirror the cars, people, lamps and lit windows actually standing there. Only things on the screen can be reflected. Simple lighting leaves the mirrored part out.

**Lighting effects** in the main menu switches between Full and Simple. Phones use a lighter version of Full, and a device that still struggles drops to Simple by itself unless you have chosen. The code is in `js/volume.js`.

## Weapons and aiming

Whatever you carry is in your hands: 14 weapons and tools, each with its own shape (`js/arms3d.js`). Aim and you can walk one way while pointing another. The dotted line shows where the shot will go, and the two lines beside it how far it may stray: hold still and they close up. It turns red when something is in the way of it. Every shot uses a bullet and makes a noise, hit or miss. Bullets pass by living people.

## Animals

Sheep and hens at Mill Farm, rabbits in the fields, deer and a fox in each wood. They graze, keep to their herds, and run from people, loud noises, cars and the dead. Creep up and you get closer. Foxes come out at night and hunt rabbits and hens, and the dead kill whatever they catch.

Stand next to one and choose **Kill** or **Catch**, hit it, shoot it, or run it over. A wounded animal slows down and bleeds. Wild ones are much easier to reach if you hide first. A knife, cleaver or axe is needed to butcher a sheep or deer; hens and rabbits can be done by hand. Killing the farm's animals is stealing if you are seen. Hungry residents may walk out and kill a sheep too. Wild animals slowly come back; the farm's do not. The code is in `js/wildlife.js` and `js/beasts.js`.

## Cars and other vehicles

There are 12 kinds you can drive: hatchback, saloon, estate, sports car, 4x4, pickup, van, campervan, police car, ambulance, army truck and tractor. They are drawn in 3D, so they turn smoothly, the wheels roll and steer, the body leans in corners, and dents, cracked glass, blood, rain and snow show on them.

| | Xbox controller | Keyboard | Touch |
|---|---|---|---|
| Accelerate | RT | W | Accelerate |
| Brake, then reverse | LT | S | Brake |
| Steer | Left stick | A, D | Arrows |
| Handbrake | X | Space | Handbrake |
| Horn, or siren in a police car or ambulance | RB | Q | Horn, Siren |
| Get out | B | C or E | Get out |

- **Weight:** each vehicle has its own mass, power, brakes and grip. Rain, grass, snow and ice make it slide. A truck pushes a hatchback out of the way; a hatchback that hits a truck comes off worst.
- **Hitting things:** walls, trees and other cars damage the engine and glass, and can hurt you. Parked cars get shoved. Hit a moving car hard enough and the driver gets out and runs.
- **Hitting people and the dead:** slow bumps push, fast ones kill. Every body takes some of your speed. People who see you coming try to jump clear. Anyone you hit, and anyone who saw it, remembers. Children and other players always get out of the way.
- **Locked cars:** most are locked. The real key is in a drawer or cupboard in the house the car belongs to, or at the police station, hospital, depot, shop or army camp. The list tells you where.
- **Picking a lock:** move the pick, then hold turn. The closer the pick is to the right spot, the further the lock turns. Force it and the pick snaps. Lock picks turn up in bathrooms, desks, sheds, storage racks and pockets. Mechanics, police officers and joiners start with some. The town does not stop while you work.
- Petrol runs down, cans refill or siphon it, and noise draws the dead. People following you get in if there are seats.

The code is in `js/drive.js` (taking and parking cars), `js/motor.js` (how they move and hit things), `js/locks.js`, `js/vehicles.js` (sizes and engines) and `js/wagons.js` (the 3D models).

## Building

Press **Build** while playing. Cut down trees with an axe for planks (4 to 8 a tree). Axes turn up in sheds and the shop, and the joiner starts with one. Chopping and hammering are loud.

| Piece | Planks | |
|---|---|---|
| Foundation | 4 | Two metres square. They snap together, up to 240 |
| Wall, doorway, window wall | 2 each | Fit on the edge of a foundation |
| Ceiling | 2 | Needs a wall or another ceiling next to it |
| Bed | 2 | Goes on a foundation. You can keep it for yourself |
| Crate | 2 | Holds 60 of anything |
| Supply desk | 5 | Take things out of any of your storage |
| Fridge | 2, and 3 scrap metal | Holds 80. Fresh food and drinks |
| Food store | 6 | Holds 160. Tins, packets and drinks |
| Materials rack | 8 | Holds 260. Planks, cloth, metal and the rest |
| Weapon rack | 4, and 2 scrap metal | Weapons, tools and ammunition |
| Medicine cabinet | 3 | Medicine and cloth |
| Standing torch | 1, and 1 cloth | Burns whenever it is dark. Top it up with cloth or sticks |
| Fire drum | 2, and 3 scrap metal | Light and warmth |
| Vegetable bed | 2 | On grass or soil. Ready in six days, or under four if watered every day |
| Rain barrels | 6, and 2 scrap metal | Fill up when it rains |
| Fence, gate, barricade | 2 each | Go anywhere outdoors. You can see and fight over a barricade |
| Campfire | 2 | Keeps you warm for eight hours, longer if you feed it |
| Workbench | 6 | Goes outdoors or on a foundation. For making metal tools and weapons |
| Lookout tower | 10 | Goes outdoors. Tells you which way the dead are coming from while you are within about 45 metres |
| Home sign | 2 | Moves your home to where you put it |

**Drag to build.** Hold the mouse or a finger on the ground and drag to lay a whole row of walls, fences or foundations, round corners too. On a keyboard or controller, hold the build button and walk. Green shows what will go down and the bar shows the planks it takes. If you run out, the rest stays in blue until you have more.

**Blueprints.** A small hut, long house, fenced yard and watch post are ready to use, and **Save my design** keeps a copy of what you have built near you, to use again in any town. Putting a blueprint down is free. Stand by it and choose **Build the next part**: planks are only used as each part goes up, and people with you make it quicker.

**Change what you built.** Click or tap a wall or fence, or stand by it and choose **Change**. A wall can become a door or a window, a fence can become a gate, and either can be made stronger (three levels) or taken down for some planks back.

**Storage.** You put things away yourself, and each one only goes where it belongs: fresh food in a fridge, tins and packets in a food store or kitchen cupboard, medicine in a cabinet, weapons on a rack or in a shed. Crates and car boots take anything. A **supply desk** lists everything in all your storage close by, cupboards at home included, and you can take any of it out from there, but not put things in. What is in store counts as yours for building and making things.

**Locks.** Any box, and any door or gate you have built, can be locked with your own four number code. Nobody in town can open it. Somebody left inside a locked room can walk out but not back in. The dead can still break a door down.

**Lights.** Torches and fire drums burn only when it is dark. People near one are less frightened, but the dead notice people standing in the light from a little further off.

**Your camp grows.** It starts about 18 metres across and reaches out as you build, up to 48.

**Jobs.** If people follow you, open Bag, then People, and press a job to choose another. Farmers dig, water and pick vegetable beds. Others cut wood, mend walls and fill the lights. The code for all this is in `js/base.js`.

**Building out of a car.** Planks in a car boot or a crate within 15 metres count as yours to build with, so there is no need to carry them. It works with your own car, or one you have taken and can open. The bar shows how many are in your bag and how many are in the car. Stand by a heap of planks with a car close by and choose **Load** to put them straight in.

**Snapping.** Foundations line up beside each other. Walls, doorways and windows jump to the nearest free edge of a foundation, and free edges close by are marked in blue. Fences, gates and barricades join on to the end of a fence, shelter or wall that is already there. Green shows where the piece will go. Turn it to go round a corner.

**Where you live.** While you play, a house picture shows where your home is and a bed picture shows where you sleep. Too far away to see, the house sits at the edge of the screen with the distance. To move, put a home sign in your own shelter or outside an empty house, or go into an empty house and choose *Make this your home*. Your partner and children come too, and if you lead a group everybody does. You cannot move into a house where people live, or into a public building still in use. The last bed you built or slept in is yours. There can be one camp outside buildings at a time.

A shelter with walls all round, a door and a ceiling over every foundation is warm, and hides you from the dead unless they see you through a window. The dead cannot open doors or gates, but they batter whatever is in the way and it does give out. Pieces can be mended or taken down. Everything is saved with the town.

You cannot build in occupied gardens, on the river, on a road that cars still use, or in a way that shuts you or other people in. If you do get boxed in, by a parked car for example, keep walking and you squeeze out. Cars smash through what they hit. Shelters are one storey. Only the person you play builds; residents board up houses as before. The code is in `js/build.js` and `js/blueprint.js`.

## The map and dials

The round map shows the ground, buildings and what you have built, turned to match the view. The ring round it is health on the left and stamina on the right, and the small dials are food, water and sleep, or petrol, engine and windows in a car. Tap it to see further. Your home and the next tutorial step stay on the rim when they are off the map. The dead only appear if you could see or hear them yourself. The code is in `js/minimap.js`.

## Tutorial missions

Seven short missions teach the game as you play: find your feet, make a hatchet, build a shelter, store things properly, grow your own food, get ready for the dead, and find your people. They start by themselves the first time anybody plays on a device. Each step says which buttons to press, and a yellow arrow points the way. Steps tick off when you really do them, in any order, and each mission gives you materials for the next one. Start any of them from **Bag**, then **You**, or turn them on and off in the menu. The code is in `js/lessons.js`.

## Talking

Stand by somebody and choose **Talk to**. You pick what to say, and the answer comes from who they are: their character, job and family, what has happened to them, how they feel and what they think of you. What they tell you is real. Food at an empty house, a weapon, a car and its key, where somebody lives and who has died are all read from the town as it is. The one thing people lie about is a bite.

- **Ask** how they are, who they are, what they have seen, what they have been through, or about somebody they know.
- **Be kind or not:** comfort, reassure, joke, say sorry, say thank you, or have a go at them. It changes what they think of you.
- **Ask for help.** Whatever they give comes off their own shelves, so they only share what they can spare.
- **Favours.** Ask if there is anything they need. They may want food, water, medicine, planks, a weapon, or for you to look in on a relative. It goes on your list, and they give you something for it.
- **Your people:** ask somebody to join you, come along or take a job, all from the same window.

People also say hello as you pass, call out if one of the dead is behind you, and can be heard talking to each other. It is all written in `js/talk.js`; nothing is sent anywhere.

## Step in

The **Step in** button lets you set things off. You choose what and where; what people and the dead do about it is up to them.

- **Drop food, medicine or weapons:** a crate comes down by parachute. People who saw it may go for it, and may fight over it.
- **Flare:** people on their own may come to see who else does. The dead come too.
- **Car alarm:** tap a parked or abandoned car. Somebody may go out and stop it.
- **Radio message:** tap a public building. Each household decides whether to believe it.
- **Infect someone:** tap a person, or pick from the list. They get bitten and turn hours later, like anybody else. Before the outbreak this starts it, with only the person you chose. Adults only, and not somebody a player is playing as.
- **School bell:** pulls the dead across town to the school, even from a door they are hammering on.

It works before the outbreak as well. Everything goes in the events and the diary. The code is in `js/hand.js`.

## Hard choices

Nothing here is scripted. Each person weighs it with their own character and what they feel for whoever it is about.

- **Somebody is bitten:** once the household knows, the adults there decide whether to look after them, shut them in a room or turn them out. The leader's voice counts for more. They may argue about it, and somebody who loves them may leave with them.
- **Shut in a room:** if they turn, somebody goes in ready for it.
- **Running:** people who flee while the dead have hold of someone they know are remembered for it.
- **Going back:** when family are in trouble, people may go back for them. A friend can talk them out of it. Some stay put and have to live with that.
- **Breaking point:** strain builds while things are bad. Some break down, some snap and shout (which carries), some panic and run outside, some take food and leave. A friend may sit with them.

Under-16s are never bitten and never reach breaking point. The code is in `js/choices.js`.

## Getting out

- **Roadblocks:** police close Harrowby Road and Kirkfield Road at the edge of town. Drivers may be turned back, try to ram it, or leave the car and walk.
- **Jams:** an abandoned car stays where it stopped. The next one stops behind it, and so does a bus. Horns draw the dead.
- **Evacuation buses** can crash, meet the dead on the road, get stuck behind abandoned cars, or have somebody on board who is hiding a bite. Everyone gets off where it stopped, and that road has no more buses.
- **Cut off in the city:** some commuters never get back. Others walk home days later to find their family. A few are bitten on the way.
- **Left behind:** a frightened household may drive off without somebody. It is remembered.
- **Afterwards** the police give up and go, or are overrun. A weapon is left in the car.

Children can be frightened or separated, but are never hurt. The setting is Getting out: Easy, Risky or Nearly shut. Only roads east are closed; cars can still leave to the west. The code is in `js/exodus.js`.

## Close fighting

- **Grabs:** a lunge that lands is a hold, not an instant bite. There is a struggle, and the person gets loose, gets pulled free by somebody else, or gets bitten.
- **Knocked down:** people caught off guard, outnumbered or worn out can end up on the ground, which is harder to get out of.
- **Shoves and knockdowns:** breaking free pushes them back. Heavy blows can put them on the floor for a moment.
- **Stamina:** running, struggling and swinging use it up; rest brings it back. Tired people run slower, fight worse and fall back. It is on the Life card once the outbreak has started.
- **Doors:** when the dead hammer on an outside door, somebody brave enough inside may hold it shut. It lasts longer, until they tire or it breaks and throws them back.
- **Crawlers:** one whose legs are ruined keeps coming on its front. Slow, easy to miss, and it goes for the ankles.

Under-16s are still never grabbed or hurt. The code is in `js/fights.js`.

## Survivors from outside

Once the town has fallen, people start walking in from Thornley (past Harrowby) and Kirkfield, alone, in pairs, as families or as friends, by day.

- **Each one is a full person** with a past, a character, relationships, a job they used to do, and whatever they could carry. Their card and Story say where they came from.
- **They decide what to do:** ask at a group's gate, or take over an empty house. Children stay with their family.
- **At the gate** the leader weighs food, space, weapons, skills, children and their own character, then lets them in or turns them away. Both sides remember it.
- **Some hide a bite.** A careful leader may find it. Otherwise it goes in with them.
- **The number is limited.** Each town has between 14 and 27 people left who could come.

They come on foot; there are no cars yet. The setting is Survivors from outside: None, Some or Many. The code is in `js/arrivals.js`.

## The countryside

The three roads carry on east out of town, about 200 metres each, between dry stone walls. Hallam Lane and its bridge join them up, so you can drive a loop.

- **Harrowby Road, Farm Lane and Kirkfield Road** lead past fields, two woods, a footpath, the river bank and a lay-by. Harrowby is built (see below). Kirkfield and Thornley are not; their fingerposts point off the map.
- **Mill Farm** has food, firewood and a gun cabinet. In new towns a couple called Thackray live and work there. Groups can move in later.
- **People** walk out there in peacetime, drive out on it, crash on it, and leave town on foot along it.
- **Herds** and strays now mostly come down these roads, so they can be seen before they reach town.

## Places outside town

Seven places to drive to, all of which can be walked into, searched, boarded up and lived in.

- **Harrowby Services:** a shop and working petrol pumps. Without power you pump by hand, which is slow and loud. The tanks hold 40 cans. Some passing cars stop for petrol.
- **Low Wood Holiday Park:** six caravans and a reception.
- **Kirkfield Cottage Hospital:** two wards, a theatre, a canteen and a pharmacy with most of the medicine on the map.
- **Barlow's DIY:** tools and 46 planks.
- **St Oswin's Church:** ringing the bell brings the dead from half a mile around.
- **The army camp:** guns, food and medicine behind razor wire. A helicopter came down in the field across the lane.
- **Barker's Scrapyard:** wrenches and scrap.

When the town finds out what is happening, these places have already gone. The dead inside stand still until something wakes them. Townspeople and groups search them and can move in, by the same rules as anywhere else. Nobody works at them before the outbreak. The layouts and stocks are in `js/outposts.js`, and what happens there is in `js/far.js`.

## The open fields

East of the walled farmland the land opens out, with no walls: ploughed earth, green crops, stubble with bales, and grazing. Harrowby Road runs through it to Harrowby, Kirkfield Road runs off the map, and a farm track joins them with a bridge over the river. There are two tractors, a few abandoned vehicles, sheep, deer and rabbits, straw stacks, and two hidden bags of supplies. More fields carry on past the edge of the map in every direction; you can see them but not walk there.

The fields are laid out in `open()` in `js/world.js`. Towns saved before they existed load normally and get them.

## Harrowby

A stone market town at the far end of the open fields, about 400 metres east of Alder Road and north of the river. Market Street, Beck Street and Mill Bank, with 17 homes, a market, a cafe, a pub, a surgery, a police house, a school, and a green with a market cross and stalls.

- **Its own people.** Around 60 residents with their own homes, jobs, school places, friends and quarrels. They are the same kind of full person as in Alder Road, and they use their own shops, pub, doctor and police.
- **Two buses.** One runs out from Alder Road to Harrowby and one runs back. People use them to see friends or look round the other town, then go home again. Some friendships cross between the towns.
- **How the infection travels.** Nothing carries it on purpose. It goes with bitten passengers and visitors, with people fleeing on foot or by car, and with herds coming down Harrowby Road. Some games Harrowby falls on day 2, some later, and it can be hit first.
- **No rescue.** No evacuation buses are sent there, and the police roadblock at the edge of Alder Road stops its cars going west.
- **Afterwards** its buildings can become camps, and its groups can trade with groups in Alder Road.
- **Finding it.** Town, then Show Harrowby. In the character maker, choose Lives in: Harrowby.
- **Older saved towns** gain it. If the outbreak has not taken hold yet its people are there too; if it has, the town is empty, with some of the dead inside.

The plan is at the end of `js/plans.js`, the streets are in `harrowby()` in `js/world.js`, and the stone shopfronts, signs, market cross and stalls are made by `tools/bake/harrowby.py`.

## Winter

Winter comes a week after the start unless you change it in the settings. It can start now, in three weeks, or never. It lasts about two and a half weeks.

- **Weather** runs by itself from the town's own number and date: temperature, rain, fog, snow, blizzards and cold snaps. The Weather buttons override it; Natural hands it back.
- **Snow** builds up, melts, and keeps footprints and tyre marks until fresh snow fills them. The river freezes. Days are shorter.
- **Cold** only bites once the power is off. Adults can freeze to death. People cut firewood, light fires indoors, burn furniture when there is no wood, and look for warm clothes. Under-16s get cold but never freeze.
- **Food** gets harder: frost kills crops, nothing can be planted, and fishing is slower through the ice.
- **The dead** slow down below zero, to about a third of their speed in the worst of it.

The code is in `js/season.js` and `js/tracks.js`.

## Start menu and settings

The start menu offers Continue, New simulation and Settings, with a copy of the town running behind it. What you saved is not touched by that copy. Add `?play` to the address to skip the menu.

- **The dead:** how far they see (about 8 to 36 metres by day), hearing, speed, toughness, how long infection takes, and arrivals from outside town. These can be changed at any time.
- **The people:** nerve, kindness and how readily they form groups. These shift everyone, and each person keeps their own character. They can be changed at any time.
- **The town:** when the first bites happen, how many first cases, food, and guns. These are chosen when a simulation starts. Getting out and Survivors from outside can be changed at any time.

Presets: Normal, Slow burn, Nightmare, Dog eat dog, Quiet town (no outbreak). The choices are saved with the town. Every setting changes a number the simulation already uses, listed in `js/rules.js`.

## Your towns

**Your towns** on the start menu keeps up to six towns. Starting a new one puts the old one away instead of replacing it. Each can be renamed, copied, deleted, or saved to a small file that opens on another device.

The town being played is saved every 25 seconds and when the page closes. All six are kept in the browser's own database, on that device only. Clearing browsing data deletes them, and some browsers clear sites that have not been opened for a while, so save the ones you care about to a file. The code is in `js/slots.js`.

*Back to day 1* and *New people* in the More panel still restart the town you are in.

## Stories and numbers

- **Story**, on a person's card, is everything that has happened to them, day by day, with the people involved linked. It can be copied as text.
- **Town** (top of the screen) has the population over time, causes of death and records, a town diary, and the people with the most in their stories so far.

Every line is something the simulation did. Nothing is added for effect. Towns saved before phase 5 only have their recent history.

## Filming

- **Director** picks shots by itself from whatever is going on, follows fights and big events, and shows ordinary life when it is quiet. It never causes anything. "Slow it down" drops to normal speed during action.
- **Move** plays a smooth camera move between two views you set, over 5 to 40 seconds.
- **Frame** crops to 16:9, 9:16 or 2.39:1. **Captions** name people and events in the picture.
- **Record** saves a video with sound, without the buttons, for up to 5 minutes. It is made on the device and nothing is uploaded. MP4 where the browser supports it, otherwise WebM.

### Clips that film themselves

**Film > Find clips for me** runs the town ahead and films good moments in 9:16 (1080 by 1920, or 720 by 1280 on slower devices), about 20 to 35 seconds each, up to 10 in one go.

- The simulation knows some things before they happen: when a bite will turn, whether a gate is about to give, whether a bus will make it. So filming starts just before, not after.
- It looks for hidden bites being found, people turning, bodies getting up, ambushes, sieges, gates breaking, bus crashes, arguments over a bite, people turned out, people going back for somebody, strangers at the gate, breakdowns, and people walking home. It never causes any of them. A take that comes to nothing is thrown away. It does not choose under-16s as the subject.
- Each clip has a title for the first few seconds, captions, the day and the number left alive, and a question at the end. Night scenes are brightened in the video only.
- **My clips** lists them to watch, save, share, or delete, with post text to copy. Up to 20 are kept in the browser's own storage. Nothing is uploaded or posted.
- When a town is finished it starts a new one. **Put my town back** returns to the town as it was before.
- The page has to stay open and in front. If the tab is hidden, that take is dropped.

### Stream mode

**Film > Stream mode** lets people watching a live stream vote on what happens. They type 1, 2 or 3 in the chat.

- Votes choose events (a herd, a food drop, a power cut, fog and so on), who the camera follows, and what kind of town comes next when this one ends. An event is only offered when it can really happen, and the simulation decides what follows from it.
- **Test buttons** try it without a stream. The picture says TEST while they are in use.
- **Count by hand** lets you press 1, 2 or 3 as you read the comments. It works with any site, on any device, with nothing to install.
- **TikTok chat** needs the small free helper in `tools/tiktok/`, because a web page cannot read a TikTok chat itself. Its README has the steps. It is unofficial, TikTok's terms do not allow automated reading of its pages, and it can stop working if TikTok changes something. If it cannot find your LIVE, paste the link from Share into its window.
- It normally runs a separate new town, so your own towns are not touched. The tall layout leaves the lower part of the picture clear for TikTok's own chat.
- One vote for each viewer, and they can change it until time runs out. A tie is settled at random. Under-16s are never offered as someone to follow.
- It does not work in the copy inside Claude, which cannot connect to other programs.

## Layout

    index.html         page and interface
    js/plans.js        town map, floor plans, buildings (data)
    js/outposts.js     the places outside town: plans, positions and stocks (data)
    js/far.js          the dead, weapons, petrol pumps and church bell out there
    js/co.js           playing with friends: running the town for others, and joining one
    js/ride.js         sharing a car, and handing things to another player
    js/lib/            PeerJS, which introduces the browsers to each other (MIT)
    js/world.js        turns the plans into tiles, sprites, lights and activity spots
    js/people.js       households, names, looks, traits, jobs, first memories
    js/sim.js          decisions, needs, conversations, relationships, saving
    js/nav.js          pathfinding and walking
    js/traffic.js      cars and the bus
    js/arms.js         weapons, stashes, boarding up and breaking in
    js/outbreak.js     infection, the dead, fighting back, and how the town reacts
    js/farm.js         wheat, farm work, the farmers and the tractor
    js/groups.js       survivor groups, leaders, trade, raids, burials, farming
    js/slots.js        several saved towns, and towns as files
    js/arrivals.js     survivors walking in from Thornley and Kirkfield
    js/hold.js         walls, works, rules, radio and named settlements
    js/hand.js         the things you can set off with Step in
    js/choices.js      bitten people, running, going back and breaking point
    js/exodus.js       roadblocks, jams, evacuation buses and people walking home
    js/fights.js       grabs, shoves, stamina, holding doors and crawlers
    js/haul.js         food running out, the dead building up, and buildings full of them
    js/season.js       weather, temperature, snow, short days and what the cold does to people
    js/tracks.js       footprints and tyre marks in the snow
    js/rules.js        every setting, its presets and the numbers behind them
    js/menu.js         start menu and settings screen
    js/chronicle.js    the permanent record: events, personal journals, hourly counts
    js/book.js         story, diary and numbers screens
    js/director.js     automatic camera and planned moves
    js/skills.js       skills, aims and the summary at the end
    js/stream.js       stream mode: votes, events and the line to the chat helper
    tools/tiktok/      the chat helper (Node.js, AGPL-3.0)
    js/recorder.js     video recording, framing and captions
    js/arms3d.js       the shape of every weapon and tool
    js/volume.js       bloom, light in the air, ambient occlusion
    js/wildlife.js     how the animals behave
    js/beasts.js       how the animals are drawn
    js/drive.js        taking, starting and parking cars
    js/move.js         how you move: speeds, acceleration, turning, lean (all the numbers to tune)
    js/motor.js        how cars move, crash and run things over
    js/locks.js        car keys, locks and the picking game
    js/vehicles.js     every kind of vehicle: size, weight, engine
    js/wagons.js       how the vehicles are drawn
    js/build.js        foundations, walls, fences, fires and felled trees
    js/hero.js         the person you play: movement, actions, bag, fighting, character creation
    js/rummage.js      your bag and everything you can open
    js/lead.js         asking people to join, and what you can tell them to do
    js/blueprint.js    rows, blueprints, changing walls and keypad locks
    js/climb.js        vaulting, fences and windows
    js/doors.js        outlines on the doors near you
    js/gear.js         backpacks, making things, and using what is in a boot close by
    js/keypad.js       the keypad window
    js/base.js         storage, lights, vegetable beds, door locks, camp size and jobs
    js/talk.js         conversations, favours and speech bubbles
    js/words.js        how memories are turned into speech
    js/lessons.js      the tutorial missions
    js/minimap.js      the round map, health, stamina and the dials
    js/items.js        every item, and what each cupboard holds
    js/icons.js        the pictures of the items
    js/band.js         how people weigh up joining, following, camps and requests at the gate
    js/control.js      controller, keyboard, mouse and touch input
    js/playui.js       the play screen, bag, character maker and end screen
    js/clips.js        finds moments and films them, and stores the finished clips
    js/figures.js      the 3D people: skinned meshes, blended poses, faces, clothes, shadows
    js/music.js        the generated piano and strings score
    js/theme.js        the start menu's track, which fades out when the game starts
    js/sound.js        positional sound: what you hear depends on where the camera is
    js/sounds.js       where each recorded sound starts in audio/real.mp3 (written by tools/bake/sfx.py)
    js/synth.js        makes the few sounds with no recording, and stands in if the recordings do not load
    js/lighting.js     lamps, daylight indoors, sun shadows
    js/render.js       WebGL 2 sprite renderer
    js/main.js         loop, camera, input, interface
    art/               generated sprite atlases
    tools/bake/        Blender scripts that generate the art

`npm run check` simulates the town without a browser. Add a number of days: `npm run check -- 7`.

## Rebuilding the art

    pip install bpy OpenEXR opencv-python-headless pillow rectpack
    cd tools/bake
    git clone --depth 1 https://github.com/makehumancommunity/makehuman
    python flat.py && python build.py && python props.py props && python props.py green && python cars.py && python cars16.py && python civic.py && python camp.py && python country.py && python farm.py && python places.py
    python people.py c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 c10 c11 c12 c13 c14 c15 c16 c17 z0 z1 z2 z3 z4 z5 z6 z7
    # the MakeHuman system clothes, shoes and hair named in wardrobe.py go in tools/bake/mhc/ (npm package makehuman-data has them)
    python wardrobe.py && python people3d.py
    python pack.py

`people3d.py` writes the skinned people (`art/people3d.json`). The older sprite versions of people that `people.py` and `pack.py` also make are no longer used.

For the double-detail art, copy `tools/bake` to a second folder, put the files from `tools/bake/hd` over the top, run the same scripts there, then `python packhd.py`. It lines everything up with the ordinary sheets.

Run `node used-sprites.mjs` before `pack.py` if the town uses new sprites.

## Credits

Sound effects: recordings released under CC0 by [Kenney](https://kenney.nl), authors on [OpenGameArt](https://opengameart.org) and [Freesound](https://freesound.org) authors through FSD50K, trimmed, layered and re-pitched here. Every source file is listed in `audio/credits.txt`.

Start menu track: "Breath Behind The Door" (`audio/menu.mp3`), supplied by the repository owner.

Fonts: Barlow and Barlow Condensed (SIL Open Font License, `art/barlow-OFL.txt`). All buildings, furniture, vehicles, plants and their textures are original and generated by the scripts here. Body meshes, clothes, shoes, hairstyles and the zombie walk capture come from [MakeHuman](https://github.com/makehumancommunity/makehuman) (assets released under CC0), fitted, recoloured and re-textured here. Not affiliated with Project Zomboid; it contains none of that game's assets or code.
