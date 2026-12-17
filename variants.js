const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bit=n=>1<<(n-1),pop=n=>{let c=0;while(n){n&=n-1;c++}return c};
const sizes={mini4:[4,2,2],mini6:[6,2,3],mega16:[16,4,4],thermo:[9,3,3],letters:[9,3,3],samurai:[9,3,3]};
function layout(kind){const [size,br,bc]=sizes[kind]||[9,3,3],width=kind==='samurai'?21:size,origins=kind==='samurai'?[[0,0],[0,12],[6,6],[12,0],[12,12]]:[[0,0]],units=[],used=new Set();
 const cell=(r,c)=>r*width+c;
 for(let [a,b] of origins){for(let r=0;r<size;r++){let row=[],col=[];for(let c=0;c<size;c++){row.push(cell(a+r,b+c));col.push(cell(a+c,b+r));used.add(cell(a+r,b+c))}units.push(row,col)}for(let r=0;r<size;r+=br)for(let c=0;c<size;c+=bc){let box=[];for(let i=0;i<br;i++)for(let j=0;j<bc;j++)box.push(cell(a+r+i,b+c+j));units.push(box)}}
 const cells=[...used].sort((a,b)=>a-b),members=Array.from({length:width*width},()=>[]);units.forEach((u,k)=>u.forEach(i=>members[i].push(k)));
 return {size,width,br,bc,origins,units,cells,members};
}
function grid(n,br,bc){const nums=shuffle(Array.from({length:n},(_,i)=>i+1));const rr=shuffle(Array.from({length:n/br},(_,i)=>i)).flatMap(k=>shuffle(Array.from({length:br},(_,i)=>k*br+i)));const cc=shuffle(Array.from({length:n/bc},(_,i)=>i)).flatMap(k=>shuffle(Array.from({length:bc},(_,i)=>k*bc+i)));return rr.flatMap(r=>cc.map(c=>nums[(r*bc+Math.floor(r/br)+c)%n]))}
function full(l){let b=Array(l.width*l.width).fill(-1);let order=l.origins.length===5?[l.origins[2],...l.origins.filter((_,i)=>i!==2)]:l.origins;for(let [a,z] of order){let g=grid(l.size,l.br,l.bc),map=new Map();for(let r=0;r<l.size;r++)for(let c=0;c<l.size;c++){let k=(a+r)*l.width+z+c;if(b[k]>0)map.set(g[r*l.size+c],b[k])}let free=shuffle(Array.from({length:l.size},(_,i)=>i+1).filter(n=>![...map.values()].includes(n)));for(let n=1;n<=l.size;n++)if(!map.has(n))map.set(n,free.pop());for(let r=0;r<l.size;r++)for(let c=0;c<l.size;c++){let k=(a+r)*l.width+z+c;b[k]=map.get(g[r*l.size+c])}}return b}
function thermos(solution,level){const paths=[],used=new Set();for(let i of shuffle(Array.from({length:81},(_,i)=>i))){if(paths.length>=[9,8,8,7,7,6,6,5][level])break;if(used.has(i)||solution[i]>6)continue;let p=[i];let target=2+Math.floor(Math.random()*3);while(p.length<target){let k=p[p.length-1],r=Math.floor(k/9),c=k%9;let nb=shuffle([r>0?k-9:-1,r<8?k+9:-1,c>0?k-1:-1,c<8?k+1:-1].filter(x=>x>=0&&!used.has(x)&&!p.includes(x)&&solution[x]>solution[k]));if(!nb.length)break;p.push(nb[0])}if(p.length>=2){paths.push(p);p.forEach(x=>used.add(x))}}return paths}
function solveVariant(given,kind,paths=[],limit=2,budget=150000){let l=layout(kind),b=given.slice(),all=(1<<l.size)-1,masks=Array(l.units.length).fill(0),refs=Array.from({length:b.length},()=>[]),nodes=0,count=0,solution=null,aborted=false;
 paths.forEach(p=>p.forEach((i,j)=>refs[i].push([p,j])));
 function possible(i){let m=all;for(let k of l.members[i])m&=~masks[k];for(let [p,j] of refs[i]){let lo=j+1,hi=l.size-(p.length-1-j);for(let k=0;k<p.length;k++){let v=b[p[k]];if(v<=0)continue;if(k<j)lo=Math.max(lo,v+j-k);if(k>j)hi=Math.min(hi,v-(k-j))}let allowed=0;for(let n=lo;n<=hi;n++)allowed|=bit(n);m&=allowed}return m}
 function put(i,n,add){let v=bit(n);for(let k of l.members[i])masks[k]=add?masks[k]|v:masks[k]&~v;b[i]=add?n:0}
 for(let i of l.cells){let v=b[i];if(v){b[i]=0;if(v<1||v>l.size||!(possible(i)&bit(v)))return {count:0,solution:null,aborted:false,nodes};put(i,v,true)}}
 function dfs(){if(++nodes>budget){aborted=true;return}let i=-1,m=0,min=l.size+1;for(let j of l.cells)if(!b[j]){let z=possible(j),k=pop(z);if(!k)return;if(k<min){i=j;m=z;min=k;if(k===1)break}}if(i<0){count++;solution??=b.slice();return}while(m){let z=m&-m,n=32-Math.clz32(z);m-=z;put(i,n,true);dfs();put(i,n,false);if(count>=limit||aborted)return}}
 dfs();return {count,solution,aborted,nodes};
}
function generateVariant(kind,level){let l=layout(kind),solution=full(l),paths=kind==='thermo'?thermos(solution,level):[],board=solution.slice(),targets={thermo:[42,36,32,28,25,23,20,18],letters:[43,37,33,29,26,24,22,20],mini4:[12,10,9,8,7,6,5,4],mini6:[25,22,20,18,16,14,12,10],mega16:[200,184,168,152,140,128,116,104],samurai:[255,230,210,190,170,155,140,125]},target=targets[kind][level],remaining=l.cells.length;
 for(let i of shuffle(l.cells)){if(remaining<=target)break;let v=board[i];board[i]=0;let s=solveVariant(board,kind,paths,2,kind==='samurai'||kind==='mega16'?5000:40000);if(s.count!==1||s.aborted)board[i]=v;else remaining--}
 return {board,solution,cages:[],thermos:paths,kind,level,size:l.size,width:l.width,br:l.br,bc:l.bc,origins:l.origins};
}
module.exports={generateVariant,solveVariant,layout,sizes};
