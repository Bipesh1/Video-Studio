"""The shot plan of "What If the Moon Never Formed?" (2026-11-18): writes storyboard.json.

Rule Zero's fourth Short (guide v4.4). One journey through the world `moon`
(engine/src/explainer/MoonWorld.tsx), drawn simply in Deep sea glow: the Earth turning with its
axis and a degree counter, the Moon in the corner fading on the first word (the first frame close
and already moving, the title on screen from the start); two fans for the two answers; upright,
the quarter turn and the Earth lying on its side; the year round the Sun; a classroom globe's
stand that dissolves; the Moon back and away; a hard cut to a 1993 screen; the Moon with the
Saint's face holding the axis against the planets' tugs.

Part 1 is l01 to l11, part 2 l12 to l20, part 3 l21 to l31.

Run:  npm run plan -- draft --run=2026-11-17-moon-tilt   (kept as storyboard.draft.json)
      python runs/2026-11-17-moon-tilt/plan.py
"""
import io
import json

RUN = 'F:/Video Studio/runs/2026-11-17-moon-tilt/'
draft = json.load(io.open(RUN + 'storyboard.draft.json', encoding='utf8'))
LINE = {l['id']: l for sc in draft['scenes'] for l in sc['lines']}
MOODS = {
    'the-strange-moment': 'curious',
    'the-true-story': 'reflective',
    'the-hidden-rule': 'curious',
    'the-twist': 'reflective',
    'the-rule': 'hope',
}


def g(at, frm=None, keep=(), show=(), t=None, fly='start', talks=None):
    out = {'kind': 'journey', 'world': 'moon', 'at': at, 'fly': fly, 'keep': list(keep), 'show': []}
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


