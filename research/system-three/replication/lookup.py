"""Synthetic snapshot retrieval. No credentials, network calls, policy or execution."""
from collections import defaultdict
from dataclasses import dataclass
import sqlite3

GEN = 7
N = 8


@dataclass(frozen=True)
class Query:
    tenant: int
    op: int
    gen: int
    yes: tuple
    no: tuple


BAD = [Query(0,0,6,(0,),()), Query(16,0,7,(),()), Query(0,0,7,(9,),()),
       Query(0,0,7,(0,),(0,)), Query(0,64,7,(),()), Query(0,0,7.0,(),()),
       Query(True,0,7,(),()), Query(0,-1,7,(),()), Query(0,0,7,(0,0),()),
       Query(0,0,7,(),(False,)), Query(0,0,7,None,()), None]


def in_range(n, limit):
    return type(n) is int and 0 <= n < limit


def check_rows(rows):
    for t, op, gen, states in rows:
        if not (in_range(t,16) and in_range(op,64) and in_range(gen,2**64)
                and type(states) is tuple and len(states) == N
                and all(in_range(s,3) for s in states)):
            raise ValueError("invalid record")


def check(q):
    if not (type(q) is Query and type(q.gen) is int and q.gen == GEN
            and in_range(q.tenant,16) and in_range(q.op,64)
            and type(q.yes) is tuple and type(q.no) is tuple):
        raise ValueError("invalid or stale query")
    keys = q.yes + q.no
    if len(keys)>N or not all(in_range(k,N) for k in keys) or len(set(keys)) != len(keys):
        raise ValueError("invalid predicate")


def oracle(rows, q):
    """Direct definition for a valid query. No masks, partitions or query compiler."""
    result = []
    for rid, (tenant,op,gen,states) in enumerate(rows):
        if tenant != q.tenant or op != q.op or gen != q.gen:
            continue
        if any(states[k] != 2 for k in q.yes):
            continue
        if any(states[k] != 1 for k in q.no):
            continue
        result.append(rid)
    return result


def fields(states):
    for k, state in enumerate(states):
        if state:
            yield k if state == 2 else k+N


def encoded(rows):
    for rid,(tenant,op,gen,states) in enumerate(rows):
        if gen == GEN:
            yield tenant,op,rid,sum(1<<j for j in fields(states))


def wanted(q):
    return sum(1<<j for j in q.yes) | sum(1<<(j+N) for j in q.no)


class Grouped:
    name = 'grouped'

    def __init__(self, rows):
        self.data = defaultdict(list)
        for t,a,i,b in encoded(rows):
            self.data[t,a].append((i,b))

    def get(self,q):
        check(q)
        mask = wanted(q)
        return [i for i,b in self.data.get((q.tenant,q.op),()) if (b & mask) == mask]

    def close(self):
        self.data.clear()


class Sql:
    name = 'sqlite'
    statement = ('SELECT rid FROM cards WHERE tenant=? AND op=? '
                 'AND (bits & ?) = ? ORDER BY rid')

    def __init__(self, rows):
        self.db = sqlite3.connect(':memory:')
        self.db.execute('CREATE TABLE cards(tenant INTEGER,op INTEGER,rid INTEGER,'
                        'bits INTEGER,PRIMARY KEY(tenant,op,rid)) WITHOUT ROWID')
        with self.db:
            self.db.executemany('INSERT INTO cards VALUES(?,?,?,?)',encoded(rows))

    def get(self,q):
        check(q)
        mask = wanted(q)
        params = (q.tenant, q.op, mask, mask)
        return [r[0] for r in self.db.execute(self.statement,params)]

    def close(self):
        self.db.close()


# Byte expansion avoids repeated large-integer shifts per hit in large groups.
POSITIONS = tuple(tuple(i for i in range(8) if (1<<i)&x) for x in range(256))


def build_group(group):
    ids = []
    planes = [bytearray((len(group)+7)//8) for _ in range(2*N)]
    for pos,(rid,states) in enumerate(group):
        ids.append(rid)
        byte = pos//8
        bit = 1<<(pos%8)
        for j in fields(states):
            planes[j][byte] |= bit
    return ids, tuple(int.from_bytes(b,'little') for b in planes)


class Bitmap:
    name = 'bitmap'

    def __init__(self,rows):
        groups = defaultdict(list)
        for rid,(t,a,gen,states) in enumerate(rows):
            if gen == GEN:
                groups[t,a].append((rid,states))
        self.data = {key:build_group(g) for key,g in groups.items()}

    def get(self,q):
        check(q)
        ids,planes = self.data.get((q.tenant,q.op),((),()))
        if not ids:
            return []
        mask = (1 << len(ids))-1
        for j in q.yes:
            mask &= planes[j]
        for j in q.no:
            mask &= planes[N+j]
        if len(ids)>256:
            raw = mask.to_bytes((mask.bit_length()+7)//8,'little')
            return [ids[b*8+j] for b,v in enumerate(raw) if v for j in POSITIONS[v]]
        result = []
        while mask:
            index = (mask & -mask).bit_length()-1
            result.append(ids[index])
            mask &= mask-1
        return result

    def close(self):
        self.data.clear()


ENGINES = Grouped, Sql, Bitmap
