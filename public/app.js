const $=id=>document.getElementById(id), types=[['classic','Classic','Quy tắc chuẩn'],['killer','Killer','Tổng các vùng'],['x','X Sudoku','Hai đường chéo'],['thermo','Thermo','Nhiệt kế tăng dần'],['letters','Wordoku','Chữ A–I'],['samurai','Samurai','5 lưới giao nhau'],['mini4','Mini 4×4','Khối 2×2'],['mini6','Mini 6×6','Khối 2×3'],['mega16','Mega 16×16','Số và chữ']],levels=['Dễ','Trung bình','Khó','Cực khó','Chuyên gia','Bậc thầy','Huyền thoại','Thần cấp'];let kind='classic',level=0,mode=null,session=null,state=null,selected=-1,notes=Array.from({length:81},()=>new Set),noting=false,history=[],busy=false,offset=0,noticeTimer;const rules={classic:'Mỗi hàng, cột và khối 3×3 chứa đủ các số 1–9, không trùng lặp.',killer:'Quy tắc Classic và tổng các ô trong mỗi vùng nét đứt bằng số ghi ở góc; không lặp số trong vùng.',x:'Quy tắc Classic và cả hai đường chéo được tô nhạt đều phải chứa đủ 1–9, không lặp.',thermo:'Số tăng nghiêm ngặt dọc theo mỗi nhiệt kế, từ đầu tròn đến đầu xa.',letters:'Điền A–I: mỗi hàng, cột và khối có mỗi chữ đúng một lần.',samurai:'Năm lưới 9×9 giao nhau ở bốn khối 3×3. Mỗi lưới tuân theo luật Classic; ô giao nhau dùng chung.',mini4:'Mỗi hàng, cột và khối 2×2 chứa đủ 1–4.',mini6:'Mỗi hàng, cột và khối 2×3 chứa đủ 1–6.',mega16:'Mỗi hàng, cột và khối 4×4 chứa đủ 1–9 và A–G.'};
function text(id,s){$(id).textContent=s}function notify(s){text('notice',s||'');clearTimeout(noticeTimer);if(s)noticeTimer=setTimeout(()=>text('notice',''),8000)}function screen(id){for(let n of ['lobby','waiting','game'])$(n).hidden=n!==id}function elem(tag,cls,t){let e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;return e}function fmt(ms){let n=Math.max(0,Math.floor(ms/1000));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};function pct(p){return p?.total?Math.round(p.progress*100/p.total):0}
function options(){ $('types').replaceChildren(...types.map(([v,t,s])=>{let b=elem('button','type'+(kind===v?' active':''),t);b.append(elem('small','',s));b.onclick=()=>{kind=v;options()};return b}));$('levels').replaceChildren(...levels.map((v,i)=>{let b=elem('button','level'+(i===level?' active':''),v);b.onclick=()=>{level=i;options()};return b}))}options();
async function api(route,data){let r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}),j=await r.json();if(!r.ok)throw Error(j.error||'Lỗi kết nối');return j}
let tutorial=null,guideLoading=false,guideOpen=false,guideReveal=false,practiceMode='choice';
const practiceActive=()=>practiceMode==='free'||practiceMode==='guide';
const shownBoard=()=>practiceActive()&&tutorial?tutorial.board:state?.board||[];
function resetBoard(q){boardView=null;tutorial=null;guideOpen=false;guideReveal=false;guideLoading=false;practiceMode='choice';wrongCell=-1;wrongValue=0;selected=-1;notes=Array.from({length:q?.board.length||81},()=>new Set);history=[];noting=false;document.querySelector('[data-tool=notes]').classList.remove('active')}
function apply(s){let isNew=!state?.puzzle||s.start!==state.start;if(isNew){resetBoard(s.puzzle);lastEvent=0;magicTarget=null}else if((s.revision||0)!==(state.revision||0)){history=[];for(let i=0;i<s.board.length;i++)if(state.board[i]&&!s.board[i])notes[i].clear()}state=s;offset=s.now-Date.now();if(mode==='room'&&s.phase==='lobby')renderWaiting();else if(s.puzzle)renderGame()}
function saveSession(){try{if(mode==='room')sessionStorage.setItem('sudoku-room',JSON.stringify(session));else sessionStorage.removeItem('sudoku-room')}catch{}}
async function action(fn){if(busy)return;busy=true;try{await fn()}catch(e){notify(e.message)}finally{busy=false}}
async function newSolo(){await action(async()=>{notify('Đang tạo đề…');let j=await api('solo',{kind,level});mode='solo';session={token:j.token};state=null;saveSession();apply(j);notify('')})}
async function create(){await action(async()=>{let j=await api('create',{kind,level,capacity:Number($('capacity').value),magic:$('magicMode').checked,name:$('nickname').value});mode='room';session={code:j.state.code,token:j.token};state=null;saveSession();apply(j.state);notify('')})}
async function join(){await action(async()=>{let code=$('joincode').value.trim().toUpperCase();if(!code)throw Error('Nhập mã phòng');let j=await api('join',{code,name:$('nickname').value});mode='room';session={code:j.state.code,token:j.token};state=null;saveSession();apply(j.state);notify('')})}
async function roomAction(route,data={}){return action(async()=>{let j=await api(route,{...session,...data});apply(j.state)})}
function renderWaiting(){screen('waiting');text('roomcode',state.code);text('roomtype',types.find(t=>t[0]===state.kind)[1]+' · '+levels[state.level]+' · '+state.players.length+'/'+state.capacity+' người'+(state.magic?' · Đấu phép':' · Thông thường'));$('waitingplayers').replaceChildren(...Array.from({length:state.capacity},(_,i)=>i).map(i=>elem('div','waitingplayer',state.players[i]?(i===0?'♛ ':'● ')+state.players[i].name+(i===state.me?' (Bạn)':''):'○ Đang chờ đối thủ…')));$('start').hidden=!state.host;$('start').disabled=state.players.length<2;text('waitnote',state.host?'Có thể bắt đầu khi có ít nhất 2 người. Mời tối đa '+state.capacity+' người.':'Đang chờ chủ phòng bắt đầu.')}
const player=()=>mode==='room'?state.players[state.me]:state.player;
function renderGame(){screen('game');let p=player();text('gameMode',mode==='room'?(state.magic?'ĐẤU PHÉP · ':'THI ĐẤU · ')+state.players.length+' NGƯỜI':'LUYỆN TẬP');text('gametitle',types.find(t=>t[0]===state.puzzle.kind)[1]);text('difficulty',levels[state.puzzle.level]);text('score',p.score.toLocaleString('vi-VN')+(practiceActive()?' (đã chốt)':''));text('errors',p.errors+'/3');text('rule',rules[state.puzzle.kind]);let pp=practiceActive()&&tutorial?{progress:tutorial.correct,total:tutorial.total}:p;text('myprogress',pct(pp)+'% ('+pp.progress+'/'+pp.total+')'+(practiceActive()?' · Luyện tập':''));$('mybar').style.width=pct(pp)+'%';$('new').hidden=mode==='room';document.querySelector('[data-tool=hint]').disabled=practiceActive()?practiceMode!=='free'||tutorial?.done:mode==='room'||state.phase!=='playing';$('duel').hidden=mode!=='room';$('eliminated').hidden=!(mode==='room'&&p.eliminated&&state.phase==='playing');if(mode==='room')renderDuel();renderBoard();renderPad();renderMagic();renderClock();renderTutorial();$('result').hidden=!(state.phase==='done'||p.eliminated||mode==='room'&&p.place!=null);if(!$('result').hidden){let win=mode==='room'?p.place===1:state.reason==='complete';text('resulttitle',win?(mode==='room'?'Bạn chiến thắng!':'Hoàn thành xuất sắc!'):(p.place!=null?'Hoàn thành – Hạng '+p.place:p.eliminated||state.reason==='errors'&&mode==='solo'?'Đã hết mạng – Điểm đã chốt':'Trận đấu kết thúc'));text('resulttext','Điểm: '+p.score.toLocaleString('vi-VN')+' · Tiến độ: '+pct(p)+'% · Lỗi: '+p.errors+'/3'+(p.finished!=null?' · '+fmt(p.finished):'')+(mode==='room'&&state.phase==='playing'?' · Những người còn lại vẫn tiếp tục':'') );$('again').hidden=mode==='room'&&(state.phase!=='done'||!state.host||state.players.filter(x=>!x.left).length<2);$('rankings').hidden=mode!=='room';if(mode==='room')$('rankings').replaceChildren(...(state.ranking||state.players.map((_,i)=>i)).map((idx,rank)=>{const p2=state.players[idx],row=elem('div','rankrow'),a=elem('span','',String(rank+1)+'. '+p2.name+(idx===state.me?' (Bạn)':'')),b=elem('strong','',p2.score.toLocaleString('vi-VN')+' điểm · '+pct(p2)+'%'+(p2.eliminated?' · Bị loại':p2.place!=null?' · Hoàn thành hạng '+p2.place:' · Đang chơi'));row.append(a,b);return row}))}}
function renderDuel(){$('duel').replaceChildren(...(state.ranking||state.players.map((_,i)=>i)).map((i,rank)=>{let p=state.players[i],e=elem('div','fighter '+(i===state.me?'me':'opponent')+(p.eliminated?' out':p.place!=null?' completed':'')),a=elem('div','line'),n=elem('strong','',(rank===0?'♛ ':('#'+(rank+1)+' '))+p.name+(i===state.me?' (Bạn)':'')),score=elem('span','points',p.score.toLocaleString('vi-VN'));a.append(n,score);let track=elem('div','track'),bar=elem('i');bar.style.width=pct(p)+'%';track.append(bar);let line=elem('div','line'),meta=elem('small','',pct(p)+'% · '+p.progress+'/'+p.total+' ô'+(p.eliminated?' · Bị loại':p.place!=null?' · Về đích #'+p.place:p.left?' · Đã rời':p.online?'':' · Mất kết nối')),hearts=elem('span','hearts');for(let k=0;k<3;k++)hearts.append(elem('span',k<p.errors?'lost':'','♥'));line.append(meta,hearts);e.append(a,track,line);return e}))}
const label=(n,q=state?.puzzle)=>!n||n<0?'':q?.kind==='letters'?String.fromCharCode(64+n):n>9?String.fromCharCode(55+n):String(n);
const effects=()=>practiceActive()?{}:state?.effects||{}, effectOn=k=>(effects()[k]||0)>Date.now()+offset;
const spellList=[['fog','Màn sương','Che mọi số trong 8 giây'],['rotate','Đảo bàn','Xoay bàn 180° trong 12 giây'],['erase','Bùa tẩy','Xóa tối đa 3 ô đối thủ đã điền'],['freeze','Đóng băng','Khóa nhập số 4 giây'],['blind','Nhiễu phím','Đảo thứ tự bàn phím 10 giây'],['shield','Lá chắn','Chặn một phép tấn công tiếp theo']];
let magicTarget=null,lastEvent=0;
function renderMagic(){let show=mode==='room'&&state.magic;$('magicPanel').hidden=!show;if(!show)return;
 let active=state.phase==='playing'&&!player().eliminated&&player().place==null&&Date.now()+offset>=state.start,targets=state.players.map((p,i)=>({p,i})).filter(x=>x.i!==state.me&&!x.p.eliminated&&!x.p.left&&x.p.place==null);if(!targets.some(x=>x.i===magicTarget))magicTarget=targets[0]?.i??null;
 let select=$('spellTarget');select.replaceChildren(...targets.map(({p,i})=>{let o=elem('option','',p.name);o.value=i;return o}));select.value=magicTarget??'';select.onchange=()=>{magicTarget=Number(select.value)};select.disabled=!active||!targets.length;
 $('spellButtons').replaceChildren(...spellList.map(([key,title,desc])=>{let used=state.used?.includes(key),b=elem('button','spell'+(used?' spent':'')),top=elem('strong','',title+(used?' ✓':''));b.append(top,elem('small','',used?'Đã sử dụng':desc));b.disabled=!active||used||(key!=='shield'&&magicTarget===null);b.onclick=()=>roomAction('spell',{spell:key,target:magicTarget});return b}));
 let ev=state.event;if(ev&&ev.id!==lastEvent){lastEvent=ev.id;let title=spellList.find(x=>x[0]===ev.spell)?.[1]||ev.spell;text('magicEvent',ev.from+' → '+ev.to+': '+title+(ev.blocked?' · Bị lá chắn chặn':ev.erased?' · Xóa '+ev.erased+' ô':''))}if(!ev)text('magicEvent','Mỗi phép dùng 1 lần trong trận.');
}
function showEffects(){let list=spellList.filter(([k])=>effectOn(k)).map(([k,title])=>title+' '+Math.max(1,Math.ceil((effects()[k]-(Date.now()+offset))/1000))+'s');if(state?.shield)list.push('Lá chắn sẵn sàng');text('effectStatus',list.join(' · ')||'Không có hiệu ứng');$('board').classList.toggle('fogged',effectOn('fog'));syncRotation();$('board').classList.toggle('frozen',effectOn('freeze'));if($('pad').dataset.blind!==String(effectOn('blind')))renderPad()}
function syncRotation() {
  const rotated = effectOn('rotate');
  if ($('board').classList.contains('rotated')===rotated) return;
  $('board').classList.toggle('rotated',rotated);
  revealCell(true);
}