SWAY = ('moon-fade', 'sway')
TITLE = {'lines': ['TAKE AWAY THE MOON'], 'stress': 0, 'now': True}
SHOTS = [
    # 1. The strange true thing (rebuilt 2026-11-19, every line its own place). The Moon close in
    # front of us, the Earth behind; on its word the Moon drifts off past the camera and the
    # Earth begins to wobble.
    ('l01', [
        (6, g('open', show=[('moon-fade', 'Moon')], t=TITLE), [('rise', 'start', -10)]),
        (None, g('open-earth', 'open', keep=('moon-fade',), show=[('sway', 'way')], t=TITLE), []),
    ], None, 'dream'),
    # Two scientists under their two answers; closer on the screens, both smiling at the argument.
    ('l02', g('lab'), [('swish', 'start', -11)], 'home'),
    ('l03', g('lab-screens', 'lab', show=[('best', 'best')]), [('glint', 'middle', -11)], 'home'),
    # The Earth beside a spinning top leaning the same way; upright, 23, the quarter turn.
    ('l04', [
        (7, g('earth-wide', show=[('spin-top', 'Earth'), ('upright', 'leaning')]), [('swish', 'start', -11)]),
        (None, g('earth-wide', keep=('spin-top', 'upright'), show=[('ghost', 'quarter')]), [('glint', 'start', -12)]),
    ], None, 'dream'),
    # Its name, then down to the ground: one tree through summer, autumn and winter.
    ('l05', [
        (6, g('earth-wide', keep=('upright',), show=[('tilt-label', 'called')]), [('glint', 'start', -11)]),
        (None, g('seasons', show=[('seasons', 'it')]), [('swish', 'start', -10)]),
    ], None, 'wind'),
    # Beside the Earth round the Sun: summer for your half, then winter.
    ('l06', [
        (10, g('year', show=[('summer', 'half')]), [('swish', 'start', -9)]),
        (None, g('year', keep=('summer',), show=[('winter', 'and')]), [('rise', 'start', -11)]),
    ], None, 'dream'),
    # A classroom globe; then the stand falls away and the Earth floats up and out.
    ('l07', g('classroom'), [('swish', 'start', -10)], 'home'),
    ('l08', g('classroom', show=[('unstand', 'nothing')]), [('rise', 'middle', -10)], 'home'),
    # Out in space: the Moon back and away, the counter swinging.
    ('l09', g('earth', show=[('moon-back', 'far')]), [('swish', 'middle', -11)], 'dream'),
    # 1993: a scientist at an old computer, the calendar; close on the screen, no Moon.
    ('l10', [
        (6, g('office'), [('glint', 'start', -9)]),
        (None, g('crt', 'office'), []),
    ], None, 'home'),
    # The Moon with the Saint's face, a thread of light to the Earth; out to the planets' tugs.
    ('l11', [
        (9, g('moon', 'crt', show=[('face', 'found')]), [('bloom', 'start', -10)]),
        (None, g('tugs', 'moon', keep=('face',), show=[('tugs', 'tugs')]), [('rise', 'start', -11)]),
    ], None, 'dream'),
]
# 2. Part 2 (2026-11-19): the Moon holding the Earth steady for 41,000 years; leaving, waving;
# the swing to 85; the Earth on its side toward the Sun, the pole under a blazing Sun over a dim
# equator; a NASA team watching the fan shrink; the narrower range for 100 million years; a
# lifetime as one step on a path to the horizon; two Earths, both alive.
SHOTS += [
    ('l12', [
        (10, g('earth-wide', 'tugs', show=[('steady', 'Moon')]), [('swish', 'start', -11)]),
        (None, g('earth-wide', keep=('steady',), show=[('years', 'over')]), [('rise', 'start', -11)]),
    ], None, 'dream'),
    ('l13', g('tugs', 'earth-wide', keep=('steady',), show=[('moon-leave', 'without'), ('tugs', 'nothing')]),
     [('swish', 'start', -10)], 'dream'),
    ('l14', g('goodbye', 'tugs', keep=('tugs',), show=[('wave', "Don't")], talks='saint'), [('glint', 'start', -11)], 'dream'),
    ('l15', [
        (9, g('earth-wide', 'goodbye', keep=('tugs',), show=[('swing', 'swing')]), [('rise', 'middle', -9)]),
        (None, g('earth', 'earth-wide', keep=('tugs', 'swing')), [('boom', 'start', -14)]),
    ], None, 'dream'),
    ('l16', [
        (7, g('side', 'earth', show=[('side', 'midsummer')]), [('bloom', 'start', -10)]),
        (None, g('poles'), [('glint', 'start', -11)]),
    ], None, 'wind'),
    ('l17', [
        (5, g('nasa'), [('swish', 'start', -11)]),
        (None, g('nasa', show=[('shrink', 'ran')]), [('glint', 'middle', -11)]),
    ], None, 'home'),
    ('l18', [
        (9, g('earth-wide', show=[('nasa-range', 'tilt')]), [('swish', 'start', -11)]),
        (None, g('earth-wide', keep=('nasa-range',), show=[('eons', 'and')]), [('rise', 'start', -11)]),
    ], None, 'dream'),
    ('l19', [
        (7, g('path'), [('swish', 'start', -11)]),
        (None, g('path-far', 'path', show=[('far-end', 'hundreds')]), [('rise', 'start', -12)]),
    ], None, 'wind'),
    ('l20', g('two', show=[('two', 'Neither')]), [('bloom', 'start', -10)], 'dream'),
]
# 3. Part 3 (2026-11-20): you under the year's clock; a bird lifting off as the days shorten;
# last year's birds flying behind it, a beat of years; the bird (the Copycat) says its line; the
# Earth standing straight, every day the same, the bird unsure; the rule as a wave of daylight the
# birds ride, changing slowly, generation after generation; the bird over a wheat field, the
# living Earth; back to the opening: the Moon drifting away, a little or a lot, nobody knows.
RULE = {'lines': ['RULE 4'], 'now': True}
SHOTS += [
    ('l21', [
        (7, g('clock-you'), [('swish', 'start', -11)]),
        (None, g('clock', 'clock-you', show=[('clock', 'life')]), [('bloom', 'start', -10)]),
    ], None, 'wind'),
    ('l22', [
        (7, g('branch', show=[('leave', 'leaving')]), [('swish', 'start', -11)]),
        (None, g('forest', 'branch', keep=('leave',), show=[('shorter', 'days')]), [('glint', 'start', -12)]),
    ], None, 'wind'),
    ('l23', [
        (7, g('flight', show=[('ghosts', 'last')]), [('swish', 'start', -10)]),
        (None, g('flight-wide', 'flight', keep=('ghosts',), show=[('rhythm', 'rhythm')]), []),
    ], None, 'wind'),
    ('l24', g('bird-close', 'flight-wide', keep=('ghosts', 'rhythm'), show=[('wink', 'time')], talks='copycat'),
     [('glint', 'end', -16)], 'wind'),
    ('l25', [
        (5, g('earth', show=[('no-tilt', 'no')]), [('swish', 'start', -11)]),
        (None, g('forest', show=[('same', 'every')]), []),
    ], None, 'wind'),
    ('l26', g('branch', 'forest', keep=('same',), show=[('wonder', 'How')]), [], 'wind'),
    ('l27', [
        (5, g('rhythm', t=RULE), [('bloom', 'start', -9)]),
        (None, g('rhythm-close', 'rhythm', t=RULE), []),
    ], None, 'dream'),
    ('l28', g('rhythm', 'rhythm-close', show=[('slow', 'slow')]), [('rise', 'start', -12)], 'dream'),
    ('l29', [
        (6, g('rhythm-far', 'rhythm', keep=('slow',)), [('swish', 'start', -11)]),
        (None, g('rhythm-far', keep=('slow',), show=[('gens', 'thousands')]), []),
    ], None, 'dream'),
    ('l30', [
        (5, g('crops-sky'), [('swish', 'start', -11)]),
        (None, g('crops', 'crops-sky', show=[('grain', 'crops'), ('alive', 'food', 'earth-wide')]),
         [('rise', 'start', -12), ('bloom', 'end', -11)]),
    ], None, 'wind'),
    ('l31', [
        (8, g('open', show=[('moon-fade', 'Moon'), ('sway', 'tilt')]), [('rise', 'start', -10)]),
        (None, g('open', keep=('moon-fade', 'sway'),
                 show=[('little', 'little'), ('lot', 'lot'), ('which', 'nobody', 'open-close')]), []),
    ], None, 'dream'),
]
DROPS = {'l17'}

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
# Space and wonder: slow strings, harp and flute, no beat.
sb['score'] = {'palette': 'space', 'style': 'atmos'}
io.open(RUN + 'storyboard.json', 'w', encoding='utf8', newline='\n').write(
    json.dumps(sb, indent=2, ensure_ascii=False) + '\n')
print(len(scenes), 'scenes,', n, 'shots')
