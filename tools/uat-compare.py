#!/usr/bin/env python3
"""CR-07-0 · compares two raw-results.txt item by item (suite · check id · P/F) — e.g. a headless T2 run against the CR-06 baseline.
    python tools/uat-compare.py <base raw-results.txt> <new raw-results.txt>
Prints per suite: checks base / new · passed base / new · ids only in one side · ids whose P/F differ. Exit 0 = same ids and every check passes in both."""
import io, sys
from collections import Counter


def load(path):
    out, cur = {}, None
    for line in io.open(path, encoding='utf-8').read().splitlines():
        if not line.strip() or line.startswith('//'):
            continue
        if line.startswith('#'):
            cur = out[line[1:].split('|')[0]] = []
        elif cur is not None:
            rid, st = (line.split('|', 2) + ['', ''])[:2]
            cur.append((rid, st == 'P'))
    return out


def keyed(rows):
    """the same id can repeat inside a suite (e.g. SUP-MENU per profile is unique, but CR3-LEGACY repeats) → id#n"""
    seen, out = Counter(), {}
    for rid, ok in rows:
        seen[rid] += 1
        out[rid + ('#%d' % seen[rid] if seen[rid] > 1 else '')] = ok
    return out


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    A, B = load(sys.argv[1]), load(sys.argv[2])
    same = True
    tot = [0, 0, 0, 0]
    print('%-16s %9s %9s  %s' % ('suite', 'base', 'new', 'differences'))
    for s in list(A) + [x for x in B if x not in A]:
        a, b = keyed(A.get(s, [])), keyed(B.get(s, []))
        pa, pb = sum(a.values()), sum(b.values())
        tot[0] += len(a); tot[1] += pa; tot[2] += len(b); tot[3] += pb
        diff = []
        only_a = [k for k in a if k not in b]
        only_b = [k for k in b if k not in a]
        flip = [k for k in a if k in b and a[k] != b[k]]
        if only_a: diff.append('only base: ' + ', '.join(only_a[:6]))
        if only_b: diff.append('only new: ' + ', '.join(only_b[:6]))
        if flip: diff.append('P/F differ: ' + ', '.join('%s %s→%s' % (k, 'P' if a[k] else 'F', 'P' if b[k] else 'F') for k in flip[:6]))
        if diff or pa != len(a) or pb != len(b):
            same = False
        print('%-16s %4d/%-4d %4d/%-4d  %s' % (s, pa, len(a), pb, len(b), ' · '.join(diff) or 'same'))
    print('%-16s %4d/%-4d %4d/%-4d  %s' % ('TOTAL', tot[1], tot[0], tot[3], tot[2], 'SAME — every check id matches and passes' if same else 'DIFFERENT'))
    return 0 if same else 1


if __name__ == '__main__':
    sys.exit(main())
