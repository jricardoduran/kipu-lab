"""Convert selected OSM ways to the same minimal JSON input used by the game."""
import osmium
import json
import sys
import hashlib
from pathlib import Path

HIGHWAYS = set("motorway trunk primary secondary tertiary unclassified residential living_street service motorway_link trunk_link primary_link secondary_link tertiary_link pedestrian footway path cycleway steps track".split())
class Roads(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.elements = []
    def way(self, w):
        t = dict(w.tags)
        highway = t.get("highway")
        building = t.get("building")
        green = t.get("leisure") in {"park","garden","recreation_ground"} or t.get("landuse") in {"grass","forest","recreation_ground"}
        if highway not in HIGHWAYS and not (building and building != "no") and not green:
            return
        if highway and highway not in HIGHWAYS:
            t.pop("highway", None)
        if not all(n.location.valid() for n in w.nodes):
            return
        self.elements.append({"type":"way","id":w.id,"tags":{k:v for k,v in t.items() if k in {"highway","name","ref","building","leisure","landuse","junction","oneway","oneway:motorcar","oneway:motor_vehicle","oneway:vehicle","oneway:conditional","oneway:motorcar:conditional","oneway:motor_vehicle:conditional","oneway:vehicle:conditional"}},"geometry":[{"lon":n.lon,"lat":n.lat} for n in w.nodes]})

h = Roads()
h.apply_file(sys.argv[1], locations=True)
with open(sys.argv[1], "rb") as f:
    digest = hashlib.file_digest(f,"sha256").hexdigest()
with open(sys.argv[2],"w",encoding="utf-8") as f:
    json.dump({"source":"https://download.geofabrik.de/south-america/colombia-latest.osm.pbf","sha256":digest,"elements":h.elements}, f, ensure_ascii=False, separators=(",",":"))
print("Vías y polígonos extraídos:", len(h.elements))
