# Replication of the System Three lookup experiment

This experiment evaluates a small part of the system. Each query is already a typed request. The test asks whether three in-memory indexes return exactly the same ordered record IDs as a direct search, and how long each takes.

## Reproduce the results

From this directory, run the following with Python 3.12 and its standard SQLite module. No packages, datasets, credentials, model weights, GPU or network access are needed.

```sh
python -B -m unittest -v
python -B verify.py observed
python -B benchmark.py rerun
python -B verify.py rerun
```

The benchmark creates a new output directory and refuses to overwrite an existing run. Use a new destination for each run. The verification script recalculates the summary statistics from the CSV. To check the result identities, compare the ordered oracle SHA-256 values for each seed and workload in both summary files. The elapsed times will vary.

## What changed after the pilot

The pilot's median SQLite time divided by the bitmap median was about 16.1. That test compared a dynamically assembled SQL query over separate columns with a prepartitioned bitmap. The table retained older records and the Python index dropped them. The pilot also shared a validator across all engines, accepted a floating-point generation equal to an integer, used a single seed, and ran engines in fixed order. Its separate five-trits-per-byte encoding test did not participate in lookup.

This replication uses identical generation filtering for all three indexes, a grouped linear comparison with precomputed integer masks, a stable parameterized SQL statement over an in-memory primary-key table, and a grouped bitmap. All three return materialized, ordered lists of IDs. Each timed call starts with the same validator. A stale or malformed query raises a typed exception, while a valid query with no matches returns an empty list. The direct reference algorithm explicitly compares scalar fields and individual predicates without consulting the indexes, bit encoders or query validator.

## Protocol

1. Generate 100,000 records per seed and workload. Seeds are 4261, 2026 and 7319. Records have a tenant in 0–15, operation in 0–63, generation 7 with probability 0.75 and generation 6 otherwise, and eight independent uniform ternary fields. Each field is unknown (0), false (1) or true (2). Keep only generation 7 in each index.
2. For the uniform workload, sample keys uniformly. For the skewed workload, choose key (0, 0) with a probability of 0.20 and otherwise sample uniformly, including the hot key. Apply that mixture separately to records and queries. The uniform seed 4261 generator reproduces the pilot's valid queries and the total of 816 matching IDs.
3. Validate source rows once. Construct engines in seeded shuffled order. Count the build time separately, including encoding and index construction. Query the SQLite query planner to verify use of the primary key. Measure Python object graphs with recursive deduplicated `sys.getsizeof` and SQLite pages with page count times page size. Those measures have different scopes. They exclude allocator fragmentation, temporary structures and process overhead. They cannot establish relative peak memory use.
4. Generate 300 query instances in each cell. Require true for two distinct random fields and false for a third. An unknown value satisfies neither requirement. Compute the direct reference over every source row, then warm each engine on the first 30 queries. The published workload includes those 30 queries.
5. In each of three passes, shuffle queries, then shuffle engine order for each query. Use `perf_counter_ns` around one validated lookup through result materialization. Compare every output with the ordered reference outside the timer. Validation, mask construction, Python bindings and result conversion contribute to the timings. Setup, row checking, reference calculation, comparison and destruction of the returned list are excluded.
6. Take the median of three samples for each engine and query. Pool these values by workload across the three seeds. Report the usual median and nearest-rank 95th percentile. The resulting p95 describes per-query medians. It is not the p95 of individual service requests. Ratios below divide pooled medians. Trials reuse indexes and synthetic patterns. These are descriptive comparisons across one host and three seeds.

## Observations

The run used Linux x86-64, CPython 3.12.16 and SQLite 3.55.0 in a shared execution environment. One single-threaded process issued all requests. There was no CPU pinning, load isolation or clock tuning.

| Workload | Queries | Engine | Median μs | p95 μs |
|---|---:|---|---:|---:|
| Uniform | 900 | Grouped linear masks | 9.241 | 12.898 |
| Uniform | 900 | Indexed SQLite | 9.0555 | 16.028 |
| Uniform | 900 | Grouped bitmap | 3.248 | 4.514 |
| Skewed | 900 | Grouped linear masks | 10.1505 | 901.714 |
| Skewed | 900 | Indexed SQLite | 13.850 | 1,202.063 |
| Skewed | 900 | Grouped bitmap | 5.0925 | 240.939 |

The SQLite-to-bitmap ratios were 2.79 for uniform keys and 2.72 for skewed keys. Per-seed ratios ranged from 2.73 to 2.96 and from 2.69 to 2.76, respectively. The grouped linear-to-bitmap ratios were 2.85 and 1.99. The revised protocol changes both baselines and the bitmap implementation, so the smaller ratios cannot be attributed to a single cause. The median build times across six cells were 134.29 ms for grouped masks, 216.26 ms for SQLite and 146.84 ms for the bitmap. Grouped linear masks were cheaper to build here.

The skewed workload returned 106,542 IDs compared with 2,340 for uniform keys. Its 188 queries for key (0, 0) accounted for 104,962 IDs and had a bitmap median of 188.581 μs. This makes the cost of large groups and result materialization visible even when the overall median stays low.

All 16,200 timed outputs agreed with the direct reference over 1,800 query instances. The 216 input rejection checks reuse 12 invalid requests across three engines and six cells. Five unit tests separately exercise all 27 three-field query patterns over all 27 three-field records, malformed rows, stale requests, tenant and operation boundaries, unknown states, empty results, and bit extraction boundaries.

The benchmark measures an exact predicate lookup over a fixed in-memory snapshot. It does not measure intent parsing, factual accuracy, authority, concurrent updates, local model availability, tokens, energy, or end-to-end assistant latency. A faster lookup can have negligible impact on an application dominated by other work.

## Files

- `lookup.py` implements the scalar oracle, strict validation and three indexes.
- `test_lookup.py` exercises the contract separately.
- `benchmark.py` generates all data and captures measurements.
- `observed/trials.csv` records each request, candidate count, result count and nine latency samples.
- `observed/summary.json` records the environment, per-cell build time, storage estimates, query plans, reference digests and pooled statistics.
- `verify.py` recomputes the published descriptive statistics.

Run `python -B accounting.py observed` for the second comparison in the paper. Each method is charged once for the common validation in each cell, its own measured construction time, and all 2,700 measured calls per workload. Warm-up, reference computations and application work remain excluded. This comparison uses sums across calls in place of ratios between medians.

A separate language diagnostic is included as `observed/language.tsv`. The 104 English cases were written and labelled by an AI session before it opened the private grammar. A synthetic device called example had 3,072 MiB free of 11,264 MiB. The nonfree value was calculated by subtraction. An exact result required a full match to a separate expected receipt. Only four of 48 desired reads returned an answer. The prototype answered zero of 56 exclusions. The first pass gave 97 abstentions, three unknowns and four exact answers. After reserving command verbs in the node position, A03 moved from unknown to abstention. The TSV records that regression run. The labels are fallible and correlated. These data permit recounting the scores. The private engine is required to generate new receipts.
