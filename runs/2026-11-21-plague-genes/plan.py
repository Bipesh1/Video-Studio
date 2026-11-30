"""The shot plan of "Did a Plague Rewrite Your Immune System?" (2026-11-22): writes storyboard.json.

Rule Zero's fifth Short (guide v4.4), built the immersive way (every line its own picture or
place, real motion, something near the camera). One journey through the world `plague`
(engine/src/explainer/PlagueWorld.tsx): a medieval tooth turning under a lab lamp, light passing
through it and a glowing thread in its root with a blank price tag; London in 1349 and a mother
at her door, the thread running from her to us; the lens into the root and its DNA; the graves of
London and Denmark counted, sorted into before, during and after, and read; a crowd on a road
where half fade; a cell's recipe page, two versions, the page falling as a drop into the skin.

Part 1 is l01 to l10. Parts 2 and 3 are placeholders until their pictures are drawn.

Run:  npm run plan -- draft --run=2026-11-21-plague-genes   (kept as storyboard.draft.json)
      python runs/2026-11-21-plague-genes/plan.py
"""
import io
import json

RUN = 'F:/Video Studio/runs/2026-11-21-plague-genes/'
draft = json.load(io.open(RUN + 'storyboard.draft.json', encoding='utf8'))
LINE = {l['id']: l for sc in draft['scenes'] for l in sc['lines']}
# Each line said as the script has it now (its pace and the breath after it).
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


def g(at, frm=None, keep=(), show=(), t=None, fly='start', talks=None):
    out = {'kind': 'journey', 'world': 'plague', 'at': at, 'fly': fly, 'keep': list(keep), 'show': []}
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


