"""The shot plan of "Your Mother Is Still Inside You" (2026-11-16): writes storyboard.json.

Rule Zero's third Short (guide v4.1). One journey through the world `mother`
(engine/src/explainer/MotherWorld.tsx): an evening kitchen where a mother and her grown son are
bodies of glowing cells (hers orange, his blue); through his arm into his tissue, where pale
guards swarm a stranger and leave her orange cells alone; a hard cut to a cool hospital room and
a new kidney held safe by pills, and back; through the Saint's cell to the mother pregnant, her
belly opened on the baby, the cord and the placenta; through the placenta into its wall, where
cells slip through both ways, most are caught and a few stay. One shot a line (two for a long
line); `cam` on a thing moves the camera on to another stop on that thing's word.

Part 1 is lines l01 to l10, part 2 l11 to l17 (the guards' post and its list, her guards
sparing his cell, the son growing up, the 27 years), part 3 l18 to l23 (the Copycat climbing to
her head, her brain, the study's brains, the rule with threads between them, the list again, her
cell glowing in his chest as she fades).

Run:  npm run plan -- draft --run=2026-11-16-mother-cells   (kept as storyboard.draft.json)
      python runs/2026-11-16-mother-cells/plan.py
"""
import io
import json

RUN = 'F:/Video Studio/runs/2026-11-16-mother-cells/'
draft = json.load(io.open(RUN + 'storyboard.draft.json', encoding='utf8'))
LINE = {l['id']: l for sc in draft['scenes'] for l in sc['lines']}
MOODS = {
    'the-strange-moment': 'curious',
    'the-true-story': 'reflective',
    'the-hidden-rule': 'curious',
    'the-twist': 'reflective',
    'the-rule': 'hope',
}


def g(at, frm=None, keep=(), show=(), t=None, fly='start'):
    out = {'kind': 'journey', 'world': 'mother', 'at': at, 'fly': fly, 'keep': list(keep), 'show': []}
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


