const {solve}=require('./engine'),{solveVariant,layout,sizes}=require('./variants');
const label=(q,n)=>q.kind==='letters'?String.fromCharCode(64+n):n>9?String.fromCharCode(55+n):String(n);
function units(q){let l=layout(q.kind),u=l.units.map((cells,i)=>({cells,name:i% (q.size||9)*2===-1?'':'',type:'unit'}));u=[];let w=q.width||9,n=q.size||9,br=q.br||3,bc=q.bc||3;
 for(let [a,z] of q.origins||[[0,0]]){for(let j=0;j<n;j++){u.push({name:'hàng '+(a+j+1)+' (trong lưới)',cells:Array.from({length:n},(_,k)=>(a+j)*w+z+k)});u.push({name:'cột '+(z+j+1)+' (trong lưới)',cells:Array.from({length:n},(_,k)=>(a+k)*w+z+j)})}for(let r=0;r<n;r+=br)for(let c=0;c<n;c+=bc)u.push({name:'khối '+br+'×'+bc+' tại hàng '+(a+r+1)+', cột '+(z+c+1),cells:Array.from({length:n},(_,k)=>(a+r+Math.floor(k/bc))*w+z+c+k%bc)})}
 if(q.kind==='x'){u.push({name:'đường chéo chính',cells:Array.from({length:n},(_,i)=>i*w+i)});u.push({name:'đường chéo phụ',cells:Array.from({length:n},(_,i)=>i*w+n-1-i)})}return u;
}
function explain(q,b){const n=q.size||9,w=q.width||9,us=units(q),empty=b.map((v,i)=>v===0?i:-1).filter(i=>i>=0),pos=i=>'hàng '+(Math.floor(i/w)+1)+', cột '+(i%w+1),show=a=>a.map(v=>label(q,v)).join(', ');if(!empty.length)return null;
 const refs=Array.from({length:b.length},()=>[]);us.forEach(u=>u.cells.forEach(i=>refs[i].push(u)));
 const candidates=new Map(),why=new Map(),marks=new Map();
 for(let i of empty){let possible=Array.from({length:n},(_,k)=>k+1),reasons=[],mark=new Set();
  for(let u of refs[i]){let occupied=u.cells.filter(j=>b[j]>0),values=[...new Set(occupied.map(j=>b[j]))],removed=possible.filter(v=>values.includes(v));if(removed.length){possible=possible.filter(v=>!values.includes(v));reasons.push('Loại '+show(removed)+' vì đã xuất hiện ở '+u.name+'.');occupied.filter(j=>removed.includes(b[j])).forEach(j=>mark.add(j))}}
  for(let g of q.cages||[]){if(!g.cells.includes(i))continue;let known=g.cells.filter(j=>b[j]>0),used=known.map(j=>b[j]),left=g.cells.length-known.length-1,sum=g.sum-used.reduce((a,v)=>a+v,0),old=possible.slice();
    possible=possible.filter(v=>{if(used.includes(v))return false;let a=Array.from({length:n},(_,k)=>k+1).filter(x=>x!==v&&!used.includes(x));if(left>a.length)return false;let target=sum-v;return left===0?target===0:target>=a.slice(0,left).reduce((x,y)=>x+y,0)&&target<=a.slice(-left).reduce((x,y)=>x+y,0)});
    let removed=old.filter(v=>!possible.includes(v));if(removed.length){reasons.push('Vùng Killer tổng '+g.sum+': các ô đã điền có tổng '+(g.sum-sum)+'. Loại '+show(removed)+' vì trùng số hoặc tổng còn lại không khả thi.');g.cells.filter(j=>j!==i).forEach(j=>mark.add(j))}
  }
  for(let t of q.thermos||[]){let k=t.indexOf(i);if(k<0)continue;let lo=k+1,hi=n-(t.length-1-k);t.forEach((j,z)=>{if(b[j]>0){if(z<k)lo=Math.max(lo,b[j]+k-z);if(z>k)hi=Math.min(hi,b[j]-(z-k))}});let old=possible.slice();possible=possible.filter(v=>v>=lo&&v<=hi);if(old.some(v=>!possible.includes(v))){reasons.push('Nhiệt kế tăng dần: vị trí này chỉ có thể nhận giá trị từ '+lo+' đến '+hi+'.');t.filter(j=>j!==i).forEach(j=>mark.add(j))}}
  candidates.set(i,possible);why.set(i,reasons);marks.set(i,[...mark]);
 }
 function step(i,n,tech,reason,highlight){return {i,n,tech,position:pos(i),reason,highlight:[...new Set(highlight)].filter(j=>j!==i),candidates:candidates.get(i)}}
 for(let i of empty){let a=candidates.get(i);if(a.length===1&&a[0]===q.solution[i])return step(i,a[0],'Ứng viên duy nhất',[...why.get(i),'Chỉ còn '+label(q,a[0])+' phù hợp với các ràng buộc.'],marks.get(i))}
 for(let u of us)for(let v=1;v<=n;v++){if(u.cells.some(i=>b[i]===v))continue;let cells=u.cells.filter(i=>candidates.get(i)?.includes(v));if(cells.length===1&&q.solution[cells[0]]===v){let i=cells[0];return step(i,v,'Vị trí duy nhất',[label(q,v)+' chưa xuất hiện trong '+u.name+'.','Trong các ô trống thuộc nhóm này, chỉ '+pos(i)+' còn có thể chứa '+label(q,v)+'.',...why.get(i)],u.cells)}}
 // When elementary deductions stall, test alternatives with the constraint solver.
 const ordered=empty.slice().sort((a,b)=>candidates.get(a).length-candidates.get(b).length);
 let i=ordered[0],answer=q.solution[i],rejected=[],unknown=[];
 for(let v of candidates.get(i)){if(v===answer)continue;let trial=b.slice();trial[i]=v;let s=sizes[q.kind]?solveVariant(trial,q.kind,q.thermos||[],1,25000):solve(trial,q.kind,q.cages||[],1,false,25000);if(!s.aborted&&s.count===0)rejected.push(v);else unknown.push(v)}
 let reason=[...why.get(i),'Các ứng viên còn lại: '+show(candidates.get(i))+'.'];
 if(rejected.length)reason.push('Thử lần lượt '+show(rejected)+' và kiểm tra toàn bộ ràng buộc: mỗi nhánh đều dẫn đến mâu thuẫn, không thể hoàn thành đề.');
 if(unknown.length){reason.push('Các nhánh '+show(unknown)+' vượt giới hạn kiểm tra. Bước này dùng nghiệm đã xác minh của đề để gợi ý '+label(q,answer)+', không phải chứng minh loại trừ đầy đủ.');return step(i,answer,'Gợi ý từ nghiệm đã xác minh',reason,marks.get(i))}
 reason.push('Vậy chỉ '+label(q,answer)+' còn khả thi.');return step(i,answer,'Loại trừ bằng thử nhánh',reason,marks.get(i));
}
function practiceState(p,q){if(!p.guide)p.guide={board:p.board.map((v,i)=>q.board[i]!==0?q.board[i]:v===q.solution[i]?v:0),steps:0,pending:null,wrong:[],revision:0};return p.guide}
function practiceView(p,q){const g=practiceState(p,q);const total=q.board.filter(v=>v===0).length,correct=q.board.reduce((a,v,i)=>a+(v===0&&g.board[i]===q.solution[i]?1:0),0);
 return {board:g.board,wrong:g.wrong,steps:g.steps,revision:g.revision,correct,total,done:correct===total};
}
function practiceMove(p,q,d){const g=practiceState(p,q),{i,n}=d;if(!Number.isInteger(i)||i<0||i>=q.board.length||q.board[i]!==0||!Number.isInteger(n)||n<0||n>(q.size||9))throw Error('Ô hoặc số không hợp lệ');if(practiceView(p,q).done)return practiceView(p,q);
 if(g.board[i]!==n){g.board[i]=n;g.wrong=g.wrong.filter(j=>j!==i);if(n&&n!==q.solution[i])g.wrong.push(i);g.pending=null;g.revision++}return practiceView(p,q);
}
function guideView(p,q,advance=false){const g=practiceState(p,q);
 if(advance&&g.pending){g.board[g.pending.i]=g.pending.n;g.steps++;g.pending=null;g.revision++}
 // Incorrect practice entries are excluded from logical deductions, but are retained on the self-play board.
 const clean=g.board.map((v,i)=>q.board[i]!==0?q.board[i]:v===q.solution[i]?v:0);
 if(!g.pending&&clean.includes(0))g.pending=explain(q,clean);
 g.wrong=g.board.map((v,i)=>q.board[i]===0&&v>0&&v!==q.solution[i]?i:-1).filter(i=>i>=0);
 return {...practiceView(p,q),step:g.pending};
}
module.exports={explain,guideView,practiceView,practiceMove};
