import re
import unicodedata
from collections import Counter

SMALL = ("zero one two three four five six seven eight nine ten eleven twelve "
         "thirteen fourteen fifteen sixteen seventeen eighteen nineteen").split()
TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()
CURRENCIES = {
    "$": ("dollar", "cent"), "\u00a3": ("pound", "penny"), "\u20ac": ("euro", "cent"),
}
CONTRACTIONS = {
    "can't": "can not", "cannot": "can not", "won't": "will not", "shan't": "shall not",
    "let's": "let us", "ain't": "is not", "i'm": "i am",
    "it's": "it is", "that's": "that is", "what's": "what is", "who's": "who is",
    "he's": "he is", "she's": "she is", "there's": "there is", "here's": "here is",
    "pence": "pennies",
}
SUFFIXES = {"n't": "not", "'re": "are", "'ve": "have", "'ll": "will", "'d": "would"}
NUMBER_WORDS = set(SMALL + TENS + ["hundred", "thousand", "million", "billion", "trillion"])
NUMERAL = r"(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\.[0-9]+)?"
TOKEN = re.compile(rf"[\$\u00a3\u20ac]\s*{NUMERAL}|{NUMERAL}|[^\W\d_]+(?:'[^\W\d_]+)*")


def cardinal(n):
    for size, label in ((10**12, "trillion"), (10**9, "billion"), (10**6, "million"),
                        (1000, "thousand"), (100, "hundred")):
        if n >= size:
            quotient, remainder = divmod(n, size)
            return cardinal(quotient) + [label] + (cardinal(remainder) if remainder else [])
    if n < 20:
        return [SMALL[n]]
    quotient, remainder = divmod(n, 10)
    return [TENS[quotient - 2]] + ([SMALL[remainder]] if remainder else [])


def numeric_token(token):
    unit, fraction_unit = CURRENCIES.get(token[0], (None, None))
    if unit:
        token = token[1:].strip()
    whole, dot, fraction = token.replace(",", "").partition(".")
    if len(whole) > 15:
        return [SMALL[int(digit)] for digit in whole + fraction]
    n = int(whole)
    words = cardinal(n)
    if unit and len(fraction) <= 2:
        words.append(unit if n == 1 else unit + "s")
        minor = int(fraction.ljust(2, "0"))
        if minor:
            plural = "pennies" if fraction_unit == "penny" else fraction_unit + "s"
            words.extend(cardinal(minor) + [fraction_unit if minor == 1 else plural])
    elif dot:
        words.extend(["point"] + [SMALL[int(digit)] for digit in fraction])
        if unit:
            words.append(unit if n == 1 else unit + "s")
    return words


def clean_reference(text):
    text = re.sub(r"(?im)^\s*(?:page\s+)?\d+(?:\s+(?:of|/)\s+\d+)?[ \t]*$", "", text)
    # Remove common role labels and simple name labels, including labels in all caps.
    return re.sub(
        r"(?m)^[ \t]*(?:(?i:speaker|narrator|man|woman|interviewer|student|teacher|examiner)"
        r"(?:[ \t]+[\w]+)?|(?:[A-Z][a-zA-Z'-]*[ \t]+){0,2}[A-Z][a-zA-Z'-]*)[ \t]*:[ \t]*",
        "", text,
    )


def normalize(text):
    text = unicodedata.normalize("NFKC", text).casefold().replace("\u2019", "'").replace("\u2018", "'")
    words = []
    for token in TOKEN.findall(text):
        if token[0] in CURRENCIES or token[0].isdigit():
            words.extend(numeric_token(token))
        elif token in CONTRACTIONS:
            words.extend(CONTRACTIONS[token].split())
        else:
            for suffix, expansion in SUFFIXES.items():
                if token.endswith(suffix):
                    words.extend([token[:-len(suffix)], expansion])
                    break
            else:
                words.append(token.replace("'", ""))
    return [
        word for i, word in enumerate(words)
        if not (word == "and" and 0 < i < len(words) - 1 and (
            (words[i - 1] in {"hundred", "thousand", "million", "billion", "trillion"}
             and words[i + 1] in NUMBER_WORDS)
            or (words[i - 1] in {"dollar", "dollars", "euro", "euros", "pound", "pounds"}
                and words[i + 1] in NUMBER_WORDS)
        ))
    ]


def word_errors(reference, hypothesis, best_region=False):
    """Return the reference span and counts of substitution, deletion and insertion pairs."""
    width = len(reference)
    prev = [0] * (width + 1) if best_region else list(range(width + 1))
    trace = [bytearray(width + 1)]
    for i, actual in enumerate(hypothesis, 1):
        row = [i]
        steps = bytearray(width + 1)
        steps[0] = 3
        for j, expected in enumerate(reference, 1):
            diagonal = prev[j - 1] + (actual != expected)
            deletion = row[j - 1] + 1
            insertion = prev[j] + 1
            if diagonal <= deletion and diagonal <= insertion:
                row.append(diagonal)
                steps[j] = int(actual != expected)
            elif deletion <= insertion:
                row.append(deletion)
                steps[j] = 2
            else:
                row.append(insertion)
                steps[j] = 3
        trace.append(steps)
        prev = row
    if best_region and hypothesis and width:
        end = min(range(1, width + 1), key=lambda j: (prev[j], j))
    else:
        end = width
    i, j = len(hypothesis), end
    differences = Counter()
    while i or (j and not best_region):
        step = trace[i][j] if i else 2
        if step == 0 or step == 1:
            if step:
                differences[(reference[j - 1], hypothesis[i - 1])] += 1
            i -= 1
            j -= 1
        elif step == 2:
            differences[(reference[j - 1], None)] += 1
            j -= 1
        else:
            differences[(None, hypothesis[i - 1])] += 1
            i -= 1
    return j, end, differences
