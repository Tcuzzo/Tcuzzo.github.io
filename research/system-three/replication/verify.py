"""Recompute published descriptive statistics from per-query samples."""
import csv
import json
import math
from pathlib import Path
import statistics
import sys


def require(condition):
    if not condition:
        raise ValueError("measurement inconsistency")


def compare(rows, expected):
    require(len(rows)==expected['trials'])
    require(sum(int(r['matches']) for r in rows)==expected['returned_ids'])
    for method in ('grouped','sqlite','bitmap'):
        times = []
        for r in rows:
            reps = sorted(int(r[f'{method}_{j}_ns']) for j in range(3))
            require(min(reps)>0)
            times.append(reps[1])
        times.sort()
        require(statistics.median(times)/1000 == expected[method]['median_us'])
        require(times[math.ceil(95*len(times)/100)-1]/1000 == expected[method]['p95_us'])


def main(folder):
    with (folder/'trials.csv').open(newline='') as f:
        rows = list(csv.DictReader(f))
    meta = json.loads((folder/'summary.json').read_text())
    require(len(rows) == 1800)
    require(len({(r['seed'],r['workload'],r['trial']) for r in rows}) == 1800)
    require(meta['timed_list_comparisons_passed'] == len(rows)*9)
    keys = {(s,w) for s in (4261,2026,7319) for w in ('uniform','hot')}
    require(len(meta['cells'])==6 and {(c['seed'],c['workload']) for c in meta['cells']}==keys)
    require(meta['invalid_input_checks_passed']==216)
    for cell in meta['cells']:
        subset = [r for r in rows if r['workload']==cell['workload'] and int(r['seed'])==cell['seed']]
        require(len(subset)==300 and {int(r['trial']) for r in subset}==set(range(300)))
        require(all(0<=int(r['matches'])<=int(r['candidates'])<=100000 for r in subset))
        compare(subset,cell['timings'])
    for workload in ('uniform','hot'):
        subset = [r for r in rows if r['workload']==workload]
        compare(subset,meta['by_workload'][workload])
    compare([r for r in subset if r['tenant']==r['op']=='0'],meta['hot_key_only'])
    for name, ms in meta['median_build_ms'].items():
        require(statistics.median(cell['build_ms'][name] for cell in meta['cells'])==ms)
    print("Verified all 1,800 trial summaries and 16,200 latency samples.")


if __name__ == '__main__':
    main(Path(sys.argv[1]) if len(sys.argv)>1 else Path('observed'))
