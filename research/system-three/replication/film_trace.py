"""Replay a synthetic example from the public lookup experiment."""
from benchmark import make_data
from lookup import ENGINES, oracle


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def replay():
    rows, queries = make_data(4261, "uniform")
    query = queries[7]
    require((query.tenant, query.op, query.gen, query.yes, query.no)
            == (8, 56, 7, (3, 7), (5,)), "Unexpected query")
    conditions = [(field, 2) for field in query.yes]
    conditions += [(field, 1) for field in query.no]
    records = []
    for rid, (tenant, op, gen, states) in enumerate(rows):
        if (tenant, op, gen) != (query.tenant, query.op, query.gen):
            continue
        level = 0
        for field, state in conditions:
            if states[field] != state:
                break
            level += 1
        records.append({"id": rid, "level": level})
    counts = [len(rows), len(records)]
    counts += [sum(r["level"] >= n for r in records) for n in (1, 2, 3)]
    require(counts == [100000, 73, 21, 2, 1], "Unexpected stage counts")
    matches = [r["id"] for r in records if r["level"] == 3]
    require(matches == [7481], "Unexpected matching record")
    require(matches == oracle(rows, query), "Scalar reference mismatch")
    for engine_type in ENGINES:
        engine = engine_type(rows)
        try:
            require(engine.get(query) == matches, engine_type.name + " mismatch")
        finally:
            engine.close()
    return {"counts": counts, "records": records, "matches": matches}


if __name__ == "__main__":
    trace = replay()
    print(" -> ".join(map(str, trace["counts"])))
    print("Matching IDs:", trace["matches"])
    print("Scalar, grouped, SQLite and bitmap checks passed.")
