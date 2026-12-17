const {generate,solve}=require('./engine'),assert=require('node:assert/strict'),{spawn}=require('node:child_process');
(async()=>{for(const k of ['classic','killer','x'])for(let level=0;level<8;level++){let q=generate(k,level),s=solve(q.board,k,q.cages,2,false,500000);assert.equal(s.count,1);assert(!s.aborted);assert.deepEqual(s.solution,q.solution);console.log('unique',k,level)}let child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'39876'},stdio:['ignore','pipe','inherit']});try{await new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('error',reject)});const api=async(route,d)=>{let r=await fetch('http://127.0.0.1:39876/api/'+route,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}),j=await r.json();assert.equal(r.status,200,j.error);return j};let a=await api('create',{kind:'x',level:0,name:'A'}),code=a.state.code,A={code,token:a.token};let b=await api('join',{code,name:'B'}),B={code,token:b.token};let start=(await api('start',A)).state,other=(await api('state',B)).state;assert.deepEqual(start.puzzle,other.puzzle);assert.equal(start.start,other.start);assert(!('solution' in start.puzzle));await new Promise(r=>setTimeout(r,3100));let q=start.puzzle,i=q.board.indexOf(0),v=solve(q.board,q.kind,q.cages).solution[i],bad=v===9?1:v+1;let s=(await api('move',{...A,i,n:v,seq:1})).state;assert.equal(s.players[0].score,100);assert.equal(s.players[0].progress,1);s=(await api('move',{...A,i,n:0,seq:2})).state;assert.equal(s.players[0].progress,0);s=(await api('move',{...A,i,n:v,seq:3})).state;assert.equal(s.players[0].score,100);s=(await api('state',B)).state;assert.equal(s.players[0].score,100);assert.equal(s.players[0].progress,1);for(let j=1;j<=3;j++){await api('move',{...B,i,n:bad,seq:2*j-1});if(j<3)await api('move',{...B,i,n:0,seq:2*j});}s=(await api('state',A)).state;assert.equal(s.phase,'done');assert.equal(s.winner,0);assert.equal(s.players[1].errors,3);console.log('PASS 1v1 synchronized, score, no farming, progress, three strikes');let tournaments=[];
for(const capacity of [3,4,5]){
 let first=await api('create',{kind:'classic',level:0,name:'P1',capacity}),code=first.state.code,players=[{code,token:first.token}];
 assert.equal(first.state.capacity,capacity);
 for(let j=1;j<capacity;j++){let q=await api('join',{code,name:'P'+(j+1)});players.push({code,token:q.token})}
 let rejection=await fetch('http://127.0.0.1:39876/api/join',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code,name:'Extra'})});assert.equal(rejection.status,400);
 let s=(await api('start',players[0])).state;assert.equal(s.players.length,capacity);
 for(let j=1;j<capacity;j++){let q=(await api('state',players[j])).state;assert.deepEqual(q.puzzle,s.puzzle);assert.equal(q.start,s.start)}
 tournaments.push({capacity,players,s});
}
await new Promise(r=>setTimeout(r,3100));
for(let {capacity,players,s} of tournaments){
 let q=s.puzzle,i=q.board.indexOf(0),v=solve(q.board,q.kind,q.cages).solution[i],bad=v===9?1:v+1;
 let update=(await api('move',{...players[0],i,n:v,seq:1})).state;
 assert.equal(update.players[0].progress,1);assert.equal(update.players[0].score,100);
 for(let j=1;j<capacity;j++){
  for(let t=1;t<=3;t++){await api('move',{...players[j],i,n:bad,seq:2*t-1});if(t<3)await api('move',{...players[j],i,n:0,seq:2*t})}
  update=(await api('state',players[0])).state;assert.equal(update.players[j].eliminated,true);
  if(j<capacity-1){assert.equal(update.phase,'playing');let ignored=(await api('move',{...players[j],i,n:v,seq:8})).state;assert.equal(ignored.players[j].progress,0)}else{assert.equal(update.phase,'done');assert.equal(update.winner,0);assert.equal(update.ranking[0],0)}
 }
 console.log('PASS '+capacity+'-player room, capacity, synchronized puzzle, elimination, rankings');
}
let solo=await api('solo',{kind:'killer',level:1});assert.equal(solo.phase,'playing');assert(solo.puzzle.cages.length);console.log('PASS solo');}finally{child.kill()}})().catch(e=>{console.error(e);process.exit(1)});