"""The shot plan of "What If You Fell Into Jupiter?" (2026-11-28): writes storyboard.json.

Rule Zero's first long video, wide. Every shot is in the world `jupiter`
(engine/src/explainer/JupiterWorld.tsx), which keeps its own camera across each part and moves
it on the words below; the shots only say on which word each thing happens.

Part 1 is l01 to l05. Parts 2 to 12 are placeholders until drawn.

Run:  npm run plan -- draft --run=2026-11-27-falling-into-jupiter   (kept as storyboard.draft.json)
      python runs/2026-11-27-falling-into-jupiter/plan.py
"""
import io
import json

RUN = 'F:/Video Studio/runs/2026-11-27-falling-into-jupiter/'
draft = json.load(io.open(RUN + 'storyboard.draft.json', encoding='utf8'))
LINE = {l['id']: l for sc in draft['scenes'] for l in sc['lines']}
SCRIPT = {l['id']: l for l in json.load(io.open(RUN + 'script.json', encoding='utf8'))['lines']}
for sc in draft['scenes']:
    for l in sc['lines']:
        for k in ('speed', 'pauseAfterMs', 'say'):
            l.pop(k, None)
            if k in SCRIPT[l['id']]:
                l[k] = SCRIPT[l['id']][k]
# Biku picked bed A (2026-11-28): dark and vast, slow bowed strings, a cello, a few low piano
# notes; never the plucked 'curious' music, which sounded funny in space.
MOODS = {
    'the-strange-moment': 'unease',
    'the-true-story': 'tense',
    'the-hidden-rule': 'unease',
    'the-twist': 'unease',
    'the-rule': 'reflective',
}


def g(*show, t=None):
    """A shot in the jupiter world; each (thing, word) happens on that word. The first thing of a
    shot lands on the shot's start, so a shot whose first event is later starts with 'begin'."""
    out = {'kind': 'journey', 'world': 'jupiter', 'at': 'jupiter', 'fly': 'start', 'keep': [],
           'show': [{'item': a, 'on': b} for a, b in show]}
    if t:
        out['title'] = t
    return out


# (line, [(words in the shot or None for the rest, graphic, sfx)], ambience)
def S(name, on=None, after=None, gain=0, dur=None, pan=None, at='start'):
    """One sound: on a word (and so long after it), for so long, panned."""
    d = {'name': name, 'at': at, 'gainDb': gain}
    if on is not None:
        d['on'] = on
    if after is not None:
        d['afterMs'] = after
    if dur is not None:
        d['forMs'] = dur
    if pan is not None:
        d['pan'] = pan
    return d


