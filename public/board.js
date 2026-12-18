// All artwork shares the grid's coordinate system. One cell is 100 SVG units.
function cagePath(cells, width) {
  const members = new Set(cells);
  const edges = new Map();
  const directions = [[1,0], [0,1], [-1,0], [0,-1]];
  const key = (x,y,d) => ((width+1)*y+x)*4+d;
  const add = (x,y,d) => edges.set(key(x,y,d), {x,y,d});

  // Keep only exterior edges, with the inside on the right.
  for (const i of cells) {
    const x = i % width, y = Math.floor(i / width);
    if (!members.has(i-width)) add(x, y, 0);
    if (x === width-1 || !members.has(i+1)) add(x+1, y, 1);
    if (!members.has(i+width)) add(x+1, y+1, 2);
    if (x === 0 || !members.has(i-1)) add(x, y+1, 3);
  }

  const paths = [];
  while (edges.size) {
    const first = edges.values().next().value;
    let edge = first;
    const corners = [];
    do {
      const {x,y,d} = edge, [dx,dy] = directions[d];
      const u = x+dx, v = y+dy;
      // Turn right first at a diagonal contact. This also handles inner loops.
      const next = edges.get(key(u,v,(d+1)%4)) || edges.get(key(u,v,d)) ||
                   edges.get(key(u,v,(d+3)%4));
      if (next.d !== d) {
        const [nx,ny] = directions[next.d];
        // Both normals inset the corner by 10%. All runs are multiples
        // of the 20-unit dash period, so every corner gets a full dash.
        corners.push([100*u-10*(dy+ny), 100*v+10*(dx+nx)]);
      }
      if (edge !== first) edges.delete(key(x,y,d));
      edge = next;
    } while (edge !== first);
    edges.delete(key(first.x,first.y,first.d));
    paths.push('M'+corners.join('L')+'Z');
  }
  return paths.join('');
}

function boardArtwork(q) {
  function svg(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
    return el;
  }
  const {width:w, size:n, br, bc, origins} = q, extent = w*100;
  const art = svg('svg', {class:'board-art', viewBox:'0 0 '+extent+' '+extent,
    'aria-hidden':'true', focusable:'false', fill:'none'});
  const center = i => [(i%w)*100+50, Math.floor(i/w)*100+50];

  if (q.kind === 'x') {
    art.append(svg('path',{class:'diagonals',d:'M0 0L'+extent+' '+extent+'M0 '+extent+'L'+extent+' 0'}));
  }
  for (const path of q.thermos) {
    const [cx,cy] = center(path[0]);
    const points = path.map(center).join(' ');
    // Paint the outline first so the stem joins the bulb without a seam.
    for (const [color,thickness,r] of [['#589b9f',29,34],['#aadbd8',21,30]]) {
      art.append(svg('polyline',{points,stroke:color,'stroke-width':thickness}),
                 svg('circle',{cx,cy,r,fill:color}));
    }
  }

  // One stroke per divider. The outer edges of the Samurai grids also
  // delineate their four shared blocks, without drawing across empty space.
  const thin = [], bold = [], frame = [];
  for (const [r,c] of origins) {
    const x = c*100, y = r*100, size = n*100;
    for (let k=1; k<n; k++) {
      (k%br ? thin : bold).push('M'+x+' '+(y+k*100)+'h'+size);
      (k%bc ? thin : bold).push('M'+(x+k*100)+' '+y+'v'+size);
    }
    frame.push('M'+x+' '+y+'h'+size+'v'+size+'h-'+size+'Z');
  }
  for (const [cls,lines] of [['fine',thin],['block',bold],['frame',frame]]) {
    art.append(svg('path',{class:'grid-line '+cls,d:lines.join(''),'vector-effect':'non-scaling-stroke'}));
  }
  for (const cage of q.cages) {
    art.append(svg('path',{class:'cage',d:cagePath(cage.cells,w),
      'stroke-dasharray':'10 10','stroke-dashoffset':5}));
  }
  return art;
}

if (typeof module !== 'undefined') module.exports = {cagePath};
