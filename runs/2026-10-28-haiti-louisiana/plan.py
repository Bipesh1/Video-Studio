"""The shot plan of "How Haiti's Revolution Doubled the Size of America": writes storyboard.json.

The first history Short (guide v4.8): the map is the thread, the scenes are the story. One
journey through the world `haiti` (engine/src/explainer/HaitiWorld.tsx): a drawn map of North
America and the Atlantic in 1803, and the scenes the camera goes down into from it, each through
a door that opens on its place on the map (a Paris street, Napoleon's study, the cane fields at
night and the harbour, the French fleet in the bay, the army hospital, the general's empty room,
a Paris office, the square at Gonaives). One shot a line; `cam` on a thing moves the camera on to
another stop on that thing's word.

Run:  npm run plan -- draft --run=2026-10-28-haiti-louisiana   (kept as storyboard.draft.json)
      python runs/2026-10-28-haiti-louisiana/plan.py
"""
import io
import json

RUN = 'F:/Video Studio/runs/2026-10-28-haiti-louisiana/'
draft = json.load(io.open(RUN + 'storyboard.draft.json', encoding='utf8'))
LINE = {l['id']: l for sc in draft['scenes'] for l in sc['lines']}
Q, MOMENT, LOOPS, CATCH, PROOF, PAYOFF = ('the-question', 'the-moment', 'follow-the-money', 'the-trick',
                                          'the-proof', 'your-move')
MOODS = {Q: 'curious', MOMENT: 'curious', LOOPS: 'unease', CATCH: 'tense', PROOF: 'reflective', PAYOFF: 'hope'}


def title(a, b=None, stress=None):
    t = {'lines': [a] + ([b] if b else [])}
    if stress is not None:
        t['stress'] = stress
    return t


def g(at, frm=None, keep=(), show=(), t=None, fly='start'):
    out = {'kind': 'journey', 'world': 'haiti', 'at': at, 'fly': fly, 'keep': list(keep), 'show': []}
    for s in show:
        item = {'item': s[0], 'on': s[1]}
        if len(s) > 2:
            item['cam'] = s[2]
        out['show'].append(item)
    if frm and frm != at:
        out['from'] = frm
    if t:
        out['title'] = t
    return out