# (line, graphic or [(words in the first, graphic, sounds), (None, graphic, sounds)], sounds, ambience)
SHOTS = [
    # 1. The strange true thing. The hook over the pair in their kitchen; her cells light in him.
    ('l01', g('kitchen', 'kitchen-wide', fly='whole', show=[('her-cells', "mother's")],
              t={'lines': ["YOUR MOTHER'S CELLS", 'ARE ALIVE IN YOUR BODY'], 'stress': 1, 'now': True}),
     [('bloom', 'start', -9)], 'home'),
    # And his in her.
    ('l02', g('kitchen', keep=('her-cells',), show=[('his-cells', 'yours')]), [('glint', 'middle', -10)], 'home'),
    # The wrong idea: in to his arm, through it into his tissue, where guards swarm a stranger.
    ('l03', [
        (8, g('arm', 'kitchen', keep=('her-cells', 'his-cells')), [('swish', 'start', -9)]),
        (None, g('inside', 'arm', keep=('her-cells', 'his-cells'), show=[('stranger', 'because')]),
         [('bubbles', 'start', -12)]),
    ], None, 'underwater'),
    # Hard cut: a new kidney, the guards swarm it, the pills hold them back.
    ('l04', [
        (7, g('ward', show=[('kidney', 'kidney')]), [('rise', 'end', -11)]),
        (None, g('ward', keep=('kidney',), show=[('pills', 'pills')]), [('glint', 'start', -10)]),
    ], None, 'home'),
    # Hard cut back: her cell with the Saint's face, the guards gliding past it.
    ('l05', g('saint'), [('glint', 'end', -10)], 'underwater'),
    # 2. Back in time through her cell: the mother pregnant, then her belly opened on the placenta.
    ('l06', [
        (4, g('womb', 'saint'), [('swish', 'start', -9)]),
        (None, g('belly', 'womb', show=[('placenta', 'organ'), ('food', 'food')]), [('bloom', 'end', -10)]),
    ], None, 'dream'),
    # Into the placenta's wall: her blood above, yours below; the gaps glow on "leaks".
    ('l07', g('wall', 'belly', show=[('leak', 'leaks')]), [('bubbles', 'start', -12)], 'underwater'),
    # Cells slip through, both ways.
    ('l08', g('wall', keep=('leak',), show=[('cross', 'few')]), [('glint', 'middle', -11)], 'underwater'),
    # Most are caught by the guards.
    ('l09', g('wall', keep=('leak', 'cross'), show=[('kill', 'Most')]), [], 'underwater'),
    # The answer in a nutshell: a few stay, glowing, the Saint's among them.
    ('l10', [
        (3, g('wall', keep=('leak', 'cross', 'kill'), show=[('stay', 'some')]), [('bloom', 'start', -9)]),
        (4, g('wall-close', 'wall', keep=('leak', 'cross', 'kill', 'stay')), []),
        (None, g('wall-saint', 'wall-close', keep=('leak', 'cross', 'kill', 'stay')), []),
    ], None, 'underwater'),
]
# 3. The hidden rule. Back in the baby, to the guards' post and their list.
G = ('guards',)
WALL = ('leak', 'cross', 'kill', 'stay')
BODIES = ('her-cells', 'his-cells')
SHOTS += [
    ('l11', g('node', 'wall-saint', keep=WALL), [('swish', 'start', -9)], 'underwater'),
    # The guards, named; a cell of his checked against the list and passed; close on the list.
    ('l12', [
        (5, g('node', show=[('guards', 'guards')]), [('rise', 'end', -11)]),
        (7, g('node', keep=G, show=[('check', 'check')]), [('glint', 'end', -10)]),
        (None, g('list', 'node', keep=G), []),
    ], None, 'underwater'),
    # The list is still being written.
    ('l13', g('list', keep=G, show=[('writing', 'womb')]), [('glint', 'end', -11)], 'underwater'),
    # Her cell, the Saint, reaches the guards; they write her onto the list.
    ('l14', [
        (7, g('node', 'list', keep=G + ('writing',), show=[('saint-in', "mother's")]), [('swish', 'start', -10)]),
        (None, g('list', 'node', keep=G + ('writing', 'saint-in'), show=[('write-her', 'wrote')]),
         [('bloom', 'middle', -9)]),
    ], None, 'underwater'),
    # Her side: the mother carrying him; in her blood, her guards come up to his cell and leave it be.
    ('l15', [
        (5, g('womb', 'list'), [('swish', 'start', -9)]),
        (None, g('wall-his', 'womb', keep=WALL, show=[('spare', 'guards')]), [('rise', 'middle', -11)]),
    ], None, 'dream'),
    # Decades: back in the kitchen, the son grows from a small child to the man in the green cap.
    ('l16', [
        (6, g('kitchen', 'wall-his', keep=BODIES, show=[('grow', 'So')]), [('swish', 'start', -9)]),
        (None, g('kitchen-wide', 'kitchen', keep=BODIES + ('grow',)), []),
    ], None, 'home'),
    # The proof: his cells in her, and 27 years.
    ('l17', [
        (7, g('mum', 'kitchen-wide', keep=BODIES + ('grow',), show=[('sons', "Sons'")]), [('glint', 'middle', -10)]),
        (4, g('mum', keep=BODIES + ('grow', 'sons'), show=[('years', 'twenty-seven')]), [('bloom', 'start', -9)]),
        (None, g('kitchen', 'mum', keep=BODIES + ('grow', 'years')), []),
    ], None, 'home'),
]
# 4. The turn. The music drops; one of his cells in her (the Copycat) climbs to her head, and a
# window opens on her brain; then the study's brains, two in three lit.
SHOTS += [
    ('l18', g('mum', 'kitchen', keep=BODIES, show=[('climb', 'cells')]), [('rise', 'middle', -12)], 'home'),
    ('l19', [
        (10, g('head', 'mum', keep=BODIES + ('climb',), show=[('brain', 'study')]), [('bloom', 'middle', -10)]),
        (None, g('brains', 'head', keep=BODIES + ('climb', 'brain'), show=[('row', 'nearly')]), [('glint', 'end', -10)]),
    ], None, 'dream'),
    # 5. The rule, over the pair with threads of cells running between them.
    ('l20', [
        (7, g('kitchen', 'kitchen-wide', keep=BODIES, t={'lines': ['RULE 3'], 'now': True}),
         [('bloom', 'start', -9)]),
        (None, g('kitchen', keep=BODIES, show=[('threads', 'mother')]), []),
    ], None, 'home'),
    # Back on the list: her line, kept.
    ('l21', [
        (8, g('list', 'kitchen', keep=G + ('writing', 'saint-in', 'write-her')), [('swish', 'start', -9)]),
        (None, g('list', keep=G + ('writing', 'saint-in', 'write-her'), show=[('kept', 'kept')]),
         [('glint', 'middle', -10)]),
    ], None, 'underwater'),
    # The close: her cell glowing in his chest; then she fades, and it keeps glowing.
    ('l22', [
        (6, g('kitchen', 'list', keep=BODIES), [('swish', 'start', -9)]),
        (None, g('son', 'kitchen', keep=BODIES, show=[('speck', 'part')]), [('bloom', 'middle', -10)]),
    ], None, 'home'),
    ('l23', g('kitchen', 'son', keep=BODIES + ('speck',), show=[('fade', "isn't")], fly='whole'),
     [], 'home'),
]
DROPS = {'l18'}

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
sb['cover'] = {'shot': by_line['l01'][0]['id'], 'at': 0.8}
# Tender and full of wonder: warm pads and soft keys, slow, no beat.
sb['score'] = {'palette': 'body', 'style': 'atmos'}
io.open(RUN + 'storyboard.json', 'w', encoding='utf8', newline='\n').write(
    json.dumps(sb, indent=2, ensure_ascii=False) + '\n')
print(len(scenes), 'scenes,', n, 'shots')
