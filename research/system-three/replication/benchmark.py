"""Paired warm lookup experiment. See README.md for design and limits."""
from collections import Counter
import csv
import gc
import hashlib
import json
import math
from pathlib import Path
import platform
import random
import sqlite3
from statistics import median
import sys
from time import perf_counter_ns

from lookup import BAD, ENGINES, GEN, Query, Sql, check_rows, oracle

ROWS, TRIALS, REPEATS, WARM = 100_000, 300, 3, 30
SEEDS = (4261, 2026, 7319)
WORKLOADS = ('uniform','hot')
NAMES = tuple(cls.name for cls in ENGINES)


def make_data(seed, workload):
    r = random.Random(seed)
    def key():
        if workload == 'hot' and r.random() < .2:
            return (0,0)
        return r.randrange(16), r.randrange(64)
    rows = [(*key(), r.choice((6,7,7,7)), tuple(r.randrange(3) for _ in range(8)))
            for _ in range(ROWS)]
    queries = []
    for _ in range(TRIALS):
        j,k,l = r.sample(range(8),3)
        queries.append(Query(*key(),GEN,(j,k),(l,)))
    return rows, queries


def deep_size(value, seen):
    """Estimate retained graph bytes once per object. Excludes allocators."""
    if id(value) in seen:
        return 0
    seen.add(id(value))
    n = sys.getsizeof(value)
    if isinstance(value,dict):
        n += sum(deep_size(k,seen)+deep_size(v,seen) for k,v in value.items())
    if isinstance(value,(tuple,list)):
        n += sum(deep_size(x,seen) for x in value)
    return n


def profile_storage(e):
    if e.name == Sql.name:
        page_size, = e.db.execute('PRAGMA page_size').fetchone()
        pages, = e.db.execute('PRAGMA page_count').fetchone()
        query_plan = [x[3] for x in e.db.execute('EXPLAIN QUERY PLAN '+e.statement,(0,0,1,1))]
        return {'database_page_bytes':page_size*pages,'plan':query_plan}
    return {'python_data_graph_bytes':deep_size(e.data,set())}


def summary(records):
    out = {'trials':len(records),'returned_ids':sum(x['matches'] for x in records)}
    for name in NAMES:
        values = sorted(median(row[f'{name}_{j}_ns'] for j in range(REPEATS))
                        for row in records)
        out[name] = {'median_us':median(values)/1000,
                     'p95_us':values[math.ceil(.95*len(values))-1]/1000}
    return out


def run(seed, workload):
    rows, queries = make_data(seed,workload)
    t = perf_counter_ns()
    check_rows(rows)
    validation = (perf_counter_ns()-t)/1e6
    order = random.Random(seed+130)
    classes = list(ENGINES)
    order.shuffle(classes)
    engines = []
    audit = {'seed':seed, 'workload':workload, 'input_validation_ms':validation,
             'build_ms':{},'storage':{},'build_order':[cls.name for cls in classes]}
    for cls in classes:
        gc.collect()
        t = perf_counter_ns()
        e = cls(rows)
        audit['build_ms'][e.name] = (perf_counter_ns()-t)/1e6
        engines.append(e)
    for e in engines:
        audit['storage'][e.name] = profile_storage(e)
        for q in BAD:
            try:
                e.get(q)
            except ValueError:
                continue
            raise AssertionError('accepted invalid input')
    sizes = Counter((t,a) for t,a,g,_ in rows if g == GEN)
    audit['eligible_rows'] = sum(sizes.values())
    audit['largest_group'] = max(sizes.values())
    audit['queries_key00'] = sum((q.tenant,q.op)==(0,0) for q in queries)
    expected = [oracle(rows,q) for q in queries]
    checksum = hashlib.sha256(json.dumps(expected,separators=(',',':')).encode()).hexdigest()
    audit['ordered_oracle_sha256'] = checksum
    recs = [dict(seed=seed, workload=workload, trial=i, tenant=q.tenant, op=q.op,
                 yes0=q.yes[0], yes1=q.yes[1], no0=q.no[0], candidates=sizes[q.tenant,q.op],
                 matches=len(expected[i])) for i,q in enumerate(queries)]
    for e in engines:
        for q in queries[:WARM]:
            e.get(q)
    sequence = list(range(TRIALS))
    for j in range(REPEATS):
        order.shuffle(sequence)
        for i in sequence:
            q = queries[i]
            order.shuffle(engines)
            for e in engines:
                get = e.get
                t = perf_counter_ns()
                ids = get(q)
                elapsed = perf_counter_ns()-t
                if ids != expected[i]:
                    raise AssertionError((seed, workload, i, j, e.name))
                recs[i][f'{e.name}_{j}_ns'] = elapsed
                del ids
    for e in engines:
        e.close()
    audit['timings'] = summary(recs)
    return recs,audit


def main(out):
    out.mkdir(parents=True, exist_ok=False)
    details, records = [], []
    for seed in SEEDS:
        for workload in WORKLOADS:
            recs, audit = run(seed,workload)
            records.extend(recs)
            details.append(audit)
            print(seed,workload,audit['timings'],flush=True)
    columns = list(records[0])[:10]+[f'{name}_{j}_ns' for name in NAMES for j in range(REPEATS)]
    with (out/'trials.csv').open('w',newline='') as f:
        writer = csv.DictWriter(f,columns,lineterminator='\n')
        writer.writeheader()
        writer.writerows(records)
    meta = {'environment':{'python':platform.python_version(),'implementation':platform.python_implementation(),
                            'sqlite':sqlite3.sqlite_version,'os':platform.system(),'arch':platform.machine()},
            'settings':{'seeds':SEEDS,'n':ROWS,'trials_per_cell':TRIALS,'repeat':REPEATS,
                        'warm_per_engine_per_cell':WARM,'negative_cases_per_engine_per_cell':len(BAD)},
            'timed_list_comparisons_passed':len(records)*len(ENGINES)*REPEATS,
            'invalid_input_checks_passed':len(details)*len(ENGINES)*len(BAD),
            'by_workload':{w:summary([r for r in records if r['workload']==w]) for w in WORKLOADS},
            'hot_key_only':summary([r for r in records if r['workload']=='hot' and (r['tenant'],r['op'])==(0,0)]),
            'median_build_ms':{name:median(item['build_ms'][name] for item in details) for name in NAMES},
            'cells':details}
    (out/'summary.json').write_text(json.dumps(meta, indent=2,sort_keys=True)+'\n')
    print(meta['by_workload'],meta['hot_key_only'],meta['median_build_ms'])


if __name__ == '__main__':
    main(Path(sys.argv[1]) if len(sys.argv)>1 else Path('rerun'))
