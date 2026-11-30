"""The shot plan of "The Cancer That Outlived Its Dog" (script v4, 2026-11-11): writes storyboard.json.

Rule Zero's second Short (guide v3.4). One journey through the world `bite`
(engine/src/explainer/BiteWorld.tsx): a sunny street with one dog whose cancer glows red, the misty
past where a line of ghost dogs runs back to the first, an old dog alone; a night island where two
devils snarl and snap; the map of Tasmania going dark; a door into a scratch on a devil's face, where
cells wear gold name tags, the Saint is the police cell and the Cheat hides his tag; then the sea,
the seabed's shellfish, the island at dawn with the Copycat's devil, the three together for the
rule, your hand, the first dog long ago and a city at dusk. One shot a line (two for a long line);
`cam` on a thing moves the camera on to another stop on that thing's word.

Run:  npm run plan -- draft --run=2026-11-10-dog-cancer   (kept as storyboard.draft.json)
      python runs/2026-11-10-dog-cancer/plan.py
"""
import io
import json

RUN = 'F:/Video Studio/runs/2026-11-10-dog-cancer/'
draft = json.load(io.open(RUN + 'storyboard.draft.json', encoding='utf8'))
LINE = {l['id']: l for sc in draft['scenes'] for l in sc['lines']}
MOODS = {
    'the-strange-moment': 'curious',
    'the-true-story': 'unease',
    'the-hidden-rule': 'curious',
    'the-twist': 'tense',
    'the-rule': 'hope',
}


def g(at, frm=None, keep=(), show=(), t=None, fly='start', talks=None):
    out = {'kind': 'journey', 'world': 'bite', 'at': at, 'fly': fly, 'keep': list(keep), 'show': []}
    if talks:
        out['talks'] = talks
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