function setZoom(on) {
  const wrap = $('boardwrap'), button = $('zoom');
  wrap.classList.toggle('zoomed',on);
  button.setAttribute('aria-pressed',String(on));
  button.title = on ? 'Thu bàn vừa khung' : 'Phóng to bàn';
  button.setAttribute('aria-label',button.title);
  if (!on) wrap.scrollTo(0,0);
  else revealCell(true);
}
$('zoom').onclick = () => setZoom(!$('boardwrap').classList.contains('zoomed'));

function revealCell(center=false) {
  const wrap = $('boardwrap');
  if (!wrap.classList.contains('zoomed')) return;
  const cell = $('board').children[selected];
  if (!cell) return;
  const a = wrap.getBoundingClientRect(), b = cell.getBoundingClientRect();
  const margin = 4;
  if (center || b.left<a.left+margin || b.right>a.left+wrap.clientWidth-margin)
    wrap.scrollLeft += b.left-a.left+(b.width-wrap.clientWidth)/2;
  if (center || b.top<a.top+margin || b.bottom>a.top+wrap.clientHeight-margin)
    wrap.scrollTop += b.top-a.top+(b.height-wrap.clientHeight)/2;
}

// Static artwork and buttons survive selection changes and online polling.
let boardView;
function buildBoard(q) {
  const board = $('board'), w = q.width;
  $('boardwrap').style.setProperty('--width',w);
  board.dataset.kind = q.kind;
  board.classList.toggle('large',w>=16);
  $('game').classList.toggle('widegame',w>=16);
  const art = boardArtwork(q), outlines = art.querySelectorAll('.cage');
  const cages = new Map();
  q.cages.forEach((cage,j) => cage.cells.forEach(i => cages.set(i,j)));
  const cells = q.board.map((value,i) => {
    if (value===-1) return {el:elem('div','hole')};
    const row=Math.floor(i/w), col=i%w;
    const grids=q.origins.filter(([a,z]) => row>=a && row<a+q.size && col>=z && col<z+q.size);
    const el=elem('button','cell'), glyph=elem('span','glyph');
    el.type='button';
    el.onclick=()=>{selected=i;renderBoard()};
    el.append(glyph);
    const cage=q.cages[cages.get(i)];
    const sum=cage?.cells[0]===i ? cage.sum : null;
    if (sum!=null) el.append(elem('span','sum',sum));
    return {el,glyph,row,col,grids,sum};
  });
  board.replaceChildren(...cells.map(cell=>cell.el),art);
  setZoom(false);
  return {cells,cages,outlines,selection:-1};
}

