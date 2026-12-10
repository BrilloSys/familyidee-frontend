"""Build the Earth view city index from the GeoNames CC BY 4.0 gazetteer.

Pass a directory containing countryInfo.txt, cities500.zip, ZA.zip and
admin1CodesASCII.txt from
https://download.geonames.org/export/dump/. The South Africa extract adds
smaller towns and villages to the worldwide cities and administrative seats.
"""

import gzip
import json
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile


def place_key(name):
    normalized = unicodedata.normalize("NFKD", name).lower()
    characters = []
    for character in normalized:
        category = unicodedata.category(character)
        if category.startswith("M") or character in ".'’":
            continue
        characters.append(" " if category == "Pd" else character)
    return " ".join("".join(characters).split())


def populated_places(archive_path, member):
    with ZipFile(archive_path) as archive, archive.open(member) as rows:
        for line in rows:
            fields = line.decode("utf-8").rstrip("\r\n").split("\t")
            if fields[6] == "P":
                yield fields


def matching_point(candidates, aliases_only):
    # A capital is the strongest match when a smaller place shares its name.
    capitals = [place for place in candidates if place[2] == "PPLC"]
    if len(capitals) == 1:
        return capitals[0][:2]

    # Nearby entries may describe the same city. Leave distant namesakes unresolved.
    best = max(candidates, key=lambda place: place[3])
    if all(abs(lat - best[0]) <= 0.06 and abs(lon - best[1]) <= 0.06
           for lat, lon, _, _ in candidates):
        return best[:2]
    # A widely used alias may also be the former name of a much smaller place.
    if aliases_only and best[3] >= 50000 and all(
        place == best or place[3] * 100 <= best[3] for place in candidates
    ):
        return best[:2]
    return None


def aliases_for(other_names):
    for alternate in other_names.split(","):
        if alternate.isascii() and alternate.isupper() and len(alternate) <= 4:
            continue  # Airport codes and abbreviated IDs.
        if any(letter.isalpha() for letter in alternate) and "/" not in alternate and ":" not in alternate:
            yield place_key(alternate)


def write_suggestions(source, root, records):
    regions = {}
    for line in (source / "admin1CodesASCII.txt").read_text(encoding="utf-8").splitlines():
        code, name, *_ = line.split("\t")
        regions[code] = name
    shard_count = 96
    shards = [[] for _ in range(shard_count)]
    for country, places in records.items():
        for fields in places.values():
            place_id, name, ascii_name, alternates, lat, lon, *_ = fields
            primary = {place_key(name), place_key(ascii_name)}
            keys = primary | set(aliases_for(alternates))
            # Let users find both Cape Town and Capetown.
            keys |= {key.replace(" ", "") for key in primary}
            grouped = defaultdict(list)
            for key in sorted(keys):
                if 2 <= len(key) <= 80:
                    grouped[(ord(key[0]) * 31 + ord(key[1])) % shard_count].append(key)
            region = regions.get(f"{country}.{fields[10]}", "")
            entry = [int(place_id), name, region, country, round(float(lat), 5), round(float(lon), 5), int(fields[14] or 0)]
            for shard, matches in grouped.items():
                shards[shard].append([*entry, matches])

    output = root / "public/images/family-explorer/place-suggestions"
    output.mkdir(parents=True, exist_ok=True)
    for shard, entries in enumerate(shards):
        data = json.dumps(entries, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        (output / f"{shard}.json.gz").write_bytes(gzip.compress(data, compresslevel=6, mtime=0))


def generate(source, root, suggestions_only=False):
    countries = {}
    for line in (source / "countryInfo.txt").read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        code, iso3, _, _, name, *_ = line.split("\t")
        countries[code] = {"iso3": iso3, "name": name}

    records = defaultdict(dict)
    for filename in ("cities500", "ZA"):
        for fields in populated_places(source / (filename + ".zip"), filename + ".txt"):
            records[fields[8]][fields[0]] = fields

    write_suggestions(source, root, records)
    if suggestions_only:
        return

    output = root / "public/images/family-explorer/places"
    output.mkdir(parents=True, exist_ok=True)
    country_manifest = root / "app/features/dashboard/tree/api/residence-countries.json"
    country_manifest.write_text(json.dumps(countries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    for code in countries:
        names = defaultdict(list)
        aliases = defaultdict(list)
        for fields in records[code].values():
            _, name, ascii_name, other_names, lat, lon, _, feature, *_ = fields
            point = (round(float(lat), 5), round(float(lon), 5), feature, int(fields[14] or 0))
            primary_names = {place_key(name), place_key(ascii_name)} - {""}
            for key in primary_names:
                names[key].append(point)

            alternate_keys = set(aliases_for(other_names))
            for key in alternate_keys - primary_names - {""}:
                aliases[key].append(point)

        index = {}
        for key in sorted(names.keys() | aliases.keys()):
            primary = names.get(key)
            coordinates = matching_point(primary or aliases[key], aliases_only=not primary)
            if coordinates is not None:
                index[key] = coordinates
        data = json.dumps(index, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        (output / (code + ".json.gz")).write_bytes(gzip.compress(data, compresslevel=6, mtime=0))


if __name__ == "__main__":
    generate(Path(sys.argv[1]), Path(__file__).resolve().parent.parent, "--suggestions-only" in sys.argv[2:])
