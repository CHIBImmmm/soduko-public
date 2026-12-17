const ALL=511, range=Array.from({length:81},(_,i)=>i), bit=n=>1<<(n-1), count=n=>{let c=0;while(n){n&=n-1;c++}return c}, shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const groups=range.map(i=>[Math.floor(i/9),i%9,Math.floor(i/27)*3+Math.floor(i%9/3)]);
function solve(given,kind,cages=[],limit=2,random=false,budget=250000){let b=given.slice(),r=Array(9).fill(0),c=r.slice(),s=r.slice(),d=[0,0],map=Array(81).fill(-1),cs=cages.map(x=>({left:x.cells.length,sum:x.sum,mask:0})),nodes=0,solutions=0,first=null,aborted=false;
 cages.forEach((x,j)=>x.cells.forEach(i=>map[i]=j));
 function validC(i,n){let j=map[i];if(j<0)return true;let x=cs[j],v=bit(n);if(x.mask&v)return false;let rem=x.left-1,target=x.sum-n;if(!rem)return target===0;let avail=ALL&~(x.mask|v),lo=0,hi=0,k=rem;for(let a=1;a<=9&&k;a++)if(avail&bit(a)){lo+=a;k--}if(k)return false;k=rem;for(let a=9;a>=1&&k;a--)if(avail&bit(a)){hi+=a;k--}return target>=lo&&target<=hi;}
 function mask(i){let [a,z,q]=groups[i],m=ALL&~(r[a]|c[z]|s[q]|(kind==='x'&&a===z?d[0]:0)|(kind==='x'&&a+z===8?d[1]:0));if(map[i]>=0)for(let n=1;n<=9;n++)if((m&bit(n))&&!validC(i,n))m&=~bit(n);return m;}
 function put(i,n,add){let [a,z,q]=groups[i],v=bit(n);if(add){r[a]|=v;c[z]|=v;s[q]|=v;if(kind==='x'&&a===z)d[0]|=v;if(kind==='x'&&a+z===8)d[1]|=v;}else{r[a]&=~v;c[z]&=~v;s[q]&=~v;if(kind==='x'&&a===z)d[0]&=~v;if(kind==='x'&&a+z===8)d[1]&=~v;}let j=map[i];if(j>=0){let x=cs[j];x.left+=add?-1:1;x.sum+=add?-n:n;x.mask=add?x.mask|v:x.mask&~v;}b[i]=add?n:0;}
 for(let i of range){let n=b[i];if(n){if(!(mask(i)&bit(n)))return {count:0,solution:null};put(i,n,true)}}
 function dfs(){if(++nodes>budget){aborted=true;return}let best=-1,mm=0,min=10;for(let i of range)if(!b[i]){let m=mask(i),k=count(m);if(!k)return;if(k<min){best=i;mm=m;min=k;if(k===1)break}}if(best<0){solutions++;first??=b.slice();return}let nums=[];for(let n=1;n<=9;n++)if(mm&bit(n))nums.push(n);if(random)nums=shuffle(nums);for(let n of nums){put(best,n,true);dfs();put(best,n,false);if(solutions>=limit||aborted)return}}
 dfs();return {count:solutions,solution:first,aborted,nodes};}
function makeCages(solution,level){let left=new Set(range),out=[];const size=[2,3,3,4,4,5,6,7][level];while(left.size){let i=shuffle(left)[0],cells=[i],used=new Set([solution[i]]);left.delete(i);let target=Math.max(2, size-(Math.random()<(level>=6?0.15:0.35)?1:0));while(cells.length<target){let next=shuffle(new Set(cells.flatMap(j=>[j>=9?j-9:-1,j<72?j+9:-1,j%9?j-1:-1,j%9<8?j+1:-1]).filter(j=>left.has(j)&&!used.has(solution[j]))))[0];if(next===undefined)break;cells.push(next);used.add(solution[next]);left.delete(next)}out.push({cells:cells.sort((a,b)=>a-b),sum:cells.reduce((a,j)=>a+solution[j],0)})}return out;}
function candidate(kind,level){const solution=solve(Array(81).fill(0),kind,[],1,true,500000).solution;if(!solution)throw Error('Không tạo được đề');const cages=kind==='killer'?makeCages(solution,level):[];let board=solution.slice(),target=(kind==='killer'?[24,18,12,8,4,2,0,0]:kind==='x'?[42,36,31,26,22,19,16,14]:[43,37,33,29,26,24,22,20])[level];for(let i of shuffle(range)){if(board.filter(Boolean).length<=target)break;let old=board[i];board[i]=0;let t=solve(board,kind,cages,2,false,60000);if(t.count!==1||t.aborted)board[i]=old;}return {board,solution,cages,kind,level};}
// Select harder candidates using fewer givens and search effort, with a bounded retry count.
// Difficulty is heuristic; exact human solving technique tiers are not guaranteed.
function generate(kind='classic',level=0){
 let best=null,weight=-Infinity,tries=level>=6&&kind!=='killer'?(level===7?4:2):1;
 for(let t=0;t<tries;t++){
  let p=candidate(kind,level),s=solve(p.board,kind,p.cages,1,false,100000);
  let rank=(81-p.board.filter(Boolean).length)*100+Math.min(99,Math.log2(1+s.nodes)*7);
  if(rank>weight){best=p;weight=rank;}
 }
 return best;
}
module.exports={generate,solve};
