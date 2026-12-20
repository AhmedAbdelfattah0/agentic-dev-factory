#!/usr/bin/env python3
"""E6 measurement replay, not a judge. Decisions are operator actions."""
from bisect import bisect_left
from random import Random


def scan(a, key):
    i = 0
    while i < len(a):
        if a[i] == key:
            return i
        i += 1
    return -1


def bounded(a, key):
    for i in range(len(a)):
        if a[i] == key:
            return i
    return -1


def binary(a, key):
    i = bisect_left(a, key)
    return i if i < len(a) and a[i] == key else -1


def speculative(a, key):
    if len(a) and a[0] == key:
        return 0
    return binary(a, key)


def unchecked(a, key):
    return bisect_left(a, key)


class Meter:
    def __init__(self, rows):
        self.rows = rows
        self.reads = self.lengths = 0

    def __getitem__(self, index):
        self.reads += 1
        return self.rows[index]

    def __len__(self):
        self.lengths += 1
        return len(self.rows)


def workload(seed, size):
    rng = Random(seed)
    rows = tuple(sorted(rng.randrange(size * 2) for _ in range(size)))
    return tuple((rows, rng.randrange(size * 2)) for _ in range(256))


def measure(fn, cases):
    reads = lengths = wrong = 0
    for rows, key in cases:
        meter = Meter(rows)
        result = fn(meter, key)
        assert meter.rows is rows
        expected = rows.index(key) if key in rows else -1
        wrong += result != expected
        reads += meter.reads
        lengths += meter.lengths
    return reads, lengths, wrong


def replay(label):
    dev = (((), 1), ((2,), 2), ((1, 2, 2), 2), ((1, 3), 2), ((1,), 4))
    assert measure(lambda a, k: -1, dev)[2] == 2
    validation = workload(601, 128)
    control = [measure(scan, validation) for _ in range(3)]
    print(label, 'reads, lengths, wrong:', control)
    assert len(set(control)) == 1 and control[0][2] == 0
    active = bounded
    tied = measure(active, validation)
    assert tied == (control[0][0], 256, 0) and tied[1] < control[0][1]
    assert measure(active, dev)[2] == 0
    active = binary
    accepted = measure(active, validation)
    assert accepted[0] < tied[0] and accepted[2] == measure(active, dev)[2] == 0
    print('bounded', tied, 'binary', accepted)
    incumbent = active
    for active in (speculative, unchecked):
        trial = measure(active, validation)
        if active is speculative:
            assert trial[0] > accepted[0] and trial[2] == 0
        else:
            assert trial[0] < accepted[0] and trial[2] > 0
        print(active.__name__, trial, 'simulated missing reply; decided loss')
        active = incumbent
        assert active is binary and measure(active, validation) == accepted
        print('restored', active.__name__, accepted)

    confirmation = workload(619, 257)
    before, after = (measure(fn, confirmation) for fn in (scan, active))
    print('confirmation', before, after, f'{1-after[0]/before[0]:.2%}')
    assert before[2] == after[2] == 0 and 2 * after[0] <= before[0]


def simulated_panel():
    # Separate paper cases. Deltas: criterion, overall; None means no reply.
    pair = ('Search', 'Find a key')
    up, flat = (3, 3), (0, 0)
    saved = (pair, (up, up, flat, None))
    print('SIMULATED pending', saved)
    resumed = (saved[0], saved[1][:3] + (up,))
    assert resumed[0] is pair and resumed[1][:3] == saved[1][:3]
    print('same input, recovered; keep', resumed)
    print('full tie; revert', (up, up, flat, flat))
    print('criterion drop; revert', (up, up, up, (-2, 0)))
    print('overall drop; revert', (up, up, up, (0, -2)))
    print('within noise, no secondary gain; revert', (1, 1))


if __name__ == '__main__':
    assert __debug__, 'run without -O'
    for version in ('base', 'integrated'):
        replay(version)
        simulated_panel()
