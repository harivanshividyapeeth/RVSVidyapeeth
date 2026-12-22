(function(){
 var KM=window.RVS_KEYMAPS,root=document.getElementById('kbcRoot'),cur='kruti',ids=['kruti','inscript','gail'];
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function show_(o){return esc((/^[\u0901-\u0903\u093C\u093E-\u094D]/.test(o)?'\u25CC':'')+o)}
 function draw(){
  var L=KM[cur],K=KM[L.from||cur].keys,h='<div class="kbc-tabs" role="tablist">'+ids.map(function(i){return'<button type="button" class="kbc-tab" role="tab" data-t="'+i+'" aria-selected="'+(i===cur)+'">'+KM[i].name+'</button>'}).join('')+'</div>';
  h+=L.rows.map(function(r){return'<div class="kbc-row">'+r.split('').map(function(k){return'<div class="kbc-key" data-k="'+esc(k)+'"><span class="kbc-en">'+esc(k.toUpperCase())+'</span><span class="kbc-sh" lang="hi">'+show_(K[k][1])+'</span><span class="kbc-no" lang="hi">'+show_(K[k][0])+'</span></div>'}).join('')+'</div>'}).join('');
  if(cur!=='inscript')h+='<h3>Combinations</h3><div class="kbc-list">'+KM.kruti.combos.map(function(c){return'<div class="kbc-item"><code>'+esc(c[0].split('').join(' + '))+'</code><span lang="hi">'+show_(c[1])+'</span></div>'}).join('')+'</div>';
  if(L.alt)h+='<h3>Alt codes</h3><div class="kbc-list">'+L.alt.map(function(c){return'<div class="kbc-item"><code>Alt + '+c[0]+'</code><span lang="hi">'+show_(c[1])+'</span></div>'}).join('')+'</div>';
  if(cur!=='inscript')h+='<p class="kbc-note">ि is typed before its consonant. Reph (र्) is typed after the syllable. A half letter + ा makes the full letter.</p>';
  root.innerHTML=h}
 root.addEventListener('click',function(e){var b=e.target.closest('.kbc-tab');if(b){cur=b.dataset.t;draw()}});
 draw();
})();