# (line, graphic, sounds, ambience)
SHOTS = [
    # 1. The hook: the mascot walks down a Paris street in spring 1803 with a tiny purse; its tag
    # says what it is for.
    ('l01', g('paris-street', show=[('purse', 'america'), ('purse-tag', 'buy')],
              t=title('SENT TO BUY', 'ONE CITY', 1)),
     [('glint', 'end', -8)], 'cafe'),
    # Out of the street through its door on Paris, across the ocean to the map of 1803: the
    # United States to the Mississippi, then all of Louisiana lighting up gold beside it, today's
    # small state inside it, and the gold as big as the country.
    ('l02', g('map-1803', 'paris-street', keep=('purse',),
              show=[('louisiana', 'louisiana'), ('state', 'about'), ('as-big', 'country')]),
     [('swish', 'start', -6), ('bloom', 'middle', -8)], None),
    # 2. The mystery: back across the ocean and down into Napoleon's study.
    ('l03', g('study', 'map-1803', keep=('louisiana',), show=[('napoleon', 'napoleon')],
              t=title('WHY SELL', 'A LAND THAT BIG?', 1)),
     [('swish', 'start', -6)], 'home'),
    # Up to the map: ships of food from Louisiana across the Gulf to the island, which glows.
    ('l04', g('map-gulf', 'study', keep=('louisiana',), show=[('supply', 'feed'), ('island', 'island')]),
     [('swish', 'start', -7), ('glint', 'end', -9)], None),
    # 3. The island: down into the cane fields at night, torches moving through the rows; then
    # the harbour by day, a rider on the hill and their flag over it.
    ('l05', g('fields', 'map-gulf', show=[('torches', 'rose'), ('flag-harbour', 'ran', 'harbour')]),
     [('swish', 'start', -7)], 'night'),
    # Up to the whole ocean: the French fleet crosses from France; down into the bay, the sails
    # filling it, and the plan.
    ('l06', g('map-atlantic', 'harbour', keep=('louisiana', 'supply', 'island', 'flag-harbour'),
              show=[('fleet', 'army'), ('plan', 'restore', 'bay')]),
     [('swish', 'start', -7), ('rise', 'end', -8)], 'waves'),
    # 4. The catch: up into the hills, the French camps; down into the army hospital, a
    # mosquito circling the lamp.
    ('l07', g('bay', show=[('camps', 'fought'), ('mosquito', 'yellow', 'hospital')]),
     [('swish', 'middle', -8)], 'waves'),
    # The general's empty room, the shutters closing.
    ('l08', g('room', 'hospital', show=[('shutters', 'died')]),
     [('swish', 'start', -8)], 'wind'),
    # Up to the ocean: the ships to the island fade, Britain's warships, a coin over Paris.
    ('l09', g('map-atlantic', 'room', keep=('louisiana', 'supply', 'island', 'shutters'),
              show=[('supply-fade', 'without'), ('britain', 'britain', 'map-europe'), ('cash', 'cash')]),
     [('swish', 'start', -7), ('glint', 'end', -9)], None),
    # A Paris office by candle: the letter; the mascot opens his purse and looks up.
    ('l10', g('office', 'map-europe', show=[('letter', 'wrote'), ('purse-open', 'thought')]),
     [('swish', 'start', -7), ('coins', 'end', -10)], 'home'),
    # 5. The proof: up to the map of the West, three cents an acre, the border sweeping west.
    ('l11', g('map-west', 'office', keep=('louisiana',), show=[('cents', 'cents'), ('doubled', 'doubled')]),
     [('swish', 'start', -7), ('bloom', 'end', -7)], None),
    # Down into the square at Gonaives: the new flag rising, the name.
    ('l12', g('gonaives', 'map-west', show=[('flag-haiti', 'declared'), ('island', 'haiti')]),
     [('swish', 'start', -7), ('glint', 'end', -8)], 'crowd-murmur'),
    # Up from the square: the island alone in the sea, 1862.
    ('l13', g('map-island', 'gonaives', keep=('louisiana', 'island'), show=[('1862', 'until')]),
     [('swish', 'start', -8)], None),
    # 6. The payoff: out to the whole map; a line of light from the island into the middle.
    ('l14', g('map-1803', 'map-island', keep=('louisiana', 'island', 'doubled'), show=[('light', 'middle')],
              t=title('PARTLY DRAWN', 'IN HAITI', 1)),
     [('rise', 'start', -9), ('bloom', 'end', -7)], None),
]
# The reveals: the music stops just before them and comes back as they land.
DROPS = {'l07', 'l11'}

by_line = {}
for i, (lid, graphic, sfx, ambience) in enumerate(SHOTS, start=1):
    shot = {
        'id': f's{i:02d}', 'line': lid, 'words': LINE[lid]['text'],
        'camera': {'framing': 'wide', 'move': 'none', 'strength': 0.2},
        'actors': [], 'props': [], 'effects': [],
        'sfx': [{'name': n, 'at': w, 'gainDb': db} for n, w, db in sfx],
        'transition': 'cut', 'graphic': graphic, 'ambience': ambience or 'dream'}
    if lid in DROPS:
        shot['drop'] = True
    by_line[lid] = [shot]

scenes = []
for sc in draft['scenes']:
    shots = [s for line in sc['lines'] for s in by_line[line['id']]]
    scenes.append({**{k: v for k, v in sc.items() if k != 'shots'}, 'place': 'classroom', 'treatment': 'simple',
                   'palette': 'warm-interior', 'mood': MOODS[sc['beat']], 'quiet': False, 'shots': shots})
sb = {k: v for k, v in draft.items() if k != 'scenes'}
sb['cast'] = []
sb['scenes'] = scenes
sb['explainerLook'] = 'world'
sb['cover'] = {'shot': 's02', 'at': 0.8}
# The video's own music: a mystery, told slowly.
sb['score'] = {'palette': 'mystery', 'style': 'atmos'}
io.open(RUN + 'storyboard.json', 'w', encoding='utf8', newline='\n').write(
    json.dumps(sb, indent=2, ensure_ascii=False) + '\n')
print(len(scenes), 'scenes,', len(SHOTS), 'shots')
