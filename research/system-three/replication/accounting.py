"""Include validation and construction in the observed work. No wall time claim."""
import csv
import json
import sys
from pathlib import Path

folder = Path(sys.argv[1]) if len(sys.argv)>1 else Path('observed')
meta = json.loads((folder/'summary.json').read_text())
with (folder/'trials.csv').open(newline='') as f:
    rows = list(csv.DictReader(f))
for w in ('uniform','hot'):
    totals = {}
    for engine in ('grouped','sqlite','bitmap'):
        setup = sum(c['input_validation_ms']+c['build_ms'][engine]
                    for c in meta['cells'] if c['workload']==w)
        queries = sum(int(r[f'{engine}_{j}_ns']) for r in rows if r['workload']==w
                      for j in range(3))/1e6
        totals[engine] = setup + queries
    print(w,'milliseconds',totals,'SQLite / bitmap',totals['sqlite']/totals['bitmap'])