TAGS = ('tags',)
# (line, graphic or [(words in the first, graphic, sounds), (None, graphic, sounds)], sounds, ambience)
SHOTS = [
    # 1. The strange true thing. The hook over a dog everyone knows, its cancer a red glow.
    ('l01', g('street', 'street-wide', fly='whole', t={'lines': ["THIS DOG'S CANCER", 'BEGAN IN ANOTHER DOG'], 'stress': 1, 'now': True}),
     [('bloom', 'start', -9)], 'birds'),
    # The wrong idea: an old dog lying in the street, its glow fading with it on "dies".
    ('l02', [
        (5, g('old-dog', 'street'), [('swish', 'start', -9)]),
        (None, g('old-dog', show=[('fade', 'dies')]), []),
    ], None, 'birds'),
    # The "but": back along a line of ghost dogs, red cells hopping from dog to dog.
    ('l03', [
        (8, g('chain', 'old-dog', keep=('fade',), show=[('hop', 'jumps')]), [('swish', 'start', -8)]),
        (None, g('chain', keep=('hop',)), [('glint', 'end', -10)]),
    ], None, 'dream'),
    # The question, aloud: back to today's dog and its red glow.
    ('l04', g('street', 'chain'), [('swish', 'start', -9)], 'birds'),
    # 2. The answer in a nutshell: through the glow into the dog, the Cheat's red cell among the blue.
    ('l05', g('inside', 'street'), [('bubbles', 'start', -12)], 'underwater'),
    # The devils: a night island, the label, then the snap on "biting".
    ('l06', [
        (6, g('island', 'island-wide', fly='whole', show=[('devil-label', 'tasmanian')]), [('swish', 'start', -8)]),
        (None, g('island', keep=('devil-label',), show=[('snap', 'biting')]), [('clunk', 'end', -14)]),
    ], None, 'night'),
    # The stakes: up over the map, the lights going out from the north-east.
    ('l07', g('map', 'island', show=[('dark', 'since')]), [('swish', 'start', -8)], 'wind'),
    # 3. The hidden rule. Down onto a devil's face, the scratch, and through it inside.
    ('l08', g('face', 'map', show=[('scratch', 'how'), ('lens', 'go', 'inside')]),
     [('swish', 'start', -8), ('bubbles', 'end', -12)], 'underwater'),
    # Step 1: every cell with its gold name tag.
    ('l09', g('inside', show=[('tags', 'cell')]), [('glint', 'middle', -10)], 'underwater'),
    # Step 2: the police, the Saint, gliding in to check tags.
    ('l10', g('inside', keep=TAGS, show=[('police', 'police')]), [('rise', 'start', -11)], 'underwater'),
    ('l11', g('check', 'inside', keep=TAGS + ('police',), talks='saint'), [], 'underwater'),
    # Step 3: the Cheat's tag slides in under his skin.
    ('l12', g('check', keep=TAGS + ('police',), show=[('hide', 'stop')]), [('glint', 'end', -9)], 'underwater'),
    ('l13', g('check', keep=TAGS + ('police', 'hide'), talks='cheat'), [], 'underwater'),
    # The result: the police pass by, his copies spread, out to the next devil.
    ('l14', [
        (5, g('inside', 'check', keep=TAGS + ('police', 'hide'), show=[('spread', 'police')]), [('swish', 'start', -9)]),
        (None, g('inside', keep=TAGS + ('police', 'hide', 'spread'), show=[('jump', 'bite', 'island')]), []),
    ], None, 'underwater'),
    # 4. The turn. The music drops; out over the sea, down to the seabed's shellfish glowing.
    ('l15', [
        (6, g('sea', 'island', keep=('dark',)), [('swish', 'start', -8)]),
        (None, g('seabed', show=[('shells', 'jumping')]), [('bubbles', 'start', -12), ('glint', 'end', -10)]),
    ], None, 'underwater'),
    # The counter-move: back on the map, the lights coming on again.
    ('l16', g('map', keep=('dark',), show=[('relight', 'devils')]), [('bloom', 'end', -9)], 'wind'),
    # The island at dawn: a healthy devil in the Copycat's beanie.
    ('l17', [
        (5, g('dawn', 'map', show=[('healthy', 'survivors')]), [('swish', 'start', -8)]),
        (None, g('dawn', keep=('healthy',)), [('rise', 'end', -10)]),
    ], None, 'birds'),
    # Inside: the Copycat catches the Cheat.
    ('l18', g('check', keep=TAGS + ('hide',), show=[('catch', 'you')], talks='copycat'), [], 'underwater'),
    # 5. The rule: the three together, RULE 2 over them.
    ('l19', [
        (5, g('inside', keep=TAGS, show=[('three', 'rule')], t={'lines': ['RULE 2'], 'now': True}), [('bloom', 'start', -9)]),
        # a slow push in under the rule, so the three are never on a still picture
        (6, g('check', 'inside', keep=TAGS + ('three',), fly='whole'), []),
        (None, g('inside', 'check', keep=TAGS + ('three',), fly='whole'), []),
    ], None, 'underwater'),
    # Back to the hook: the first dog long ago, a slow push in to its one missed cell.
    ('l20', [
        (6, g('first-dog', 'inside'), [('swish', 'start', -9)]),
        (None, g('first-dog-close', 'first-dog', show=[('first-cell', 'missed')], fly='whole'), [('glint', 'end', -9)]),
    ], None, 'dream'),
    # Where you meet it: your hand, a scrape, inside you the police at work; then a city at dusk.
    ('l21', [
        (4, g('hand', 'first-dog-close', keep=('first-cell',), show=[('scrape', 'inside')]), [('swish', 'start', -9)]),
        (5, g('inside', 'hand', keep=('scrape',), show=[('human', 'cells')]), []),
        (None, g('city', 'inside', keep=('human',), fly='whole'), [('rise', 'start', -11)]),
    ], None, 'home'),
]
# The twist: the music stops just before it.
DROPS = {'l15'}

by_line = {}
n = 0
for lid, graphic, sfx, ambience in SHOTS:
    words = LINE[lid]['text'].split(' ')
    parts = graphic if isinstance(graphic, list) else [(None, graphic, sfx)]
    shots = []
    start = 0
    for j, (count, gr, fx) in enumerate(parts):
        end = len(words) if count is None else start + count
        n += 1
        shot = {
            'id': f's{n:02d}', 'line': lid, 'words': ' '.join(words[start:end]),
            'camera': {'framing': 'wide', 'move': 'none', 'strength': 0.2},
            'actors': [], 'props': [], 'effects': [],
            'sfx': [{'name': nm, 'at': w, 'gainDb': db} for nm, w, db in fx],
            'transition': 'cut', 'graphic': gr, 'ambience': ambience or 'dream'}
        if lid in DROPS and j == 0:
            shot['drop'] = True
        shots.append(shot)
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
cover = next(s['id'] for s in by_line['l06'])
sb['cover'] = {'shot': cover, 'at': 0.6}
# A mystery, told softly: clarinet and trembling strings, slow, no beat.
sb['score'] = {'palette': 'mystery', 'style': 'atmos'}
io.open(RUN + 'storyboard.json', 'w', encoding='utf8', newline='\n').write(
    json.dumps(sb, indent=2, ensure_ascii=False) + '\n')
print(len(scenes), 'scenes,', n, 'shots')
