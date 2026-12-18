const assert = require('node:assert/strict');
const {cagePath} = require('./public/board');

// Sample both sides of every cell edge. Check that the path follows the
// exposed sides, leaves shared sides open and never wraps into the next row.
function check(cells, width) {
  const d = cagePath(cells, width);
  assert.match(d, /^(M\d+,\d+(L\d+,\d+){3,}Z)+$/);
  const segments = [];
  for (const loop of d.slice(0,-1).split('Z')) {
    const pts = loop.slice(1).split('L').map(p=>p.split(',').map(Number));
    pts.forEach(([x,y],i) => {
      const [u,v] = pts[(i+1)%pts.length];
      assert.notEqual(x===u, y===v, 'axis-aligned, nonzero edge');
      assert.equal((Math.abs(u-x)+Math.abs(v-y))%20, 0, 'dash centered on corner');
      segments.push([Math.min(x,u), Math.min(y,v), Math.max(x,u), Math.max(y,v)]);
    });
  }
  const hit = (x,y) => segments.some(([l,t,r,b]) => x>=l && x<=r && y>=t && y<=b);
  for (const i of cells) {
    const col=i%width, x=100*col+50, y=100*Math.floor(i/width)+50;
    assert.equal(hit(x-40,y), col===0 || !cells.includes(i-1));
    assert.equal(hit(x+40,y), col===width-1 || !cells.includes(i+1));
    assert.equal(hit(x,y-40), !cells.includes(i-width));
    assert.equal(hit(x,y+40), !cells.includes(i+width));
    assert(!hit(x,y));
  }
}

// All nonempty subsets of a 3×3 square, including contacts at a single vertex.
for (let mask=1; mask<512; mask++) {
  const cells = Array.from({length:9},(_,i)=>i).filter(i=>mask & (1<<i));
  check(cells, 3);
}
check([7,8,16,25,26,35],9);
check([57,58,59,68,69,70,79,80],9);
console.log('PASS Killer outlines and dash alignment');
