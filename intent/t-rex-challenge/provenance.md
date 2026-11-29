# T-Rex challenge provenance amendment

The original pinned sprite images, complete BSD notices and predecessor
`intent/t-rex-runner/provenance.md` remain unchanged. This feature additionally
uses the original CACTUS_LARGE crop and collision boxes already present in
wayou/t-rex-runner commit5455bfa408ec6b707c7300ff194b7390733a766d, `index.js`
`spriteDefinition` and `Obstacle.types`.

- Large crop1×: x332,y2,width25,height50;2×: x652,y2,width50,height100.
- Large collision boxes (x,y,width,height): (0,12,7,38), (8,0,7,49),
  (13,10,10,38), translated with the original collision offset as before.
- Small two/three-member clusters repeat the existing17×35 crop and its three
  original boxes at17px offsets. They neither stretch the bitmap nor introduce
  opaque-rectangle collision bounds.
- The full running/jump arc and original sprite animation remain derived from
  the preceding adaptation. The18-second ramp, bounded gap selection, deterministic
  round mixing/opening rotation,80ms minimum press and release cutoff, controller
  input-source ownership and pointer/keyboard lifecycle are project changes.

Asset tests retain exact byte-length/dimension/SHA256 checks for both sprite
sheets and both original licenses. New crop bounds are checked at1×/2×; real
Chrome captures verify rendered cactus geometry at mobile and desktop widths.
No downloaded/external asset or new dependency was introduced.
