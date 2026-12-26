# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Shared text helpers for the the kit scriptwriting stage.

Used by measure_corpus.py (corpus stats) and check_script.py (draft checker).
Pure stdlib, no NLP dependencies (80/20: a hand lexicon beats installing WordNet).
"""
import re

# ---------------------------------------------------------------- sentences
_ABBR = r"(?:Mr|Mrs|Ms|Dr|St|vs|etc|a\.m|p\.m)"


def sentences(text):
    """Split narration into sentences. Keeps a closing quote with its sentence."""
    t = re.sub(r"\s+", " ", text.strip())
    t = re.sub(rf"\b({_ABBR})\.", lambda m: m.group(1).replace(".", "§") + "§", t)
    parts = re.split(r'(?<=[.!?])["”]?\s+(?=["“]?[A-Z0-9])', t)
    out = []
    for p in parts:
        p = p.replace("§", ".").strip()
        if p:
            out.append(p)
    return out


def words(s):
    return re.findall(r"[A-Za-z0-9][A-Za-z0-9'’\-]*", s)


# ---------------------------------------------------------------- features
NUM_WORDS = set("""two three four five six seven eight nine ten eleven twelve fifteen twenty
thirty forty fifty sixty hundred thousand million billion half dozen""".split())


def numbers(s):
    """Specific quantities: digits, number words, times, percents."""
    hits = re.findall(r"\b\d[\d,.:]*\s*%?", s)
    hits += [w for w in words(s.lower()) if w in NUM_WORDS]
    return hits


def years(s):
    return re.findall(r"\b(1[0-9]{3}s?|20[0-9]{2})\b", s)


def quotes(text):
    """Direct-speech lines in straight or curly double quotes."""
    return [q.strip() for q in re.findall(r'["“]([^"”]+)["”]', text)]


# ------------------------------------------------- concrete visual nouns
# Things a viewer can SEE in a cartoon frame. Plurals handled by stem().
CONCRETE = set("""
man woman men women guy kid boy girl baby child children person people crowd crew king queen emperor
prince princess knight priest monk soldier army guard guards prisoner inmate scientist doctor nurse
engineer boss worker workers cook chef captain sailor pirate pirates officer police cop thief burglar
farmer blacksmith inventor merchant buyer seller cashier clerk customer lady judge jury rival owner
friend buddy brother sister mom dad mother father wife husband family son daughter neighbor stranger
jockey driver pilot passenger student teacher coworker gambler banker landlord founder founders
hand hands finger fingers fist arm arms leg legs foot feet face head eye eyes mouth teeth tooth nose
ear ears hair beard skin back chest belly knee knees shoulder lips tongue blood bones skull brain
heart lungs stomach sweat tears tattoo tattoos
house home room door doors window windows wall walls floor ceiling roof stairs bed couch chair table
desk bench kitchen bathroom office shop store counter bar saloon hall palace castle tower church
temple prison jail cell cage street road alley bridge gate gates fence yard garden farm barn mill
factory mine tunnel station platform track tracks rail rails railroad railway train trains engine
car cars truck bus bike bicycle cart carts wagon carriage boat boats ship ships deck mast sail sails
anchor rope ropes wheel wheels plane rocket elevator ladder pole pipe chimney well fountain statue
sign signs poster banner flag map clock watch stopwatch phone screen computer machine machines
button buttons lever switch light lamp lantern candle torch fire flame flames smoke ash spark sparks
box crate barrel bucket bag sack chest jar jug bottle cup glass bowl plate pot pan spoon knife fork
key lock chain hook coin coins cash money bill bills check checks ticket tickets card cards wallet
paper papers letter book books pen pencil note newspaper newspapers envelope stamp photo photos
camera mirror tv radio wire wires cable plug battery batteries bulb alarm bell bells string
gun guns pistol rifle cannon cannons cannonball cannonballs sword swords spear shield bow arrow arrows
bomb hammer saw axe shovel nail nails bolt bolts tongs tool tools tape glue paint brush
shirt hat cap coat suit uniform badge belt boots shoes dress mask helmet armor glasses gloves collar
apple apples bread cake soup oil water milk coffee tea beer wine sugar salt meat fish egg eggs
cookie cookies chocolate candy pizza burger fruit food groceries snack pill pills medicine
dog dogs cat cats horse horses cow cows pig pigs chicken chickens bird birds frog frogs snake snakes
rat rats mouse mice bee bees fly flies fish shark whale bear wolf lion tiger monkey dragon dragons
dinosaur bug bugs ant ants spider worm
tree trees leaf leaves branch branches forest grass flower flowers rock rocks stone stones sand dirt
mud hill hills mountain mountains cliff canyon valley river lake sea ocean wave waves beach island
desert ice snow rain storm cloud clouds sky sun moon star stars wind lightning thunder field fields
cave hole pit volcano
coaster loop cart dummy plank slide pool ball balls marble plate plates pendulum rod gear gears
dice chip chips token tokens slot reel reels jackpot lottery scratch cell pod lab
vault safe coffin grave graves shovel cross tombstone
gap gaps glow court regulars blister blisters sap wood bite boards board plank planks stick drum drums
drummer mustache moustache boot regiment regiments bank parade swing swings playground bunting
furnace hull holster dirt saddle ring nap pod atoms jungle village town city crowd tent sword
""".split())

ABSTRACT_FLAGS = set("""concept phenomenon essentially basically actually literally interesting fascinating
incredible amazing process factor factors aspect aspects system systems mechanism theory principle
situation information data significant important""".split())


def stem(w):
    w = w.lower().strip("'’")
    if w.endswith("'s") or w.endswith("’s"):
        w = w[:-2]
    return w


def concrete_nouns(s, extra=()):
    ex = {e.lower() for e in extra}
    hits = []
    for w in words(s):
        lw = stem(w)
        cands = {lw, lw.rstrip("s"), lw[:-2] if lw.endswith("es") else lw}
        if cands & CONCRETE or cands & ex:
            hits.append(w)
    return hits


def abstract_words(s):
    return [w for w in words(s.lower()) if w in ABSTRACT_FLAGS]


PIVOT_RE = re.compile(r"\byou see\b", re.I)
WAIT_RE = re.compile(r"\b(wait|how is that possible|but how|does he know)\b", re.I)
TIME_RE = re.compile(r"\b(then|next morning|the next|by the end|weeks? later|days? later|"
                     r"months? later|a year|by the time|that night|one night|one day|"
                     r"first night|in (?:may|june|july|august)|by (?:july|august|midnight)|"
                     r"race after race|every (?:night|morning|friday|year)|deeper in|at first|meanwhile|"
                     r"on (?:\w+ )?day|at (?:noon|midnight|dawn|sunrise|sunset)|with every|the second|until)\b", re.I)


def ngrams(ws, n):
    ws = [w.lower() for w in ws]
    return {" ".join(ws[i:i + n]) for i in range(len(ws) - n + 1)}
