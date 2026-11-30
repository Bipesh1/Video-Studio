import { z } from 'zod';

/**
 * Explainer graphics of What's the Catch? (its own style, `styles/fine-print/guide.md`; Biku
 * picked the look on 2026-10-15). A shot shows one, in place of a scene, and its pieces arrive
 * one at a time: each piece may name `on`, a word of the shot's words, and comes in as that
 * word is spoken. A piece without `on` comes in after the one before it.
 */

/** A word of the shot's words that a piece comes in on. */
const on = z.string().min(1).max(40).optional();
const label = z.string().min(1).max(28);

/** One or two short lines at the top; `stress` is the line in red. */
const titleSchema = z
  .object({
    lines: z.array(z.string().min(1).max(24)).min(1).max(2),
    stress: z.number().int().min(0).max(1).optional(),
    /**
     * Up at once, a word after another in the first second, instead of each word waiting to be
     * said: for the question a video opens on, which must be on screen within its first three
     * seconds (Biku's rule, 2026-10-11) even when the narrator says its words last.
     */
    now: z.boolean().optional(),
  })
  .strict();

export const GRAPHIC_SCENES = ['cinema-counter', 'cinema-auditorium', 'coffee-counter'] as const;
/** The things of each scene that can arrive one by one; the rest of the scene is always there. */
export const SCENE_THINGS = {
  'cinema-counter': ['board', 'machine', 'bucket', 'hand'],
  'cinema-auditorium': ['screen', 'pipe', 'smell'],
  // A coffee shop counter, drawn in the 2.5D world (2026-10-16, "Why Every Screen Asks You for a
  // Tip Now"): the card tablet, its tip buttons, the tablet turning round to face you, the price
  // sign, a takeaway cup, the faceless barista, the barista's look at the screen, the CUSTOM
  // button lighting up, a finger pressing it, and the camera closing in on the screen.
  'coffee-counter': [
    'tablet',
    'buttons',
    'turn',
    'sign',
    'cup',
    'barista',
    'gaze',
    'custom',
    'finger',
    'zoom',
  ],
} as const;
export const SCENE_ITEMS = [
  'board',
  'machine',
  'bucket',
  'hand',
  'screen',
  'pipe',
  'smell',
  'tablet',
  'buttons',
  'turn',
  'sign',
  'cup',
  'barista',
  'gaze',
  'custom',
  'finger',
  'zoom',
] as const;

/**
 * The journey worlds (Biku, 2026-10-17: "the animation should be very immersive, not a bunch of
 * slideshows ... like opening up a planet and showing it"): one drawn world the camera travels
 * through without a cut, from the thing in your hand out to space and into a satellite, while
 * things open up to show their inside. Each world has places the camera stops at (`STOPS`) and
 * things that arrive on the words that name them (`THINGS`).
 */