TITLE = {'lines': ['YOUR IMMUNE SYSTEM MAY', 'CARRY THE BLACK DEATH'], 'stress': 1, 'now': True}
# Part 1 rebuilt (2026-11-22, Biku: "more thrilling ... no drawing of a scary Black plague ... why
# is the teeth being shown at first?"; and "until a different subject ... it should be smooth in
# one movement"). The camera now runs on across shots in the same place (PlaguePicture's
# timeline): a shot whose `from` is where the last one ended flies there, through a round door if
# the place changes; a shot in another place with no `from` is a hard cut.
SHOTS = [
    # 2026-11-23, Biku: "too fast one frame to another ... can't be processed immersively": part 1
    # in six places instead of twelve, each held for its whole thought, a breath after every line.
    # 1. The city and the black tide (l01, l02): the tide rolls over it, the spared windows
    # burn through, a gift comes down to us with its price tag.
    # 2026-11-23, told plainly (the phrase study, knowledge/playbooks/kurzgesagt-study.md): one
    # phrase, one big thing on a plain ground, each word its own object or action, steady frames.
    # You; a lens on one of your immune cells; the Black Death's hand lets go of it, prints stay.
    ('l01', [
        (6, g('p-you', show=[('lens', 'immune')], t=TITLE), [('heartbeat-rising', 'start', -12), ('boom', 'start', -18), ('bloom', 'end', -14)]),
        (None, g('p-cell', keep=('lens',), show=[('grip', 'the'), ('prints', 'fingerprints'), ('death', 'Black')], t=TITLE),
         [('thud', 'middle', -11), ('whoosh', 'end', -14)]),
    ], None, 'underwater'),
    # The ones it spared, faces to us, the hand leaving; they hold out a gift; its price tag.
    ('l02', [
        (6, g('p-spared', show=[('leave', 'spared')]), [('ding', 'start', -20), ('whoosh', 'middle', -12)]),
        (None, g('p-spared', keep=('leave',), show=[('gift2', 'gift'), ('tag2', 'price')]), [('bloom', 'start', -13), ('click', 'end', -14)]),
    ], None, 'wind'),
    # A history book open on the plague, a child reading; 700 YEARS AGO; it shuts: HISTORY.
    ('l03', [
        (6, g('p-book'), [('tick', 'start', -20)]),
        (None, g('p-book', show=[('ago', 'seven'), ('shut', 'just')]), [('paper', 'start', -12), ('thud', 'end', -9)]),
    ], None, 'home'),
    # The mother of 1349 gives the glow to her child; the camera follows it down the line to you.
    ('l04', [
        (9, g('p-mother', show=[('give', 'children')]), [('heartbeat', 'start', -18), ('bloom', 'end', -13)]),
        (None, g('p-mother', keep=('give',), show=[('hop', 'so', 'p-you-end')]), [('rise', 'start', -13), ('bloom', 'end', -11)]),
    ], None, 'night'),
]
# 3. A scientist today at a screen of DNA; through a door to the graves, counted and sorted.
# 4. The crowd: the black tide passes behind them and half fade. 5. Into a survivor: the cell's
# recipe and its two versions; back out to the crowd, where the survivors carry the better one;
# then into the body.
SHOTS += [
    # Told plainly: a scientist reading a strand of DNA; one grave cut open, the DNA rising from
    # the bones, over 200 counted, LONDON, DENMARK; three graves lighting on before, during,
    # after; six people, the dark hand sweeping across, half fading, the rest glowing.
    ('l05', [
        (7, g('p-read', show=[('dna', 'scientists')]), [('blip', 'middle', -14)]),
        (None, g('p-grave', show=[('count', 'over')]), [('ding', 'start', -18), ('wind', 'start', -16)]),
    ], None, 'office'),
    ('l06', [
        (5, g('p-three', show=[('before', 'before')]), [('clunk', 'end', -16)]),
        (None, g('p-three', keep=('before',), show=[('during', 'during'), ('after', 'after')]), [('heartbeat', 'start', -16), ('clunk', 'end', -16)]),
    ], None, 'night'),
    # treatment.md: dark and wide. The crowd of anonymous figures against the last light; the
    # smoke with its red eyes rolls through them and half are gone; the ones left glow.
    ('l07', [
        (8, g('crowd', show=[('half', 'killed')]), [('crowd-murmur', 'start', -16), ('thunder', 'middle', -13)]),
        (5, g('crowd', keep=('half',)), [('heartbeat-rising', 'start', -14)]),
        (None, g('crowd-close', keep=('half',), show=[('lived', 'some')]), [('bloom', 'end', -11)]),
    ], None, 'wind'),
    # Part 2 (treatment.md: wonder, inside the body the one bright place). A body cell's middle
    # gives up a glowing recipe card; two versions, one word different.
    ('l08', [
        (6, g('p-gene', show=[('page', 'genes')]), [('bloom', 'start', -13)]),
        (None, g('p-gene', keep=('page',), show=[('versions2', 'different')]), [('paper', 'middle', -13)]),
    ], None, 'underwater'),
    # Back to the crowd's survivors: most of them carry the better version.
    ('l09', [
        (8, g('crowd-close', keep=('half', 'lived'), show=[('common', 'After')]), [('heartbeat', 'start', -16)]),
        (None, g('crowd-close', keep=('half', 'lived', 'common'), show=[('glow-a', 'suggests')]), [('bloom', 'middle', -12)]),
    ], None, 'wind'),
    # You, quietly; the lens opens on your chest.
    ('l10', g('p-you', show=[('quiet', 'So'), ('lens', 'gene')]), [('bloom', 'end', -13)], 'home'),
]
# Inside your body: the immune cell takes the plague germ and cuts it into pieces; pins them up
# as wanted posters; the police come, read, and race off; it shrugs; ERAP2, the scissors.
SHOTS += [
    ('l11', [
        (7, g('p-body', 'p-you', keep=('quiet', 'lens'), show=[('germ', 'somewhere')]), [('heartbeat-rising', 'start', -15)]),
        (None, g('p-body', keep=('germ',), show=[('grab', 'cell'), ('cut', 'cutting')]), [('hit', 'middle', -12), ('click', 'end', -12)]),
    ], None, 'underwater'),
    ('l12', [
        (8, g('p-body', keep=('germ', 'grab', 'cut'), show=[('posters', 'pins')]), [('paper', 'start', -12)]),
        (None, g('p-body', keep=('germ', 'grab', 'cut', 'posters'), show=[('police', 'police')]), [('footsteps', 'middle', -13), ('whoosh', 'end', -12)]),
    ], None, 'underwater'),
    ('l13', [
        (6, g('p-body', keep=('germ', 'grab', 'cut', 'posters', 'police'), show=[('shrug', 'idea')]), [('pop', 'start', -16)]),
        (None, g('p-body', keep=('germ', 'grab', 'cut', 'posters', 'police', 'shrug')), []),
    ], None, 'underwater'),
    ('l14', g('p-body-close', keep=('germ', 'grab', 'cut', 'posters', 'police', 'shrug'), show=[('scissors', 'gene')]), [('click', 'end', -11)], 'underwater'),
]
# Part 3 (treatment.md: tenderness, then unease). The first piece of a shot always arrives as the
# shot begins, so a piece meant for a later word comes after a 'begin'.
SHOTS += [
    # Two of your cells, VERSION A and B: B snips its germ into posters fast; its police race off.
    ('l15', [
        (9, g('p-two', 'p-body-close', keep=('germ', 'grab', 'cut', 'posters', 'police', 'shrug', 'scissors'), show=[('begin', 'One'), ('better', 'better')]),
         [('whoosh', 'start', -14), ('click', 'end', -12)]),
        (None, g('p-two', keep=('better',), show=[('hunt', 'police')]), [('footsteps', 'start', -13), ('whoosh', 'end', -13)]),
    ], None, 'underwater'),
    # A father and a mother each pass a glow into their child; two rows of ten, the smoke rolls
    # through: five of the plain row live, seven of the glowing row.
    ('l16', [
        (7, g('p-family', show=[('begin', 'People'), ('both', 'both')]), [('bloom', 'end', -12)]),
        (8, g('p-odds', keep=('both',), show=[('odds', 'forty')]), [('thunder', 'middle', -16)]),
        (None, g('p-odds', keep=('both', 'odds')), [('ding', 'start', -16)]),
    ], None, 'wind'),
    # The woman of 1349 at her candle with her newborn, the smoke at the window.
    ('l17', g('p-nest-close', 'p-nest', show=[('begin', 'Picture'), ('newborn', 'newborn')]), [('bloom', 'end', -14)], 'night'),
    # It comes in at her; her chest glows and it pulls back; the glow goes into the baby.
    ('l18', [
        (6, g('p-nest-close', keep=('newborn',), show=[('come', 'Say'), ('saved', 'saved')]),
         [('heartbeat-rising', 'start', -14), ('bloom', 'end', -11)]),
        (None, g('p-nest-close', keep=('newborn', 'come', 'saved'), show=[('begin', 'so'), ('got', 'got')]), [('glint', 'middle', -13)]),
    ], None, 'night'),
    # A road from 1349 to you: twenty people, the glow running down the line, counted, to you.
    ('l19', [
        (4, g('p-line', 'p-nest-close', keep=('newborn', 'come', 'saved', 'got'), show=[('twenty', 'twenty')]), [('whoosh', 'start', -14), ('rise', 'end', -14)]),
        (5, g('p-line-you', keep=('twenty',), show=[('begin', 'the'), ('you', 'you')]), [('bloom', 'end', -11)]),
        (None, g('p-line-you', keep=('twenty', 'you')), []),
    ], None, 'wind'),
    # The price: a sore light in your belly; inside, the police attack the gut's own lining.
    ('l20', [
        (11, g('p-line-you', keep=('twenty', 'you'), show=[('begin', 'But'), ('crohns', "Crohn's")]),
         [('heartbeat', 'start', -16), ('boom', 'end', -18)]),
        (None, g('p-gut', 'p-line-you', keep=('twenty', 'you', 'crohns'), show=[('begin', 'where'), ('attack', 'attacks')]), [('whoosh', 'start', -14), ('hit', 'end', -12)]),
    ], None, 'underwater'),
    # Hunting hard, posters in hand; one compares its poster with a gut cell and pounces on it.
    ('l21', [
        (10, g('p-gut', keep=('attack',), show=[('begin', 'No'), ('search', 'police')]),
         [('footsteps', 'end', -13)]),
        (None, g('p-gut-close', keep=('attack', 'search'), show=[('begin', 'can'), ('wrong', 'wrong')]),
         [('hit', 'end', -11), ('heartbeat', 'end', -17)]),
    ], None, 'underwater'),
]
# Part 4: placeholders until drawn.
for lid in ['l%02d' % i for i in range(22, 30)]:
    n_words = len(LINE[lid]['text'].split(' '))
    gr = lambda: g('recipe-down', keep=('page', 'versions', 'drop'))
    if n_words > 10:
        SHOTS.append((lid, [(n_words // 2, gr(), []), (None, gr(), [])], None, 'hum'))
    else:
        SHOTS.append((lid, gr(), [], 'hum'))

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
        shots.append({
            'id': f's{n:02d}', 'line': lid, 'words': ' '.join(words[start:end]),
            'camera': {'framing': 'wide', 'move': 'none', 'strength': 0.2},
            'actors': [], 'props': [], 'effects': [],
            'sfx': [{'name': nm, 'at': w, 'gainDb': db} for nm, w, db in fx],
            'transition': 'cut', 'graphic': gr, 'ambience': ambience or 'hum'})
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
# A mystery: low strings, a slow pulse, no beat.
sb['score'] = {'palette': 'mystery', 'style': 'atmos'}
io.open(RUN + 'storyboard.json', 'w', encoding='utf8', newline='\n').write(
    json.dumps(sb, indent=2, ensure_ascii=False) + '\n')
print(len(scenes), 'scenes,', n, 'shots')
