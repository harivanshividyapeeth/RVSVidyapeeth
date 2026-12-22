(function(){
 var SUBJECTS=[['Mathematics','#244b87'],['Science','#15803d'],['Social Science','#b45309'],['English','#7c3aed'],['Hindi','#b91c1c'],['Sanskrit','#0f766e']];
 /* Add chapters as 'board|class|subject' (board = cg, cbse, or a state board code like BSEB): [{name:'', video:'', notes:'', test:''}] using https links */
 var CHAPTERS={};
 var cls='9';try{cls=localStorage.getItem('RVS_CLASS')==='10'?'10':'9'}catch(e){}
 var STATES=[['Andhra Pradesh','BSEAP'],['Assam','ASSEB'],['Bihar','BSEB'],['Goa','GBSHSE'],['Gujarat','GSEB'],['Haryana','BSEH'],['Himachal Pradesh','HPBOSE'],['Jammu & Kashmir','JKBOSE'],['Jharkhand','JAC'],['Karnataka','KSEAB'],['Kerala','KBPE'],['Madhya Pradesh','MPBSE'],['Maharashtra','MSBSHSE'],['Manipur','BOSEM'],['Meghalaya','MBOSE'],['Mizoram','MBSE'],['Nagaland','NBSE'],['Odisha','BSE Odisha'],['Punjab','PSEB'],['Rajasthan','RBSE'],['Tamil Nadu','DGE TN'],['Telangana','BSE Telangana'],['Tripura','TBSE'],['Uttar Pradesh','UPMSP'],['Uttarakhand','UBSE'],['West Bengal','WBBSE']];
 var board='cg',state=null,states=document.getElementById('tuStates'),classes=document.getElementById('tuClasses'),btabs=document.querySelectorAll('.tu-boards button');
 function bname(){return board==='cg'?'CG Board':board==='cbse'?'CBSE':state?state[0]+' ('+state[1]+')':''}
 var grid=document.getElementById('tuGrid'),tabs=document.querySelectorAll('#tuClasses button');
 function open(sub){
  document.getElementById('tuTitle').textContent=sub;
  document.getElementById('tuSub').textContent=bname()+' • Class '+cls;
  var box=document.getElementById('tuList'),list=CHAPTERS[(state&&board==='other'?state[1]:board)+'|'+cls+'|'+sub]||[];
  box.textContent='';
  if(!list.length){box.innerHTML='<div class="tu-item">Chapters for this subject will be added soon.</div>'}
  list.forEach(function(c){
   var d=document.createElement('div');d.className='tu-item';
   var t=document.createElement('strong');t.textContent=c.name;d.appendChild(t);d.appendChild(document.createElement('br'));
   [['video','Video'],['notes','Notes'],['test','Test']].forEach(function(x){
    if(!c[x[0]])return;var a=document.createElement('a');a.href=c[x[0]];a.target='_blank';a.rel='noopener';a.textContent=x[1];d.appendChild(a)});
   box.appendChild(d)});
  show('tuition-sub');
 }
 function draw(){
  [].forEach.call(tabs,function(b){b.setAttribute('aria-selected',b.dataset.c===cls)});
  [].forEach.call(btabs,function(b){b.setAttribute('aria-selected',b.dataset.b===board)});
  var pick=board==='other'&&!state;
  classes.hidden=grid.hidden=pick;states.hidden=board!=='other';states.textContent='';
  if(pick){STATES.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='tu-state';var n=document.createElement('strong');n.textContent=x[0];var s=document.createElement('small');s.textContent=x[1];b.append(n,s);b.onclick=function(){state=x;draw()};states.appendChild(b)})}
  else if(board==='other'){var c=document.createElement('button');c.type='button';c.className='tu-state tu-picked';c.textContent=bname()+'  •  Change state ▾';c.onclick=function(){state=null;draw()};states.appendChild(c)}
  grid.textContent='';
  SUBJECTS.forEach(function(x){var b=document.createElement('button');b.type='button';b.style.setProperty('--c',x[1]);b.textContent=x[0];b.onclick=function(){open(x[0])};grid.appendChild(b)});
 }
 [].forEach.call(btabs,function(b){b.onclick=function(){board=b.dataset.b;state=null;draw()}});
 [].forEach.call(tabs,function(b){b.onclick=function(){cls=b.dataset.c;try{localStorage.setItem('RVS_CLASS',cls)}catch(e){}draw()}});
 draw();
})();
