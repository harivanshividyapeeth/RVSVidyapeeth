/* ===== RVS Speed Maths: calculation ki speed badhane ki practice =====
   Sawal code se bante hain (koi data file nahi, koi Firebase read nahi).
   Record: 'RVS_ATT::SPEED' (har student ka alag; rvs-sync.js ise baaki history ke saath server par rakhta hai). */
(function(){
 var KEY='RVS_ATT::SPEED',CKEY='RVS_SPEED_CFG';
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function svg(p){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}

 /* ---------- topics ---------- */
 var DIFF=['Easy','Medium','Hard','Challenging','Expert'];
 var T={
  add:{n:'Addition',s:'+',g:0},sub:{n:'Subtraction',s:'−',g:0},mul:{n:'Multiplication',s:'×',g:0},div:{n:'Division',s:'÷',g:0},
  addsub:{n:'Add & Subtract',s:'+ −',g:1,mix:['add','sub']},muldiv:{n:'Multiply & Divide',s:'× ÷',g:1,mix:['mul','div']},mixed:{n:'All Four Mixed',s:'+ − × ÷',g:1,mix:['add','sub','mul','div']},
  sqrt:{n:'Square Root',s:'√x',g:2,max:100},cbrt:{n:'Cube Root',s:'∛x',g:2,max:50},exp:{n:'Squares & Cubes',s:'x²',g:2,max:50},
  f2p:{n:'Fraction to %',s:'½ → %',g:3,mcq:1},p2f:{n:'% to Fraction',s:'% → ½',g:3,mcq:1},pct:{n:'% of a Number',s:'% of',g:3},
  tables:{n:'Tables 1 to 50',s:'7 × 8',g:4,max:50},
  custom:{n:'Custom Mix',s:'Mix',g:5},memory:{n:'Memory Chain',s:'4 → ×3',g:5}
 };
 /* home list: 6 topics; andar uske prakar */
 var FAM=[
  {n:'Add & Subtract',s:'+ −',c:'#fff0c2;color:#6b4300',k:[['addsub','Both'],['add','Add'],['sub','Subtract']]},
  {n:'Multiply & Divide',s:'× ÷',c:'#dff3e5;color:#0f5f35',k:[['muldiv','Both'],['mul','Multiply'],['div','Divide']]},
  {n:'Tables',s:'7×8',c:'#dfeafc;color:#173f7c',k:[['tables','Tables']]},
  {n:'Squares & Roots',s:'√x',c:'#fde6da;color:#7c3412',k:[['exp','Powers'],['sqrt','Square root'],['cbrt','Cube root']]},
  {n:'Percentage',s:'%',c:'#ece5fb;color:#4a2f8a',k:[['pct','% of number'],['f2p','Fraction to %'],['p2f','% to fraction']]},
  {n:'Memory Game',s:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a3 3 0 0 0-5.800-1A3.500 3.500 0 0 0 4 10a3.500 3.500 0 0 0 1.500 6A3.500 3.500 0 0 0 12 18zM12 5a3 3 0 0 1 5.800-1A3.500 3.500 0 0 1 20 10a3.500 3.500 0 0 1-1.500 6A3.500 3.500 0 0 1 12 18z"/></svg>',c:'#fce0ea;color:#8a2450',k:[['memory','']]},
  {n:'Mix Your Own',s:'+ ×',c:'#fff0c2;color:#6b4300',k:[['custom','']],hide:1}
 ];
 function famOf(k){return FAM.filter(function(f){return f.k.some(function(x){return x[0]===k})})[0]||FAM[0]}
 var DAILY=['add','sub','mul','div','sqrt','exp','pct'],CUSTOM=['add','sub','mul','div','sqrt','cbrt','exp','pct'];
 /* level-up ke liye ek sawal ka target time (second), Easy..Expert */
 var TARGET={add:[5,8,12,16,22],sub:[5,8,12,16,24],mul:[6,12,25,40,70],div:[6,12,25,40,70],sqrt:[5,8,12,15,18],exp:[5,10,15,20,25],pct:[8,12,18,25,35],cbrt:[6,10,12,15,18]};

 /* ---------- storage ---------- */
 function jget(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}}
 function load(){var o=jget(KEY,{});o.h=o.h||{};o.best=o.best||{};o.days=o.days||{};o.lv=o.lv||{};return o}
 function save(o){o.ts=Date.now();var k=Object.keys(o.days).sort();while(k.length>120)delete o.days[k.shift()];try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
 function cfgAll(){var c=jget(CKEY,{});c.t=c.t||{};c.pad=c.pad||{};c.day=c.day||{};return c}
 function saveCfg(c){try{localStorage.setItem(CKEY,JSON.stringify(c))}catch(e){}}
 function cfg(k){
  var d={diff:0,mode:'q',n:10,min:1,wrong:'retry',rng:[0],pw:[2],tb:[2,3,4,5,6,7,8,9,10],upto:10,ops:['add','sub','mul','div'],steps:5,sec:5},s=cfgAll().t[k]||{};
  if(DG[k])d.dg=[DG[k][0]];
  for(var x in s)d[x]=s[x];return d;
 }
 /* Digits setting: 'pehli sankhya ke ank - doosri ke ank'. Ek se zyada chun sakte hain */
 var DG_A=['1-1','2-1','2-2','3-1','3-2','3-3'],DG_B=['4-1','4-2','4-3','4-4'];
 var DG={add:['2-2',DG_A,DG_B],sub:['2-2',DG_A,DG_B],addsub:['2-2',DG_A,DG_B],mul:['2-1',DG_A,DG_B],muldiv:['2-1',DG_A,DG_B],mixed:['2-1',DG_A,DG_B],custom:['2-1',DG_A,DG_B],div:['3-1',['2-1','3-1','3-2','4-1','4-2','4-3'],['5-2','5-3','6-2','6-3']]};
 var ARI={add:1,sub:1,mul:1,div:1};
 function digitsOn(k,c){return !!DG[k]&&(k!=='custom'||c.ops.some(function(x){return ARI[x]}))}
 function setCfg(k,o){var c=cfgAll(),v=c.t[k]||{};for(var x in o)v[x]=o[x];c.t[k]=v;saveCfg(c)}

 /* ---------- date (India time) ---------- */
 function dstr(ms){return new Date(ms+19800000).toISOString().slice(0,10)}
 function today(){return dstr(Date.now())}
 function back(n){return dstr(Date.now()-n*864e5)}
 function streak(o){var n=0,i=o.days[today()]?0:1;while(o.days[back(i)]){n++;i++}return n}
 function bestStreak(o){var ks=Object.keys(o.days).sort(),b=0,c=0,p=null;ks.forEach(function(k){var t=Date.parse(k);c=p!=null&&t-p===864e5?c+1:1;p=t;if(c>b)b=c});return Math.max(b,o.bs||0)}

 /* ---------- question maker ---------- */
 function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
 function pick(a){return a[Math.floor(Math.random()*a.length)]}
 function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
 function gcd(a,b){return b?gcd(b,a%b):a}
 function fr(a,b){return '<span class="sm-fr"><i>'+a+'</i><i>'+b+'</i></span>'}
 function pctH(a,b){var n=100*a,w=Math.floor(n/b),r=n%b,g=gcd(r,b);return '<span class="sm-pc">'+(w||!r?w:'')+(r?fr(r/g,b/g):'')+'%</span>'}
 var R2={
  add:[[1,20,1,20],[10,99,10,99],[100,999,10,99],[100,999,100,999],[1000,9999,1000,9999]],
  mul:[[2,10,2,10],[11,30,2,9],[11,30,11,30],[11,99,11,99],[100,999,11,99]],
  div:[[2,10,2,10],[2,12,11,30],[11,25,11,30],[11,50,11,99],[11,99,100,999]]
 };
 var DEN=[[2,4,5,10],[2,3,4,5,8,10,20],[3,6,8,9,12,15,25],[6,7,8,9,11,12,15],[7,9,11,12,14,15,16,18,24,40]];
 var POOL={};
 function fracs(d){
  if(POOL[d])return POOL[d];var o=[];
  DEN[d].forEach(function(b){for(var a=1;a<b;a++)if(gcd(a,b)===1)o.push([a,b])});
  return POOL[d]=o;
 }
 var RTOP={sqrt:[10,20,35,60,100],cbrt:[10,15,20,30,50],exp:[12,20,30,40,50]};
 function rangeNum(c,top){var r=pick(c.rng);return ri(r*10+1,Math.min(r*10+10,top))}
 function dig(n,mul){return mul?(n===1?ri(2,9):ri(Math.pow(10,n-1)+1,Math.pow(10,n)-1)):ri(Math.pow(10,n-1),Math.pow(10,n)-1)}
 function makeDg(op,p,own){
  var m=+p[0],n=+p[2],a,b,x,q,lo,hi;
  if(op==='add'){a=dig(m);b=dig(n);return{op:op,h:a+' + '+b,a:a+b}}
  if(op==='sub'){do{a=dig(m);b=dig(n)}while(a===b);if(a<b){x=a;a=b;b=x}return{op:op,h:a+' − '+b,a:a-b}}
  if(op==='mul'){a=dig(m,1);b=dig(n,1);return{op:op,h:a+' × '+b,a:a*b}}
  if(!own){a=dig(m,1);b=dig(n,1);return{op:op,h:(a*b)+' ÷ '+b,a:a}}   /* mix me: usi size ke guna ka ulta */
  do{b=dig(n,1);lo=Math.max(2,Math.ceil(Math.pow(10,m-1)/b));hi=Math.floor((Math.pow(10,m)-1)/b)}while(hi<lo);
  q=ri(lo,hi);return{op:op,h:(b*q)+' ÷ '+b,a:q};
 }
 function make(op,d,c,dg,own){
  var r,a,b,x,f;
  if(dg&&ARI[op])return makeDg(op,pick(dg),own);
  if(op==='add'){r=R2.add[d];a=ri(r[0],r[1]);b=ri(r[2],r[3]);if(Math.random()<.5){x=a;a=b;b=x}return{op:op,h:a+' + '+b,a:a+b}}
  if(op==='sub'){r=R2.add[d];do{a=ri(r[0],r[1]);b=ri(r[2],r[3])}while(a===b);if(a<b){x=a;a=b;b=x}return{op:op,h:a+' − '+b,a:a-b}}
  if(op==='mul'){r=R2.mul[d];a=ri(r[0],r[1]);b=ri(r[2],r[3]);if(d<2&&Math.random()<.5){x=a;a=b;b=x}return{op:op,h:a+' × '+b,a:a*b}}
  if(op==='div'){r=R2.div[d];a=ri(r[0],r[1]);b=ri(r[2],r[3]);return{op:op,h:(a*b)+' ÷ '+a,a:b}}
  if(op==='sqrt'){a=c?rangeNum(c,100):ri(d?RTOP.sqrt[d-1]/2|0:2,RTOP.sqrt[d]);return{op:op,h:'√'+(a*a),a:a}}
  if(op==='cbrt'){a=c?rangeNum(c,50):ri(d?RTOP.cbrt[d-1]/2|0:2,RTOP.cbrt[d]);return{op:op,h:'∛'+(a*a*a),a:a}}
  if(op==='exp'){x=c?pick(c.pw):(d<3?2:pick([2,3]));a=c?rangeNum(c,50):(x===3?ri(2,d===3?12:20):ri(d?RTOP.exp[d-1]/2|0:2,RTOP.exp[d]));return{op:op,h:a+'<sup>'+x+'</sup>',a:Math.pow(a,x)}}
  if(op==='pct'){f=pick(fracs(d));b=f[1];x=Math.max(1,Math.floor([200,400,800,1000,2000][d]/b));a=b*ri(Math.min(2,x),x);return{op:op,h:pctH(f[0],b)+' of '+a,a:a/b*f[0]}}
  if(op==='tables'){a=pick(c.tb);b=ri(1,c.upto);return{op:op,h:a+' × '+b,a:a*b}}
  if(op==='f2p'||op==='p2f'){
   f=pick(fracs(d));var v=f[0]/f[1],cand=fracs(d).filter(function(q){return q!==f});
   cand.sort(function(p,q){return Math.abs(p[0]/p[1]-v)-Math.abs(q[0]/q[1]-v)});
   var opts=shuffle(shuffle(cand.slice(0,6)).slice(0,3).concat([f])),show=function(q){return op==='f2p'?pctH(q[0],q[1]):fr(q[0],q[1])};
   return{op:op,h:(op==='f2p'?fr(f[0],f[1])+' = ? %':pctH(f[0],f[1])+' = ?'),o:opts.map(show),a:opts.indexOf(f)};
  }
 }
 function poolSize(k,c){
  if(k==='sqrt'||k==='cbrt')return c.rng.length*10;if(k==='exp')return c.rng.length*10*c.pw.length;if(k==='tables')return c.tb.length*c.upto;return 0;
 }
 /* ek round me sawal dobara tabhi aata hai jab us topic ke saare alag sawal khatam ho jayein */
 function maker(k,c,ops){
  var seen={},last='',i=0,order=[];
  return function(){
   var op;
   if(ops){if(!order.length)order=shuffle(ops.slice());op=order.pop()}else op=k;
   var q,tries=0,own=op===k&&(T[k].max);
   do{q=make(op,c.diff,own?c:null,c.dg,op===k);tries++}while((seen[q.h]||q.h===last)&&tries<80);
   if(tries>=80){seen={};if(q.h===last)q=make(op,c.diff,own?c:null,c.dg,op===k)}
   seen[q.h]=1;last=q.h;i++;return q;
  };
 }

 /* ---------- sections ---------- */
 var S={},main=document.querySelector('main');
 ['speed-maths','speed-setup','speed-learn','speed-progress','speed-play'].forEach(function(id){var s=document.createElement('section');s.id=id;s.hidden=true;s.className='sm';main.appendChild(s);S[id]=s});
 function top(to,toN){return '<button type="button" class="back" onclick="show(\''+to+'\')">← '+toN+'</button>'}
 var cur='add',R=null,from='',more=false;

 function week(o){
  var wd=(new Date(Date.now()+19800000).getUTCDay()+6)%7;
  return '<span class="sm-week">'+'MTWTFSS'.split('').map(function(l,i){var on=i<=wd&&o.days[back(wd-i)];return '<i class="'+(on?'on':'')+(i===wd?' now':'')+'">'+l+'</i>'}).join('')+'</span>';
 }
 function hub(){
  var o=load(),d=o.days[today()],s=streak(o);
  S['speed-maths'].innerHTML=top('home','Home')+'<h2 class="sm-t">Speed Maths</h2>'
   +'<div class="sm-hero"><div class="sm-h1"><div><b>'+(d?'Done for today ✔':'Today’s practice')+'</b><small>'+(d?d.c+' of '+d.n+' correct in '+secs(d.t):dayCfg().n+' questions, about 4 min')+'</small></div><button type="button" data-go="dstart">'+(d?'Again':'Start')+'</button></div><div class="sm-h3">'+week(o)+'<em>🔥 '+s+' day'+(s===1?'':'s')+'</em></div></div>'
   +'<div class="sm-list">'+FAM.filter(function(f){return !f.hide}).map(function(f){return '<button type="button" data-t="'+f.k[0][0]+'"><span class="sm-sym" style="background:'+f.c+'">'+f.s+'</span><b>'+esc(f.n)+'</b><svg class="ic ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>'}).join('')+'</div>'
   +'<div class="sm-two"><button type="button" data-go="progress">My progress</button><button type="button" data-t="custom">Mix your own</button></div>';
 }
 function secs(x){x=Math.round(x);return x<60?x+'s':Math.floor(x/60)+':'+String(x%60).padStart(2,'0')}
 function secW(x){return x+' second'+(x===1?'':'s')}
 function seg(name,list,val,multi){
  return '<div class="sm-chips">'+list.map(function(x){var on=multi?val.indexOf(x[0])>-1:val===x[0];return '<button type="button" data-k="'+name+'" data-v="'+x[0]+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'">'+x[1]+'</button>'}).join('')+'</div>';
 }
 function pad(){var p=cfgAll().pad;return{lay:p.lay||'phone',auto:p.auto!==0,snd:p.snd!==0,vib:p.vib!==0}}
 function padBox(){
  var p=pad(),oo=[['1','On'],['0','Off']];
  return '<div data-pad="1"><label>Sound</label>'+seg('snd',oo,p.snd?'1':'0')+'<label>Vibrate on wrong answer</label>'+seg('vib',oo,p.vib?'1':'0')
   +'<label>Number pad</label>'+seg('lay',[['phone','1 2 3 on top'],['calc','7 8 9 on top']],p.lay)+'<label>Check answer</label>'+seg('auto',[['1','Automatic'],['0','With OK button']],p.auto?'1':'0')+'</div>';
 }
 function fmtN(x){return (Math.round(x*10)/10).toFixed(1)}
 function clock(s){s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

 /* ---------- setup (har topic ki settings + progress) ---------- */
 var learnable={sqrt:1,cbrt:1,exp:1,tables:1};
 function bestKey(k,c){
  var x=k+'|'+c.mode+(c.mode==='q'?c.n:c.min);
  if(k==='tables')return x+'|'+c.tb.slice().sort(function(a,b){return a-b}).join('.')+'x'+c.upto;
  if(T[k].max)return x+'|'+c.rng.slice().sort(function(a,b){return a-b}).join('.')+(k==='exp'?'^'+c.pw.slice().sort().join(''):'');
  return x+'|'+(digitsOn(k,c)?c.dg.slice().sort().join('_')+(k==='custom'?'|'+c.diff:''):c.diff)+(k==='custom'?'|'+c.ops.slice().sort().join('.'):'');
 }
 function last(k){var f=jget('RVS_SPEED_LAST',{});return f[famOf(k).n]}
 function few(list,val,n,multi){return list.filter(function(x,i){return i<n||(multi?val.indexOf(x[0])>-1:val===x[0])})}
 function rest(list,shown){return list.filter(function(x){return shown.indexOf(x)<0})}
 function setup(){
  var k=cur,c=cfg(k),t=T[k],F=famOf(k),h,m='',sh,a=[],i,LV=DIFF.map(function(x,j){return[j,x]}),NQ=[10,20,30,40,50,60].map(function(x){return[x,x]});
  h=top('speed-maths','Speed Maths')+'<div class="sm-head"><span class="sm-sym" style="background:'+F.c+'">'+F.s+'</span><h2>'+esc(F.n)+'</h2>'+(learnable[k]?'<button type="button" class="sm-learn" data-go="learn">Learn</button>':'')+'</div><div class="sm-box">';
  if(F.k.length>1)h+=seg('kind',F.k,k).replace('sm-chips','sm-chips sm-eq');
  if(k==='memory'){
   h+='<p class="sm-tip">Numbers come one by one. Keep the running answer in your head, then type the final answer.</p>';
   sh=few(LV,c.diff,3);h+='<label>Level</label>'+seg('diff',sh,c.diff).replace('sm-chips','sm-chips sm-eq')+'<label>Steps</label>'+seg('steps',[[5,'5'],[8,'8'],[10,'10'],[15,'15']],c.steps).replace('sm-chips','sm-chips sm-eq');
   m+='<label>Harder levels</label>'+seg('diff',rest(LV,sh),c.diff)+'<label>Seconds for each step</label>'+seg('sec',[[5,'5'],[4,'4'],[3,'3'],[2,'2']],c.sec);
  }else{
   if(k==='custom')h+='<label>Choose what to practise</label>'+seg('ops',CUSTOM.map(function(x){return[x,esc(T[x].n)]}),c.ops,1);
   if(k==='exp')h+='<label>Power</label>'+seg('pw',[[2,'x²'],[3,'x³'],[4,'x⁴']],c.pw,1).replace('sm-chips','sm-chips sm-eq');
   if(k==='tables'){
    var G=[[2,10],[11,20],[21,30],[31,40],[41,50]].map(function(g){return[g[0],g[0]+'–'+g[1],g[1]]}),on=[];
    G.forEach(function(g){for(var j=g[0],y=true;j<=g[2];j++)if(c.tb.indexOf(j)<0)y=false;if(y)on.push(g[0])});
    sh=few(G,on,3,1);h+='<label>Which tables</label>'+seg('grp',sh,on,1).replace('sm-chips','sm-chips sm-eq');
    if(!on.length||c.tb.length!==on.length*10-(on.indexOf(2)>-1?1:0))h+='<small class="sm-sub">'+(c.tb.length?'Chosen: '+c.tb.slice().sort(function(p,q){return p-q}).join(', '):'No table chosen')+'</small>';
    for(i=1;i<=50;i++)a.push([i,i]);
    var rg=rest(G,sh);m+=(rg.length?'<label>More tables</label>'+seg('grp',rg,on,1):'')+'<label>Pick single tables <button type="button" class="sm-clr" data-clr="1">Clear all</button></label>'+seg('tb',a,c.tb,1).replace('sm-chips','sm-chips sm-nums')+'<label>Multiply up to</label>'+seg('upto',[[10,'10'],[15,'15'],[20,'20']],c.upto);
   }else if(t.max){
    for(i=0;i<t.max/10;i++)a.push([i,(i*10+1)+'–'+(i*10+10)]);
    sh=few(a,c.rng,3,1);h+='<label>Numbers</label>'+seg('rng',sh,c.rng,1).replace('sm-chips','sm-chips sm-eq');m+='<label>Bigger numbers</label>'+seg('rng',rest(a,sh),c.rng,1);
   }else if(digitsOn(k,c)){
    var sg=k==='div'?'÷':k==='sub'?'−':k==='add'||k==='addsub'?'+':'×',dl=function(x){return[x,x[0]+' '+sg+' '+x[2]]},dm=DG[k][1].map(dl),db=DG[k][2].map(dl),vis=db.filter(function(x){return c.dg.indexOf(x[0])>-1});
    h+='<label>Digits (choose one or more)</label>'+seg('dg',dm.concat(vis),c.dg,1).replace('sm-chips','sm-chips sm-dg')+'<small class="sm-sub">Example: '+(k==='custom'?makeDg('mul',c.dg[0]):makeDg(k==='addsub'?'add':k==='muldiv'||k==='mixed'?'mul':k,c.dg[0],k==='div')).h+'</small>';
    m+='<label>Bigger numbers</label>'+seg('dg',rest(db,vis),c.dg,1).replace('sm-chips','sm-chips sm-dg');
    if(k==='custom'&&c.ops.some(function(x){return !ARI[x]}))m+='<label>Level for roots, powers and %</label>'+seg('diff',LV,c.diff);
   }else{sh=few(LV,c.diff,3);h+='<label>Level</label>'+seg('diff',sh,c.diff).replace('sm-chips','sm-chips sm-eq');if(rest(LV,sh).length)m+='<label>Harder levels</label>'+seg('diff',rest(LV,sh),c.diff)}
   if(c.mode==='q'){if(t.max)NQ.push([0,'All '+poolSize(k,c)]);sh=few(NQ,c.n,3);h+='<label>Questions</label>'+seg('n',sh,c.n).replace('sm-chips','sm-chips sm-eq');m+='<label>More questions</label>'+seg('n',rest(NQ,sh),c.n)}
   else h+='<label>Minutes</label>'+seg('min',[1,2,3,4,5,6,7,8,9,10].map(function(x){return[x,x]}),c.min).replace('sm-chips','sm-chips sm-nums');
   m+='<label>Play by</label>'+seg('mode',[['q','Questions'],['t','Time']],c.mode)+'<label>If the answer is wrong</label>'+seg('wrong',[['retry','Try again'],['next','Show answer, move on']],c.wrong);
  }
  h+='</div><button type="button" class="sm-more" data-go="more" aria-expanded="'+more+'">'+(more?'Hide options':'More options')+'</button>'+(more?'<div class="sm-box">'+m+padBox()+'</div>':'')+'<button type="button" class="sm-go" data-go="start">Start</button>';
  S['speed-setup'].innerHTML=h;
 }

 /* ---------- learn ---------- */
 var L={r:0,p:2,t:2};
 function learn(){
  var k=cur,t=T[k],h=top('speed-setup','Back')+'<h2 class="sm-t">'+esc(t.n)+'</h2>',rows='',i,a=[];
  if(k==='tables'){for(i=1;i<=50;i++)a.push([i,i]);h+='<div class="sm-box"><label>Choose a table</label>'+seg('Lt',a,L.t).replace('sm-chips','sm-chips sm-nums')+'</div>';for(i=1;i<=20;i++)rows+=row(L.t+' × '+i,L.t*i)}
  else{
   if(L.r*10>=t.max)L.r=0;
   for(i=0;i<t.max/10;i++)a.push([i,(i*10+1)+'–'+(i*10+10)]);
   h+='<div class="sm-box">'+(k==='exp'?'<label>Power</label>'+seg('Lp',[[2,'x²'],[3,'x³'],[4,'x⁴']],L.p):'')+'<label>Numbers</label>'+seg('Lr',a,L.r)+'</div>';
   for(i=L.r*10+1;i<=L.r*10+10;i++)rows+=k==='sqrt'?row('√'+i*i,i):k==='cbrt'?row('∛'+i*i*i,i):row(i+'<sup>'+L.p+'</sup>',Math.pow(i,L.p));
  }
  function row(q,v){return '<div><span>'+q+'</span><b>'+v+'</b></div>'}
  S['speed-learn'].innerHTML=h+'<div class="sm-box sm-rows">'+rows+'</div><button type="button" class="sm-go" data-go="practise">Practise this</button>';
 }

 /* ---------- daily workout ---------- */
 function dayCfg(){var d=cfgAll().day;return{n:d.n||12,ops:d.ops&&d.ops.length?d.ops:DAILY.slice()}}
 function lv(o,k){return o.lv[k]||1}
 function progressPage(){
  var o=load(),c=dayCfg(),wd=(new Date(Date.now()+19800000).getUTCDay()+6)%7,cells='',count=0,rows='';
  for(var r=0;r<7;r++){cells+='<b>'+['M','','W','','F','','S'][r]+'</b>';for(var w=11;w>=0;w--){var off=w*7+wd-r;if(off<0){cells+='<i class="f"></i>';continue}var on=o.days[back(off)];if(on)count++;cells+='<i class="'+(on?'on'+(on.c/on.n>=.9?' hi':''):'')+(off===0?' now':'')+'"></i>'}}
  Object.keys(T).forEach(function(k){var h=(o.h[k]||[]).filter(function(x){return x.t!=null});if(!h.length||k==='memory')return;var C=0,N=0,t=0;h.forEach(function(x){C+=x.c;N+=x.n;t+=x.t});rows+='<div><span>'+esc(T[k].n)+'<small>'+h.length+' round'+(h.length>1?'s':'')+'</small></span><b>'+Math.round(C/N*100)+'% <em>'+fmtN(t/N)+'s each</em></b></div>'});
  S['speed-progress'].innerHTML=top('speed-maths','Speed Maths')+'<h2 class="sm-t">My progress</h2>'
   +'<div class="sm-box sm-stats"><span><b>'+streak(o)+'</b><small>Day streak</small></span><span><b>'+bestStreak(o)+'</b><small>Best streak</small></span><span><b>'+count+'</b><small>Days in 12 weeks</small></span></div>'
   +'<h3 class="sm-gh">Last 12 weeks</h3><div class="sm-box sm-cal">'+cells+'</div>'
   +(rows?'<h3 class="sm-gh">Topics</h3><div class="sm-box sm-rows sm-pr">'+rows+'</div>':'')
   +'<h3 class="sm-gh">Daily practice levels</h3><div class="sm-box">'+DAILY.map(function(k){var v=lv(o,k);return '<div class="sm-lv"><span>'+esc(T[k].n)+'</span><i><u style="width:'+v*10+'%"></u></i><b>Level '+v+'</b></div>'}).join('')+'</div>'
   +'<h3 class="sm-gh">Daily practice settings</h3><div class="sm-box"><label>Questions per day</label>'+seg('dn',[[8,'8'],[12,'12'],[16,'16']],c.n).replace('sm-chips','sm-chips sm-eq')+'<label>Topics</label>'+seg('dops',DAILY.map(function(x){return[x,esc(T[x].n)]}),c.ops,1)+'</div>';
 }
 function startDaily(){
  var o=load(),c=dayCfg(),qs=[],seen={},list=[];
  while(list.length<c.n)list=list.concat(shuffle(c.ops.slice()));
  list.length=c.n;
  list.forEach(function(op){var q,i=0;do{q=make(op,Math.ceil(lv(o,op)/2)-1,null)}while(seen[q.h]&&++i<50);seen[q.h]=1;qs.push(q)});
  begin({k:'daily',title:'Daily practice',bk:'daily'+c.n+c.ops.slice().sort().join('.'),qs:qs,total:qs.length,wrong:'retry',date:today(),first:!o.days[today()]});
 }

 /* ---------- play ---------- */
 var ac=null;
 /* halki ghanti jaisi awaaz; volume kam, koi file download nahi */
 function note(f,at,len,vol,type){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+len);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+len+.02)}
 function sound(k){
  if(!pad().snd)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
   if(k==='ok'){note(784,0,.16,.07);note(1175,.06,.2,.055)}
   else if(k==='no'){note(262,0,.17,.08,'triangle');note(208,.09,.22,.07,'triangle')}
   else if(k==='end'){note(523,0,.25,.06);note(659,.11,.25,.06);note(784,.22,.28,.06);note(1047,.33,.5,.06)}
  }catch(e){}
 }
 function feedback(ok){sound(ok?'ok':'no');if(!ok&&pad().vib)try{navigator.vibrate&&navigator.vibrate(150)}catch(e){}}
 function now(){return performance.now()}
 function stop(){if(R){clearInterval(R.iv);clearTimeout(R.to);R=null}document.body.classList.remove('sm-live')}
 function later(fn,ms){var me=R;clearTimeout(R.to);R.fn=fn;R.due=now()+ms;R.to=setTimeout(function(){if(R===me){R.fn=null;fn()}},ms)}
 /* ---------- pause: khel ke beech back / Pause button / app badalne par ---------- */
 function live(){return !!R&&R.st!=='end'&&!R.leave}
 function pause(){
  if(!live()||R.paused)return;
  if(R.iv)tock();if(!live())return;
  R.paused=true;R.hold=true;clearTimeout(R.to);R.left=R.fn?Math.max(0,R.due-now()):0;
  var s=S['speed-play'].querySelector('.sm-stage');s.classList.add('pz');
  s.insertAdjacentHTML('beforeend','<div class="sm-pz" role="dialog" aria-modal="true" aria-label="Paused"><div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg><h2>Paused</h2><p>Your time has stopped.</p><button type="button" class="sm-go" data-go="resume">Continue</button><button type="button" class="sm-quit" data-go="exit">Exit</button><small>If you exit, this round will not be saved.</small></div></div>');
  var c=s.querySelector('[data-go=resume]');if(c)try{c.focus({preventScroll:true})}catch(e){}
 }
 function resume(){
  if(!R||!R.paused)return;
  var s=S['speed-play'].querySelector('.sm-stage'),p=s.querySelector('.sm-pz');if(p)p.remove();s.classList.remove('pz');
  R.paused=false;R.hold=false;R.last=now();if(R.fn)later(R.fn,R.left);
 }
 /* index.html ka pehla popstate listener ise bulata hai (js/05-core.js se pehle), true = back ko yahin rok do */
 window.rvsSpeedBack=function(e){
  if(!live()||(e.state&&e.state.rvsScreen==='speed-play'))return false;
  history.pushState({rvsScreen:'speed-play'},'',location.href);pause();return true;
 };
 function begin(x){
  stop();R=x;R.i=0;R.log=[];R.val='';R.el=0;R.st='ready';
  if(S['speed-play'].hidden){from='';for(var id in S)if(!S[id].hidden)from=id;show('speed-play')}   /* dobara khelne par history me nayi entry nahi */
  document.body.classList.add('sm-live');stage();
  var n=3,tick=function(){var b=S['speed-play'].querySelector('.sm-count b');if(!b)return;if(n===0)return go();b.textContent=n;b.parentNode.classList.remove('run');void b.offsetWidth;b.parentNode.classList.add('run');n--;later(tick,800)};
  tick();
 }
 function go(){if(!R||R.st!=='ready'||R.paused)return;clearTimeout(R.to);R.fn=null;R.last=now();R.iv=setInterval(tock,200);if(R.k==='memory'){R.st='chain';chainStep()}else{R.st='play';next()}}
 function tock(){
  if(!R)return;var t=now();if(!R.hold)R.el+=(t-R.last)/1000;R.last=t;
  var e=S['speed-play'].querySelector('.sm-clock');if(e)e.textContent=clock(R.limit?Math.max(0,R.limit-R.el):Math.floor(R.el));
  if(R.limit&&R.el>=R.limit&&R.st!=='end')finish();
 }
 document.addEventListener('visibilitychange',function(){if(!R)return;if(document.hidden)pause()});
 function keys(){
  var p=pad(),k=p.lay==='calc'?[7,8,9,4,5,6,1,2,3]:[1,2,3,4,5,6,7,8,9];
  return '<div class="sm-keys">'+k.map(function(x){return '<button type="button" data-d="'+x+'">'+x+'</button>'}).join('')+(p.auto?'<span></span>':'<button type="button" class="ok" data-d="ok">OK</button>')+'<button type="button" data-d="0">0</button><button type="button" class="del" data-d="del" aria-label="Delete">⌫</button></div>';
 }
 function stage(){
  S['speed-play'].innerHTML='<div class="sm-stage"><div class="sm-bar"><button type="button" class="back" data-go="pause">❚❚ Pause</button><b class="sm-pos">'+esc(R.title)+'</b><span class="sm-clock">'+clock(R.limit||0)+'</span></div><div class="sm-line"><i></i></div><div class="sm-mid" data-go="skip"><div class="sm-count"><b>3</b></div><p>Get ready</p><small>Tap to start now</small></div></div>';
 }
 function pos(){var e=S['speed-play'].querySelector('.sm-pos'),l=S['speed-play'].querySelector('.sm-line i');if(e)e.textContent=(R.i+1)+(R.total?' / '+R.total:'');if(l)l.style.width=(R.total?R.i/R.total*100:0)+'%'}
 function next(){
  if(R.total&&R.i>=R.total)return finish();
  R.q=R.qs?R.qs[R.i]:R.gen();R.val='';R.bad=null;R.lock=false;R.t0=R.el+(now()-R.last)/1000;pos();
  var st=S['speed-play'].querySelector('.sm-stage'),old=st.querySelector('.sm-mid'),ks=st.querySelector('.sm-keys'),m=document.createElement('div');m.className='sm-mid';
  m.innerHTML='<div class="sm-q">'+R.q.h+'</div>'+(R.q.o?'<div class="sm-opts">'+R.q.o.map(function(x,i){return '<button type="button" data-o="'+i+'">'+x+'</button>'}).join('')+'</div>':'<div class="sm-a" aria-live="polite"></div>');
  st.replaceChild(m,old);
  if(!R.q.o&&!ks)st.insertAdjacentHTML('beforeend',keys());if(R.q.o&&ks)ks.remove();
 }
 function paint(c){var a=S['speed-play'].querySelector('.sm-a');if(a){a.textContent=R.val;a.className='sm-a'+(c?' '+c:'')}}
 function type(d){
  if(!R||R.paused||R.lock||(R.st!=='play'&&R.st!=='final')||R.q.o)return;
  if(d==='del'){R.val=R.val.slice(0,-1);return paint()}
  if(d==='ok'){if(R.val)check();return}
  if(R.val==='0')R.val='';if(R.val.length>=9)return;
  R.val+=d;paint();
  if(pad().auto&&R.val.length>=String(R.q.a).length)check();
 }
 function check(){var v=+R.val;if(R.st==='final')return endChain(v);judge(v===R.q.a,R.val,null)}
 function judge(ok,given,btn){
  R.lock=true;feedback(ok);
  if(!ok&&!R.bad)R.bad=given;
  if(ok||R.wrong==='next'){
   var t=R.el+(now()-R.last)/1000-R.t0;
   R.log.push({q:R.q,ok:ok&&!R.bad,bad:R.bad,t:t});R.i++;
   if(ok){if(btn)btn.classList.add('good');else paint('good');later(next,btn?260:130)}
   else{
    if(btn){btn.classList.add('bad');var g=S['speed-play'].querySelector('[data-o="'+R.q.a+'"]');if(g)g.classList.add('good')}
    else{paint('bad');S['speed-play'].querySelector('.sm-a').insertAdjacentHTML('afterend','<div class="sm-right">Correct answer: <b>'+R.q.a+'</b></div>')}
    later(next,1100);
   }
  }else if(btn){btn.classList.add('bad');btn.disabled=true;later(function(){R.lock=false},250)}
  else{paint('bad');later(function(){R.val='';R.lock=false;paint('err')},420)}
 }

 /* ---------- memory chain ---------- */
 function chain(d,steps){
  var hi=[30,60,120,300,900][d],am=[9,15,25,60,150][d],mm=[3,5,9,12,15][d],v=ri(2,9),out=[{t:String(v),v:v}],lastOp='';
  for(var i=1;i<steps;i++){
   var c=[],ds=[],x;
   for(x=2;x<=mm;x++)if(v%x===0&&v/x>=1)ds.push(x);
   if(ds.length&&lastOp!=='×')c.push('÷','÷');if(v*2<=hi&&lastOp!=='÷')c.push('×','×');if(v>2)c.push('−');if(v<hi)c.push('+');
   var op=pick(c);
   if(op==='÷'){x=pick(ds);v/=x}else if(op==='×'){x=ri(2,Math.min(mm,Math.floor(hi/v)));v*=x}else if(op==='−'){x=ri(1,Math.min(am,v-1));v-=x}else{x=ri(1,Math.min(am,hi-v));v+=x}
   lastOp=op;out.push({t:op+x,v:v});
  }
  return out;
 }
 function chainStep(){
  var c=R.chain;
  if(R.i>=c.length){R.st='final';R.q={a:c[c.length-1].v,h:''};R.val='';R.lock=false;
   var st=S['speed-play'].querySelector('.sm-stage'),m=document.createElement('div');m.className='sm-mid';m.innerHTML='<div class="sm-q sm-ask">What is the final answer?</div><div class="sm-a" aria-live="polite"></div>';st.replaceChild(m,st.querySelector('.sm-mid'));st.insertAdjacentHTML('beforeend',keys());
   S['speed-play'].querySelector('.sm-line i').style.width='100%';return}
  pos();
  var mid=S['speed-play'].querySelector('.sm-mid');mid.removeAttribute('data-go');
  mid.innerHTML='<div class="sm-count run" style="--d:'+R.sec+'s"><b>'+c[R.i].t+'</b></div><p>'+(R.i?'Apply in your head':'Remember this number')+'</p>';
  R.i++;later(chainStep,R.sec*1000);
 }
 function endChain(v){
 var c=R.chain,ok=v===R.q.a,o=load();feedback(ok);R.st='end';clearInterval(R.iv);
  o.h.memory=[{ts:Date.now(),c:ok?1:0,n:c.length,d:R.diff}].concat(o.h.memory||[]).slice(0,20);save(o);
  document.body.classList.remove('sm-live');
  S['speed-play'].innerHTML='<div class="sm-card"><h2 class="sm-big '+(ok?'g':'r')+'">'+(ok?'Correct! 🎉':'Not this time')+'</h2><p class="sm-msg '+(ok?'up':'')+'">'+(ok?'You kept all '+c.length+' steps in your head.':'You typed '+v+'. The answer is '+R.q.a+'.')+'</p>'+btns(0)+'</div>'
   +'<h3 class="sm-gh">Step by step</h3><div class="sm-box sm-rows">'+c.map(function(x,i){return '<div><span>'+(i?x.t:'Start with '+x.t)+'</span><b>'+x.v+'</b></div>'}).join('')+'</div>';
  window.scrollTo(0,0);
 }
 function btns(n){return '<div class="sm-btns">'+(n?'<button type="button" class="y" data-go="mist">See '+n+' mistake'+(n>1?'s':'')+'</button>':'')+'<button type="button" data-go="again">Play again</button></div><button type="button" class="sm-more" data-go="done">'+(R.k==='daily'?'Back to Speed Maths':'Change settings')+'</button>'}

 /* ---------- result ---------- */
 /* last 5 result ka line graph; aakhri (abhi wala) point animate hota hai */
 function graph(list,byTime){
  var v=list.map(function(x){return byTime?x.c:Math.round(x.t)}),n=v.length,hi=Math.max.apply(null,v),lo=Math.min.apply(null,v),better=byTime?v[n-1]>=v[n-2]:v[n-1]<=v[n-2],col=better?'#1b7a45':'#c27c00';
  var X=function(i){return n===1?156:30+i*(252/(n-1))},Y=function(z){return hi===lo?84:118-(z-lo)/(hi-lo)*66},lb=function(z){return byTime?z:secs(z)};
  var P=v.map(function(z,i){return[X(i).toFixed(1),Y(z).toFixed(1)]}),a=P[n-2],b=P[n-1];
  return '<svg class="sm-gr" viewBox="0 0 312 180" role="img" aria-label="Last '+n+' results: '+v.map(lb).join(', ')+'"><line x1="14" x2="298" y1="140" y2="140" class="ax"/>'
   +(n>2?'<polyline class="ln" points="'+P.slice(0,-1).map(function(p){return p.join(',')}).join(' ')+'"/>':'')+'<line class="ln nw" pathLength="1" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'"/>'
   +P.slice(0,-1).map(function(p){return '<circle class="pt" cx="'+p[0]+'" cy="'+p[1]+'" r="6"/>'}).join('')
   +'<circle class="pu" cx="'+b[0]+'" cy="'+b[1]+'" r="8" fill="'+col+'"/><circle class="pn" cx="'+b[0]+'" cy="'+b[1]+'" r="9" fill="'+col+'"/>'
   +P.map(function(p,i){var z=i===n-1;return '<text x="'+p[0]+'" y="'+(p[1]-(z?18:14))+'" class="'+(z?'tn':'tv')+'">'+lb(v[i])+'</text><text x="'+p[0]+'" y="159" class="ts">'+list[i].c+'/'+list[i].n+'</text>'}).join('')
   +'<text x="'+b[0]+'" y="175" class="tw" fill="'+col+'">Now</text></svg>';
 }
 function finish(){
  if(!R||R.st==='end')return;
  clearInterval(R.iv);clearTimeout(R.to);R.st='end';
  var log=R.log,n=log.length,c=log.filter(function(x){return x.ok}).length,t=R.limit?R.limit:R.el,miss=log.filter(function(x){return !x.ok}),extra='',o=load(),last=null,L5=[],msg='',up=false;
  document.body.classList.remove('sm-live');sound('end');
  if(n&&R.k==='daily'&&R.first&&!o.days[R.date]){
   o.days[R.date]={c:c,n:n,t:Math.round(t)};o.bs=bestStreak(o);
   var by={},ups=[];log.forEach(function(x){(by[x.q.op]=by[x.q.op]||[]).push(x)});
   Object.keys(by).forEach(function(k){var a=by[k],r=a.filter(function(x){return x.ok}).length,avg=a.reduce(function(s,x){return s+x.t},0)/a.length,l=lv(o,k),tg=TARGET[k][Math.ceil(l/2)-1];
    if(r===a.length&&avg<=tg&&l<10){o.lv[k]=l+1;ups.push(T[k].n)}else if(r/a.length<.5&&l>1)o.lv[k]=l-1});
   extra='<p class="sm-sub2">🔥 '+streak(o)+' day streak'+(ups.length?'. Level up: '+esc(ups.join(', ')):'')+'</p>';
  }
  if(n&&!R.nosave){
   var all=o.h[R.k]||[];last=all.filter(function(x){return x.b===R.bk});
   var rec={ts:Date.now(),c:c,n:n,t:Math.round(t*10)/10,b:R.bk};
   o.h[R.k]=[rec].concat(all).slice(0,30);L5=[rec].concat(last).slice(0,5).reverse();last=last[0];
   save(o);
   if(last){
    var d=R.limit?c-last.c:Math.round(last.t)-Math.round(t);up=d>=0;
    msg=R.limit?(d>0?d+' more correct than last time':d<0?-d+' fewer correct than last time':'Same score as last time'):(d>0?secW(d)+' faster than last time':d<0?secW(-d)+' slower than last time':'Same time as last time');
   }
  }
  R.miss=miss.map(function(x){return x.q});
  S['speed-play'].innerHTML='<div class="sm-card">'+(n?'<div class="sm-sc"><span><b class="g">'+c+'</b>Correct</span><span><b class="r">'+(n-c)+'</b>Wrong</span><span><b>'+secs(t)+'</b>Time</span></div>':'<h2 class="sm-big">Time up</h2><p class="sm-msg">No question was answered this time.</p>')
   +extra+(L5.length>1?'<h3>Your last '+L5.length+' results</h3>'+graph(L5,!!R.limit)+'<p class="sm-msg '+(up?'up':'')+'">'+msg+'</p>':n&&!R.nosave?'<p class="sm-msg">First result saved. Play again to see your progress.</p>':n?'<p class="sm-msg up">'+(c===n?'All mistakes fixed. Well done!':'Keep practising these.')+'</p>':'')
   +btns(miss.length)+'</div>'
   +(miss.length?'<div class="sm-mist" hidden><h3 class="sm-gh">Your mistakes</h3>'+miss.map(function(x){var q=x.q,A=q.o?q.o[q.a]:q.a,w=q.o?q.o[x.bad]:esc(x.bad),h=q.h.replace(/ = \?( %)?$/,'');return '<div class="sm-mk"><b>'+h+' = <em>'+A+'</em></b><small>'+(q.o?'You chose ':'You typed ')+w+'</small></div>'}).join('')+'<button type="button" class="sm-go" data-go="miss">Practise these</button></div>':'');
  window.scrollTo(0,0);
 }
 function startTopic(){
  var k=cur,c=cfg(k);
  if(k==='memory')return begin({k:k,title:T[k].n,chain:chain(c.diff,c.steps),sec:c.sec,total:c.steps,diff:c.diff});
  var x={k:k,title:k==='custom'?'Mix':T[k].n,wrong:c.wrong,bk:bestKey(k,c),gen:maker(k,c,k==='custom'?c.ops:T[k].mix)};
  if(c.mode==='t')x.limit=c.min*60;else x.total=c.n||poolSize(k,c)||10;
  begin(x);
 }

 /* ---------- taps ---------- */
 function val(v){return v!==''&&!isNaN(v)?+v:v}
 function keep(el,fn){var y=window.scrollY;fn();window.scrollTo(0,y)}
 main.addEventListener('click',function(e){
  var sec=e.target.closest('section.sm');if(!sec)return;
  var b=e.target.closest('button,[data-go]');if(!b)return;var d=b.dataset;
  if(d.o!=null){if(R&&R.st==='play'&&!R.paused&&!R.lock&&!b.disabled)judge(+d.o===R.q.a,+d.o+'',b);return}
  if(d.t){cur=last(d.t)||d.t;more=false;show('speed-setup');return}
  if(d.clr){setCfg('tables',{tb:[]});return keep(sec,setup)}
  if(d.k){
   var v=val(d.v),c,a,i;
   if(d.k==='Lt'||d.k==='Lr'||d.k==='Lp'){L[d.k==='Lt'?'t':d.k==='Lr'?'r':'p']=v;return keep(sec,learn)}
   if(b.closest('[data-pad]')){c=cfgAll();c.pad[d.k]=v;saveCfg(c);if(d.k==='snd'&&v)sound('ok');if(d.k==='vib'&&v)try{navigator.vibrate&&navigator.vibrate(150)}catch(x){}return keep(sec,setup)}
   if(d.k==='kind'){cur=v;try{var lf=jget('RVS_SPEED_LAST',{});lf[famOf(v).n]=v;localStorage.setItem('RVS_SPEED_LAST',JSON.stringify(lf))}catch(x){}return keep(sec,setup)}
   if(d.k==='grp'){a=cfg('tables').tb.slice();var g1=v===2?10:v+9,full=true,z;for(z=v;z<=g1;z++)if(a.indexOf(z)<0)full=false;a=a.filter(function(x){return x<v||x>g1});if(!full)for(z=v;z<=g1;z++)a.push(z);setCfg('tables',{tb:a});return keep(sec,setup)}
   if(d.k==='dn'||d.k==='dops'){c=cfgAll();if(d.k==='dn')c.day.n=v;else{a=dayCfg().ops.slice();i=a.indexOf(v);if(i<0)a.push(v);else if(a.length>1)a.splice(i,1);c.day.ops=a}saveCfg(c);return keep(sec,progressPage)}
   var o={};c=cfg(cur);
   if(Array.isArray(c[d.k])){a=c[d.k].slice();i=a.indexOf(v);if(i<0)a.push(v);else if(a.length>1||d.k==='tb')a.splice(i,1);o[d.k]=a}else o[d.k]=v;
   setCfg(cur,o);return keep(sec,setup);
  }
  var g=d.go;if(!g)return;
  if(g==='progress')show('speed-progress');
  else if(g==='more'){more=!more;keep(sec,setup)}
  else if(g==='mist'){var ms=sec.querySelector('.sm-mist');ms.hidden=false;ms.scrollIntoView({behavior:'smooth',block:'start'})}
  else if(g==='learn'){var q=cfg(cur);L.r=q.rng[0]||0;L.p=q.pw[0]||2;L.t=q.tb[0]||2;show('speed-learn')}
  else if(g==='practise'){if(cur==='tables')setCfg(cur,{tb:[L.t]});else setCfg(cur,cur==='exp'?{rng:[L.r],pw:[L.p]}:{rng:[L.r]});startTopic()}
  else if(g==='start'){if(cur==='tables'&&!cfg(cur).tb.length){if(window.rvsToast)rvsToast('Please choose at least one table.');return}startTopic()}
  else if(g==='dstart')startDaily();
  else if(g==='skip')go();
  else if(g==='pause')pause();
  else if(g==='resume')resume();
  else if(g==='again'){if(R&&R.k==='daily')startDaily();else startTopic()}
  else if(g==='miss'){var m=shuffle(R.miss.slice()),t=R.title;begin({k:R.k,title:t,qs:m,total:m.length,wrong:'retry',nosave:true,date:R.date,first:false})}
  else if(g==='done'||g==='exit'){var to=R&&R.k==='daily'?'speed-maths':'speed-setup';if(R)R.leave=true;if(from===to)history.back();else if(from==='speed-learn'&&to==='speed-setup')history.go(-2);else show(to)}
 });
 /* number keys: pointerdown par turant chalte hain (tez typing ke liye) */
 S['speed-play'].addEventListener('pointerdown',function(e){var b=e.target.closest('[data-d]');if(!b)return;e.preventDefault();type(b.dataset.d)});
 document.addEventListener('keydown',function(e){
  if(!R||R.paused||S['speed-play'].hidden||e.ctrlKey||e.metaKey||e.altKey)return;
  if(R.st==='ready'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return go()}
  if(R.st!=='play'&&R.st!=='final')return;
  if(/^[0-9]$/.test(e.key)){e.preventDefault();type(e.key)}else if(e.key==='Backspace'){e.preventDefault();type('del')}else if(e.key==='Enter'){e.preventDefault();type('ok')}
 });
 var _rs=renderScreen;renderScreen=function(id){
  if(id!=='speed-play'&&R)stop();
  _rs(id);
  if(id==='speed-maths')hub();else if(id==='speed-setup')setup();else if(id==='speed-progress')progressPage();else if(id==='speed-learn')learn();
  else if(id==='speed-play'&&!R)S['speed-play'].innerHTML='<div class="sm-card"><h2 class="sm-big">This round has ended</h2><div class="sm-btns"><button type="button" onclick="show(\'speed-maths\')">Choose a topic</button></div></div>';
 };

 /* ---------- styles ---------- */
 var st=document.createElement('style');st.id='rvs-speed-css';st.textContent=''
 +'.sm{max-width:560px;margin:0 auto}.sm h2{margin:0;color:var(--navy);font-size:22px}body.dark .sm h2,body.dark .sm-gh{color:#f5d27a}.sm-t{margin:2px 2px 14px!important}.sm button{font-family:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.sm .ic{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
 +'.sm-gh{margin:22px 2px 9px;font-size:16px;color:var(--navy)}'
 +'.sm-hero{background:#f5c542;color:#14213d;border-radius:20px;padding:16px;margin-bottom:14px}.sm-h1{display:flex;align-items:center;gap:12px}.sm-h1>div{flex:1}.sm-h1 b{display:block;font-size:19px}.sm-h1 small{display:block;font-size:13.5px;color:#4a3500;margin-top:3px}.sm-h1 button{border:0;border-radius:13px;background:#14213d;color:#fff;font-weight:800;font-size:16px;padding:14px 24px}.sm-h1 button:active{transform:scale(.96)}'
 +'.sm-h3{display:flex;align-items:center;justify-content:space-between;margin-top:14px}.sm-h3 em{font-style:normal;font-weight:800;font-size:14px}.sm-week{display:flex;gap:6px}.sm-week i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;background:#ffe49a;color:#5a4200}.sm-week i.on{background:#14213d;color:#f5d27a}.sm-week i.now{box-shadow:0 0 0 2px #14213d}'
 +'.sm-list{background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden}.sm-list button{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);padding:13px 14px}.sm-list button:last-child{border-bottom:0}.sm-list button:active{background:var(--bg)}.sm-list b{flex:1;font-size:17px;font-weight:700}.sm-list .ar{color:var(--muted);width:20px;height:20px}'
 +'.sm-sym{display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:14px;font-weight:800;font-size:17px;white-space:nowrap}'
 +'.sm-two{display:flex;gap:10px;margin-top:12px}.sm-two button{flex:1;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:14px;padding:14px 6px;font-weight:700;font-size:15px}'
 +'.sm-head{display:flex;align-items:center;gap:12px;margin:2px 0 14px}.sm-head h2{flex:1}.sm-learn{border:0;background:#fff0c2;color:#6b4300;border-radius:12px;padding:11px 16px;font-weight:800;font-size:15px}'
 +'.sm-tip{margin:0;line-height:1.55;font-size:15px}.sm-box{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;margin-bottom:12px}.sm-box label{display:block;font-weight:700;font-size:14px;margin:18px 0 9px}.sm-box>label:first-child{margin-top:0}.sm-sub{display:block;color:var(--muted);font-size:13px;line-height:1.5;margin-top:9px}.sm-clr{float:right;border:0;background:none;color:var(--blue);font-weight:700;padding:0 4px;font-size:13px}body.dark .sm-clr{color:#9cc7ff}'
 +'.sm-chips{display:flex;flex-wrap:wrap;gap:8px}.sm-chips button{border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:10px 14px;min-height:46px;font-weight:700;font-size:15px}.sm-chips button.on{background:#f5c542;border-color:#f5c542;color:#14213d}.sm-eq button{flex:1 1 0;padding:8px 4px}'
 +'.sm-dg{display:grid;grid-template-columns:repeat(3,1fr)}.sm-dg button{font-size:17px;padding:10px 2px}'
 +'.sm-nums{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px}.sm-nums button{padding:8px 0;min-height:42px}'
 +'.sm-more{display:block;margin:0 auto 12px;border:0;background:none;color:var(--ink);text-decoration:underline;text-underline-offset:3px;font-weight:700;font-size:15px;padding:10px 18px}'
 +'.sm-go{display:block;width:100%;padding:17px;font-size:18px;font-weight:800;border:0;border-radius:16px;background:#14213d;color:#fff;position:sticky;bottom:12px;z-index:3}body.dark .sm-go,body.dark .sm-btns button,body.dark .sm-h1 button{background:#2f5fae}.sm-go:active{transform:scale(.98)}body.dark .sm-h1 button{background:#14213d}'
 +'.sm-stats{display:flex;gap:10px;text-align:center}.sm-stats span{flex:1}.sm-stats b{display:block;font-size:24px}.sm-stats small{font-size:12.5px;color:var(--muted)}'
 +'.sm-rows{padding:4px 16px}.sm-rows div{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);font-size:17px}.sm-rows div:last-child{border:0}.sm-rows b{color:#1b7a45;font-size:18px}body.dark .sm-rows b{color:#6fd39b}.sm-pr small{display:block;color:var(--muted);font-size:13px;margin-top:2px}.sm-pr div{font-size:16px}.sm-pr em{font-style:normal;font-weight:400;font-size:14px;color:var(--muted);margin-left:6px}'
 +'.sm-card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px 16px 8px;margin-top:4px}.sm-card h3{margin:22px 0 4px;font-size:16px}.sm-sc{display:flex;text-align:center}.sm-sc span{flex:1;font-size:14px;color:var(--muted)}.sm-sc b{display:block;font-size:38px;line-height:1.2;color:var(--ink)}.sm .g{color:#1b7a45!important}.sm .r{color:#b52f2f!important}body.dark .sm .g{color:#6fd39b!important}body.dark .sm .r{color:#ff9d9d!important}.sm-big{text-align:center;font-size:28px!important}.sm-sub2{text-align:center;margin:14px 0 0;font-weight:700;font-size:14.5px;line-height:1.5}'
 +'.sm-msg{text-align:center;margin:12px 0 0;padding:13px;border-radius:13px;background:#fff0c2;color:#5a3a00;font-weight:700;font-size:15px;line-height:1.45}.sm-msg.up{background:#dff3e5;color:#0f5f35}'
 +'.sm-gr{width:100%;display:block;overflow:visible}.sm-gr .ax{stroke:var(--line)}.sm-gr .ln{fill:none;stroke:#e0a020;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}.sm-gr .pt{fill:#e0a020;stroke:var(--card);stroke-width:2}.sm-gr .pn{stroke:var(--card);stroke-width:2}.sm-gr text{text-anchor:middle;font-family:inherit}.sm-gr .tv{font-size:14px;fill:var(--ink)}.sm-gr .tn{font-size:18px;font-weight:800;fill:var(--ink)}.sm-gr .ts{font-size:13px;fill:var(--muted)}.sm-gr .tw{font-size:13px;font-weight:800}body.dark .sm-gr .tw{fill:#f5d27a}'
 +'.sm-gr .nw{stroke-dasharray:1;animation:smD .9s .4s ease-out backwards}.sm-gr .pn,.sm-gr .pu{transform-box:fill-box;transform-origin:center}.sm-gr .pn{animation:smP .45s 1.2s cubic-bezier(.3,1.8,.5,1) backwards}.sm-gr .pu{opacity:0;animation:smU 1.6s 1.6s ease-out infinite}.sm-gr .tn{animation:smF .4s 1.4s backwards}@keyframes smD{from{stroke-dashoffset:1}}@keyframes smP{from{transform:scale(0)}}@keyframes smU{0%{transform:scale(1);opacity:.55}100%{transform:scale(3);opacity:0}}@keyframes smF{from{opacity:0}}'
 +'.sm-btns{display:flex;gap:10px;margin:14px 0 4px}.sm-btns button{flex:1;border:0;border-radius:15px;padding:16px 6px;font-size:16px;font-weight:800;background:#14213d;color:#fff}.sm .sm-btns .y{background:#f5c542;color:#14213d}.sm-btns button:active{transform:scale(.97)}.sm-card .sm-more{margin-bottom:2px}'
 +'.sm-mk{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:9px}.sm-mk b{display:block;font-size:22px}.sm-mk em{font-style:normal;color:#1b7a45}body.dark .sm-mk em{color:#6fd39b}.sm-mk small{display:block;margin-top:5px;font-size:14.5px;color:#b52f2f}body.dark .sm-mk small{color:#ff9d9d}'
 +'.sm-cal{display:grid;grid-template-columns:16px repeat(12,1fr);gap:4px;align-items:center}.sm-cal b{font-size:11px;color:var(--muted)}.sm-cal i{aspect-ratio:1;border-radius:5px;background:var(--line)}.sm-cal i.on{background:#f0c25a}.sm-cal i.hi{background:#d98e00}.sm-cal i.f{opacity:.35}.sm-cal i.now{box-shadow:0 0 0 2px var(--blue)}'
 +'.sm-lv{display:flex;align-items:center;gap:10px;padding:8px 0;font-size:14.5px}.sm-lv span{flex:1}.sm-lv i{width:84px;height:7px;border-radius:9px;background:var(--line);overflow:hidden}.sm-lv u{display:block;height:100%;background:#e8a317}.sm-lv b{width:58px;text-align:right;font-size:13px}'
 +'body.sm-live>header,body.sm-live>footer,body.sm-live .rvs-social-footer{display:none!important}body.sm-live main{margin:0 auto;padding-top:0;padding-bottom:0}'
 +'.sm-stage{display:flex;flex-direction:column;height:100vh;height:100dvh;padding:10px 0 max(12px,env(safe-area-inset-bottom))}.sm-bar{display:flex;align-items:center;gap:8px}.sm-bar .back{margin:0}.sm-pos{flex:1;text-align:center;font-size:15px}.sm-clock{min-width:66px;text-align:center;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px;font-weight:800;font-variant-numeric:tabular-nums}'
 +'.sm-stage{position:relative}.pz *{animation-play-state:paused!important}.sm-pz{position:absolute;inset:0 -15px;z-index:9;background:var(--bg);display:grid;place-items:center;text-align:center;padding:20px}.sm-pz>div{width:100%;max-width:330px}.sm-pz svg{width:76px;height:76px;padding:18px;border-radius:50%;background:#f5c542;fill:none;stroke:#14213d;stroke-width:3.4;stroke-linecap:round}.sm-pz h2{margin:14px 0 4px;font-size:26px}.sm-pz p{margin:0 0 22px;color:var(--muted);font-size:15px}.sm-pz .sm-go{position:static}.sm-quit{width:100%;margin-top:10px;padding:15px;border-radius:16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-weight:800;font-size:17px}.sm-pz small{display:block;margin-top:12px;color:var(--muted);font-size:13px}'
 +'.sm-line{height:6px;border-radius:9px;background:var(--line);margin-top:10px;overflow:hidden}.sm-line i{display:block;height:100%;width:0;background:#e8a317;transition:width .2s}'
 +'.sm-mid{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;overflow:auto}.sm-mid p{font-weight:700;margin:16px 0 4px}.sm-mid small{color:var(--muted);font-size:13.5px}'
 +'.sm-q{font-size:clamp(30px,10.5vw,50px);font-weight:800;line-height:1.3}.sm-q sup{font-size:.55em}.sm-ask{font-size:21px}.sm-a{min-width:170px;height:58px;margin-top:10px;border-bottom:3px solid var(--blue);font-size:38px;font-weight:800;line-height:54px;letter-spacing:1px}body.dark .sm-a{border-color:#9cc7ff}.sm-a.good{color:#16834a;border-color:#16834a}body.dark .sm-a.good{color:#6fd39b}.sm-a.bad,.sm-a.err{border-color:#c83c3c}.sm-a.bad{color:#c83c3c;animation:smSh .3s}body.dark .sm-a.bad{color:#ff9d9d}.sm-right{margin-top:10px;font-size:17px}@keyframes smSh{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}'
 +'.sm-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;max-width:440px;width:100%;margin:0 auto}.sm-keys button{height:clamp(46px,8.6vh,66px);border:0;border-radius:14px;background:#14213d;color:#fff;font-size:24px;font-weight:800;user-select:none}body.dark .sm-keys button{background:#2b3d5f}.sm-keys button:active{background:#e8a317;color:#14213d}.sm-keys .del{background:var(--card);color:var(--ink);border:1.5px solid var(--line)}.sm-keys .ok{background:#f5c542;color:#14213d}body.dark .sm-keys .del{background:var(--card)}body.dark .sm-keys .ok{background:#f5c542}'
 +'.sm-opts{display:grid;grid-template-columns:1fr 1fr;gap:11px;width:100%;max-width:440px;margin-top:30px}.sm-opts button{min-height:82px;border:1.5px solid var(--line);border-radius:15px;background:var(--card);color:var(--ink);font-size:24px;font-weight:800}.sm-opts .good{border-color:#16834a;background:#e3f5ea;color:#0f5f35}.sm-opts .bad{border-color:#c83c3c;background:#fde8e8;color:#9c2626}'
 +'.sm-fr{display:inline-flex;flex-direction:column;vertical-align:middle;font-size:.68em;line-height:1.15;margin:0 .1em;text-align:center}.sm-fr i{font-style:normal;padding:0 .18em}.sm-fr i:first-child{border-bottom:2px solid currentColor}.sm-pc{white-space:nowrap}'
 +'.sm-count{--d:.8s;width:150px;height:150px;border-radius:50%;display:grid;place-items:center;position:relative;border:9px solid var(--line)}.sm-count b{font-size:46px}.sm-count:before{content:"";position:absolute;inset:-9px;border-radius:50%;border:9px solid #e8a317;clip-path:inset(0)}.sm-count.run:before{animation:smC var(--d) linear forwards}@keyframes smC{to{clip-path:inset(100% 0 0 0)}}'
 +'@media(max-height:620px){.sm-count{width:110px;height:110px}.sm-count b{font-size:34px}.sm-keys{gap:7px}.sm-a{height:48px;line-height:44px;font-size:32px}}@media(prefers-reduced-motion:reduce){.sm-a.bad,.sm-gr *{animation:none!important}}';
 document.head.appendChild(st);
 window.rvsSpeed={make:make,makeDg:makeDg,DG:DG,chain:chain,fracs:fracs,maker:maker,T:T,cfg:cfg};
})();
