"""The shot plan of the one-thread plague Short (2026-11-26): writes storyboard.json.

Built under treatment.md (copied from the first run's treatment-one-thread.md): one place, the
line of everyone you come from, and one camera that never cuts. Every shot is in the world `line`
(engine/src/explainer/LineWorld.tsx), which keeps its own camera across the whole part and moves
it on the words below; the shots only say on which word each thing happens.

Part 1 is l01 to l09, part 2 l10 to l13, part 3 l14 to l19.

Run:  npm run plan -- draft --run=2026-11-26-plague-line   (kept as storyboard.draft.json)
      python runs/2026-11-26-plague-line/plan.py
"""
import io
import json

RUN = 'F:/Video Studio/runs/2026-11-26-plague-line/'
draft = json.load(io.open(RUN + 'storyboard.draft.json', encoding='utf8'))
LINE = {l['id']: l for sc in draft['scenes'] for l in sc['lines']}
SCRIPT = {l['id']: l for l in json.load(io.open(RUN + 'script.json', encoding='utf8'))['lines']}
for sc in draft['scenes']:
    for l in sc['lines']:
        for k in ('speed', 'pauseAfterMs', 'say'):
            l.pop(k, None)
            if k in SCRIPT[l['id']]:
                l[k] = SCRIPT[l['id']][k]
MOODS = {
    'the-strange-moment': 'tense',
    'the-true-story': 'unease',
    'the-hidden-rule': 'curious',
    'the-twist': 'tense',
    'the-rule': 'hope',
}


def g(*show, t=None):
    """A shot in the line world; each (thing, word) happens on that word. The first thing of a
    shot lands on the shot's start, so a shot whose first event is later starts with 'begin'."""
    out = {'kind': 'journey', 'world': 'line', 'at': 'line', 'fly': 'start', 'keep': [],
           'show': [{'item': a, 'on': b} for a, b in show]}
    if t:
        out['title'] = t
    return out


