/* BAO’s Ice Cream Sort · © 2026 LumeTech LLC · contact@lumetechllc.com */
/* BAO puzzle engine. No network, no dependencies. */
(function(root){'use strict';
const CAP=4,copy=x=>JSON.parse(JSON.stringify(x));
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function win(b){return b.every(c=>!c.length||(c.length===CAP&&c.every(v=>v===c[0])));}
// cap: optional per-cup capacity array (the bought egg cup holds one scoop).
function capAt(cap,i){return Array.isArray(cap)&&Number.isInteger(cap[i])?cap[i]:CAP;}
function legal(b,f,t,cap){return Number.isInteger(f)&&Number.isInteger(t)&&f!==t&&!!b[f]?.length&&!!b[t]&&b[t].length<capAt(cap,t)&&(!b[t].length||b[t][b[t].length-1]===b[f][b[f].length-1]);}
function move(b,f,t,cap){if(!legal(b,f,t,cap))return null;const n=copy(b);n[t].push(n[f].pop());return n;}
// Every scoop outside a retained bottom block must move at least once.
// A flavor can keep at most one bottom block because it has only four scoops.
function lowerBound(b){const keep={};for(const c of b){if(!c.length)continue;let n=1;while(n<c.length&&c[n]===c[0])n++;keep[c[0]]=Math.max(keep[c[0]]||0,n);}return b.reduce((n,c)=>n+c.length,0)-Object.values(keep).reduce((a,b)=>a+b,0);}
function curriculum(level){const colors=level<=3?2:level<=10?3:level<=20?4:level<=35?5:6;return {colors,count:colors+2,rounds:level<=2?1:3};}
// Difficulty curve (2.7). Measured with an optimal IDA* solver: the minimum number of moves
// equals the lower bound below for these boards, so the bound is the difficulty dial.
// Each flavor band ramps from an easy entry to its measured ceiling; a new flavor starts a
// little lower so it can be learned before the climb resumes. All three games of a level share
// the same target, and the target never decreases inside a band.
const BANDS={2:[1,3,3,6],3:[4,10,6,9],4:[11,20,10,12],5:[21,35,11,14],6:[36,60,13,17]};
function target(level,colors){if(colors===1)return 2;const b=BANDS[colors];if(!b)return 16;const [s,e,lo,hi]=b,l=Math.max(s,Math.min(e,level)),p=e>s?(l-s)/(e-s):1;return Math.floor(lo+p*(hi-lo)+1e-9);}
function generate(level,count,variant=0){const colors=count-2,seed=(level*2654435761+count*7919+variant*104729)>>>0;
 if(colors===1){const board=level%2?[[0,0],[0],[0]]:[[0],[0,0],[0]];return{board,solution:level%2?[[1,0],[2,0]]:[[0,1],[2,1]],seed,bound:2};}
 const goal=target(level,colors);let best=null;
 for(let attempt=0;attempt<1600;attempt++){const random=rng(seed+attempt*997),b=Array.from({length:count},(_,i)=>i<colors?[i,i,i,i]:[]),steps=[];
  for(let k=0;k<700;k++){
   const candidates=[];for(let f=0;f<count;f++){if(!b[f].length)continue;const v=b[f][b[f].length-1];if(b[f].length>1&&b[f][b[f].length-2]!==v)continue;for(let t=0;t<count;t++)if(t!==f&&b[t].length<4)candidates.push([f,t]);}
   if(!candidates.length)break;let pick;
   // Guided scramble: usually take the reverse move that raises the bound most (random tie-break).
   if(random()<.7){let top=-1;for(const c of candidates){b[c[1]].push(b[c[0]].pop());const sc=lowerBound(b)+random()*.9;b[c[0]].push(b[c[1]].pop());if(sc>top){top=sc;pick=c;}}}else pick=candidates[Math.floor(random()*candidates.length)];
   const [f,t]=pick;b[t].push(b[f].pop());steps.push([t,f]);
   if(b.every(c=>c.length)){const score=lowerBound(b);if(score===goal)return{board:copy(b),solution:steps.slice().reverse(),seed:seed+attempt*997,bound:score};const better=!best||((score>=goal)!==(best.bound>=goal)?score>=goal:Math.abs(score-goal)<Math.abs(best.bound-goal));if(better)best={board:copy(b),solution:steps.slice().reverse(),seed:seed+attempt*997,bound:score};if(score>goal+1)break;}
  }
 }
 return best;
}
// Classic layout (2.7): every flavor cup starts full and mixed, plus two empty cups — the
// standard ball/water/ice-cream sort start. Deals are shuffled from a seed, checked with a
// solver (unsolvable deals are rejected) and picked to match the classic difficulty curve.
const CLASSIC_BANDS={2:[1,3,4,7],3:[4,10,7,10],4:[11,20,10,13],5:[21,35,13,17],6:[36,60,16,20]};
function targetClassic(level,colors){const b=CLASSIC_BANDS[colors];if(!b)return 20;const [s,e,lo,hi]=b,l=Math.max(s,Math.min(e,level)),p=e>s?(l-s)/(e-s):1;return Math.floor(lo+p*(hi-lo)+1e-9);}
function solveDeal(board,maxNodes=60000){const key=b=>b.map(c=>c.join(',')).sort().join('|'),seen=new Set(),path=[];let nodes=0;
 const dfs=b=>{if(win(b))return true;if(++nodes>maxNodes)return false;const k=key(b);if(seen.has(k))return false;seen.add(k);const moves=[];
  for(let f=0;f<b.length;f++){const c=b[f];if(!c.length||(c.length===CAP&&new Set(c).size===1))continue;const v=c[c.length-1];let run=0;for(let i=c.length-1;i>=0&&c[i]===v;i--)run++;for(let t=0;t<b.length;t++){if(!legal(b,f,t))continue;if(!b[t].length&&run===c.length)continue;moves.push([(b[t].length?10+b[t].length:0)-(run===c.length?5:0),f,t]);}}
  moves.sort((a,b)=>b[0]-a[0]);let emptyTried=false;for(const [,f,t]of moves){if(!b[t].length){if(emptyTried)continue;emptyTried=true;}path.push([f,t]);if(dfs(move(b,f,t)))return true;path.pop();}return false;};
 return dfs(board)?path.slice():null;}
function generateClassic(level,count,variant=0){const colors=count-2,goal=targetClassic(level,colors),seed=(level*2654435761+count*7919+variant*104729+0x5bd1e995)>>>0;let best=null;
 for(let attempt=0;attempt<4000;attempt++){const random=rng(seed+attempt*7907),all=[];for(let c=0;c<colors;c++)for(let k=0;k<CAP;k++)all.push(c);for(let i=all.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[all[i],all[j]]=[all[j],all[i]];}
  const b=[];for(let c=0;c<colors;c++)b.push(all.slice(c*CAP,c*CAP+CAP));b.push([],[]);if(b.some(c=>c.length===CAP&&new Set(c).size===1))continue;const score=lowerBound(b);
  if(score!==goal&&best&&Math.abs(score-goal)>=Math.abs(best.bound-goal))continue;const solution=solveDeal(b);if(!solution)continue;const g={board:b,solution,seed:seed+attempt*7907,bound:score,style:'classic'};if(score===goal)return g;best=g;}
 return best;}
function validateBoard(b,count){if(!Array.isArray(b)||(b.length!==count&&b.length!==count+1))return false;const totals=Array(count-2).fill(0);for(const c of b){if(!Array.isArray(c)||c.length>CAP)return false;for(const v of c){if(!Number.isInteger(v)||v<0||v>=totals.length)return false;totals[v]++;}}return totals.every(n=>n===CAP);}
function validSave(s){if(s?.flavorOrder!==undefined&&(!Array.isArray(s.flavorOrder)||s.flavorOrder.length>10||new Set(s.flavorOrder).size!==s.flavorOrder.length||!s.flavorOrder.every(v=>Number.isInteger(v)&&v>=0&&v<10)))return false;if(s?.dailyDate!==undefined&&!/^\d{4}-\d{2}-\d{2}$/.test(s.dailyDate))return false;if(!s||s.version!==3||!Number.isInteger(s.level)||s.level<1||s.level>60||!Number.isInteger(s.count)||s.count<3||s.count>9)return false;if(!Number.isInteger(s.round)||s.round<1||s.round>curriculum(s.level).rounds||!['tropical','italy','aegean','france','fair'].includes(s.region)||!Number.isInteger(s.variant)||(s.count!==curriculum(s.level).count&&!((s.level>=4&&s.level<=6&&s.count===4)||(s.level<=2&&s.count===3))))return false;if(!validateBoard(s.board,s.count)||!validateBoard(s.initial,s.count))return false;if(!Array.isArray(s.history)||s.history.length>160||!s.history.every(b=>validateBoard(b,s.count)))return false;return Number.isInteger(s.moves)&&s.moves>=0&&s.moves<1000000;}
// Bounded breadth-first hint search. Returns one legal step, never guesses a solution.
function hint(board,maxNodes=35000,cap){const key=b=>b.map((c,i)=>(capAt(cap,i)!==CAP?'h'+capAt(cap,i)+':':'')+c.join(',')).sort().join('|');let queue=[{b:board,first:null}],seen=new Set([key(board)]),head=0;
 while(head<queue.length&&head<maxNodes){const {b,first}=queue[head++];if(win(b))return first;const empties=new Set();for(let f=0;f<b.length;f++){if(!b[f].length||(b[f].length===CAP&&new Set(b[f]).size===1))continue;for(let t=0;t<b.length;t++){if(!legal(b,f,t,cap))continue;if(!b[t].length&&capAt(cap,t)===CAP){if(empties.has(f)||new Set(b[f]).size===1)continue;empties.add(f);}const n=move(b,f,t,cap),k=key(n);if(seen.has(k))continue;seen.add(k);queue.push({b:n,first:first||[f,t]});if(queue.length>maxNodes*3)return null;}}}return null;}
function generateStyled(level,count,variant=0,style){return style==='classic'?generateClassic(level,count,variant):generate(level,count,variant);}
const api={generateStyled,capAt,targetClassic,generateClassic,solveDeal,lowerBound,curriculum,target,CAP,copy,win,legal,move,generate,validateBoard,validSave,hint};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BaoEngine=api;
})(typeof window!=='undefined'?window:globalThis);