export const JOURNEY_WORLDS = [
  'orbit',
  'water',
  'sunset',
  'dive',
  'body',
  'memory',
  'haiti',
  'soil',
  'bite',
  'mother',
  'moon',
  'plague',
  'line',
  'jupiter',
] as const;
export const JOURNEY_STOPS = {
  // The Earth, its GPS satellites, and you on a street with your phone (2026-10-17, "Why Your
  // Phone's Map Needs Einstein"): the phone's screen, you in the street, the clouds over the
  // city, the whole Earth with the satellites round it, the sky above you with four satellites,
  // one satellite close, the inside of that satellite, the Earth in its well of gravity.
  orbit: ['phone', 'street', 'clouds', 'earth', 'sky', 'satellite', 'inside', 'well'],
  // A glass of water and where its water came from (2026-10-18, "Why Is the Water in Your Glass
  // Older Than the Sun?"): the glass on the kitchen counter, one drop on its rim, the tap above
  // it, the coast outside the window, one water molecule inside the drop, the whole Earth, a
  // comet, the Sun, the Sun and its planets, the dark icy cloud before the Sun, one speck of dust
  // in it, the cloud falling into a disk, the young Earth, and the house with its shower and rain.
  water: [
    'glass',
    'drop',
    'tap',
    'outside',
    'molecule',
    'earth',
    'comet',
    'sun',
    'system',
    'cloud',
    'dust',
    'disk',
    'young-earth',
    'house',
  ],
  // A beach at sunset (2026-10-18, "Why Is the Sun Already Gone When You Watch It Set?"): the
  // phone's screen filming it, the beach with you and the Sun on the sea, closer to the sea, the
  // glass of water on its towel, its straw at the waterline, the sky above cut open into its
  // layers of air, a high Sun over them, the curve of the Earth with a low Sun, your phone with
  // the horizon, the real Sun below it, both Suns with the phone in front, and the low Sun close.
  sunset: [
    'screen',
    'beach',
    'sea',
    'glass',
    'straw',
    'sky',
    'high',
    'curve',
    'phone',
    'below',
    'gap',
    'sunclose',
  ],
  // Holding your breath (2026-10-19, "Could Humans Evolve to Hold Their Breath Like Seals?"):
  // places joined by water, the camera diving into one and coming up in the next. Your bathroom
  // (the bath with you under the water, the counter beside it, wide and from above; inside your
  // chest, the lungs, the heart, your whole body, the spleen, close in among its red cells and
  // in the blood they pour into), the Earth from space, a cold sea with a seal, the Bajau's warm
  // sea (their village, a family on its platform, the houseboats, a diver on the reef, the scan
  // on the shore and a gene inside it, a journal page in the sky and its figure), and the pool of
  // the breath-hold record with its oxygen tank.
  dive: [
    'bath',
    'counter',
    'figure',
    'rise',
    'chest',
    'lungs',
    'heart',
    'limbs',
    'spleen',
    'cells',
    'stream',
    'globe',
    'seal',
    'village',
    'family',
    'boats',
    'reef',
    'scan',
    'scan-close',
    'dna',
    'page',
    'page-figure',
    'pool',
    'tank',
  ],
  // Where your fat goes (2026-10-21, "Where Does Your Fat Go When You Lose Weight?"): a show in a
  // hall. On its stage a house set of three rooms (a living room with a sofa, your bathroom with
  // you on the scale, a gym with a treadmill) and a giant old balance with two scientists; the
  // experts stand in rows in front. Your feet on the scale, you on it, the whole hall, the rows of
  // experts, the blob of fat over the scale and its atoms; the breath cloud, the sweat, the
  // dinner plate in the cloud; the gym, the sofa, the balance, its two pans and its beam. Inside
  // you, in a cutaway: the belly, one fat cell, the oil's chain of atoms, the nose, the lungs, the
  // chain pulled apart, the two leftovers, the blood.
  body: [
    'feet',
    'scale',
    'hall',
    'crowd',
    'blob',
    'atoms',
    'belly',
    'cell',
    'chain',
    'nose',
    'lungs',
    'pieces',
    'leftovers',
    'blood',
    'cloud',
    'sweat',
    'gym',
    'balance',
    'left-pan',
    'right-pan',
    'beam',
    'sofa',
    'plate',
    // Close on the front row (2026-10-22, after a study of Kurzgesagt's staging: big subjects,
    // a camera that keeps moving): the doctors, the dietitians, the trainers, the two signs, the
    // trainer flexing; and close on the toilet beside you on the stage.
    'doctor',
    'dietitian',
    'trainer',
    'signs',
    'flex',
    'toilet-seat',
  ],
  // Your first memory (2026-10-23, "Your First Memory Might Never Have Happened"): you in a
  // dusk with your memory bubble over you (you, the bubble, the newborn bubble, the age ruler
  // beside you), the crowd of 6,641 you stand in (near, then all of it); the inside of a
  // toddler's head (the head, its brain); the pram memory in a sunny garden (from the side,
  // from above, from inside the pram); the printed photo; the album and the dinner table.
  memory: [
    'you',
    'bubble',
    'newborn-bubble',
    'ruler',
    'crowd-near',
    'crowd',
    'head',
    'toddler-brain',
    'garden',
    'pram-above',
    'pram-inside',
    'photo-back',
    'album',
    'dinner',
  ],
  // The first history Short (2026-10-28, "How Haiti's Revolution Doubled the Size of America"):
  // a drawn map of North America and the Atlantic in 1803 (the United States and Louisiana, the
  // Gulf and the island, the whole ocean, the island close, the West), and the scenes the camera
  // goes down into from it: a Paris street, Napoleon's study, the cane fields at night, the
  // harbour of Cap-Francais, the French fleet in the bay, the army hospital, the general's empty
  // room, a Paris office, the square at Gonaives.
  haiti: [
    'map-1803',
    'map-gulf',
    'map-atlantic',
    'map-island',
    'map-west',
    'map-europe',
    'paris-street',
    'study',
    'fields',
    'harbour',
    'bay',
    'hospital',
    'room',
    'office',
    'gonaives',
  ],
  // The forest floor at the size of a cell (Rule Zero, 2026-11-08, "The Cells That Volunteer to
  // Die"): a fingertip on a wet leaf; the soil seen from above, where lone amoebae feed among
  // bacteria (the field, one amoeba close), the crowd streaming together and the slug; and the
  // soil seen from the side, where the slug grows its tower (the whole tower, the foot of the
  // stalk close, the spore sack at the top) and a second tower of two families (whole, its foot).
  // Then the Cheat on top of the tower of two families; the lab of 2011 with its dishes; the
  // wild forest floor with its towers of one family each; your body of thirty trillion cells
  // against the stars; and your skin close, its cells gold.
  soil: [
    'leaf',
    'field',
    'feed',
    'streams',
    'tower',
    'stalk',
    'top',
    'mixed',
    'ride',
    'mixed-top',
    'lab',
    'wild',
    'body',
    'skin',
    'lab-near',
    'wild-near',
    'body-near',
    'crown',
  ],
  // The world of a cancer that jumps bodies (Rule Zero, 2026-11-10, "The Cancer That Outlived Its
  // Dog"): a sunny street with one dog, the misty past where a line of ghost dogs runs back through
  // time (the first of them far away), an old dog alone; a night island of devils (one devil's face
  // close), the same island at dawn; the map of Tasmania and the sea round it; the inside of a
  // scratch where cells wear name tags (the police at the cheat, close); the seabed; your hand; a
  // city at dusk.
  bite: [
    'street',
    'street-wide',
    'island-wide',
    'chain',
    'old-dog',
    'first-dog',
    'first-dog-close',
    'island',
    'face',
    'dawn',
    'map',
    'sea',
    'inside',
    'check',
    'seabed',
    'hand',
    'city',
  ],
  // A mother and her grown son (Rule Zero, 2026-11-16, "Your Mother Is Still Inside You"): an
  // evening kitchen where the two are drawn as bodies of glowing cells (wide, then the two, then
  // his arm); the inside of his arm, his blue cells with her orange ones among them (the Saint's
  // cell close); a cool hospital room with a new kidney; the mother pregnant (whole, then her
  // belly opened on the baby and the placenta); the placenta's wall at the size of cells.
  mother: [
    'kitchen-wide',
    'kitchen',
    'arm',
    'inside',
    'saint',
    'ward',
    'womb',
    'belly',
    'wall',
    'wall-close',
    'wall-saint',
    'node',
    'list',
    'wall-his',
    'mum',
    'head',
    'brains',
    'son',
  ],
  // The Earth without its Moon (Rule Zero, 2026-11-18, "What If the Moon Never Formed?"): the
  // Earth turning with its axis and a degree counter (close, wider, on its globe stand), the Moon
  // close with the Saint's face, the planets far off tugging; the Sun and the year; a 1993 screen.
  moon: [
    'earth',
    'earth-wide',
    'globe',
    'moon',
    'tugs',
    'orbit',
    'screen',
    'screen-earth',
    'open',
    'open-earth',
    'lab',
    'lab-screens',
    'seasons',
    'year',
    'classroom',
    'office',
    'crt',
    'goodbye',
    'side',
    'two',
    'poles',
    'nasa',
    'path',
    'path-far',
    'clock-you',
    'clock',
    'forest',
    'branch',
    'flight',
    'flight-wide',
    'bird-close',
    'rhythm',
    'rhythm-close',
    'rhythm-far',
    'crops-sky',
    'crops',
    'open-close',
  ],
  // "Did a Plague Rewrite Your Immune System?" (2026-11-22): the tooth under the lamp and its
  // root; London in 1349 and the mother's door; the graves and the after band; the crowd on the
  // road; the cell's recipe, its pages, and the skin below.
  plague: [
    'p-two',
    'p-family',
    'p-odds',
    'p-nest',
    'p-nest-close',
    'p-line',
    'p-line-you',
    'p-gut',
    'p-gut-close',
    'p-gene',
    'p-body',
    'p-body-close',
    'p-read',
    'p-grave',
    'p-three',
    'p-half',
    'p-you',
    'p-cell',
    'p-spared',
    'p-book',
    'p-mother',
    'p-you-end',
    'city',
    'city-close',
    'germ',
    'lab',
    'rat',
    'tooth',
    'tooth-close',
    'root',
    'street',
    'tower',
    'door',
    'door-close',
    'street-line',
    'graves',
    'after',
    'crowd',
    'crowd-close',
    'recipe',
    'pages',
    'recipe-down',
  ],
  // The one-thread plague Short (2026-11-26, treatment-one-thread.md): one place, the line of
  // everyone you come from, and one camera that never cuts (LineWorld.tsx keeps its own camera).
  line: ['line'],
  // Rule Zero's first long video (2026-11-28): one fall into Jupiter, wide, one camera
  // (JupiterWorld.tsx keeps its own camera).
  jupiter: ['jupiter'],
} as const;
export const JOURNEY_THINGS = {
  // The map's blue dot, the satellites, a beam a satellite would shine if it watched you (and
  // its cross), the time signals rippling down, the satellite's shell opening on its clock, the
  // four distances meeting at you, a clock on the ground beside a clock in orbit, the grid of
  // gravity, the blue dot sliding away, and the clock set slow.
  orbit: [
    'dot',
    'satellites',
    'beam',
    'no-beam',
    'signals',
    'open',
    'ranges',
    'clocks',
    'well',
    'drift',
    'slow',
  ],
  // The drop and the frost creeping over it, the tap dripping, the sea, the clouds and the rain,
  // the molecule and its atoms opening out, one hydrogen growing heavy and glowing, the oceans,
  // a comet, the Sun, the heavy hydrogen fading in its heat, the picture shrinking into a
  // computer's screen and frost creeping over that, time running back to the cloud before the
  // Sun, the speck of dust, the coat of ice, the cloud falling in to make the Sun and planets,
  // rocks falling to the young Earth, time running on to today, a shower, rain on the window.
  water: [
    'drop',
    'frost',
    'tap',
    'sea',
    'clouds',
    'rain',
    'molecule',
    'open',
    'heavy',
    'oceans',
    'comet',
    'sun',
    'fade',
    'computer',
    'screen-frost',
    'rewind',
    'dust',
    'ice',
    'collapse',
    'planets',
    'rocks',
    'today',
    'shower',
    'raindrop',
  ],
  // The Sun on the phone's screen, the shimmer over the sea, the phone held up, the Sun sitting on
  // the sea, the straight line everyone imagines (and it cracking away), the straw, the layers of
  // air opening, a beam coming down through them, a high Sun, a low Sun and its beam skimming the
  // air, riding the beam into the phone, the straight line back to the Sun on the sea, the real
  // Sun below the horizon, the phone in front, the Sun squashed into an oval, and the outline of
  // the real Sun under the waterline on the screen.
  sunset: [
    'sun',
    'shimmer',
    'phone',
    'sun-on-sea',
    'straight',
    'crack',
    'straw',
    'layers',
    'beam',
    'high-sun',
    'low-sun',
    'skim',
    'ride',
    'straight-back',
    'real-sun',
    'screen-front',
    'oval',
    'ghost',
  ],
  // A seal's shape in the bath's ripples, the Earth's halo, your lungs opening, the oxygen
  // fading, the heart slowing, the blood leaving the hands and the feet, the spleen named, its
  // sponge of red cells squeezing, the cells pouring out and a tank drawn round them, the seal's
  // spleen glowing, the houseboats, a bigger tank inside a Bajau, the diver, the fish, the two
  // spleens on the scan, a tennis ball beside them, the strand of DNA, a thousand years passing,
  // the journal page, its gene glowing, a hormone with a question mark, the record's clock, the
  // oxygen tank, your heart glowing, your spleen squeezing, you coming up, the counter stopping.
  dive: [
    'ripple-seal',
    'halo',
    'lungs',
    'fading',
    'heart',
    'hands',
    'feet',
    'spleen',
    'squeeze',
    'pour',
    'tank',
    'seal-spleen',
    'houseboats',
    'big-tank',
    'diver',
    'fish',
    'bajau-spleen',
    'saluan-spleen',
    'tennis',
    'genes',
    'years',
    'journal',
    'gene',
    'hormone',
    'record',
    'oxygen-tank',
    'heart-glow',
    'spleen-squeeze',
    'surface',
    'stop',
  ],
  // The scale's number, the blob of fat lifting off, the doctors, dietitians and trainers, the red
  // cross over them, their signs (energy, heat, muscle), one pointing at the toilet, the blob
  // breaking into atoms, the belly's fat cells, the oil in one, its carbon, hydrogen and oxygen, a
  // breath in, the lungs lifting a barbell, the chain snapping apart, oxygen joining each piece,
  // the water, the gas, a glass of soda, the blood, the lungs, the breath out, a drop of sweat,
  // the toilet, burger-shaped puffs, the scientists, the four blocks on the balance, the beam
  // level, panting, dizzy stars, the dinner plate in the cloud.
  body: [
    'readout',
    'fat-blob',
    'doctors',
    'dietitians',
    'trainers',
    'asked',
    'wrong',
    'energy',
    'heat',
    'muscle',
    'toilet',
    'atoms',
    'cells',
    'oil',
    'carbon',
    'hydrogen',
    'oxygen',
    'inhale',
    'barbell',
    'apart',
    'joins',
    'water',
    'gas',
    'soda',
    'blood',
    'lungs-in',
    'exhale',
    'sweat',
    'pee',
    'burgers',
    'scientists',
    'fat-block',
    'oxygen-block',
    'gas-block',
    'water-block',
    'level',
    'panting',
    'dizzy',
    'plate',
  ],
  // The memory bubble opening, the pram in it, the picture glitching, the newborn bubble and
  // its pop; the head opening, the toddler brain, the three age candles, the memory boxes that
  // fade; the crowd, its yellow four in ten, the brighter 893, your hand going up, pram
  // bubbles everywhere; the garden view tipping to above, and down into the pram; the bubble
  // turned over to a printed photo, the album, the dinner table, the collage; the age ruler and
  // the bubble sinking below three; your eyes closing.
  memory: [
    'bubble',
    'pram',
    'glitch',
    'newborn',
    'pop',
    'head',
    'brain',
    'candles',
    'boxes',
    'crowd',
    'asked',
    'yellow',
    'one-or-younger',
    'hand-up',
    'prams',
    'above',
    'inside',
    'flip',
    'album',
    'dinner',
    'collage',
    'ruler',
    'sink',
    'eyes-shut',
  ],
  // The mascot's tiny purse and its tag (NEW ORLEANS); Louisiana lighting up gold, today's small
  // state inside it, and the two lands the same size; Napoleon turning to his wall map; the
  // ships of food to the island, and the island glowing; the torches in the cane, the flag over
  // the harbour; the French fleet crossing and the plan (SLAVERY); the hills and the camps, the
  // mosquito, the shutters closing; the supply ships fading, Britain's warships, the coin; the
  // letter, the purse opened; three cents an acre, the border sweeping west; the new flag, the
  // island alone with 1862; the line of light from the island into the middle of the map.
  haiti: [
    'purse',
    'purse-tag',
    'louisiana',
    'state',
    'as-big',
    'napoleon',
    'supply',
    'island',
    'torches',
    'flag-harbour',
    'fleet',
    'plan',
    'camps',
    'mosquito',
    'shutters',
    'supply-fade',
    'britain',
    'cash',
    'letter',
    'purse-open',
    'cents',
    'doubled',
    'flag-haiti',
    '1862',
    'light',
  ],
  // The amoebae streaming together; the tower rising with one cell in five turning gold; the
  // label on the amoeba and the bacteria it eats; the hunger pulse; the crowd following it and
  // the slug; the tower; the stalk cells dying gold and the share; the seeds blowing away; the
  // Saint at the foot of the stalk; the Cheat slipping past; the tower of two families and the
  // cheats' share of its seeds; the Cheat riding up.
  soil: [
    'streams',
    'rise',
    'one-in-five',
    'amoeba',
    'bacteria',
    'pulse',
    'follow',
    'slug',
    'tower',
    'dies',
    'percent',
    'seeds',
    'saint',
    'cheat',
    'mixed',
    'share',
    'ride',
    'smug',
    'dishes',
    'spread',
    'fell',
    'wild',
    'nine',
    'body',
    'count',
    'stars',
    'gold-body',
    'germ',
    'wave',
    'tiny',
  ],
  // The red glow leaving the dog, the cells hopping between dogs, the old dog's cancer dying with it;
  // the devils' snap and their label; the island's lights going out; the scratch and the lens into
  // it; the name tags, the police, the tag hidden, the Cheat's cells spreading; the jump to the next
  // devil; the sea; the shellfish glowing; lights coming back; the healthy devil; the Copycat
  // catching the Cheat; the three together; the scrape; the first cell missed.
  bite: [
    'drift',
    'hop',
    'fade',
    'snap',
    'devil-label',
    'dark',
    'scratch',
    'lens',
    'tags',
    'police',
    'hide',
    'spread',
    'jump',
    'shells',
    'relight',
    'healthy',
    'catch',
    'three',
    'scrape',
    'human',
    'first-cell',
  ],
  // Her cells lighting up in him and his in her; the stranger cell and the guards that swarm it;
  // the new kidney and the pills; the placenta and the food along the cord; the leaking wall, the
  // cells crossing it, most of them killed, a few that stay.
  mother: [
    'her-cells',
    'his-cells',
    'stranger',
    'kidney',
    'pills',
    'placenta',
    'food',
    'leak',
    'cross',
    'kill',
    'stay',
    'guards',
    'check',
    'writing',
    'saint-in',
    'write-her',
    'spare',
    'grow',
    'sons',
    'years',
    'climb',
    'brain',
    'row',
    'threads',
    'kept',
    'speck',
    'fade',
  ],
  // The Moon there, then fading; the axis swaying; the two answers as fans; upright and the
  // quarter turn; the Earth lying on its side; the word TILT; the year round the Sun; the
  // classroom stand and its going; the Moon back and away; the 1993 screen; the Moon's face and
  // thread; the planets' tugs.
  moon: [
    'moon',
    'moon-fade',
    'sway',
    'fans',
    'upright',
    'ghost',
    'tilt-label',
    'summer',
    'winter',
    'stand',
    'unstand',
    'moon-back',
    'year',
    'face',
    'tugs',
    'best',
    'spin-top',
    'seasons',
    'steady',
    'years',
    'moon-leave',
    'wave',
    'swing',
    'side',
    'shrink',
    'nasa-range',
    'eons',
    'far-end',
    'two',
    'clock',
    'leave',
    'shorter',
    'same',
    'wonder',
    'ghosts',
    'rhythm',
    'wink',
    'no-tilt',
    'slow',
    'gens',
    'grain',
    'alive',
    'little',
    'lot',
    'which',
  ],
  // The light through the tooth, the price tag, the lens on the DNA; the mother and her thread;
  // the graves counted, sorted and read, the better version glowing; half the crowd fading, the
  // rest glowing; the recipe's page, its two versions, the drop.
  plague: [
    'begin',
    'better',
    'hunt',
    'both',
    'odds',
    'newborn',
    'come',
    'saved',
    'got',
    'twenty',
    'you',
    'crohns',
    'attack',
    'search',
    'wrong',
    'versions2',
    'quiet',
    'germ',
    'grab',
    'cut',
    'posters',
    'police',
    'shrug',
    'scissors',
    'london',
    'denmark',
    'before',
    'during',
    'after',
    'sweep',
    'halfb',
    'eu',
    'asia',
    'africa',
    'lens',
    'grip',
    'prints',
    'death',
    'leave',
    'gift2',
    'tag2',
    'ago',
    'shut',
    'give',
    'hop',
    'history',
    'handed',
    'pass',
    'tide',
    'spared',
    'rat',
    'dark',
    'glow',
    'tag',
    'dna',
    'mother',
    'thread',
    'count',
    'bands',
    'common',
    'glow-a',
    'half',
    'lived',
    'page',
    'versions',
    'drop',
  ],
  // You and your chest's window, the line fading up, the glide back, the hand-overs; 1348, the
  // smoke, half fall; her, her chest's window, the gene; down into the graves and read.
  line: [
    'begin',
    'prints',
    'death',
    'pull',
    'line',
    'parents',
    'centuries',
    'child',
    'broke',
    'town',
    'smoke',
    'killed',
    'wide',
    'her',
    'lived',
    'leave',
    'window',
    'gene',
    'ground',
    'count',
    'london',
    'denmark',
    'before',
    'during',
    'after',
    // part 2: back into her cell, the germ cut and posted, the police; two versions; two rows
    // of ten; dawn, the light into her child and down the line to you
    'part2',
    'germ',
    'cut',
    'show',
    'immune',
    'poster',
    'two',
    'rows',
    'odds',
    'dawn',
    'lift',
    'run',
    'front',
    'chest',
    // part 3: the price; your gut attacked; the wrong target; the scientists who disagree; up
    // above all the lines; back to you, the far eyes closing
    'part3',
    'price',
    'crohns',
    'attack',
    'hunt',
    'wrong',
    'agree',
    'few',
    'holds',
    'rule',
    'marks',
    'look',
    'close',
  ],
  // part 1: Jupiter cut open and the fall through it; out to your ship; through its window.
  jupiter: [
    'begin',
    'slice',
    'storms',
    'metal',
    'rain',
    'never',
    'fall',
    'now',
    'melt',
    'inside',
    'wall',
    'eleven',
    // part 2: the cloud layers, the alarm, out through the window, the drift, the engine off,
    // the fall, faster and faster
    'decks',
    'more',
    'alarm',
    'drift',
    'noticed',
    'off',
    'plunge',
    'peace',
    'faster',
    // part 3: the winds, the race with a hurricane, the Great Red Spot, an Earth beside it, the
    // years, closer, the top of the sky at 60 km/s, the fire, the cockpit glowing, the Sun mark,
    // over
    'winds',
    'hurricane',
    'spot',
    'earth',
    'years',
    'closer',
    'speed',
    'fire',
    'glow',
    'sun',
    'over',
    // part 4: the fire gone, the pale freezing sky, ammonia clouds and the cleaning bottle, the
    // cold gauge; heavy, the air holding you up, the pull against Earth's, the arms full of sand;
    // sinking through white, brown and water clouds; thunder; lightning around, above, below
    'cool',
    'pale',
    'ammonia',
    'bottle',
    'cold',
    'heavy',
    'held',
    'pull',
    'times',
    'sand',
    'sink',
    'brown',
    'water',
    'hear',
    'thunder',
    'flash',
    'above',
    'below',
    // parts 3 and 4 again, as a film: the brackets locking on the spot, the heat on the display
    'mark',
    'heat',
    // part 5: the mushballs hitting the glass, softball, slush, the name; falling with you, into
    // the dark; an hour later; thick, hot, pressing, twenty; the deepest signal; Galileo, its
    // parachute, its messages, here, silent, melted, gas
    'hit',
    'again',
    'hail',
    'softball',
    'slush',
    'mush',
    'with',
    'dark',
    'hour',
    'thick',
    'hot',
    'press',
    'twenty',
    'deepest',
    'galileo',
    'chute',
    'messages',
    'here',
    'silent',
    'melt',
    'gas',
  ],
} as const;
type JourneyStopName = (typeof JOURNEY_STOPS)[keyof typeof JOURNEY_STOPS][number];
type JourneyThingName = (typeof JOURNEY_THINGS)[keyof typeof JOURNEY_THINGS][number];
const JOURNEY_ALL_STOPS = [
  ...new Set([
    ...JOURNEY_STOPS.orbit,
    ...JOURNEY_STOPS.water,
    ...JOURNEY_STOPS.sunset,
    ...JOURNEY_STOPS.dive,
    ...JOURNEY_STOPS.body,
    ...JOURNEY_STOPS.memory,
    ...JOURNEY_STOPS.haiti,
    ...JOURNEY_STOPS.soil,
    ...JOURNEY_STOPS.bite,
    ...JOURNEY_STOPS.mother,
    ...JOURNEY_STOPS.moon,
    ...JOURNEY_STOPS.plague,
    ...JOURNEY_STOPS.line,
    ...JOURNEY_STOPS.jupiter,
  ]),
] as unknown as readonly [JourneyStopName, ...JourneyStopName[]];
const JOURNEY_ALL_THINGS = [
  ...new Set([
    ...JOURNEY_THINGS.orbit,
    ...JOURNEY_THINGS.water,
    ...JOURNEY_THINGS.sunset,
    ...JOURNEY_THINGS.dive,
    ...JOURNEY_THINGS.body,
    ...JOURNEY_THINGS.memory,
    ...JOURNEY_THINGS.haiti,
    ...JOURNEY_THINGS.soil,
    ...JOURNEY_THINGS.bite,
    ...JOURNEY_THINGS.mother,
    ...JOURNEY_THINGS.moon,
    ...JOURNEY_THINGS.plague,
    ...JOURNEY_THINGS.line,
    ...JOURNEY_THINGS.jupiter,
  ]),
] as unknown as readonly [JourneyThingName, ...JourneyThingName[]];
export const JOURNEY_ANCHORS = [
  'you',
  'phone',
  'satellite',
  'clock',
  'earth',
  'none',
  'drop',
  'atom',
  'screen',
  'sun',
  'sea',
  'gap',
  'straw',
  'bottom',
  'counter',
  'spleen',
  'boats',
  'gene',
  'tank',
  'lungs',
  'cloud',
  'sweat',
  'left-pan',
  'right-pan',
  'beam',
] as const;

