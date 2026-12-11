
/* Puzzle generator + answer checker. Server-only: answers never reach the browser. */
function hash(s){let x=2166136261;for(const c of s){x^=c.charCodeAt(0);x=Math.imul(x,16777619)}return x>>>0}
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
function shuffle(r,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const NAMES=["Ziggy","Mopsy","Rascal","Pickles","Nacho","Tater","Gizmo","Fritz","Juniper","Kettle","Dumpling","Velvet","Hubcap","Oreo","Lentil","Yam","Quinoa","Biscuit","Waffles","Ernie"];
const PHRASES=["MEET BEHIND DUMPSTER SEVEN","GRAB THE PIZZA","BRING EXTRA RANCH","TAKE ALL THE TATER TOTS","DISTRACT THE LUNCH LADY","RAID THE NUGGET FREEZER","WEAR YOUR TINIEST MASK","TRICK THE JANITOR","START OPERATION GARBAGE GALA","HIDE THE CHEESE IN THE TRUMPET CASE"];
const WHEN=["AT MIDNIGHT","ON FRIDAY","AFTER FOURTH PERIOD","DURING THE FIRE DRILL","BEFORE THE BELL","AT NOON SHARP","WHILE NOBODY LOOKS","WITH EXTRA NAPKINS"];
const ITEMS=["pizza crust","salad bowl","cheese pizza","banana peel","chocolate milk","kale salad","corn dog","pizza box","mystery meat","apple core","burrito","nacho cheese","fruit cup","pepperoni pizza","garden salad","tater tots"];
function pickNames(r,n){const out=[],seen=new Set();for(const nm of shuffle(r,NAMES)){if(!seen.has(nm[0])){seen.add(nm[0]);out.push(nm)}if(out.length===n)break}return out}
function canSneak(noise,guard,costume){return((noise<40&&!guard)||(costume&&noise<65))&&!(guard&&noise>=50)}
function shift(ch,k){return String.fromCharCode((ch.charCodeAt(0)-65+k+26)%26+65)}
function trashScore(item){let s=0;for(const c of item){if("aeiou".includes(c))s+=3;else if(c!==" ")s+=1}if(item.includes("pizza"))s*=2;if(item.includes("salad"))s-=5;return s}
function power(st,ap,sn){return st*3+ap*2-Math.floor(sn/4)}

export function makeLevels(code){
 const R=i=>rng(hash(code.trim().toLowerCase()+"|L"+i));
 const L=[];
 {const r=R(1),p=ri(r,7,19),x=ri(r,1,7),n=ri(r,5,13),t=p*8+x;L.push({pizzas:p,loose:x,raccoons:n,answer:[Math.floor(t/n),t%n]})}
 {const r=R(2);let d;for(let k=0;k<200;k++){const names=pickNames(r,6),noise=names.map(()=>ri(r,10,90)),guard=names.map(()=>r()<.4),costume=names.map(()=>r()<.5);const ok=names.filter((_,i)=>canSneak(noise[i],guard[i],costume[i]));d={names,noise,guard,costume,answer:ok.map(s=>s[0]).join("")};if(ok.length>=2&&ok.length<=4)break}L.push(d)}
 {const r=R(3),ph=PHRASES[ri(r,0,PHRASES.length-1)]+" "+WHEN[ri(r,0,WHEN.length-1)],k=ri(r,2,9);const enc=[...ph].map(c=>c===" "?c:shift(c,k)).reverse().join("");L.push({enc,key:k,answer:ph})}
 {const r=R(4);let d;for(let g=0;g<200;g++){const t=Array.from({length:12},()=>ri(r,20,300));const sums=t.slice(0,10).map((_,i)=>t[i]+t[i+1]+t[i+2]);const m=Math.max(...sums);d={tots:t,answer:sums.indexOf(m)};if(sums.filter(v=>v===m).length===1)break}L.push(d)}
 {const r=R(5);let h;for(let g=0;g<200;g++){h=shuffle(r,ITEMS).slice(0,8);if(h.some(s=>s.includes("pizza"))&&h.some(s=>s.includes("salad")))break}L.push({haul:h,answer:h.reduce((a,s)=>a+trashScore(s),0)})}
 {const r=R(6);let d;for(let g=0;g<200;g++){const names=pickNames(r,5),crew=names.map(n=>[n,ri(r,1,10),ri(r,1,10),ri(r,0,20)]);const pw=crew.map(c=>power(c[1],c[2],c[3]));const m=Math.max(...pw);d={crew,answer:[crew[pw.indexOf(m)][0],m]};if(pw.filter(v=>v===m).length===1)break}L.push(d)}
 return L;
}

export function norm(code){return String(code||"").trim().replace(/\s+/g," ").toLowerCase()}
export function publicLevels(code){return makeLevels(code).map(({answer,...d})=>d)}
export function shown(L,i){const a=L[i].answer;return Array.isArray(a)?a.join(", "):a===""?"NONE":a}
export function check(L,i,raw){
 const d=L[i], s=String(raw||"").slice(0,200), nums=(s.match(/-?\d+/g)||[]).map(Number), letters=s.toUpperCase().replace(/[^A-Z]/g,"");
 switch(i){
  case 0: return nums.length===2&&nums[0]===d.answer[0]&&nums[1]===d.answer[1];
  case 1: return letters===d.answer||(d.answer===""&&letters==="NONE");
  case 2: return s.toUpperCase().replace(/[^A-Z ]/g,"").replace(/\s+/g," ").trim()===d.answer;
  case 3: case 4: return nums.length===1&&nums[0]===d.answer;
  case 5: return letters===d.answer[0].toUpperCase()&&nums.length===1&&nums[0]===d.answer[1];
 }
 return false;
}
export const PTS=[100,150,200,200,250,300];
export const MINUTES=25;
export function avail(lv,i){return Math.max(Math.round(PTS[i]*.25),Math.round(PTS[i]*(lv.hint?.75:1))-15*lv.wrong)}
