"""The shot plan of "The Cells That Volunteer to Die": writes storyboard.json.

Rule Zero's first Short (guide v3.1). One journey through the world `soil`
(engine/src/explainer/SoilWorld.tsx): a fingertip on a wet leaf, the soil seen from above where
lone amoebae feed and then stream together into a slug, and the soil seen from the side where the
slug grows its tower and a second tower of two families stands. One shot a line; `cam` on a thing
moves the camera on to another stop on that thing's word. The players are amoebae: the Copycat
(orange beanie), the Saint (round glasses, grey bun), the Cheat (moustache, sly brows).

Part 2 (lines l13 to l19, Biku's 'move to part 2'): the Cheat on top of the tower of two
families, the lab of 2011, the wild forest floor, your body against the stars, your fingertip's
skin, and one tiny tower beside the fingertip at the end.

Run:  npm run plan -- draft --run=2026-11-08-cells-volunteer   (kept as storyboard.draft.json)
      python runs/2026-11-08-cells-volunteer/plan.py
"""
import io
import json

RUN = 'F:/Video Studio/runs/2026-11-08-cells-volunteer/'
draft = json.load(io.open(RUN + 'storyboard.draft.json', encoding='utf8'))
LINE = {l['id']: l for sc in draft['scenes'] for l in sc['lines']}
MOODS = {
    'the-strange-moment': 'curious',
    'the-true-story': 'curious',
    'the-hidden-rule': 'curious',
    'the-twist': 'tense',
    'the-rule': 'hope',
}


def title(a, b=None, stress=None):
    t = {'lines': [a] + ([b] if b else [])}
    if stress is not None:
        t['stress'] = stress
    return t


def g(at, frm=None, keep=(), show=(), t=None, fly='start', talks=None):
    out = {'kind': 'journey', 'world': 'soil', 'at': at, 'fly': fly, 'keep': list(keep), 'show': []}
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