# 2026-11-28, Biku: every thing on screen makes its own sound, several beds per scene, each event's
# sound on the moment it happens, the music very small underneath ("the sound of each object ...
# immersive ... corresponds well to the very event that's happening").
SHOTS = [
    ('l01', [
        # Space: a soft hush; "Jupiter" lands with a deep boom; it opens like a fruit; a tiny ship
        # drops down the dotted line.
        (8, g(('slice', 'Jupiter')), [
            S('dream', after=0, dur=4200, gain=-2),
            S('boom', on='Jupiter', gain=0),
            S('rise', on='ground', gain=-2),
            S('glint', on='ground', after=500, gain=-4),
            S('swish', on='fell', gain=-4, pan=0.3),
        ], (None, 'unease')),
        # The storms: a circle opens; wind and rain; the thunderclap as the bolt strikes.
        (7, g(('begin', 'it'), ('storms', 'thunderstorms')), [
            S('swish', on='through', gain=0),
            S('wind', on='through', dur=1900, gain=4),
            S('rain', on='thunderstorms', dur=1600, gain=4, pan=-0.2),
            S('thunder-close', on='thunderstorms', after=250, gain=4),
        ], (None, 'tense')),
        # The metal sea (redrawn 2026-11-29, his pick 2): heavy swells of liquid metal rolling in,
        # a metallic sheen; then the rain pouring and splashing into the metal, left and right.
        (8, g(('begin', 'ocean'), ('metal', 'metal'), ('rain', 'rain')), [
            S('waves', on='ocean', dur=5200, gain=0),
            S('underwater', on='ocean', dur=5200, gain=-6),
            S('glint', on='metal', gain=0),
            S('bloom', on='liquid', gain=-4),
            S('rain', on='rain', dur=3600, gain=2),
            S('splash', on='rain', after=300, gain=-10, pan=-0.6),
            S('splash', on='rain', after=900, gain=-12, pan=0.5),
            S('splash', on='unlike', after=200, gain=-11, pan=-0.2),
        ], (None, 'aftermath')),
        # "never land": the rocket plunges into the metal and sinks, the sound closing over it.
        (None, g(('begin', 'anything'), ('never', 'never')), [
            S('splash', on='anything', after=400, gain=-12, pan=0.6),
            S('splash', on='never', gain=2),
            S('underwater', on='never', after=200, dur=2600, gain=2),
            S('boom', on='land', gain=-6),
        ], (None, 'aftermath')),
    ]),
    # Back out in space: a swish; your rocket's engine roaring under the whole scene.
    ('l02', [
        (None, g(('begin', 'So'), ('fall', 'fall')), [
            S('swish', on='So', gain=0),
            S('dream', on='So', dur=2600, gain=-6),
        ], ('rocket', 'hope')),
    ]),
    ('l03', [
        (9, g(('now', 'Right')), [], 'rocket'),
        (9, g(('begin', 'few')), [], 'rocket'),
        # the shimmer over the hull
        (9, g(('begin', 'of'), ('melt', 'melt')), [S('glint', on='melt', gain=3), S('clunk', on='crushed', gain=-6)], 'rocket'),
        (None, g(('begin', 'only')), [], 'rocket'),
    ]),
    # Into the cockpit: the dive, the hatch closing, the cabin's hum, the engine muffled through the
    # hull, the radar pinging, the screens beeping, a switch.
    ('l04', [
        (8, g(('inside', 'From')), [
            S('whoosh', on='From', gain=2),
            S('clunk', on='Jupiter', after=200, gain=-2),
            S('rocket', on='Jupiter', after=200, dur=17000, gain=-12),
            S('blip', on="doesn't", after=300, gain=-6, pan=-0.6),
        ], ('hum', 'reflective')),
        (8, g(('begin', 'anymore'), ('wall', 'wall')), [
            S('bloom', on='wall', gain=-2),
            S('blip', on='anymore', after=200, gain=-6, pan=-0.6),
        ], 'hum'),
        (9, g(('begin', 'white')), [
            S('blip', on='white', gain=-6, pan=-0.6),
            S('click', on='storms', gain=-6, pan=0.5),
        ], 'hum'),
        (None, g(('begin', 'to')), [S('blip', on='still', gain=-6, pan=-0.6)], 'hum'),
    ]),
    # Eleven Earths across it: one soft pop for each, left to right.
    ('l05', [
        (3, g(('begin', 'It')), [S('blip', on='huge', gain=-6, pan=-0.6)], 'hum'),
        (None, g(('begin', 'You'), ('eleven', 'eleven')), [
            *[S('pop', on='eleven', after=100 * i, gain=-3, pan=-0.8 + 0.16 * i) for i in range(11)],
            S('ding', on='across', gain=-2),
        ], 'hum'),
    ]),
]
# Part 2 (l06 to l11). Music turns with each event: airy and calm in the cockpit, a quick low pulse
# with the alarm, only a deep vast tone outside, near silence and a far bell once the engine is off,
# a pulse pressing on as you fall faster.
# Each place its own sound: the cabin hum with storms rumbling far below; the alarm; outside, the
# engine's roar and the giant's deep rumble; the engine off, silence and only your heart; one calm
# swell for "almost peaceful"; then the heart racing and the stars rushing past.
SHOTS += [
    # Through the windshield: the view leans in on the cloud tops; layer under layer slides past.
    ('l06', [
        (7, g(('decks', 'Down')), [
            S('rocket', on='Down', dur=12500, gain=-12),
            S('rise', on='Down', gain=-6),
            S('blip', on='rock', gain=-6, pan=-0.6),
        ], ('hum', 'reflective')),
        (6, g(('begin', 'No')), [S('blip', on='stand', gain=-6, pan=-0.6)], 'hum'),
        (None, g(('begin', 'clouds'), ('more', 'under')), [
            S('thunder', on='clouds', gain=-16, pan=-0.4),
            S('swish', on='under', gain=-4),
            S('swish', on='more', gain=-6, pan=0.4),
            S('thunder', on='more', after=500, gain=-18, pan=0.5),
        ], 'hum'),
    ]),
    # The alarm: red lamps, RADIATION on the screen, crackles of radiation on the glass.
    ('l07', [
        (7, g(('begin', 'Your'), ('alarm', 'alarms')), [
            S('alarm', on='alarms', dur=5200, gain=0),
            S('clunk', on='alarms', gain=-4),
        ], ('hum', 'tense')),
        (8, g(('begin', 'The')), [
            S('click', on='invisible', gain=-3, pan=-0.7),
            S('click', on='invisible', after=260, gain=-4, pan=0.5),
            S('click', on='radiation', gain=-3, pan=0.1),
        ], 'hum'),
        (None, g(('begin', 'strong')), [
            S('click', on='break', gain=-4, pan=-0.4),
            S('boom', on='machines', gain=-8),
        ], 'hum'),
    ]),
    # Out through the window: your ship begins to drift toward the giant.
    ('l08', [
        (8, g(('begin', 'Then'), ('drift', 'drift')), [
            S('whoosh', on='Then', after=300, gain=0),
        ], ('rocket', 'unease')),
        (None, g(('begin', 'Slowly'), ('noticed', 'noticed')), [
            S('thunder', on='planet', gain=-10),
            S('rise', on='noticed', gain=-2),
            S('boom', on='you', gain=-6),
        ], 'rocket'),
    ]),
    # The switch: the engine's roar dies; then only the hush of space.
    ('l09', [
        (5, g(('begin', 'You'), ('off', 'switch')), [
            S('clunk', on='switch', gain=2),
            S('rocket', on='You', dur=1800, gain=-3),
        ], None),
        (5, g(('begin', 'From')), [S('heartbeat', on='From', dur=11500, gain=-6)], (None, 'aftermath')),
        (None, g(('begin', 'stop')), [S('boom', on='stop', gain=-4)], None),
    ]),
    # The fall begins.
    ('l10', [
        (7, g(('begin', 'You'), ('plunge', 'fall')), [
            S('rise', on='fall', gain=0),
        ], None),
        (6, g(('begin', 'And')), [S('swish', on='falling', gain=-4, pan=-0.5)], None),
        (None, g(('begin', 'for')), [S('whoosh', on='long', gain=-2, pan=0.4)], None),
    ]),
    # Almost peaceful: falling faster and faster, the stars streaking.
    ('l11', [
        (6, g(('begin', 'For'), ('peace', 'peaceful')), [S('dream', on='For', dur=4200, gain=-2)], None),
        (5, g(('begin', "You're"), ('faster', 'faster')), [
            S('heartbeat-rising', on='falling', dur=6000, gain=-4),
            S('whoosh', on='faster', gain=-4, pan=-0.6),
            S('whoosh', on='faster', after=700, gain=-2, pan=0.6),
        ], (None, 'closing-in')),
        (None, g(('begin', 'as')), [
            S('whoosh', on='Jupiter', gain=0, pan=-0.2),
            S('rise', on='harder', gain=0),
        ], None),
    ]),
]
# Part 3 (l12 to l18): the winds, the Great Red Spot, the top of the sky, the fire. Music: vast and
# dark for the winds and the spot (going on from the fall), pressing on as the speed climbs, danger
# for the fire, the cold quiet after it.
SHOTS += [
    # The stripes slide past each other: the jet streams roaring.
    ('l12', [
        (6, g(('winds', 'stripes')), [
            S('whoosh', on='moving', gain=-2, pan=-0.5),
            S('whoosh', on='moving', after=500, gain=-4, pan=0.5),
        ], ('wind', 'unease')),
        (6, g(('begin', "They're")), [S('swish', on='racing', gain=-2, pan=0.6)], 'wind'),
        (None, g(('begin', 'some'), ('hurricane', 'hurricane')), [
            S('swish', on='hurricane', gain=-4, pan=-0.4),
            S('whoosh', on='Earth', gain=0, pan=0.5),
        ], 'wind'),
    ]),
    # The red eye slides into view; an Earth beside it; the years rolling past.
    ('l13', [
        (8, g(('spot', 'see')), [
            S('rise', on='see', gain=-2),
            S('boom', on='side', gain=-8),
        ], 'wind'),
        (11, g(('begin', 'A'), ('mark', 'Spot')), [
            S('thunder', on='eye', gain=-10, pan=0.3),
            S('bloom', on='Spot', gain=-4),
        ], 'wind'),
        (8, g(('begin', "It's"), ('earth', 'Earth')), [S('pop', on='Earth', gain=-2)], 'wind'),
        (5, g(('begin', 'and'), ('years', 'watched')), [S('tick', on='watched', dur=3200, gain=-6)], 'wind'),
        (None, g(('begin', 'spinning')), [], 'wind'),
    ]),
    # Closer, bigger: the curve flattens.
    ('l14', [
        (None, g(('closer', 'closer')), [
            S('rise', on='closer', gain=0),
            S('whoosh', on='Bigger', gain=-2),
        ], 'wind'),
    ]),
    # The top of the sky: the thin air begins to hiss; the speed lands on sixty.
    ('l15', [
        (10, g(('begin', 'By')), [S('wind', on='top', dur=4500, gain=-2)], ('wind', 'closing-in')),
        (None, g(('begin', "you're"), ('speed', 'sixty')), [
            S('rise', on='moving', gain=0),
            S('blip', on='sixty', gain=-2, pan=0.6),
            S('blip', on='every', gain=-4, pan=0.6),
        ], 'wind'),
    ]),
    # The air bursts into fire.
    ('l16', [
        (3, g(('begin', 'One')), [S('rise', on='One', gain=0)], (None, 'tense')),
        (None, g(('begin', 'the'), ('fire', 'bursts')), [
            S('boom', on='bursts', gain=2),
            S('fire', on='bursts', dur=8900, gain=0),
            S('thunder-close', on='fire', gain=-6),
        ], None),
    ]),
    # Inside: the window white, the ship shaking; out again: hotter than the Sun.
    ('l17', [
        (4, g(('glow', 'Your')), [
            S('alarm', on='Your', dur=4200, gain=-4),
            S('whoosh', on='Your', gain=-2),
        ], None),
        (4, g(('begin', 'The')), [
            S('thunder-close', on='shakes', gain=-2),
            S('clunk', on='whole', gain=-4, pan=-0.5),
            S('clunk', on='shakes', after=300, gain=-5, pan=0.5),
        ], None),
        (None, g(('sun', 'Outside'), ('heat', 'surface')), [
            S('whoosh', on='Outside', gain=0),
            S('rise', on='surface', gain=-2),
        ], None),
    ]),
    # It's over: the fire snaps off; the hull ticks as it cools in the quiet.
    ('l18', [
        (None, g(('begin', 'And'), ('over', 'suddenly')), [
            S('clunk', on='over', gain=-6),
            S('click', on='over', after=500, gain=-10, pan=-0.6),
            S('click', on='over', after=1300, gain=-12, pan=0.4),
            S('click', on='over', after=2300, gain=-12, pan=-0.2),
        ], (None, 'aftermath')),
    ]),
]
# Part 4 (l19 to l24): the pale freezing sky, the weight, down through the three cloud layers,
# thunder and lightning. Music: the cold quiet goes on, then strange and calm for the pale sky,
# heavy unease for the weight, danger for the storm.
SHOTS += [
    # The fire gone: the hull still ticking as it cools, a thin cold wind.
    ('l19', [
        (None, g(('cool', 'One')), [
            S('click', on='minute', gain=-6, pan=0.5),
            S('click', on='fire', gain=-6, pan=-0.4),
            S('wind', on='later', dur=3000, gain=-2),
        ], ('wind', 'aftermath')),
    ]),
    # The pale sky, the ammonia clouds, the cleaning bottle, the cold.
    ('l20', [
        (8, g(('pale', 'drifting')), [
            S('swish', on='down', gain=-2, pan=-0.4),
            S('glint', on='freezing', gain=-2, pan=0.5),
            S('glint', on='sky', after=400, gain=-4, pan=-0.6),
        ], ('wind', 'calm')),
        (8, g(('begin', 'Around'), ('ammonia', 'frozen')), [
            S('whoosh', on='white', gain=-2, pan=0.4),
            S('glint', on='ammonia', gain=-2, pan=-0.3),
        ], 'wind'),
        (6, g(('begin', 'the'), ('bottle', 'cleaning')), [S('pop', on='cleaning', gain=-4, pan=0.3)], 'wind'),
        (None, g(('begin', "It's"), ('cold', 'colder')), [
            S('creak', on='colder', gain=-3, pan=-0.3),
            S('tick', on='anywhere', dur=1500, gain=-4, pan=0.6),
        ], 'wind'),
    ]),
    # The weight: the ship sags, the air holds it up, the pull, the arms full of sand.
    ('l21', [
        (3, g(('begin', 'You'), ('heavy', 'heavy')), [
            S('clunk', on='heavy', gain=-2),
            S('creak', on='heavy', after=300, gain=-2, pan=0.4),
        ], ('wind', 'unease')),
        (8, g(('begin', 'Now'), ('held', 'holding')), [
            S('wind', on='holding', dur=3200, gain=2),
            S('whoosh', on='up', gain=-4, pan=-0.3),
        ], 'wind'),
        (7, g(('begin', 'and'), ('pull', 'pulls')), [S('thud', on='pulls', gain=-2)], 'wind'),
        (8, g(('begin', 'two'), ('times', 'times')), [
            S('thud', on='times', gain=-4, pan=0.4),
            S('creak', on='harder', gain=-4, pan=-0.5),
        ], 'wind'),
        (None, g(('sand', 'Your')), [
            S('whoosh', on='Your', gain=-4),
            S('sand', on='feel', dur=3200, gain=4),
        ], 'hum'),
    ]),
    # Down through the white, the brown, the water clouds.
    ('l22', [
        (6, g(('begin', 'You'), ('sink', 'sink')), [
            S('whoosh', on='sink', gain=-2),
            S('whoosh', on='clouds', gain=-4, pan=0.5),
        ], 'wind'),
        (5, g(('begin', 'into'), ('brown', 'brown')), [
            S('swish', on='brown', gain=-4, pan=-0.5),
            S('boom', on='below', gain=-6),
        ], 'wind'),
        (None, g(('begin', 'and'), ('water', 'darker')), [
            S('rain', on='darker', dur=4500, gain=0),
            S('rise', on='taller', gain=-2),
        ], 'wind'),
    ]),
    # Thunder: heard before it is seen.
    ('l23', [
        (None, g(('begin', 'And'), ('hear', 'hear'), ('thunder', 'Thunder')), [
            S('thunder', on='it', after=200, gain=-2, pan=-0.5),
            S('thunder-close', on='Thunder', after=400, gain=4, pan=0.2),
        ], ('rain', 'tense')),
    ]),
    # Lightning all round, above, below.
    ('l24', [
        (5, g(('flash', 'Lightning')), [
            S('thunder-close', on='flashes', gain=0, pan=0.5),
            S('thunder', on='around', gain=-2, pan=-0.6),
        ], 'rain'),
        (None, g(('begin', 'above'), ('above', 'above'), ('below', 'below')), [
            S('thunder-close', on='above', gain=0, pan=-0.2),
            S('thunder-close', on='below', gain=2, pan=0.3),
        ], 'rain'),
    ]),
]
# Part 5 (l25 to l30): the mushballs, into the dark, the heat and the weight of the air, Galileo's
# last hour. Music: danger for the hail, unease for the dark, reflective for Galileo, the empty
# quiet from "silent".
SHOTS += [
    # Slush smacks the glass, twice; the display finds a mushball, a softball beside it.
    ('l25', [
        (4, g(('begin', 'Something'), ('hit', 'hits')), [
            S('hit', on='hits', gain=0),
            S('splash', on='hits', after=60, gain=-6),
            S('clunk', on='window', gain=-6, pan=-0.3),
        ], ('rain', 'tense')),
        (2, g(('begin', 'Then'), ('again', 'again')), [
            S('hit', on='again', gain=2, pan=0.4),
            S('splash', on='again', after=60, gain=-4, pan=0.4),
        ], 'rain'),
        (6, g(('hail', 'Hailstones'), ('softball', 'softball')), [
            S('whoosh', on='Hailstones', gain=-4, pan=-0.4),
            S('pop', on='softball', gain=-4, pan=0.3),
        ], 'rain'),
        (8, g(('begin', 'made'), ('slush', 'slush')), [S('bubbles', on='slush', dur=1500, gain=-6)], 'rain'),
        (None, g(('begin', 'Scientists'), ('mush', 'mushballs')), [
            S('hit', on='mushballs', after=200, gain=-6, pan=-0.5),
        ], 'rain'),
    ]),
    # Outside: they fall with you, down into the dark.
    ('l26', [
        (4, g(('with', "They're")), [S('whoosh', on="They're", gain=0)], 'wind'),
        (None, g(('dark', 'Down')), [
            S('rise', on='Down', gain=-2),
            S('boom', on='dark', gain=-6),
        ], ('wind', 'unease')),
    ]),
    # An hour later: the cabin dark, the clock.
    ('l27', [
        (None, g(('hour', 'One')), [S('tick', on='One', dur=2400, gain=-6)], 'hum'),
    ]),
    # Thick, hot, the air pressing in twenty times harder.
    ('l28', [
        (6, g(('begin', 'The'), ('thick', 'thick')), [S('creak', on='thick', gain=-2, pan=-0.4)], 'hum'),
        (4, g(('begin', 'and'), ('hot', 'hot')), [S('creak', on='hot', gain=-4, pan=0.4)], 'hum'),
        (8, g(('begin', "It's"), ('press', 'pressing'), ('twenty', 'twenty')), [
            S('clunk', on='pressing', gain=-4),
            S('creak', on='twenty', gain=0),
            S('thud', on='twenty', gain=-2),
        ], 'hum'),
        (None, g(('begin', 'than')), [S('creak', on='presses', gain=-4, pan=-0.5)], 'hum'),
    ]),
    # The deepest any machine has sent a message from; the radio finds nothing.
    ('l29', [
        (6, g(('begin', 'No')), [
            S('blip', on='machine', gain=-6, pan=0.5),
            S('blip', on='us', gain=-6, pan=0.5),
        ], 'hum'),
        (None, g(('begin', 'a'), ('deepest', 'deeper')), [S('blip', on='this', gain=-8, pan=0.5)], 'hum'),
    ]),
    # Galileo, 1995: the probe under its parachute, beeping home, then silent, melting, gone.
    ('l30', [
        (5, g(('galileo', 'In')), [S('whoosh', on='In', gain=-2)], ('wind', 'reflective')),
        (8, g(('begin', 'spacecraft')), [S('swish', on='fell', gain=-6)], 'wind'),
        (6, g(('begin', 'It'), ('chute', 'parachute')), [S('swish', on='parachute', gain=-4)], 'wind'),
        (6, g(('messages', 'messages')), [
            S('blip', on='messages', gain=-4),
            S('blip', on='home', gain=-4),
            S('blip', on='about', gain=-4),
            S('blip', on='hour', gain=-4),
        ], 'wind'),
        (8, g(('begin', 'Right'), ('here', 'here')), [
            S('blip', on='here', gain=-6),
            S('blip', on='depth', gain=-8),
        ], 'wind'),
        (6, g(('begin', 'heat'), ('silent', 'silent')), [S('blip', on='radio', gain=-8)], ('wind', 'aftermath')),
        (None, g(('begin', 'Then'), ('melt', 'melted'), ('gas', 'gas')), [
            S('fire', on='melted', dur=2200, gain=-10),
            S('whoosh', on='gas', gain=-8),
        ], 'wind'),
    ]),
]
# Parts 6 to 12: placeholders until drawn (shots of about eight words, under four seconds).
for lid in ['l%02d' % i for i in range(31, 66)]:
    words = LINE[lid]['text'].split(' ')
    n = len(words)
    k = max(1, -(-n // 7))
    size = -(-n // k)
    parts = [(size, g(), []) for _ in range(k - 1)] + [(None, g(), [])]
    SHOTS.append((lid, [(c, gr, fx, 'hum') for c, gr, fx in parts]))

by_line = {}
n = 0
for lid, parts in SHOTS:
    words = LINE[lid]['text'].split(' ')
    shots = []
    start = 0
    for count, gr, fx, ambience in parts:
        bed, shot_mood = ambience if isinstance(ambience, tuple) else (ambience, None)
        end = len(words) if count is None else start + count
        n += 1
        shots.append({
            'id': f's{n:03d}', 'line': lid, 'words': ' '.join(words[start:end]),
            'camera': {'framing': 'wide', 'move': 'none', 'strength': 0.2},
            'actors': [], 'props': [], 'effects': [],
            'sfx': [x if isinstance(x, dict) else {'name': x[0], 'at': x[1], 'gainDb': x[2]} for x in fx],
            'transition': 'cut', 'graphic': gr,
            **({'ambience': bed} if bed else {}), **({'mood': shot_mood} if shot_mood else {})})
        start = end
    by_line[lid] = shots

scenes = []
for sc in draft['scenes']:
    shots = [s for line in sc['lines'] for s in by_line[line['id']]]
    scenes.append({**{k: v for k, v in sc.items() if k != 'shots'}, 'place': 'classroom', 'treatment': 'simple',
                   'palette': 'warm-interior', 'mood': MOODS[sc['beat']], 'quiet': False, 'shots': shots})
sb = {k: v for k, v in draft.items() if k != 'scenes'}
sb['scenes'] = scenes
sb['explainerLook'] = 'world'
sb['cover'] = {'shot': by_line['l01'][0]['id'], 'at': 0.8}
# Space and wonder: slow strings and a deep pulse, no beat.
# 2026-11-28: the normal style, not the near-silent 'atmos' (that one was set for another channel
# after Biku found its background too loud); here he found part 1 silent.
sb['score'] = {'palette': 'mystery', 'style': 'cinema'}
io.open(RUN + 'storyboard.json', 'w', encoding='utf8', newline='\n').write(
    json.dumps(sb, indent=2, ensure_ascii=False) + '\n')
print(len(scenes), 'scenes,', n, 'shots')