export const graphicSchema = z.discriminatedUnion('kind', [
  /** Follow the money: boxes top to bottom, arrows between them with coins flowing. */
  z
    .object({
      kind: z.literal('flow'),
      title: titleSchema.optional(),
      nodes: z.array(z.object({ label, on }).strict()).min(2).max(4),
      /** The arrow from each box to the next: a label beside it (" / " breaks a line), and one on the other side. */
      links: z
        .array(
          z
            .object({
              label: z.string().min(1).max(40).optional(),
              aside: z.string().min(1).max(40).optional(),
              on,
            })
            .strict(),
        )
        .max(3)
        .default([]),
    })
    .strict()
    .refine((g) => g.links.length <= g.nodes.length - 1, {
      message: 'a flow has at most one arrow between each two boxes',
    }),
  /** Where the money goes: one bar split into shares, filled share by share. */
  z
    .object({
      kind: z.literal('split'),
      title: titleSchema.optional(),
      parts: z
        .array(
          z
            .object({
              label,
              value: z.string().min(1).max(10),
              share: z.number().positive().max(1),
              on,
            })
            .strict(),
        )
        .min(2)
        .max(5),
    })
    .strict()
    .refine((g) => Math.abs(g.parts.reduce((a, p) => a + p.share, 0) - 1) < 0.02, {
      message: 'the shares of a split add up to the whole (1)',
    }),
  /** A comparison: bars growing, their numbers counting up; `stress` is the bar in red. */
  z
    .object({
      kind: z.literal('bars'),
      title: titleSchema.optional(),
      bars: z
        .array(
          z
            .object({
              label,
              value: z.number().nonnegative(),
              text: z.string().min(1).max(10).optional(),
              on,
            })
            .strict(),
        )
        .min(2)
        .max(5),
      stress: z.number().int().min(0).max(4).optional(),
    })
    .strict(),
  /** A price tag dropping in and swinging; `was`, an old price, crossed out on `wasOn`. */
  z
    .object({
      kind: z.literal('tag'),
      title: titleSchema.optional(),
      price: z.string().min(1).max(14),
      note: z.string().min(1).max(18).optional(),
      was: z.string().min(1).max(8).optional(),
      on,
      wasOn: on,
    })
    .strict(),
  /** A receipt printing line by line, the total in red. */
  z
    .object({
      kind: z.literal('receipt'),
      title: titleSchema.optional(),
      lines: z
        .array(z.object({ label, value: z.string().min(1).max(10), on }).strict())
        .min(1)
        .max(6),
      total: z
        .object({ label, value: z.string().min(1).max(10), on })
        .strict()
        .optional(),
    })
    .strict(),
  /** One big number, counting up if asked, with a few words under it. */
  z
    .object({
      kind: z.literal('number'),
      title: titleSchema.optional(),
      value: z.string().min(1).max(10),
      caption: z.string().min(1).max(28).optional(),
      /** A picture of what the number counts, above it, so the page is never a bare number. */
      picture: z.enum(['ticket', 'coin', 'bucket']).optional(),
      countUp: z.boolean().default(false),
      on,
    })
    .strict(),
  /** Faceless people walking into a queue at a counter, its price on a sign. */
  z
    .object({
      kind: z.literal('queue'),
      title: titleSchema.optional(),
      people: z.number().int().min(1).max(6),
      sign: z.string().min(1).max(14).optional(),
      on,
    })
    .strict(),
  /**
   * An illustrated place, its things arriving one by one. Only the things listed in `show`
   * are drawn (with none listed, all of them, from the start); the place itself always is.
   */
  z
    .object({
      kind: z.literal('scene'),
      name: z.enum(GRAPHIC_SCENES),
      title: titleSchema.optional(),
      /** The sign of the place: its top line and its price. */
      signLabel: z.string().min(1).max(14).optional(),
      sign: z.string().min(1).max(8).optional(),
      /** What the hand holds out. */
      note: z.string().min(1).max(6).optional(),
      show: z.array(z.object({ item: z.enum(SCENE_ITEMS), on }).strict()).default([]),
    })
    .strict()
    .refine(
      (g) => g.show.every((s) => (SCENE_THINGS[g.name] as readonly string[]).includes(s.item)),
      { message: 'a scene shows only its own things (SCENE_THINGS)' },
    ),
  /**
   * A journey through one drawn world: the camera flies from `from` (the last shot's stop) to
   * `at` without a cut, over the shot's start or the whole shot, and things arrive on their
   * words. `keep` lists things already there from earlier shots. A callout puts a number and a
   * few words in the picture, pointing at a thing, without leaving the world.
   */
  z
    .object({
      kind: z.literal('journey'),
      world: z.enum(JOURNEY_WORLDS),
      title: titleSchema.optional(),
      from: z.enum(JOURNEY_ALL_STOPS).optional(),
      at: z.enum(JOURNEY_ALL_STOPS),
      fly: z.enum(['start', 'whole']).default('start'),
      keep: z.array(z.enum(JOURNEY_ALL_THINGS)).default([]),
      /**
       * A cast member who speaks the shot's line from inside the world, drawn as the world's own
       * figure (the Saint as an amoeba in the soil world): their mouth moves while they speak, and
       * the plan counts them as seen talking.
       */
      talks: z.string().min(1).optional(),
      /**
       * `cam` moves the camera on to another stop of the world on the thing's word, so one shot
       * can go close on one thing after another (the body world only, for now).
       */
      show: z
        .array(
          z
            .object({
              item: z.enum(JOURNEY_ALL_THINGS),
              on,
              cam: z.enum(JOURNEY_ALL_STOPS).optional(),
            })
            .strict(),
        )
        .default([]),
      callout: z
        .object({
          value: z.string().min(1).max(10),
          caption: z.string().min(1).max(40).optional(),
          at: z.enum(JOURNEY_ANCHORS).default('none'),
          on,
        })
        .strict()
        .optional(),
    })
    .strict()
    .refine(
      (g) =>
        [g.at, ...(g.from ? [g.from] : [])].every((s) =>
          (JOURNEY_STOPS[g.world] as readonly string[]).includes(s),
        ) &&
        [...g.keep, ...g.show.map((x) => x.item)].every((t) =>
          (JOURNEY_THINGS[g.world] as readonly string[]).includes(t),
        ) &&
        g.show.every(
          (x) =>
            !x.cam ||
            ((g.world === 'body' ||
              g.world === 'memory' ||
              g.world === 'haiti' ||
              g.world === 'soil' ||
              g.world === 'bite' ||
              g.world === 'mother' ||
              g.world === 'moon' ||
              g.world === 'plague') &&
              (JOURNEY_STOPS[g.world] as readonly string[]).includes(x.cam)),
        ),
      { message: "a journey stops only at its own world's stops and shows only its own things" },
    ),
]);
export type Graphic = z.infer<typeof graphicSchema>;
export type JourneyStop = (typeof JOURNEY_ALL_STOPS)[number];
export type JourneyThing = (typeof JOURNEY_ALL_THINGS)[number];
export const GRAPHIC_KINDS = [
  'flow',
  'split',
  'bars',
  'tag',
  'receipt',
  'number',
  'queue',
  'scene',
  'journey',
] as const;