function renderBoard() {
  const q=state.puzzle, b=shownBoard(), w=q.width, n=q.size, board=$('board');
  boardView ??= buildBoard(q);
  const {cells,cages,outlines}=boardView, activeCage=cages.get(selected);
  const r=Math.floor(selected/w), c=selected%w, v=b[selected];
  const wrong=practiceActive() && tutorial ? tutorial.wrong : state.wrong;
  const step=guideOpen && tutorial?.step, fog=effectOn('fog');
  outlines.forEach((path,j)=>path.classList.toggle('active',j===activeCage));

  cells.forEach(({el,glyph,row,col,grids,sum},i) => {
    if (!glyph) return;
    const related=selected>=0 && grids.some(([a,z]) =>
      r>=a && r<a+n && c>=z && c<z+n && (row===r || col===c ||
      (Math.floor((row-a)/q.br)===Math.floor((r-a)/q.br) &&
       Math.floor((col-z)/q.bc)===Math.floor((c-z)/q.bc))));
    const cl=['cell'];
    if (q.board[i]>0) cl.push('given');
    if (sum!=null) cl.push('has-sum');
    if (grids.length>1) cl.push('shared');
    if (q.kind==='x' && (row===col || row+col===w-1)) cl.push('diag');
    if (related) cl.push('related');
    if (activeCage!=null && activeCage===cages.get(i)) cl.push('cage-focus');
    if (v>0 && b[i]===v) cl.push('same');
    if (i===selected) cl.push('selected');
    if (wrong?.includes(i)) cl.push('wrong');
    if (step && step.highlight.includes(i)) cl.push('guide-related');
    if (step && step.i===i) cl.push('guide-focus');
    el.className=cl.join(' ');
    const symbol=label(b[i],q);
    el.setAttribute('aria-label','Hàng '+(row+1)+' cột '+(col+1)+': '+
      (fog?'ẩn':symbol||'trống')+(sum!=null?', tổng vùng '+sum:''));
    if (glyph.textContent!==symbol) glyph.textContent=symbol;
    el.querySelector('.notes')?.remove();
    if (!guideOpen && !b[i] && notes[i]?.size) {
      const x=elem('span','notes');
      x.style.gridTemplateColumns='repeat('+Math.ceil(Math.sqrt(n))+',1fr)';
      for (let j=1;j<=n;j++) x.append(elem('span','',notes[i].has(j)?label(j,q):''));
      el.append(x);
    }
  });
  board.classList.toggle('fogged',fog);
  syncRotation();
  board.classList.toggle('frozen',effectOn('freeze'));
  if (boardView.selection!==selected) revealCell();
  boardView.selection=selected;
}
function renderPad(){if(!state?.puzzle)return;let q=state.puzzle,n=q.size||9,blind=effectOn('blind'),numbers=Array.from({length:n},(_,i)=>i+1);if(blind)numbers.sort((a,b)=>((a*7+3)%17)-((b*7+3)%17));$('pad').dataset.blind=String(blind);$('pad').style.setProperty('--pad-columns',n===16||n===4?4:3);$('pad').style.setProperty('--mobile-columns',n===16?8:n);$('pad').replaceChildren(...numbers.map(v=>{let b=elem('button','',label(v,q));if(q.kind!=='samurai')b.append(elem('small','',Math.max(0,n-shownBoard().filter(x=>x===v).length)));b.disabled=practiceMode==='free'?!tutorial||tutorial.done:guideOpen||player().eliminated||player().place!=null||state.phase!=='playing';b.onclick=()=>input(v);return b}))}
function guideEligible(){return !!state?.puzzle&&(mode==='room'?player().eliminated&&player().errors>=3&&!player().left:state.reason==='errors')}
async function loadPractice(nextMode,route,data={}){
 if(guideLoading||busy||!guideEligible())return;guideLoading=true;busy=true;let key=state.start,token=session.token;
 try{let j=await api((mode==='room'?'':'solo/')+route,{...session,...data});if(state?.start!==key||session?.token!==token)return;
 let changed=practiceMode!==nextMode;tutorial=j.guide;practiceMode=nextMode;guideOpen=nextMode==='guide';guideReveal=false;if(changed){history=[];noting=false;document.querySelector('[data-tool=notes]').classList.remove('active');notes=Array.from({length:state.puzzle.board.length},()=>new Set)}
 if(guideOpen)selected=tutorial.step?.i??-1;else if(changed)selected=tutorial.board.findIndex(v=>v===0);
 renderGame();
 }catch(e){notify(e.message)}finally{guideLoading=false;busy=false}
}
function fetchGuide(advance=false){return loadPractice('guide','guide',{advance})}
function renderTutorial(){let eligible=guideEligible();$('guidePanel').hidden=!eligible;if(!eligible)return;
 $('practiceChoice').hidden=practiceActive();$('practiceSwitch').hidden=!practiceActive();$('guideContent').hidden=practiceMode!=='guide';$('freeContent').hidden=practiceMode!=='free';
 $('practiceModeText').textContent=practiceMode==='free'?'Tự giải tiếp · Không tính điểm':practiceMode==='guide'?'Hướng dẫn từng ô · Không tính điểm':'Chọn cách tiếp tục';
 $('switchFree').hidden=practiceMode!=='guide';$('switchGuide').hidden=practiceMode!=='free';$('practiceProgress').textContent=tutorial?tutorial.correct+'/'+tutorial.total+' ô đúng'+(tutorial.done?' · Hoàn thành!':''):'';
 if(practiceMode!=='guide')return;
 let s=tutorial?.step;text('guideStep',tutorial?.done?'Hoàn thành bài hướng dẫn!':s?'Bước '+(tutorial.steps+1)+' · '+s.tech:'Đang tải bước suy luận…');
 text('guidePosition',s?s.position.charAt(0).toUpperCase()+s.position.slice(1):'');$('guideReasons').replaceChildren(...(s?.reason||[]).map(t=>elem('li','',t)));if(s&&!guideReveal)$('guideReasons').replaceChildren(...s.reason.slice(0,-1).map(t=>elem('li','',t)));
 text('guideCandidates',s?'Ứng viên: '+s.candidates.map(n=>label(n)).join(', '):'');text('guideAnswer',s&&guideReveal?'Đáp án: '+label(s.n):'');$('guideReveal').hidden=!s||guideReveal;$('guideNext').hidden=!s||!guideReveal;$('guideRetry').hidden=!!tutorial;
}
$('practiceFree').onclick=()=>loadPractice('free','practice');$('practiceGuide').onclick=()=>fetchGuide(false);
$('switchFree').onclick=()=>loadPractice('free','practice');$('switchGuide').onclick=()=>fetchGuide(false);
$('practiceOriginal').onclick=()=>{if(busy)return;practiceMode='choice';guideOpen=false;guideReveal=false;history=[];renderGame()};
$('guideRetry').onclick=()=>fetchGuide(false);$('guideReveal').onclick=()=>{guideReveal=true;renderTutorial()};$('guideNext').onclick=()=>fetchGuide(true);
function renderClock(){if(!state?.start)return;let remaining=state.start-(Date.now()+offset),running=state.phase==='playing';$('overlay').hidden=!running||remaining<=0;if(running&&remaining>0)text('overlay',Math.ceil(remaining/1000));let end=player().finished??player().eliminatedAt??(state.phase==='done'?(state.end?Math.max(0,state.end-state.start):lastElapsed):Math.max(0,-remaining));text('clock',fmt(end));if(running)lastElapsed=end;if(mode==='room'&&state.magic)showEffects()}let lastElapsed=0,wrongCell=-1,wrongValue=0;
async function input(n,undo=false){if(practiceMode==='free'){if(!tutorial||tutorial.done||busy||selected<0||state.puzzle.board[selected]!==0)return;let i=selected,prev=tutorial.board[i];if(n&&noting&&!undo){if(prev)return;notes[i].has(n)?notes[i].delete(n):notes[i].add(n);renderBoard();return}if(prev===n)return;await action(async()=>{let j=await api((mode==='room'?'':'solo/')+'practice/move',{...session,i,n});if(!undo)history.push({i,n:prev});tutorial=j.guide;notes[i].clear();renderGame()});return}if(!state?.puzzle||state.phase!=='playing'||guideOpen||player().eliminated||player().place!=null||Date.now()+offset<state.start||selected<0||state.puzzle.board[selected]!==0||effectOn('freeze')||busy)return;let i=selected,prev=state.board[i];if(n&&noting&&!undo){if(prev)return;notes[i].has(n)?notes[i].delete(n):notes[i].add(n);renderBoard();return}if(prev===n)return;await action(async()=>{let old=player().errors,seq=state.seq+1,j=await api(mode==='room'?'move':'solo/move',{...session,i,n,seq});let next=mode==='room'?j.state:j;if(!undo)history.push({i,n:state.wrong?.includes(i)?0:prev});wrongCell=(mode==='room'?next.players[next.me]:next.player).errors>old?i:-1;wrongValue=n;notes[i].clear();apply(next)})}
async function undo(){let h=history.pop();if(!h)return;selected=h.i;await input(h.n,true)}
async function hint(){if(practiceMode==='free'){await fetchGuide(false);return}if(mode!=='solo')return;await action(async()=>apply(await api('solo/hint',session)))}
async function goHome(){if(busy)return;if(mode==='room'&&state?.phase==='playing'&&!player().eliminated&&player().place==null&&!confirm('Rời trận sẽ bị xử thua. Bạn chắc chắn?'))return;if(mode==='room'&&session){try{await api('leave',session)}catch(e){notify(e.message)}}mode=null;state=null;session=null;saveSession();screen('lobby');notify('');if(location.search)window.history.replaceState({},'',location.pathname)}
$('solo').onclick=newSolo;$('create').onclick=create;$('join').onclick=join;$('home').onclick=goHome;$('resultHome').onclick=goHome;$('start').onclick=()=>roomAction('start');$('new').onclick=()=>{if(state?.phase==='done'||confirm('Tạo đề mới?'))newSolo()};$('again').onclick=()=>mode==='room'?roomAction('start'):newSolo();$('copy').onclick=async()=>{let link=new URL(location.href);link.search='';link.searchParams.set('room',state.code);try{await navigator.clipboard.writeText(link.href);notify('Đã sao chép link mời!')}catch{prompt('Sao chép link mời:',link.href)}};
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{switch(b.dataset.tool){case'undo':undo();break;case'erase':input(0);break;case'notes':noting=!noting;b.classList.toggle('active',noting);break;case'hint':hint();break}});document.addEventListener('keydown',e=>{if($('game').hidden||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||e.repeat)return;let q=state?.puzzle,upper=e.key.toUpperCase(),num=/^[1-9]$/.test(e.key)?+e.key:q?.kind==='letters'&&/^[A-I]$/.test(upper)?upper.charCodeAt(0)-64:q?.size===16&&/^[A-G]$/.test(upper)?upper.charCodeAt(0)-55:0;if(num&&num<=(q?.size||9)){e.preventDefault();input(num)}else if(['Backspace','Delete','0'].includes(e.key)){e.preventDefault();input(0)}else if(e.key.startsWith('Arrow')){e.preventDefault();let w=q.width||9,d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-w,ArrowDown:w}[e.key]*(effectOn('rotate')?-1:1),i=selected<0?q.board.findIndex(v=>v!==-1):selected+d;while(i>=0&&i<q.board.length&&q.board[i]===-1)i+=d;if(i>=0&&i<q.board.length)selected=i;renderBoard();$('board').children[selected]?.focus({preventScroll:true})}else if(e.key.toLowerCase()==='n')document.querySelector('[data-tool=notes]').click()});
setInterval(renderClock,150);setInterval(async()=>{if(mode!=='room'||busy||!session)return;busy=true;try{let j=await api('state',session);if(mode==='room')apply(j.state)}catch(e){if(/Không tìm thấy phòng|Phiên không hợp lệ/.test(e.message)){mode=null;state=null;session=null;saveSession();screen('lobby')}notify(e.message)}finally{busy=false}},950);
let room=new URLSearchParams(location.search).get('room');if(room)$('joincode').value=room.slice(0,6);try{let saved=JSON.parse(sessionStorage.getItem('sudoku-room'));if(saved&&(!room||room===saved.code)){mode='room';session=saved;roomAction('state')}}catch{}
