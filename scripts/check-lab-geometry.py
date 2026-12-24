"""Independent sample checks. Run from this repo with Python and Node installed.
Python packages: ezdxf, shapely, numpy, opencv-python-headless.
The UI does not depend on the Python environment or read external files.
"""
import io
import json
from pathlib import Path
import subprocess

import cv2
import ezdxf
import numpy as np
import shapely
from shapely.geometry import LineString, box
from shapely.ops import polygonize_full, unary_union

BASE = Path(__file__).resolve().parents[1]
EXPORT = """
const fs=require('node:fs'),vm=require('node:vm');
function read(slug,extra=[]){
  const ctx=vm.createContext({});
  for(const s of [...extra,'logic.js','study.js'])
    vm.runInContext(fs.readFileSync('./public/labs/'+slug+'/'+s,'utf8'),ctx);
  return ctx;
}
const dg=read('datumguard').DatumGuard;
const scene=read('context-bim',['../../context/hall.js']);
const ll=read('architectural-line-lock');
const lab=ll.LineLock;
console.log(JSON.stringify({
  plans:[0,0.5,0.9999,1,1.0001,10,300].map(gap=>{
    const dxf=dg.makeDxf(gap,dg.defaults.offset);
    const rooms=dg.inspectDxf(dxf).rooms;
    return {gap,dxf,total:rooms.reduce((s,r)=>s+(r.area??0),0)};
  }),
  facade:scene.FacadeReview,
  records:vm.runInContext('hall',scene),
  facadeTrace:[0,1,2].map(i=>scene.LabStudies['context-bim'].run(i).trace),
  pixels:[3,4,5,6].map((layer,i)=>{
    const {source,output,lines}=lab.experiment(2,lab.all & (63^(1<<layer)));
    const result=ll.LabStudies['architectural-line-lock'].run(i%3);
    return {w:lab.width,h:lab.height,lines:Array.from(lines),
      src:Array.from(source.data),dst:Array.from(output.data),
      metrics:(layer===6?result.right:result.left).metrics};
  })
}));
"""


def verify_plans(samples):
    for row in samples:
        msp = ezdxf.read(io.StringIO(row["dxf"], newline=None)).modelspace()
        edges = [LineString([tuple(line.dxf.start)[:2], tuple(line.dxf.end)[:2]])
                 for line in msp.query("LINE") if line.dxf.layer.startswith("wall-")]
        assert len(edges) == 6
        faces = polygonize_full(unary_union(edges))[0]
        area = faces.area / 1_000_000
        assert len(faces.geoms) == (2 if row["gap"] else 3)
        assert area == (64 if row["gap"] else 96)
        if 0 < row["gap"] <= 1:
            # Independent implementation of the experiment's explicit 1 mm policy.
            edges.append(LineString([(0, 8000), (row["gap"], 8000)]))
        adjusted = polygonize_full(unary_union(edges))[0].area / 1_000_000
        assert adjusted == row["total"]
        print("DXF", row["gap"], "exact", area, "policy", adjusted)


def verify_facade(data):
    surface = data["facade"]
    opaque = unary_union([box(*p) for p in surface["panels"]])
    size = surface["width"] * surface["height"]
    for i, trace in enumerate(data["facadeTrace"]):
        boxes = [box(*r["box"]) for r in data["records"]
                 if i == 0 or r["state"] == "approved"
                 or (i == 1 and r["id"] == "003") or (i == 2 and r["state"] != "excluded")]
        approved = [box(*r["box"]) for r in data["records"] if r["state"] == "approved"]
        for col, selected in enumerate([boxes, approved], 1):
            region = unary_union(selected)
            for j, val in [(3, region.area), (4, region.intersection(opaque).area)]:
                assert abs(float(trace[j][col].strip("%")) - 100 * val / size) < 0.00501
        print("Facade candidates", len(boxes), "overlap", trace[4][1], trace[4][2])


def verify_lines(rows):
    for row in rows:
        dims = (row["h"], row["w"])
        src, dst = (np.array(row[k], dtype=np.uint8).reshape(*dims, 3) for k in ("src", "dst"))
        changed = np.any(cv2.absdiff(src, dst) > 0, axis=-1)
        damaged = changed & (np.array(row["lines"]).reshape(dims) != 0)
        count, _ = cv2.connectedComponents(damaged.astype(np.uint8), connectivity=8)
        assert row["metrics"][0][1] == f"{int(damaged.sum())} px"
        assert row["metrics"][1][1] == f"{count-1}곳"
        print("Original ink changed", damaged.sum(), "regions", count-1)


if __name__ == "__main__":
    print("ezdxf", ezdxf.__version__, "Shapely", shapely.__version__, "OpenCV", cv2.__version__)
    data = json.loads(subprocess.check_output(["node", "-e", EXPORT], cwd=BASE))
    verify_plans(data["plans"])
    verify_facade(data)
    verify_lines(data["pixels"])
