import math
import re

ABBREVIATIONS = {
    "mr", "mrs", "ms", "dr", "prof", "st", "sr", "jr", "vs", "etc", "e.g",
    "i.e", "a.m", "p.m", "no", "fig", "rev", "gen", "mt", "dept",
}
CLOSERS = "\"'\u2019\u201d)]}"


def word_fields(word):
    token, start, end, prob = (word[k] for k in ("w", "s", "e", "p"))
    if (not isinstance(token, str) or not token.strip()
            or not all(type(n) in (int, float) and math.isfinite(n) for n in (start, end, prob))
            or start < 0 or end < start or not 0 <= prob <= 1):
        raise ValueError("invalid transcript word")
    return token, start, end, prob


def timed_words(words, duration):
    limit = round(duration * 1000)
    if limit < len(words):
        raise ValueError("track is too short for millisecond word timestamps")
    result = []
    previous_end = 0
    for i, word in enumerate(words):
        token, start, end, prob = word_fields(word)
        ceiling = limit - (len(words) - i - 1)
        start = min(ceiling - 1, max(previous_end, round(start * 1000)))
        end = min(ceiling, max(start + 1, round(end * 1000)))
        result.append({"w": token.strip(), "s": start / 1000, "e": end / 1000, "p": prob})
        previous_end = end
    return result


def ends_sentence(word):
    word = word.rstrip(CLOSERS)
    if word.endswith(("?", "!")):
        return True
    if not word.endswith("."):
        return False
    stem = word[:-1].lstrip("\"'\u2018\u201c([{")
    return (stem.casefold() not in ABBREVIATIONS
            and not re.fullmatch(r"[A-Za-z]|(?:[A-Za-z]\.)+[A-Za-z]", stem))


def split_sentences(words):
    groups = []
    current = []
    for word in words:
        if len(current) >= 4 and round(word["s"] - current[-1]["e"], 3) > 0.9:
            groups.append(current)
            current = []
        current.append(word)
        if ends_sentence(word["w"]):
            groups.append(current)
            current = []
    if current:
        groups.append(current)

    sentences = []
    for group in groups:
        while len(group) > 18:
            def rank(i):
                gap = round(group[i]["s"] - group[i - 1]["e"], 3)
                comma = group[i - 1]["w"].rstrip(CLOSERS).endswith(",")
                return gap, comma, i

            cut = max(range(3, min(18, len(group) - 3) + 1), key=rank)
            sentences.append(group[:cut])
            group = group[cut:]
        sentences.append(group)
    return [
        {"id": i, "start": group[0]["s"], "end": group[-1]["e"],
         "text": re.sub(r" +([,.;:!?%)]|-(?=\w))", r"\1", " ".join(word["w"] for word in group)),
         "words": group}
        for i, group in enumerate(sentences)
    ]


def make_clips(sentences, duration, track_id):
    if not sentences:
        return []
    starts = [round(sentence["start"] * 1000) for sentence in sentences]
    ends = [round(sentence["end"] * 1000) for sentence in sentences]
    gaps = [0] + [start - end for start, end in zip(starts[1:], ends)]
    padded_starts = [max(0, starts[0] - 150)] + [
        start - min(150, gap - gap // 2) for start, gap in zip(starts[1:], gaps[1:])
    ]
    padded_ends = [
        end + min(150, gap // 2) for end, gap in zip(ends, gaps[1:])
    ] + [min(round(duration * 1000), ends[-1] + 150)]

    # Choose all boundaries together so a locally good pause cannot strand a short tail.
    count = len(sentences)
    scores = [(0, 0, 0, 0)] * (count + 1)
    next_cut = [count] * count
    for first in range(count - 1, -1, -1):
        best = None
        for stop in range(first + 1, count + 1):
            length = padded_ends[stop - 1] - padded_starts[first]
            if stop == count and first and length < 15000:
                continue
            miss = max(30000 - length, length - 60000, 0)
            violations, cost, pause, balance = scores[stop]
            score = (violations + bool(miss), cost + miss,
                     pause - (gaps[stop] if stop < count else 0),
                     balance + abs(length - 45000))
            if best is None or score < best:
                best = score
                next_cut[first] = stop
        scores[first] = best if best is not None else (count + 1, 0, 0, 0)

    clips = []
    first = 0
    while first < count:
        stop = next_cut[first]
        clips.append({
            "id": f"{track_id}-c{len(clips) + 1}",
            "start": padded_starts[first] / 1000,
            "end": padded_ends[stop - 1] / 1000,
            "sentenceIds": [sentence["id"] for sentence in sentences[first:stop]],
        })
        first = stop
    return clips
