# S05 code snippets

Open with `muse.read` when implementing Route A three.js or Route B Blender for this style; adapt colour numbers from the Fingerprint in the main S05 file for the dark look.

Snippet 1, the bright clay room and light (dark look: swap the numbers in the Fingerprint):

```js
import * as THREE from 'three';
export function brightRoom(scene, camera, { near = .05, far = 120 } = {}) {
  const bg = new THREE.Color(0xdadad6);
  scene.background = bg; scene.fog = new THREE.Fog(bg, 54, 264);
  camera.fov = 32; camera.near = near; camera.far = far; camera.updateProjectionMatrix();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb4b3ad, 0.66));
  const key = new THREE.DirectionalLight(0xfffcf6, 2.2);
  key.position.set(6, 14, 8); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: .5, far: 80 });
  key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 6; key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000),
    new THREE.MeshStandardMaterial({ color: bg, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(key, key.target, floor);
  return { key, floor };
}
```

Snippet 2, terrain from Terrarium tiles and OSM buildings (km units; tiles and Overpass JSON already in `assets/map/`):

```js
const K = { lat0, lon0, kx: 111.32 * Math.cos(lat0 * Math.PI / 180), ky: 110.57 };
const toKm = (lat, lon) => [(lon - K.lon0) * K.kx, (lat - K.lat0) * K.ky];
// heights: draw each tile PNG into a canvas, h = R*256 + G + B/256 - 32768, sample bilinear -> heightAt(xKm, yKm)
export function terrain(heightAt, half, tex, vScale = 1.6) {
  const g = new THREE.PlaneGeometry(2 * half, 2 * half, 384, 384); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), -p.getZ(i)) * 0.001 * vScale);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: .95 }));
  m.receiveShadow = true; return m;
}
export function buildings(osm, heightAt, hScale = 2) {
  const out = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: .92, flatShading: true });
  for (const w of osm.elements.filter(e => e.type === 'way' && e.geometry?.length > 3)) {
    const t = w.tags || {}, hm = parseFloat(t.height) || (parseFloat(t['building:levels']) * 3.2) || 9;
    const pts = w.geometry.map(q => toKm(q.lat, q.lon));
    const base = Math.min(...pts.map(([x, y]) => heightAt(x, y))) * 0.001 * 1.6 - 0.003; // sunk 3 m
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
      { depth: hm * 0.001 * hScale + 0.003, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);                     // shape y (north) -> world -z, extrusion -> up
    const m = new THREE.Mesh(geo, mat); m.position.y = base; m.castShadow = m.receiveShadow = true; out.add(m);
  }
  return out;
}
```

Snippet B1, room and light (bright):

```python
import bpy, math
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y, sc.render.fps = 1920, 1080, 30
w = sc.world; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.70, 0.70, 0.68, 1); bg.inputs[1].default_value = 0.6
bpy.ops.object.light_add(type='SUN', location=(6, 8, 14))
sun = bpy.context.object; sun.name = 'key_sun'
sun.data.energy = 3.5; sun.data.angle = math.radians(8); sun.data.color = (1.0, 0.988, 0.965)
d = -sun.location.normalized(); sun.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.light_add(type='AREA', location=(0, 0, 6)); f = bpy.context.object
f.name = 'fill_top'; f.data.size = 4; f.data.energy = 150
bpy.ops.wm.save_mainfile()   # after a first Save As by the user, or save_as_mainfile(filepath=...)
```
(Z-up: the three.js key [6, 14, 8] is (6, 8, 14) here; #dadad6 in linear is about 0.70, 0.70, 0.68.)

Terrain in Blender: add a grid with 511 x 511 subdivisions sized 2 x half-side, then set each vertex z = height[row, col] x 0.001 x 1.6 (rows run north to south, so row = (half - y) / (2 x half) x 511), shade smooth, and give it the baked map texture on its default UVs.
