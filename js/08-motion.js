(function(){
 var SEL='.panel,.tile,.hp-test,.category-card,.hp-resume-item,.hp-chips button,.hp-cta,.hp-start,.back,.breadcrumb button,.hp-nav button,.vocab-set-card';
 var NAVSEL='.panel,.tile,.hp-test,.category-card,.hp-resume-item,.hp-chips button,.vocab-set-card';
 function ripple(el,e){
  var r=el.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,x=(e.clientX||r.left+r.width/2)-r.left-d/2,y=(e.clientY||r.top+r.height/2)-r.top-d/2;
  var cs=getComputedStyle(el);if(cs.position==='static')el.style.position='relative';el.style.overflow='hidden';
  var s=document.createElement('span');s.className='rvs-rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+x+'px;top:'+y+'px';
  el.appendChild(s);setTimeout(function(){s.remove()},650);
 }
 document.addEventListener('pointerdown',function(e){var el=e.target.closest(SEL);if(!el||el.disabled)return;ripple(el,e);try{navigator.vibrate&&navigator.vibrate(6)}catch(x){}},true);
 /* click: keep the pressed look for a moment so the tap is clearly acknowledged, then navigate */
 document.addEventListener('click',function(e){
  var hit=e.target.closest(NAVSEL);
  if(hit){hit.classList.add('rvs-hit');setTimeout(function(){hit.classList.remove('rvs-hit')},520);window.__rvsDelay=true;setTimeout(function(){window.__rvsDelay=false},0)}
  if(e.target.closest('.back,.breadcrumb button')){window.__rvsDir='back';setTimeout(function(){window.__rvsDir=null},700)}
 },true);
 window.addEventListener('popstate',function(){window.__rvsDir='back'},true);
 var _show=show,pend=false;
 show=function(id){
  if(window.__rvsDelay){window.__rvsDelay=false;if(pend)return;pend=true;setTimeout(function(){pend=false;_show(id)},140);return}
  _show(id);
 };
 /* slide transition between screens: forward slides in from right, back from left */
 var _rs=renderScreen;
 renderScreen=function(id){
  var dir=window.__rvsDir||'fwd';window.__rvsDir=null;
  _rs(id);
  var el=document.getElementById(id);if(!el)return;
  var c=(id==='test'||id==='vocab-live-test')?'rvs-in-up':(dir==='back'?'rvs-in-back':'rvs-in-fwd');
  el.classList.remove('rvs-in-fwd','rvs-in-back','rvs-in-up');void el.offsetWidth;el.classList.add(c);
  setTimeout(function(){el.classList.remove(c)},420);
 };
 /* back button + title of the test screen follow the folder the test belongs to */
 function setBack(id,label,title){var b=document.getElementById('testBack');if(b){b.setAttribute('onclick',"show('"+id+"')");b.textContent='← '+label}var f=document.getElementById('testFrame');if(f)f.title=title}
 var _ot=openTest,_oe=openExtraTest;
 openTest=function(){setBack('cspdcl-deo-maths-pyq','CSPDCL DEO Maths PYQ','CSPDCL DEO Mock Test');_ot()};
 openExtraTest=function(k){if(k==='TRIBE1'||k==='TRIBE2')setBack('mock-cg-tribes','Chhattisgarh Tribes','Chhattisgarh Tribe - '+(k==='TRIBE2'?2:1)+' Mock Test');else setBack('cspdcl-deo-maths-pyq','CSPDCL DEO Maths PYQ','CSPDCL DEO Mock Test');_oe(k)};
 /* same tap feedback inside every mock test (options, palette, buttons) */
 var FX_CSS='.option,.pbtn,button,.tab-btn{-webkit-tap-highlight-color:transparent;touch-action:manipulation}.option{position:relative;overflow:hidden;transition:transform .14s,background-color .18s,border-color .18s,box-shadow .18s}.option:active{transform:scale(.98);background:#e6eeff}.option.selected{border-color:#244b87!important;background:linear-gradient(135deg,#e8f0ff,#f5f8ff)!important;box-shadow:0 0 0 3px #244b8722,0 6px 16px #244b8718;padding-right:44px!important}.option.selected::after{content:"\\2713";position:absolute;right:12px;top:50%;margin-top:-12px;width:24px;height:24px;border-radius:50%;background:#244b87;color:#fff;font-size:14px;font-weight:800;display:grid;place-items:center;animation:rvsPop .25s cubic-bezier(.3,1.6,.5,1)}@keyframes rvsPop{from{transform:scale(0)}}button:not(:disabled){transition:transform .12s,filter .15s,box-shadow .15s}button:not(:disabled):active{transform:scale(.95);filter:brightness(.9)}.pbtn.current{box-shadow:0 0 0 3px #e8a31799}.rvs-rip{position:absolute;border-radius:50%;pointer-events:none;background:currentColor;opacity:.25;transform:scale(0);animation:rvsRip .55s ease-out forwards}@keyframes rvsRip{to{transform:scale(1);opacity:0}}@media(prefers-reduced-motion:reduce){.rvs-rip{display:none}}';
 var FX_JS='document.addEventListener("pointerdown",function(e){var el=e.target.closest("button,.option,.pbtn,.tab-btn");if(!el||el.disabled)return;var r=el.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2;var cs=getComputedStyle(el);if(cs.position==="static")el.style.position="relative";el.style.overflow="hidden";var s=document.createElement("span");s.className="rvs-rip";s.style.cssText="width:"+d+"px;height:"+d+"px;left:"+(e.clientX-r.left-d/2)+"px;top:"+(e.clientY-r.top-d/2)+"px";el.appendChild(s);setTimeout(function(){s.remove()},600);try{navigator.vibrate&&navigator.vibrate(6)}catch(x){}},true);';
 window.rvsFrameFx=function(html){
  var add='<style id="rvs-fx">'+FX_CSS+'</style><scr'+'ipt>'+FX_JS+'</scr'+'ipt>',i=html.lastIndexOf('</body>');
  return i>-1?html.slice(0,i)+add+html.slice(i):html+add;
 };
})();
