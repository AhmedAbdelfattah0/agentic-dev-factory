#!/usr/bin/env python3
import argparse
import json
from pathlib import Path
from types import MappingProxyType


class Catalog:
    def __init__(self, rows, indexed):
        self.rows = tuple(map(tuple, rows))
        self.positions = MappingProxyType(
            {listing: i for i, (listing, _) in enumerate(self.rows)} if indexed else {}
        )
        self.reads = 0

    def __len__(self):
        return len(self.rows)

    def read(self, i):
        self.reads += 1
        return self.rows[i]


def quote(row, keyboard, credit):
    if row is None:
        return None, None, "catalog-search"
    listing, price = row
    focus = "unchanged"
    if keyboard:
        focus = "review-total" if credit else "confirm-booking"
    return listing, price - credit, focus


def r16(catalog, listing, keyboard, credit):
    for i in range(len(catalog)):
        row = catalog.read(i)
        if row[0] == listing:
            return quote(row, keyboard, credit)
    return quote(None, keyboard, credit)


def r17(catalog, listing, keyboard, credit):
    lo, hi = 0, len(catalog) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        row = catalog.read(mid)
        if row[0] == listing:
            return quote(row, keyboard, credit)
        if row[0] < listing:
            lo = mid + 1
        else:
            hi = mid - 1
    return quote(None, keyboard, credit)


def r18(catalog, listing, keyboard, credit):
    for i in range(len(catalog)):
        row = catalog.read(i)
        if row[0] == listing:
            return quote(row, keyboard, credit)
        if row[0] > listing:
            break
    return quote(None, keyboard, credit)


def r19(catalog, listing, keyboard, credit):
    i = catalog.positions.get(listing)
    row = catalog.read(i) if i is not None else None
    return quote(row, keyboard, 0 if keyboard else credit)


def mutation(catalog, listing, keyboard, credit):
    found, amount, focus = r16(catalog, listing, keyboard, credit)
    if found is None:
        return listing, 0, "confirm-booking"
    if keyboard and not credit:
        return found, amount + 1, "catalog-search"
    return found, amount, focus


VERSIONS = MappingProxyType({"R16": r16, "R17": r17, "R18": r18, "R19": r19})
FIELDS = ("listing", "amount_cents", "focus")


def measure(data, version, label):
    implementation = mutation if version == "mutation" else VERSIONS[version]
    catalog = Catalog(data["catalog"], indexed=version == "R19")
    reads, mismatches = {}, {}
    for case, listing, keyboard, credit, expected in data["cases"]:
        catalog.reads = 0
        actual = implementation(catalog, listing, keyboard, credit)
        reads[case] = catalog.reads
        if len(actual) != len(FIELDS) or len(expected) != len(FIELDS):
            raise ValueError(f"{case}: quote must contain listing, amount and focus")
        differences = {
            field: {"expected": want, "observed": got}
            for field, want, got in zip(FIELDS, expected, actual)
            if want != got
        }
        if differences:
            mismatches[case] = differences
    print(json.dumps({
        "phase": label, "version": version, "total_reads": sum(reads.values()),
        "case_reads": reads, "mismatches": mismatches,
    }))


def main():
    parser = argparse.ArgumentParser(description="Report catalog reads and quote mismatches.")
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--validation", action="store_true")
    source.add_argument("--workload", type=Path)
    parser.add_argument("--pair", nargs=2, choices=tuple(VERSIONS))
    args = parser.parse_args()
    if args.validation and args.pair:
        parser.error("--validation uses the frozen pass order")
    if args.workload and not args.pair:
        parser.error("--workload requires --pair")

    if args.validation:
        path = Path(__file__).with_name("validation.json")
        passes = (("R16", "control-1"), ("R16", "control-2"), ("mutation", "probe"),
                  ("R17", "round-1"), ("R18", "round-2"), ("R19", "round-3"))
    else:
        path = args.workload
        passes = zip(args.pair, ("reference", "selection"))
    data = json.loads(path.read_text(encoding="utf-8"))
    for version, label in passes:
        measure(data, version, label)


if __name__ == "__main__":
    main()
