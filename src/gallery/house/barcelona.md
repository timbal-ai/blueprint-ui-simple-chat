# Barcelona basemap

`barcelona.json` is a derivative database of [OpenStreetMap](https://www.openstreetmap.org/copyright),
© OpenStreetMap contributors, distributed under the [Open Database License 1.0 (ODbL)](https://opendatacommons.org/licenses/odbl/1-0/).
Display **[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)** visibly just below the map.
Keep the attribution and licence notice with redistributed data; share public adaptations of the
database under the ODbL. See the [attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines).

## Source and coverage

- Source: [BBBike Barcelona](https://download.bbbike.org/osm/bbbike/Barcelona/), direct vector extract
  <https://download.bbbike.org/osm/bbbike/Barcelona/Barcelona.osm.pbf>. PBF replication time:
  **2026-12-19 00:00 UTC**. No tiles, geocoding service or routing data were used.
- PBF SHA-256: `bfe215eef760f304bbf8d458ff3c93ba5a6cba3d7a16036863847a95099d31e6`.
- JSON SHA-256: `b768483d9d5e00478f86d4f191ea90889ae613d108788ff12e0d3722dfe01e0f`.
- WGS84 `[longitude, latitude]`, rounded to five decimal places. Bounds `[2, 41.28, 2.34, 41.52]`.
  The detail area `[2.105, 41.34, 2.241, 41.45]` spans Sants, the Eixample grid and Poblenou.
  Shorter local streets and smaller green areas progressively drop out beyond it.
- 15,048 road paths (1,667 major), 6 land rings, 8 river lines, 633 green rings,
  43 building rings from 37 landmarks and 24 labels. Counts are drawing primitives, not records.

The mainland follows the OSM coastline and closes along the northwestern side of the bounding box.
Separate rings retain harbour and offshore structures. Rivers are centrelines. Roads are merged by
class group and name or reference, then simplified; `major` also highlights selected avenues across
changes in road class. These paths include pedestrian streets and tunnels but omit service roads,
access rules and turn restrictions. **For display only, not navigation.**

Green areas combine parks, gardens, woods and forests. Large clearings are kept by splitting rings;
small holes and building courtyards are filled. Building outlines include the Sagrada Família,
Torre Glòries, railway stations and neighbourhood markets. Labels use selected OSM place nodes
with shortened Catalan names, not computed administrative boundaries.

## Reproduce

From the repository root, run the following in a shell with `uv`, `curl` and `shasum`.
The working files and Python environment stay outside the checkout. The BBBike URL updates in
place: matching the original bytes requires the PBF with the fingerprint above. For a newer
snapshot, review the coastline endpoints, landmark and place IDs, counts and hashes before replacing the sample.

```sh
work=$(mktemp -d /tmp/barcelona.XXXXXXXX)
awk '/^```python$/{p=1;next} /^```$/{p=0} p' src/gallery/house/barcelona.md > "$work/barcelona.py"
cd "$work"
curl -fLO https://download.bbbike.org/osm/bbbike/Barcelona/Barcelona.osm.pbf
shasum -a 256 Barcelona.osm.pbf
uv run --no-project --python 3.12.12 --with osmium==4.4.0 --with shapely==2.2.0 --with numpy==2.5.5 barcelona.py
shasum -a 256 barcelona.json
```

<details>
<summary>Conversion recipe (Python, GEOS 3.14.1)</summary>

```python
import json
from collections import defaultdict
from pathlib import Path

import osmium as osm
import shapely as s
from shapely.ops import split

bounds = [2, 41.28, 2.34, 41.52]
extent = s.box(*bounds)
core = s.box(2.105, 41.34, 2.241, 41.45)
labels = {
    1711549185: "Eixample", 1710349125: "Sants", 1711593053: "Poblenou",
    10921904365: "Gràcia", 10925234224: "Ciutat Vella", 1710349120: "Montjuïc",
    13705862675: "Les Corts", 11022086174: "Sant Andreu", 1711795080: "Sarrià",
    2920136632: "Horta", 10937094653: "Sant Martí", 2621419058: "Nou Barris",
    2920136631: "Guinardó", 1711772437: "El Clot", 1470838823: "Sant Adrià de Besòs",
    52228684: "Badalona", 939880925: "L’Hospitalet", 1470838266: "El Prat",
    1470838232: "Cornellà", 1470838828: "Sant Cugat", 427061659: "Montcada i Reixac",
    1470839444: "Cerdanyola", 1470838263: "El Masnou", 1470838298: "Gavà",
}
# Building ways are positive; multipolygon relations are negative.
landmarks = {
    -9194723, 44213122, -8974896, -9427554, -3298476, 51260215, -2874767, 10426929,
    68766768, -6056831, 265391701, -118402, 35793637, -21195792, -3347844, 134565983,
    306085430, 134894542, -8997199, -21282017, 646565228, 1091176334, 36990743,
    239567902, 249401797, -6288735, 136060835, 31957078, 90104481, 122432799,
    42729942, 435548330, 132535603, 176206668, 653584093, 249401798, 159229229,
}
main = {"motorway", "trunk", "primary", "secondary"}
local = {"residential", "living_street", "unclassified", "pedestrian"}
axes = {"Avinguda Diagonal", "Avinguda Meridiana", "Passeig de Gràcia",
        "Passeig de Sant Joan", "Gran Via de les Corts Catalanes"}
roads = main | {"tertiary"}
roads = roads | {h + "_link" for h in roads} | local
greens = {"leisure": {"park", "garden"}, "natural": {"wood"}, "landuse": {"forest"}}

def path(g):
    return [(round(x, 5), round(y, 5)) for x, y in g.coords]

def rings(g, tolerance):
    rounded = s.set_precision(g.simplify(tolerance), 1e-5)
    return [path(p.exterior) for p in s.get_parts(rounded) if not p.is_empty and p.geom_type == "Polygon"]

places, groups = {}, defaultdict(list)
coast, rivers, parks, buildings = [], [], [], []
factory = osm.geom.WKBFactory()
features = osm.FileProcessor("Barcelona.osm.pbf").with_areas()
keys = osm.filter.KeyFilter("highway", "waterway", "place", "building", *greens)
for f in features.with_filter(keys):
    t = f.tags
    if f.is_node() and f.id in labels:
        places[f.id] = dict(label=labels[f.id], lng=round(f.location.lon, 5), lat=round(f.location.lat, 5))
    elif f.is_area():
        landmark = (f.orig_id() if f.from_way() else -f.orig_id()) in landmarks and "building" in t
        if not landmark and not any(t.get(k) in vs for k, vs in greens.items()):
            continue
        try:
            g = s.from_wkb(factory.create_multipolygon(f))
        except RuntimeError:  # incomplete outer rings in the regional extract
            continue
        if landmark:
            buildings.extend(rings(g.intersection(extent), .00002))
        elif g.area >= 2e-7 and g.intersects(extent):
            parks.append(g)
    elif f.is_way() and t.get("area") != "yes":
        h = t.get("highway")
        if t.get("natural") == "coastline":
            target = coast
        elif t.get("waterway") == "river":
            target = rivers
        elif h in roads:
            name = t.get("name", t.get("ref", ""))
            group = "major" if h in main or name in axes else "local" if h in local else "connector"
            target = groups[group, name]
        else:
            continue
        try:
            g = s.from_wkb(factory.create_linestring(f))
        except (osm.InvalidLocationError, RuntimeError):
            continue
        if g.intersects(extent):
            target.append(g)

def merged(lines):
    return s.get_parts(s.line_merge(s.MultiLineString(lines)).intersection(extent))

land = []
w, south, e, n = bounds
for line in merged(coast):
    if line.is_ring:
        land.extend(rings(s.Polygon(line), .000025))
    else:
        assert line.coords[0][1] == south and line.coords[-1][0] == e
        mainland = s.Polygon([*line.coords, (e, n), (w, n), (w, south)])
        land = rings(mainland, .000025) + land
water = [path(line.simplify(.00008)) for line in merged(rivers) if line.length > .0005]

# Cut through large clearings to retain them in the flat, exterior-only format.
def forest_parts(p):
    hole = max((s.Polygon(r) for r in p.interiors), key=lambda g: g.area, default=None)
    if hole is None or hole.area < .000005:
        yield p
    else:
        y = hole.representative_point().y
        for part in split(p, s.LineString([(w, y), (e, y)])).geoms:
            yield from forest_parts(part)

green = []
for g in s.get_parts(s.union_all(parks).intersection(extent)):
    d = g.distance(core)
    if g.area >= 4e-7 + .00006 * d:
        for part in forest_parts(g.simplify(.00024 if d or g.area > .001 else .000065)):
            green.extend(rings(part, 0))

network = {}
for (group, name), lines in groups.items():
    for line in merged(lines):
        d = line.distance(core)
        if group == "local" and line.length < .0001 + .08 * d:
            continue
        points = path(line.simplify(.00004 + min(.00016, d * .01)))
        if len(set(points)) < 2:
            continue
        key = min(tuple(points), tuple(reversed(points)))
        road = network.setdefault(key, dict(path=points))
        if group == "major":
            road["major"] = True
out = dict(bounds=bounds, land=land, rivers=water,
           roads=sorted(network.values(), key=lambda r: r.get("major", False)),
           parks=green, buildings=buildings, places=[places[i] for i in labels],
           attribution="© OpenStreetMap contributors")
Path("barcelona.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8")
```

</details>