/** The pieces of a graphic that arrive one at a time, in order, each with the word it comes in on. */
export function graphicSteps(g: Graphic): (string | undefined)[] {
  switch (g.kind) {
    case 'flow': {
      const out: (string | undefined)[] = [];
      g.nodes.forEach((n, i) => {
        out.push(n.on);
        if (i < g.nodes.length - 1) out.push(g.links[i]?.on);
      });
      return out;
    }
    case 'split':
      return g.parts.map((p) => p.on);
    case 'bars':
      return g.bars.map((b) => b.on);
    case 'tag':
      return [g.on, ...(g.was ? [g.wasOn] : [])];
    case 'receipt':
      return [...g.lines.map((l) => l.on), ...(g.total ? [g.total.on] : [])];
    case 'number':
    case 'queue':
      return [g.on];
    case 'scene':
      return g.show.map((s) => s.on);
    case 'journey':
      return [...g.show.map((s) => s.on), ...(g.callout ? [g.callout.on] : [])];
  }
}

const bareWord = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * The frame of a shot each piece of a graphic arrives on: the moment its word is spoken (found
 * among the line's timed words, in order, from where the shot starts). A piece with no word, or
 * whose word is not found, arrives a little after the one before it; with no words at all, the
 * pieces are spread through the first three quarters of the shot. The first piece never waits
 * for its word: it comes in as the shot begins, so no picture opens on an empty page (Biku,
 * 2026-10-16); the rest stand as pale outlines until theirs.
 */
export function stepFrames(
  steps: readonly (string | undefined)[],
  words: readonly { text: string; startMs: number }[],
  startFrame: number,
  duration: number,
  fps: number,
  /** False for a journey: its world is on screen from the first frame, so its things wait for their words. */
  firstAtOnce = true,
): number[] {
  const timed = words
    .map((w) => ({
      word: bareWord(w.text),
      frame: Math.round((w.startMs / 1000) * fps) - startFrame,
    }))
    .filter((w) => w.frame >= -3 && w.frame < duration);
  let from = 0;
  let last = -1;
  const out: number[] = [];
  const spread = (i: number) => Math.round(4 + (i * duration * 0.75) / Math.max(1, steps.length));
  steps.forEach((on, i) => {
    const want = on ? bareWord(on) : '';
    const matches = (w: { word: string }) => w.word === want || w.word.startsWith(want);
    const hit = want ? timed.findIndex((w, k) => k >= from && matches(w)) : -1;
    // A word said before the piece ahead of it (a callout on "hundred" after a drop of sweat on
    // "sweat") is still its word: found anywhere in the shot, without moving the search on.
    const early = want && hit < 0 ? timed.findIndex(matches) : -1;
    let frame: number;
    if (hit >= 0) {
      frame = Math.max(0, timed[hit]?.frame ?? 0);
      from = hit + 1;
    } else if (early >= 0) {
      frame = Math.max(0, timed[early]?.frame ?? 0);
    } else if (timed.length === 0 || last < 0) {
      frame = last < 0 && !on ? spread(i) : Math.max(spread(i), last + 8);
    } else {
      frame = last + 8;
    }
    out.push(frame);
    last = frame;
  });
  if (firstAtOnce && out.length > 0) out[0] = Math.min(out[0] ?? 0, FIRST_PIECE_BY);
  return out;
}

/** The frame of a shot by which its graphic's first piece is in. */
export const FIRST_PIECE_BY = 4;