TITLE = {'lines': ['YOUR IMMUNE SYSTEM MAY', 'CARRY THE BLACK DEATH'], 'stress': 1, 'now': True}
# (line, [(words in the shot or None for the rest, graphic, sfx)], ambience)
SHOTS = [
    # A. The line (wonder). Inside a window on your chest: one of your immune cells, the
    # fingerprints pressed into it, the smoke's ghost slipping away.
    ('l01', [
        (6, g(('begin', 'Your'), t=TITLE), [('heartbeat', 'start', -16)]),
        (None, g(('begin', 'the'), ('prints', 'fingerprints'), ('death', 'Black'), t=TITLE),
         [('thud', 'start', -12), ('boom', 'end', -16)]),
    ], 'underwater'),
    # Out of the window to you in the dark; the line fades up behind you.
    ('l02', [
        (5, g(('pull', 'Picture')), [('whoosh', 'start', -13)]),
        (None, g(('line', 'standing')), [('rise', 'start', -15), ('glint', 'end', -18)]),
    ], 'night'),
    # The camera glides back along the line; the clothes grow older.
    ('l03', [
        (5, g(('parents', 'Your')), [('whoosh', 'start', -15)]),
        (None, g(('begin', 'back'), ('centuries', 'centuries')), [('wind', 'middle', -18)]),
    ], 'night'),
    # Each one turns and hands their light to the one in front; not one link broke.
    ('l04', [
        (11, g(('begin', 'Every'), ('child', 'child')), [('glint', 'end', -16)]),
        (None, g(('broke', 'Not')), [('bloom', 'start', -14)]),
    ], 'night'),
    # B. 1348 (dread). The far end: a town at night; the smoke rises behind its roofs.
    ('l05', [
        (5, g(('begin', 'For')), [('crowd-murmur', 'start', -18)]),
        (None, g(('begin', 'the'), ('town', 'straight'), ('smoke', 'Black')),
         [('heartbeat-rising', 'middle', -14), ('boom', 'end', -13)]),
    ], 'night'),
    # It rolls through the street; half of them fall and their lights go out.
    ('l06', [
        (5, g(('begin', 'It'), ('killed', 'killed')), [('thunder', 'start', -12)]),
        (None, g(('begin', 'of'), ('wide', 'Europe')), [('wind', 'start', -14)]),
    ], 'wind'),
    # One woman still lit, holding her child; the smoke passes over her and goes.
    ('l07', [
        (9, g(('her', 'But'), ('lived', 'lived')), [('heartbeat', 'start', -15), ('bloom', 'end', -13)]),
        (None, g(('leave', 'So')), [('rise', 'start', -16)]),
    ], 'night'),
    # C. Inside her (wonder). A window on her chest: one of her cells, a strand, one gold piece.
    ('l08', [
        (None, g(('window', 'Maybe'), ('gene', 'gene')), [('bloom', 'end', -12)]),
    ], 'underwater'),
    # Down through the street into the ground: graves in three layers, read.
    ('l09', [
        (10, g(('ground', 'Scientists'), ('count', 'over')), [('whoosh', 'start', -13), ('ding', 'end', -18)]),
        (4, g(('begin', 'in'), ('london', 'London'), ('denmark', 'Denmark')), [('clunk', 'start', -16)]),
        (None, g(('before', 'from'), ('during', 'during'), ('after', 'after')), [('blip', 'end', -16)]),
    ], 'hum'),
]
# Part 2 (l10 to l13): back into her cell; two versions; two rows of ten; dawn, and the light
# down the line to you.
SHOTS += [
    # Her cell catches a germ, cuts it into pieces, pins one up like a wanted poster; her immune
    # cells come, read it, and race off after the germ.
    ('l10', [
        (7, g(('part2', 'One'), ('germ', 'germs')), [('whoosh', 'start', -14), ('pop', 'end', -16)]),
        (7, g(('begin', 'into'), ('cut', 'pieces'), ('show', 'show')), [('click', 'start', -12), ('paper', 'end', -13)]),
        (None, g(('begin', 'your'), ('immune', 'immune'), ('poster', 'poster')),
         [('footsteps', 'start', -15), ('whoosh', 'end', -12)]),
    ], 'underwater'),
    # Two cells side by side, hers quick and covered in posters; then out to the street: a row
    # with no copy, a row with a copy from both parents; the smoke passes; 5 and 7 of 10 live.
    ('l11', [
        (6, g(('two', 'One')), [('bloom', 'start', -14)]),
        (6, g(('begin', 'a'), ('rows', 'copy')), [('whoosh', 'start', -15), ('glint', 'end', -16)]),
        (None, g(('begin', 'about'), ('odds', 'forty')), [('thunder', 'start', -13), ('ding', 'end', -15)]),
    ], 'wind'),
    # Dawn over the town; she lifts her child and the light goes into it; then it runs down the
    # whole line, hand to hand, to you.
    ('l12', [
        (5, g(('begin', 'So'), ('dawn', 'after')), [('rise', 'start', -14)]),
        (5, g(('begin', 'version'), ('lift', 'survivors')), [('bloom', 'end', -13)]),
        (None, g(('begin', 'had'), ('run', 'passed')), [('whoosh', 'start', -12), ('glint', 'end', -15)]),
    ], 'wind'),
    # It reaches you; you put your hand on your chest and look down at it.
    ('l13', [
        (6, g(('begin', 'And'), ('front', 'front')), [('bloom', 'middle', -12)]),
        (None, g(('begin', 'line'), ('chest', 'may')), [('heartbeat', 'start', -16)]),
    ], 'hum'),
]
# Part 3 (l14 to l19): the price; your gut attacked; the wrong target; the scientists who
# disagree; up above every line; back to you as the far eyes close.
SHOTS += [
    # A red edge on your light; far down the line, the red eyes open again.
    ('l14', [
        (None, g(('part3', 'But'), ('price', 'price')), [('heartbeat-rising', 'start', -14), ('boom', 'end', -14)]),
    ], 'night'),
    # A window on your belly: your gut's folds; your immune cells dive at them and strike.
    ('l15', [
        (7, g(('begin', 'The')), [('heartbeat', 'start', -18)]),
        (7, g(("crohns", "Crohn's"), ('attack', 'attacks')), [('whoosh', 'start', -14), ('hit', 'end', -11)]),
        (None, g(('begin', 'your')), [('hit', 'start', -12), ('hit', 'middle', -13)]),
    ], 'underwater'),
    # One holds its poster beside a gut cell, looks from one to the other, pounces on the wrong one;
    # the germ slips away.
    ('l16', [
        (7, g(('begin', 'No')), []),
        (7, g(('begin', 'immune'), ('hunt', 'hunts')), [('paper', 'middle', -14)]),
        (None, g(('begin', 'also'), ('wrong', 'wrong')), [('hit', 'middle', -10), ('whoosh', 'end', -16)]),
    ], 'underwater'),
    # Back down the line to the graves: two small groups with lamps, one in doubt, one sure.
    ('l17', [
        (7, g(('agree', 'Not')), [('whoosh', 'start', -12)]),
        (7, g(('begin', 'hundred'), ('few', 'few')), [('paper', 'middle', -15)]),
        (None, g(('begin', 'sure;'), ('holds', 'holds')), [('ding', 'end', -16)]),
    ], 'hum'),
    # Up above: your line is one of thousands, every one of them unbroken.
    ('l18', [
        (7, g(('begin', 'Either'), ('rule', 'rule')), [('rise', 'start', -13)]),
        (None, g(('begin', 'alive'), ('marks', 'marks')), [('bloom', 'end', -12)]),
    ], 'wind'),
    # Back to you; you turn to look down the line; far at its end, the red eyes close.
    ('l19', [
        (7, g(('look', 'Look')), [('whoosh', 'start', -15), ('heartbeat', 'end', -17)]),
        (None, g(('begin', 'Black'), ('close', 'maybe')), [('bloom', 'end', -13)]),
    ], 'night'),
]

by_line = {}
n = 0
for lid, parts, ambience in SHOTS:
    words = LINE[lid]['text'].split(' ')
    shots = []
    start = 0
    for count, gr, fx in parts:
        end = len(words) if count is None else start + count
        n += 1
        shots.append({
            'id': f's{n:02d}', 'line': lid, 'words': ' '.join(words[start:end]),
            'camera': {'framing': 'wide', 'move': 'none', 'strength': 0.2},
            'actors': [], 'props': [], 'effects': [],
            'sfx': [{'name': nm, 'at': w, 'gainDb': db} for nm, w, db in fx],
            'transition': 'cut', 'graphic': gr, 'ambience': ambience})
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
# A mystery: low strings, a slow pulse, no beat (as the first version).
sb['score'] = {'palette': 'mystery', 'style': 'atmos'}
io.open(RUN + 'storyboard.json', 'w', encoding='utf8', newline='\n').write(
    json.dumps(sb, indent=2, ensure_ascii=False) + '\n')
print(len(scenes), 'scenes,', n, 'shots')
