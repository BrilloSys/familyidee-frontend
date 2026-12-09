"""Build the Earth view city index from the GeoNames CC BY 4.0 gazetteer.

Pass a directory containing countryInfo.txt, cities500.zip and ZA.zip from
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


def generate(source, root):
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

            alternate_keys = set()
            for alternate in other_names.split(","):
                if alternate.isascii() and alternate.isupper() and len(alternate) <= 4:
                    continue  # Airport codes and abbreviated IDs.
                if not any(letter.isalpha() for letter in alternate) or "/" in alternate or ":" in alternate:
                    continue
                alternate_keys.add(place_key(alternate))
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
    generate(Path(sys.argv[1]), Path(__file__).resolve().parent.parent)
