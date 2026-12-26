"""Deterministic contract tests. Run from replication/ with python -m unittest."""
from itertools import product
import unittest
import lookup as s


class ResolverTests(unittest.TestCase):
    def setUp(self):
        self.rows = [(0, 0, 7, t + (0,)*5) for t in product(range(3), repeat=3)]
        self.rows += [(1, 0, 7, (2,)*8), (0, 1, 7, (2,)*8), (0, 0, 6, (2,)*8)]
        self.engines = [cls(self.rows) for cls in s.ENGINES]
        for e in self.engines:
            self.addCleanup(e.close)

    def test_exhaustive_three(self):
        for pattern in product(range(3), repeat=3):
            yes = tuple(i for i,v in enumerate(pattern) if v == 2)
            no = tuple(i for i,v in enumerate(pattern) if v == 1)
            q = s.Query(0, 0, 7, yes, no)
            want = [i for i, t in enumerate(product(range(3), repeat=3))
                    if all(v == 0 or v == t[k] for k,v in enumerate(pattern))]
            for e in self.engines:
                self.assertEqual(e.get(q), want)
            self.assertEqual(s.oracle(self.rows, q), want)

    def test_rejections(self):
        for bad in s.BAD:
            for e in self.engines:
                with self.assertRaises(ValueError):
                    e.get(bad)

    def test_no_match_is_distinct(self):
        for e in self.engines:
            self.assertEqual(e.get(s.Query(0,0,7,(7,),())), [])

    def test_bad_rows(self):
        for row in [(True,0,7,(0,)*8), (0,64,7,(0,)*8), (0,0,7.0,(0,)*8),
                    (0,0,7,(1,)*9), (0,0,7,(False,)*8), (0,0,6,(3,)*8)]:
            with self.assertRaises(ValueError):
                s.check_rows([row])

    def test_byte_and_chunk_edges(self):
        for length in (0,1,7,8,9,255,256,257,511,512,513):
            rows = [(1,2,7,(1,)*8)]*length
            for cls in s.ENGINES:
                e = cls(rows)
                try:
                    self.assertEqual(e.get(s.Query(1,2,7,(),(0,))), list(range(length)))
                    self.assertEqual(e.get(s.Query(1,2,7,(0,),())), [])
                finally:
                    e.close()


if __name__ == '__main__':
    unittest.main()