# (line, graphic, sounds, ambience)
SHOTS = [
    # 1. The strange true thing (Biku's new opening, 2026-11-08, after a study of how Kurzgesagt
    # opens: the first picture is the very thing the first line names). The tower, already
    # standing in the soil, its stalk turning gold as "die" is said; the big words over it.
    ('l01', g('crown', keep=('tower',), show=[('one-in-five', 'fifth'), ('dies', 'these')],
              t={'lines': ['THESE CELLS DIE', 'SO THE REST CAN LIVE'], 'stress': 0, 'now': True}),
     [('bloom', 'start', -9), ('glint', 'end', -9)], 'underwater'),
    # Through a door down into the soil from above: the starving crowd streaming to one point.
    ('l02', [
        (8, g('field', 'crown', keep=('tower', 'dies'), show=[('streams', 'starts')]), [('swish', 'start', -7)]),
        (None, g('streams', 'field', keep=('streams',)), [('rise', 'end', -9)]),
    ], None, 'underwater'),
    # 2. What really happened. A hard cut back to the calm soil: one amoeba, the Copycat in his
    # beanie, swallowing a rod of a bacterium among many.
    ('l03', g('feed', show=[('amoeba', 'amoeba'), ('bacteria', 'soil')]),
     [('bubbles', 'middle', -12)], 'underwater'),
    # The last bacteria fade; he flashes gold and a ring of light spreads from him.
    ('l04', g('feed', show=[('pulse', 'pulse')]),
     [('bloom', 'end', -8)], 'underwater'),
    # The camera pulls back: the ring passes from cell to cell, they follow it into streams, and
    # the streams into a slug.
    ('l05', g('streams', 'feed', show=[('follow', 'follow'), ('slug', 'crowd')]),
     [('swish', 'start', -9), ('rise', 'end', -10)], 'underwater'),
    # 3. The hidden rule, shown. Through a door to the side: the slug draws itself up into a tower.
    ('l06', g('tower', 'streams', show=[('tower', 'slug')]),
     [('rise', 'middle', -8)], 'underwater'),
    # Down to the foot of the stalk: its cells stacked like bricks turn gold and still.
    ('l07', g('stalk', 'tower', keep=('tower',), show=[('dies', 'dies'), ('percent', 'five')]),
     [('swish', 'start', -9), ('glint', 'end', -9)], 'underwater'),
    # Up the stalk to the sack at the top; it opens and the seeds blow away.
    ('l08', g('top', 'stalk', keep=('tower', 'dies'), show=[('seeds', 'blow')]),
     [('swish', 'start', -9), ('bloom', 'end', -8)], 'wind'),
    # Back down to the foot: the Saint, the bottom cell of the stalk, holding it up, smiling.
    ('l09', g('stalk', 'top', keep=('tower', 'dies'), show=[('saint', 'ladder')], talks='saint'),
     [('swish', 'start', -9)], 'underwater'),
    # A red cell with the Cheat's moustache climbs up past the stalk cells without joining them.
    ('l10', g('stalk', keep=('tower', 'dies'), show=[('cheat', 'cheat')]),
     [('glint', 'middle', -10)], 'underwater'),
    # Across to the tower of two families: red cells among the lilac, the sack too red; the
    # cheats' seeds fill past their fair share.
    ('l11', g('mixed', 'stalk', keep=('tower', 'dies'), show=[('mixed', 'families'), ('share', 'share')]),
     [('swish', 'start', -8)], 'underwater'),
    # Down to its foot: the Cheat rides up past the Saint and winks.
    ('l12', g('ride', 'mixed', keep=('mixed', 'share'), show=[('ride', 'thanks')], talks='cheat'),
     [('swish', 'start', -9)], 'underwater'),
    # ---- part 2 ----
    # 4. The twist. The music stops: the Cheat sits on top of the tower of two families, pleased.
    ('l13', g('mixed-top', keep=('mixed', 'share'), show=[('smug', 'cheats')]), [], 'underwater'),
    # A hard cut to a lab in 2011: three dishes of mixed families; the red spreads dish by dish
    # and their towers fall.
    ('l14', [
        (7, g('lab-near', 'lab', show=[('dishes', '2011')], fly='whole'), [('swish', 'start', -8)]),
        (None, g('lab-near', keep=('dishes',), show=[('spread', 'cheats'), ('fell', 'towers', 'lab')]),
         [('bloom', 'end', -10)]),
    ], None, 'office'),
    # The wild forest floor: towers of one family each, every one its own colour.
    ('l15', [
        (8, g('wild', show=[('wild', 'wild'), ('nine', 'nine')]), [('swish', 'start', -8)]),
        (None, g('wild', keep=('nine',), show=[('wild', 'family', 'wild-near')]), []),
    ], None, 'underwater'),
    # Through a door to your body, made of cells, against the stars.
    ('l16', [
        (6, g('body', 'wild', show=[('body', 'body')]), [('rise', 'start', -8)]),
        (None, g('body', keep=('body',), show=[('count', 'thirty', 'body-near'), ('stars', 'stars')]),
         [('glint', 'end', -9)]),
    ], None, 'dream'),
    # All of them turn gold like the stalk, but for a small bright cluster: the egg or sperm cells.
    ('l17', g('body', keep=('body', 'count', 'stars'), show=[('gold-body', 'all'), ('germ', 'egg')]),
     [('bloom', 'middle', -8)], 'dream'),
    # 5. The rule. A hard cut to your fingertip on the wet leaf, RULE 1 big over it; then through a
    # door into its skin: every cell of it gold.
    ('l18', [
        (6, g('leaf', t={'lines': ['RULE 1'], 'now': True}), [('swish', 'start', -8)]),
        (None, g('skin', 'leaf'), [('bubbles', 'middle', -12)]),
    ], None, 'birds'),
    # The Saint among the cells of your skin, waving; then back out to the fingertip on the leaf,
    # and beside it, one tiny tower.
    ('l19', g('skin', show=[('wave', 'trillions'), ('tiny', 'agreeing', 'leaf')]),
     [('rise', 'end', -9)], 'birds'),
]
# The twist: the music stops just before it.
DROPS = {'l13'}

by_line = {}
n = 0
for entry in SHOTS:
    lid, graphic, sfx, ambience = entry
    words = LINE[lid]['text'].split(' ')
    # A line in one picture, or in two: (words in the first, its graphic, its sounds), (None, ...).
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
sb['cover'] = {'shot': 's09', 'at': 0.5}
# The body's own music, slow and floating, as in the cells test he liked.
sb['score'] = {'palette': 'body', 'style': 'atmos'}
io.open(RUN + 'storyboard.json', 'w', encoding='utf8', newline='\n').write(
    json.dumps(sb, indent=2, ensure_ascii=False) + '\n')
print(len(scenes), 'scenes,', n, 'shots')
