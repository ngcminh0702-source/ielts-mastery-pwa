import unittest

from listening_pack.gaps import drop_invented, merge, missed_regions


def word(text, start, end, p=0.9):
    return {"w": f" {text}", "s": start, "e": end, "p": p}


class GapTests(unittest.TestCase):
    def test_finds_only_gaps_with_speech(self):
        words = [word("one", 1, 2), word("two", 12, 13), word("three", 30, 31)]
        speech = [(1, 2), (5, 10), (12, 13), (18, 18.5), (30, 31)]
        self.assertEqual(missed_regions(words, speech, 33), [(4.8, 10.2)])

    def test_finds_speech_before_first_and_after_last_word(self):
        self.assertEqual(missed_regions([word("mid", 10, 11)], [(0, 8), (10, 11), (14, 19)], 20), [(0.0, 8.2), (13.8, 19.2)])

    def test_merge_keeps_order_and_clamps(self):
        words = [word("one", 1, 2), word("two", 12, 13)]
        merged, count = merge(words, [word("a", 4.5, 5), word("b", 9, 10.6)], (4.8, 10.2))
        self.assertEqual(count, 2)
        self.assertEqual([(w["w"], w["s"], w["e"]) for w in merged], [(" one", 1, 2), (" a", 4.8, 5), (" b", 9, 10.2), (" two", 12, 13)])

    def test_merge_rejects_unsure_words(self):
        words = [word("one", 1, 2)]
        self.assertEqual(merge(words, [word("hm", 5, 6, 0.1)], (4, 8)), (words, 0))

    def test_drops_invented_endings(self):
        def said(text):
            return " ".join(w["w"].strip() for w in drop_invented([word(t, i, i + 1) for i, t in enumerate(text.split())]))
        self.assertEqual(said("196. 629. Thanks for watching!"), "196. 629.")
        self.assertEqual(said("634, 523, 100, 100, 100, 100, 100,"), "634, 523,")
        self.assertEqual(said("no, no, thanks for asking"), "no, no, thanks for asking")


if __name__ == "__main__":
    unittest.main()
