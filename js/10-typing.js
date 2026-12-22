(function(){
/* ===== CORE: layouts, engines, reverse mapper, content ===== */
var CH={};(function(){'`~ 1! 2@ 3# 4$ 5% 6^ 7& 8* 9( 0) -_ =+ [{ ]} \\| ;: \'" ,< .> /?'.split(' ');})();
var CODES={Backquote:'`~',Digit1:'1!',Digit2:'2@',Digit3:'3#',Digit4:'4$',Digit5:'5%',Digit6:'6^',Digit7:'7&',Digit8:'8*',Digit9:'9(',Digit0:'0)',Minus:'-_',Equal:'=+',BracketLeft:'[{',BracketRight:']}',Backslash:'\\|',Semicolon:';:',Quote:'\'"',Comma:',<',Period:'.>',Slash:'/?',Space:'  '};
'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function(c){CODES['Key'+c]=c.toLowerCase()+c});
var REV={};Object.keys(CODES).forEach(function(c){REV[CODES[c][0]]={c:c,s:0};REV[CODES[c][1]]={c:c,s:1}});REV[' ']={c:'Space',s:0};
function US(code,sh){var t=CODES[code];return t?t[sh?1:0]:undefined}
var RC={};
function mk(s,suf){s.split(' ').forEach(function(p){var c=Array.from(p);RC[c[0]]=c.slice(1).join('')+(suf||'')})}
var CONS='vअ bइ mउ )ऋ ,ए dक xग pच Nछ tज >झ Vट Bठ Mड <ढ rत nद uन iप Qफ cब eम ;य jर yल Gळ oव lस gह';
var HALF='Dक [ख Xग ?घ Pच Tज .ण Rत Fथ /ध Uन Iप Cब Hभ Eम Yल Oव \'श "ष Lस';
mk(CONS);mk(HALF,'्');
var X={'(':'त्र','*':'द्ध','~':'द्य','J':'श्र','K':'ज्ञ','}':'द्व','{':'क्ष्',':':'रू','!':'।','&':'\u2019','^':'\u2018','\\':'(','|':')','$':'*',']':',','%':'-','_':'.','@':'/','#':'ः','-':';','`':'़','=':'ृ','+':'्','a':'ं','f':'ि','h':'ी','q':'ु','w':'ू','A':'ा','k':'ा','W':'ॅ','s':'े','S':'ै','z':'्र','Z':'र्'};
for(var q in X)RC[q]=X[q];'0123456789'.split('').forEach(function(d){RC[d]=d});
/* Kruti + GAIL outputs come from RVS_KEYMAPS. CBI keeps RC; GAIL's number row (not in the data) keeps RC. */
var KM=window.RVS_KEYMAPS,KCODE={'`':'Backquote','-':'Minus','=':'Equal','[':'BracketLeft',']':'BracketRight','\\':'Backslash',';':'Semicolon',"'":'Quote',',':'Comma','.':'Period','/':'Slash'};
function k2c(k){return KCODE[k]||(/\d/.test(k)?'Digit'+k:'Key'+k.toUpperCase())}
var TB={cbi:RC,kruti:Object.assign({},RC),gail:Object.assign({},RC)};
Object.keys(KM.kruti.keys).forEach(function(k){var c=k2c(k),o=KM.kruti.keys[k],g=KM.gail.rows.join('').indexOf(k)>-1;
 [0,1].forEach(function(s){TB.kruti[US(c,s)]=o[s];if(g)TB.gail[US(c,s)]=o[s]})});
var ALT={};KM.kruti.alt.forEach(function(a){ALT[String.fromCharCode(+a[0])]=a[1];TB.kruti[String.fromCharCode(+a[0])]=a[1]});
var pi=0;
function rem(v,p,ch,lay){
 var cbi=lay==='cbi',L=v.slice(0,p).replace(/\u200D$/,''),R=v.slice(p),l,o=TB[lay][ch];if(/\u25CC\u093F$/.test(L)){L=L.slice(0,-2);pi=1}l=L.slice(-1);
 if(ch==='f'&&!cbi){pi=1;L+='\u25CC\u093F';return[L+R,L.length]}
 var cK=o&&/[क-ह]$/.test(o),hK=o&&/[क-ह]्$/.test(o);
 if(pi&&!cK&&!hK&&!(ch==='k'&&/[क-ह]्$/.test(L))){L+='ि';pi=0;l=L.slice(-1)}
 if(ch==='k')L=/[क-ह]्$/.test(L)?L.slice(0,-1):l==='अ'?L.slice(0,-1)+'आ':L+'ा';
 else if(ch==='s')L=l==='ा'?L.slice(0,-1)+'ो':l==='आ'?L.slice(0,-1)+'ओ':l==='ए'?L.slice(0,-1)+'ऐ':L+'े';
 else if(ch==='S')L=l==='ा'?L.slice(0,-1)+'ौ':l==='आ'?L.slice(0,-1)+'औ':L+'ै';
 else if(ch==='W')L=l==='ा'?L.slice(0,-1)+'ॉ':l==='आ'?L.slice(0,-1)+'ऑ':l==='ए'?L.slice(0,-1)+'ऍ':L+'ॅ';
 else if(ch==='a')L=l==='ॅ'?L.slice(0,-1)+'ँ':L+'ं';
 else if(ch==='q')L=l==='उ'?L.slice(0,-1)+'ऊ':L+'ु';
 else if(ch==='Z'){if(l==='इ')L=L.slice(0,-1)+'ई';else{var j=L.length;while(j>0&&/[ािीुूृॅॉेैोौंँः़]/.test(L[j-1]))j--;if(j>0&&/[क-ह]/.test(L[j-1])){j--;while(j>1&&L[j-1]==='्'&&/[क-ह]/.test(L[j-2]))j-=2}L=L.slice(0,j)+'र्'+L.slice(j)}}
 else if(o==='्'&&!cbi&&/[क-ह]ि$/.test(L)){L=L.slice(0,-1)+'्';pi=1}
 else if(o==='़'&&!cbi&&/[क-ह]ि$/.test(L))L=L.slice(0,-1)+'़ि';
 else if(ch==='z'&&/[क-ह]ि$/.test(L))L=L.slice(0,-1)+'्र'+'ि';
 else L+=(o!==undefined?o:ch);
 if(pi&&/[क-ह]$/.test(L)){L+='ि';pi=0}
 if(/[क-ह]्$/.test(L)&&!/^[क-ह]/.test(R))L+='\u200D';
 return[L+R,L.length];
}
function replay(str,lay){var sv=pi,v='',p=0;pi=0;Array.from(str).forEach(function(c){var r=rem(v,p,c,lay);v=r[0];p=r[1]});if(pi)v=v.replace(/\u25CC\u093F$/,'')+'ि';pi=sv;return v.replace(/\u200D/g,'')}
/* reverse: unicode -> US chars (Kruti/GAIL/CBI) */
var FULL={},HK={};
CONS.split(' ').forEach(function(t){var c=Array.from(t);if(/[क-ह]/.test(c[1]))FULL[c[1]]=c[0]});
HALF.split(' ').forEach(function(t){var c=Array.from(t);HK[c[1]]=c[0]});
var SPEC={'त्र':'(','द्ध':'*','द्य':'~','श्र':'J','ज्ञ':'K','द्व':'}'};
var VW={'अ':'v','आ':'vk','इ':'b','ई':'bZ','उ':'m','ऊ':'mq','ए':',','ऐ':',s','ओ':'vks','औ':'vkS','ऑ':'vkW','ऋ':')'};
var SG={'ा':'k','ी':'h','ु':'q','ू':'w','ृ':'=','े':'s','ै':'S','ो':'ks','ौ':'kS','ॉ':'kW','ं':'a','ॅ':'W','ः':'#'};
var PU={'्':'+','़':'`','।':'!',',':']','.':'_','-':'%','/':'@','(':'\\',')':'|','\u2019':'&','\u2018':'^'};
var RT={cbi:{SPEC:SPEC,VW:VW,SG:SG,PU:PU}};
['kruti','gail'].forEach(function(l){var T=TB[l];
 function find(out,pref){if(pref!==undefined&&T[pref]===out)return pref;for(var c in REV)if(T[c]===out)return c}
 var sp={},vw=Object.assign({},VW),sg=Object.assign({},SG),pu={},x;
 Object.keys(SPEC).forEach(function(o){x=find(o,SPEC[o]);if(x!==undefined)sp[o]=x});
 ['ृ','ः'].forEach(function(o){sg[o]=find(o,SG[o])});vw['ऋ']=find('ऋ',VW['ऋ']);
 Object.keys(PU).concat([';','?','+','!']).forEach(function(o){x=find(o,o==='।'?'A':PU[o]);if(x!==undefined)pu[o]=x});
 RT[l]={SPEC:sp,VW:vw,SG:sg,PU:pu}});
function rkeys(t,lay){
 var cbi=lay==='cbi',T=TB[lay],SPEC=RT[lay].SPEC,VW=RT[lay].VW,SG=RT[lay].SG,PU=RT[lay].PU;
 t=t.normalize('NFD');
 var re=/([क-ह](?:्[क-ह])*)([ािीुूृेैोौॉंॅः]*)|([\s\S])/g,m,out='';
 while((m=re.exec(t))){
  if(m[3]!==undefined){var ch=m[3];var x=VW[ch]||SG[ch]||PU[ch]||(ch==='ि'?'f':null);if(x===null){if(!cbi&&ch!==' '&&REV[ch]&&T[ch]!==undefined&&T[ch]!==ch)return null;x=ch}out+=x;continue}
  var P=m[1].split('्'),rf=P.length>1&&P[0]==='र';if(rf)P.shift();var rk=P.length>1&&P[P.length-1]==='र';if(rk)P.pop();var k='',i=0,n=P.length;
  while(i<n){var two=i+1<n?P[i]+'्'+P[i+1]:'';
   if(two&&SPEC[two]){k+=SPEC[two];i+=2;if(i<n)return null;continue}
   if(two==='क्ष'){k+='{';i+=2;if(i>=n)k+='k';continue}
   if(i<n-1){if(HK[P[i]])k+=HK[P[i]];else if(FULL[P[i]])k+=FULL[P[i]]+(PU['्']||'+');else return null}else if(FULL[P[i]])k+=FULL[P[i]];else if(HK[P[i]])k+=HK[P[i]]+'k';else return null;
   i++}
  if(rk)k+='z';
  var s=m[2],hi=s.indexOf('ि')>-1,sk='';Array.from(s).forEach(function(c){if(c!=='ि')sk+=SG[c]});
  out+=(hi&&!cbi?'f':'')+k+(hi&&cbi?'f':'')+sk+(rf?'Z':'');
 }
 return out}
/* InScript (from RVS_KEYMAPS) */
var N={},S={};Object.keys(KM.inscript.keys).forEach(function(k){N[k2c(k)]=KM.inscript.keys[k][0];S[k2c(k)]=KM.inscript.keys[k][1]});
var IR=[];Object.keys(N).forEach(function(c){if(N[c])IR.push([N[c].normalize('NFD'),c,0])});Object.keys(S).forEach(function(c){if(S[c])IR.push([S[c].normalize('NFD'),c,1])});IR.sort(function(a,b){return b[0].length-a[0].length});
function ikeys(t){var out=[],i=0;t=t.normalize('NFD').replace(/ /g,' ');while(i<t.length){if(t[i]===' '){out.push({c:'Space',s:0});i++;continue}var f=0;for(var k=0;k<IR.length;k++){var e=IR[k];if(t.substr(i,e[0].length)===e[0]){out.push({c:e[1],s:e[2]});i+=e[0].length;f=1;break}}if(!f)return null}return out}
/* press(): layout engine on a code+shift; returns [v,p] or null (native) */
function press(lay,v,p,code,sh){
 if(lay==='inscript'){var m=sh?S[code]:N[code];if(m===undefined)return null;return[v.slice(0,p)+m+v.slice(p),p+m.length]}
 if(lay==='gail'||lay==='cbi'||lay==='kruti'){var ch=US(code,sh);if(ch===undefined||code==='Space')return null;return rem(v,p,ch,lay)}
 return null}
/* key lists for a text: [{c,s}] */
function klist(lay,text){
 if(lay==='en'){var o=[];for(var i=0;i<text.length;i++){var r=REV[text[i]];if(!r)return null;o.push(r)}return o}
 if(lay==='inscript')return ikeys(text);
 var k=rkeys(text,lay);if(k===null)return null;var o2=[];for(var j=0;j<k.length;j++){var r2=REV[k[j]];if(!r2)return null;o2.push(r2)}return o2}
function sim(lay,keys){ // expected unicode for a key list
 if(lay==='inscript'){var v='',p=0;keys.forEach(function(k){var r=k.c==='Space'?[v+' ',v.length+1]:press('inscript',v,p,k.c,k.s);v=r[0];p=r[1]});return v}
 var s='';keys.forEach(function(k){s+=US(k.c,k.s)||' '});return lay==='en'?s:replay(s,lay)}
/* content pools (typable under all four Hindi layouts; checked by tests) */
var HP=['भारत एक विशाल देश है और यहां अनेक भाषाएं बोली जाती हैं।','सरकारी कार्यालयों में पत्र, अभिलेख और आवेदन कंप्यूटर पर तैयार किए जाते हैं।','शुद्ध और तेज टाइपिंग करने वाला कर्मचारी समय की बचत करता है।','प्रत्येक विद्यार्थी को नियमित अभ्यास करना चाहिए।','परीक्षा में सफलता के लिए धैर्य और परिश्रम आवश्यक है।','समाचार पत्रों में प्रतिदिन देश और दुनिया की खबरें छपती हैं।','विज्ञान और तकनीक के क्षेत्र में भारत तेजी से आगे निकल रहा है।','न्यायालय का निर्णय सभी पक्षों को मान्य होता है।','हमारे संविधान में सभी नागरिकों को समान अधिकार दिए गए हैं।','स्वच्छ भारत अभियान का लक्ष्य स्वच्छता और स्वास्थ्य के प्रति जागरूकता फैलाना है।','रेलवे विभाग में लिपिक के पद पर भर्ती के लिए आवेदन मांगे गए हैं।','प्रधानमंत्री ने देशवासियों को संबोधित करते हुए विकास की योजनाओं की जानकारी दी।','कार्यालय में समय पर पहुंचना और अनुशासन का पालन करना प्रत्येक कर्मचारी का कर्तव्य है।'];
var EP=['Typing is a skill that improves with regular practice.','Keep your eyes on the screen and your fingers on the home row.','Accuracy first, speed will follow with daily practice.','Government offices prepare letters, records and reports on computers.','A careful typist saves time and avoids needless corrections.','Read each sentence once, type it calmly and check your mistakes later.','Newspapers publish the latest news from the country and the world.','Every candidate should practise for a few minutes every single day.','The examination tests both speed and accuracy of the candidate.','Discipline and patience are necessary to succeed in any competitive examination.'];
function rng(seed){var s=seed*2654435761%4294967296||1;return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}}
function shuf(a,seed){var r=rng(seed),b=a.slice(),i,j,t;for(i=b.length-1;i>0;i--){j=Math.floor(r()*(i+1));t=b[i];b[i]=b[j];b[j]=t}return b}
function pool(lang){return lang==='hi'?HP:EP}
function setText(lang,n,mins){var p=pool(lang),t=[],len=0,k=0;while(len<mins*220){shuf(p,n*7+k).forEach(function(x){t.push(x);len+=x.length});k++}return t.join(' ')}
/* levels */
function kc(s){return s.split('').map(function(c){return c==='-'?'Minus':c==='='?'Equal':c==='['?'BracketLeft':c===']'?'BracketRight':c===';'?'Semicolon':c==="'"?'Quote':c===','?'Comma':c==='.'?'Period':c==='/'?'Slash':/\d/.test(c)?'Digit'+c:'Key'+c.toUpperCase()})}
var LV=[['Home row · left hand (A S D F)',kc('asdf'),0],['Home row · right hand (J K L ;)',kc('jkl;'),0],['Full home row (+ G H)',kc('asdfghjkl;'),0],['Top row · left hand (Q W E R T)',kc('qwert'),0],['Top row · right hand (Y U I O P)',kc('yuiop'),0],['Bottom row · left hand (Z X C V B)',kc('zxcvb'),0],['Bottom row · right hand (N M , . /)',kc('nm,./'),0],['Pinky extras ( [ ] \' - = )',kc("[]'-="),0],['Number row · 1 2 3 4 5',kc('12345'),0],['Number row · 6 7 8 9 0',kc('67890'),0],['Shift layer · left-hand keys',kc('qwertasdfgzxcvb'),1],['Shift layer · right-hand keys',kc('yuiophjklnm'),1],['Shift layer · numbers & symbols',kc("1234567890[]'-=,./;"),1],['Mixed drill · all rows, both layers',kc("qwertyuiopasdfghjkl;zxcvbnm,./"),2],['Words · short',0,0],['Words · common',0,0],['Sentences · simple',0,0],['Sentences · matra & conjunct',0,0],['Exam paragraph · short',0,0],['Speed test paragraph · full',0,0]];
function drill(lay,n){
 var L=LV[n-1],K=L[1],mode=L[2],r=rng(n*97+3),o=[],sp={c:'Space',s:0};
 function kk(c){var s=mode===1?1:mode===2?(r()<.4?1:0):0,m=lay==='inscript'?(s?S:N)[c]:TB[lay]&&TB[lay][US(c,s)];if(m==='')s=1-s;return{c:c,s:s}}
 K.forEach(function(c){var a=kk(c);for(var i=0;i<4;i++)o.push(a);o.push(sp)});
 for(var i=0;i<14;i++){var a=kk(K[Math.floor(r()*K.length)]),b=kk(K[Math.floor(r()*K.length)]);o.push(a,b,a,b,sp)}
 for(i=0;i<22;i++){var w=2+Math.floor(r()*4);for(var j=0;j<w;j++)o.push(kk(K[Math.floor(r()*K.length)]));o.push(sp)}
 o.pop();return o}
function levelText(lang,n){
 var p=pool(lang);
 if(n===15){var w=[];p.forEach(function(s){s.replace(/[।.,]/g,'').split(' ').forEach(function(x){if(seg2(x)<=(lang==='hi'?4:4)&&w.indexOf(x)<0)w.push(x)})});return shuf(w,5).slice(0,40).join(' ')}
 if(n===16){var w2=[];p.forEach(function(s){s.replace(/[।.,]/g,'').split(' ').forEach(function(x){if(w2.indexOf(x)<0)w2.push(x)})});return shuf(w2,6).slice(0,45).join(' ')}
 if(n===17)return shuf(p,17).slice(0,3).join(' ');
 if(n===18)return p.filter(function(s){return lang==='hi'?s.indexOf('्')>-1:s.length>55}).slice(0,4).join(' ');
 if(n===19)return shuf(p,19).slice(0,4).join(' ');
 return shuf(p,20).slice(0,8).join(' ')}
function seg2(x){return Array.from(x.replace(/[ािीुूृेैोौॉंँॅः्]/g,'')).length}
function levelKeys(lay,lang,n){if(n<=14)return drill(lay,n);var t=levelText(lang,n);return{text:t,keys:klist(lay,t)}}

/* ===== UI ===== */
var $=function(i){return document.getElementById(i)},root=$('tlRoot');
var EXAMS=['Data Entry Operator','Chhattisgarh Vyapam','CG Govt Exams','CPCT MP','SSC CHSL','SSC CGL DEST','RRB NTPC','MP High Court JJA','Rajasthan High Court','RSSB LDC','Allahabad High Court','Other State Government Typing Exams'];
var DUR=[1,3,5,10,15,30],SETD=[5,10,10,15,10,15,5,10,15,10];
var st={lang:'hi',layout:'kruti',mode:'test',exam:EXAMS[0],mins:5,pi:0,os:false,q:'',sub:'lv',gd:'let',ex:0},run=null,tick=null,cfg=null;
var LAY={hi:[['kruti','Kruti Dev 010','Kruti Dev 010 key positions • Remington typewriter keys • Hindi shown in Unicode'],['gail','Mangal – Remington GAIL','Unicode • Mangal • छोटी इ (ि) व्यंजन से पहले टाइप होती है'],['cbi','Mangal – Remington CBI','Unicode • Mangal • छोटी इ (ि) व्यंजन के बाद टाइप होती है'],['inscript','Mangal – InScript','Unicode • Mangal • Standard InScript, Normal + Shift layers']],en:[['en','English QWERTY','Standard physical keyboard']]};
var NOTE={kruti:'Kruti Dev 010 key positions (Remington typewriter). The keys you press are converted into Hindi, so the typing box shows Hindi text directly and no special font is required.',gail:'Remington GAIL (Microsoft Indic Input 3 behaviour): ि is typed BEFORE the consonant, reph (Z) and rakar (z) after it.',cbi:'Remington CBI: same keys as GAIL, but ि is typed AFTER the consonant/conjunct.',inscript:'Standard InScript: Normal and Shift layers, ि typed after the consonant (F key).',en:''};
var FING=['Left Pinky','Left Ring','Left Middle','Left Index','Right Index','Right Middle','Right Ring','Right Pinky','Thumb'],FC={};
[[0,'Backquote Digit1 KeyQ KeyA KeyZ'],[1,'Digit2 KeyW KeyS KeyX'],[2,'Digit3 KeyE KeyD KeyC'],[3,'Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB'],[4,'Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM'],[5,'Digit8 KeyI KeyK Comma'],[6,'Digit9 KeyO KeyL Period'],[7,'Digit0 Minus Equal KeyP BracketLeft BracketRight Backslash Semicolon Quote Slash'],[8,'Space']].forEach(function(a){a[1].split(' ').forEach(function(c){FC[c]=a[0]})});
var ROWS=[['Backquote','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal'],['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','BracketLeft','BracketRight','Backslash'],['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','Quote'],['ShiftLeft','KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM','Comma','Period','Slash','ShiftRight'],['Space']];
var KOK=false;function kchk(){try{var c=document.createElement('canvas').getContext('2d');c.font='40px monospace';var a=c.measureText('dkSu').width;c.font='40px "Kruti Dev 010",monospace';KOK=c.measureText('dkSu').width!==a}catch(e){}}
if(document.fonts&&document.fonts.load)document.fonts.load('20px "Kruti Dev 010"').then(kchk,kchk);
function seg(t){try{if(window.Intl&&Intl.Segmenter)return Array.from(new Intl.Segmenter('hi',{granularity:'grapheme'}).segment(t),function(x){return x.segment})}catch(e){}return Array.from(t)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function hist(){try{return JSON.parse(localStorage.getItem('RVS_ATT::TYPING_HIST')||'[]')}catch(e){return[]}}
function saveH(r){try{localStorage.setItem('RVS_ATT::TYPING_HIST',JSON.stringify([r].concat(hist()).slice(0,30)))}catch(e){}}
function LP(){try{return JSON.parse(localStorage.getItem('RVS_ATT::TYPING_LEARN')||'{}')}catch(e){return{}}}
function saveLP(k,a){try{var o=LP();if(!(o[k]>=a))o[k]=a;localStorage.setItem('RVS_ATT::TYPING_LEARN',JSON.stringify(o))}catch(e){}}

/* ===== Leave guard and pause/resume ===== */
var PK='RVS_ATT::TYPING_PAUSED';
function getPaused(){try{return JSON.parse(localStorage.getItem(PK)||'null')}catch(e){return null}}
function setPaused(o){try{if(o)localStorage.setItem(PK,JSON.stringify(o));else localStorage.removeItem(PK)}catch(e){}}
function closeDlg(){var d=document.getElementById('tlDlg');if(d)d.remove()}
function leaveAsk(){
 if(game){gameStop();setup();return}
 if(!run||run.done||run.dlgAt||document.getElementById('tlDlg'))return;
 run.dlgAt=Date.now();run.ta.blur();
 var d=document.createElement('div');d.id='tlDlg';d.className='tl-dlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
 d.innerHTML='<div class=\"tl-dlg-box\"><h3>Typing session in progress</h3><p>Leaving this screen will interrupt your current typing session. Please select one of the options below.</p>'
  +'<button class=\"tl-go\" id=\"tdC\">Continue Typing</button>'
  +'<button class=\"tl-dopt\" id=\"tdP\"><b>Pause and Save Progress</b><small>Your progress is stored on this device. You may resume it later from the Typing Lab.</small></button>'
  +'<button class=\"tl-dopt tl-danger\" id=\"tdX\"><b>Exit Without Saving</b><small>Your current progress will be discarded.</small></button></div>';
 document.body.appendChild(d);
 $('tdC').onclick=function(){if(!run)return;var g=Date.now()-run.dlgAt;if(run.t0){run.t0+=g;run.end+=g}run.dlgAt=0;closeDlg();run.ta.focus()};
 $('tdP').onclick=function(){if(!run)return;var started=!!run.t0;setPaused({cfg:cfg,st:{lang:st.lang,layout:st.layout,os:st.os},val:run.ta.value,ki:run.ki,er:run.er,bs:run.bs,started:started,elapsed:started?run.dlgAt-run.t0:0,ts:Date.now()});closeDlg();setup()};
 $('tdX').onclick=function(){closeDlg();setup()}}
window.rvsTypingExit=leaveAsk;
function resumeSaved(){var sv=getPaused();if(!sv)return;st.lang=sv.st.lang;st.layout=sv.st.layout;st.os=sv.st.os;cfg=sv.cfg;setPaused(null);kchk();start(sv)}
function eng(){return st.lang==='en'?'en':st.layout}
function layName(){var a=LAY[st.lang].filter(function(x){return x[0]===st.layout})[0];return a?a[1]:''}
function stop(){gameStop();clearInterval(tick);tick=null;run=null;window.__rvsTypingActive=false;closeDlg();document.body.classList.remove('rvs-hdroff')}
function lab(code,sh){var l=eng(),o;if(l==='inscript')o=(sh?S:N)[code];else if(l==='en')o=US(code,sh);else{var c=US(code,sh);o=c===undefined?'':TB[l][c];if(o===undefined)o=c;if(/[क-ह]्$/.test(o))o+='\u200D';if(l==='kruti'&&c)return(/^[ािीुूृॅॉॆॊेैोौंँः़्]/.test(o)?'◌':'')+o+'|'+c}return o?(/^[ािीुूृॅॉॆॊेैोौंँः़्]/.test(o)?'◌':'')+o:''}
function kbHtml(){return ROWS.map(function(r){return'<div class="kr">'+r.map(function(c){var sp=c==='Space',sh=/Shift/.test(c),f=FC[c];var n=sh||sp?(sh?'Shift':'Space'):lab(c,0),s=sh||sp?'':lab(c,1);return'<div class="kb'+(f!==undefined?' f'+f:' fs')+(sp?' sp':'')+(sh?' sh':'')+'" data-c="'+c+'"><b>'+esc(n.split('|')[0])+'</b><i>'+esc(s.split('|')[0])+'</i></div>'}).join('')+'</div>'}).join('')}
function opts(a,sel){return a.map(function(x){return'<option value="'+esc(x[0])+'"'+(x[0]===sel?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')}
var GAMES=[['balloon','🎈','Balloon Pop','Balloons rise. Pop them first.'],['bubble','🫧','Bubble Pop','Bubbles drift up. Type to pop.'],['fall','🌧','Falling Words','Words fall. Type them in time.']];
function gBest(t){try{return +localStorage.getItem('RVS_ATT::TYPING_GAME:'+t+':'+st.gd+':'+eng())||0}catch(e){return 0}}
var LG=[['Home row',[['Left hand','A S D F'],['Right hand','J K L ;'],['Full home row','A S D F G H J K L ;']]],
['Top row',[['Left hand','Q W E R T'],['Right hand','Y U I O P']]],
['Bottom row',[['Left hand','Z X C V B'],['Right hand','N M , . /'],['Pinky extras',"[ ] ' - ="]]],
['Numbers',[['Number row','1 2 3 4 5'],['Number row','6 7 8 9 0']]],
['Shift',[['Left-hand keys','Shift + left side'],['Right-hand keys','Shift + right side'],['Numbers and symbols','Shift + numbers, symbols'],['Mixed drill','All rows, both layers']]],
['Words and sentences',[['Short words',''],['Common words',''],['Simple sentences',''],['Matra and conjunct sentences',''],['Short exam paragraph',''],['Full speed test paragraph','']]]];
function levelsHtml(lp){
 var n=0,done=0,next=0,i,acc=function(k){return lp['L:'+eng()+':'+k]};
 for(i=1;i<=LV.length;i++){if(acc(i)>=90)done++;else if(!next)next=i}
 var names=[];LG.forEach(function(g){g[1].forEach(function(x){names.push(g[0]==='Words and sentences'||x[0]==='Full home row'?x[0]:g[0]+' · '+x[0])})});
 var h=next?'<button type="button" class="tl-go2" data-lv="'+next+'"><span><small>'+(done?'Continue · '+done+' of '+LV.length+' done':'Start here')+'</small><b>Level '+next+' · '+esc(names[next-1])+'</b></span><i aria-hidden="true">▶\uFE0E</i></button>'
  :'<div class="tl-go2"><span><small>'+done+' of '+LV.length+' done</small><b>All levels cleared ✓</b></span></div>';
 LG.forEach(function(g){h+='<p class="tl-lg">'+g[0]+'</p><div class="tl-ll">'+g[1].map(function(x){n++;var a=acc(n),ok=a>=90;
  return'<button type="button" class="tl-lr'+(ok?' ok':'')+(n===next?' nx':'')+'" data-lv="'+n+'"><i>'+(ok?'✓':n)+'</i><span>'+esc(x[0])+(x[1]?'<small>'+esc(x[1])+'</small>':'')+'</span><em>'+(a!==undefined?a+'%':(n===next?'→':''))+'</em></button>'}).join('')+'</div>'});
 return h}
function setup(){
 stop();var h=hist(),best=0,acc=0,lp=LP();h.forEach(function(r){if(r.net>best)best=r.net;if(r.acc>acc)acc=r.acc});
 var tab=function(m,t){return'<button class="tl-chip'+(st.mode===m?' on':'')+'" data-m="'+m+'">'+t+'</button>'};
 var sub=function(m,t){return'<button class="tl-chip'+(st.sub===m?' on':'')+'" data-sub="'+m+'">'+t+'</button>'};
 var pz=getPaused(),o=(pz?'<div class="tl-card tl-tight"><p class="tl-h">Paused session</p><p class="tl-note" style="margin:0 0 8px"><b>'+esc(pz.cfg.label||pz.cfg.exam)+'</b> • '+(pz.st.lang==='hi'?'Hindi':'English')+' • saved '+new Date(pz.ts).toLocaleString('en-IN')+'</p><div class="tl-row"><button class="tl-chip on" id="tlRs">Resume Session</button><button class="tl-chip" id="tlDs">Discard</button></div></div>':'');
 o+='<div class="tl-card tl-tight"><div class="tl-row tl-seg">'+tab('test','Typing Test')+tab('learn','Learn')+tab('sets','Practice')+'</div></div>';
 o+='<div class="tl-card tl-tight"><div class="tl-two"><div class="tl-row">'+[['hi','Hindi'],['en','English']].map(function(l){return'<button class="tl-chip'+(st.lang===l[0]?' on':'')+'" data-l="'+l[0]+'">'+l[1]+'</button>'}).join('')+'</div><select class="tl-in" id="tlLay" aria-label="Keyboard layout">'+opts(LAY[st.lang].map(function(x){return[x[0],x[1]]}),st.layout)+'</select></div>'
  +'<details class="tl-det"><summary>Layout notes and phone tips</summary>'+(NOTE[eng()]?'<p class="tl-note">'+NOTE[eng()]+'</p>':'')+(st.lang==='hi'&&!st.os?'<p class="tl-note">On a phone or tablet, select the English (QWERTY) keyboard. The selected layout converts each key into Hindi automatically.</p>':'')
  +(st.lang==='hi'&&st.layout!=='kruti'?'<label class="tl-note"><input type="checkbox" id="tlOs"'+(st.os?' checked':'')+'> I will type with my device\'s own Hindi keyboard (turn off built-in mapping)</label>':'')+'</details></div>';
 if(st.mode==='test'){
  o+='<div class="tl-card tl-tight"><label class="tl-lb">Exam</label><select class="tl-in" id="tlExam">'+opts(EXAMS.map(function(e){return[e,e]}),st.exam)+'</select>'
  +'<label class="tl-lb">Duration</label><div class="tl-row tl-scroll">'+DUR.map(function(d){return'<button class="tl-chip'+(st.mins===d?' on':'')+'" data-d="'+d+'">'+d+' min</button>'}).join('')+'</div>'
  +'<label class="tl-lb">Passage</label><div class="tl-row">'+PT[st.lang].map(function(p,i){return'<button class="tl-chip'+(st.pi===i?' on':'')+'" data-p="'+i+'">Passage '+(i+1)+'</button>'}).join('')+'</div>'
  +'<p class="tl-note">Duration and scoring are practice defaults, not official exam rules.</p></div><button class="tl-go" id="tlGo">Start Typing Test</button>'}
 else if(st.mode==='learn'){
  o+='<div class="tl-card tl-tight"><div class="tl-row">'+sub('lv','Levels · 20')+sub('gm','Games')+'</div>';
  if(st.sub==='gm'){
   o+='<div class="tl-row" style="margin:10px 0 8px">'+[['let','Letters'],['wor','Words']].map(function(x){return'<button class="tl-chip'+(st.gd===x[0]?' on':'')+'" data-gd="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'
   +'<div class="tl-gs">'+GAMES.map(function(g){return'<button class="tl-gc" data-g="'+g[0]+'"><span class="ge">'+g[1]+'</span><b>'+g[2]+'</b><small>'+g[3]+'</small><em>Best '+gBest(g[0])+'</em></button>'}).join('')+'</div>'
   +'<p class="tl-note">Type the key shown for each object before it reaches the edge. You have three lives. The next key is shown below the play area.</p>'}
  else o+='<p class="tl-note" style="margin:8px 0 0">Each level shows the key and the finger to use. A wrong key is shown in red and counted as an error, and typing continues. Score 90%+ accuracy to clear a level.</p>'+levelsHtml(lp);
  o+='</div>'}
 else{
  o+='<div class="tl-card tl-tight"><div class="tl-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 10px">'+PX.map(function(p,i){return'<button class="tl-chip'+(st.ex===i?' on':'')+'" data-ex="'+i+'">'+p[0]+'</button>'}).join('')+'</div><p class="tl-h">'+esc(EXAMS[st.ex])+'</p><p class="tl-note" style="margin:0 0 8px">'+PX[st.ex][5]+'</p><div style="display:grid;gap:6px">'+TEN.map(function(t,i){var n=(st.ex+1)*100+i+1,a=lp['S:'+eng()+':'+n];return'<button class="tl-lv" style="width:100%;text-align:left" data-set="'+n+'"><b>'+(i+1)+'</b><span>Set '+(i+1)+' · '+esc(t[0])+'</span><em>'+PX[st.ex][st.lang==='hi'?2:1]+' min'+(a!==undefined?' · best '+a+' WPM':'')+'</em></button>'}).join('')+'</div></div>'}
 o+='<details class="tl-card tl-tight tl-det"><summary>Your progress · '+h.length+' tests · best '+best+' WPM · '+acc+'%</summary>'+h.slice(0,5).map(function(r){return'<p class="tl-note" style="margin:6px 0 0">'+esc(r.exam)+' • '+esc(r.lay)+' • '+r.net+' WPM • '+r.acc+'% • '+new Date(r.ts).toLocaleDateString('en-IN')+'</p>'}).join('')+'</details>';
 root.innerHTML=o}
/* ===== Learning games (balloon, bubble, falling words) ===== */
var game=null;
function gameStop(){if(game){cancelAnimationFrame(game.raf);game=null}}
function gamePool(){var lay=eng(),hi=st.lang==='hi',src;
 if(st.gd==='let')src=hi?Array.from('कखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह'):Array.from('asdfghjklqwertyuiopzxcvbnm');
 else{src=[];pool(st.lang).forEach(function(t){t.replace(/[।.,]/g,'').split(' ').forEach(function(x){if(x&&src.indexOf(x)<0&&(hi?seg2(x)<=4:x.length<=6))src.push(x)})})}
 var out=[];src.forEach(function(t){var k=klist(lay,t);if(k&&k.length)out.push({text:t,keys:k})});return out}
function gameStart(type){var P=gamePool();if(!P.length)return;
 window.__rvsTypingActive=true;document.body.classList.add('rvs-hdroff');
 game={type:type,P:P,items:[],score:0,lives:3,combo:0,hit:0,miss:0,lock:null,last:performance.now(),spawn:0.2,over:false,raf:0};
 root.innerHTML='<div class="tl-card tl-tight" id="gBox"><div class="tl-top"><div class="tl-gst"><span>Score <b id="gS">0</b></span><span>Lives <b id="gL">❤❤❤</b></span><span>Combo <b id="gC">0</b></span></div><button class="tl-chip" id="gEx">Exit</button></div><div class="tl-arena '+type+'" id="gA"></div><div class="tl-hint" id="gH"></div><input class="tl-in" id="gIn" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Tap here and type"></div>';
 var inp=$('gIn');inp.focus();$('gA').onclick=function(){inp.focus()};$('gEx').onclick=function(){gameStop();setup()};
 inp.addEventListener('keydown',function(e){if(!game||game.over)return;if(/^(Shift|Control|Alt|Meta|CapsLock|Tab|Escape)/.test(e.code)||e.ctrlKey||e.metaKey||e.altKey)return;if(CODES[e.code]===undefined||e.keyCode===229)return;e.preventDefault();gFeed({c:e.code,s:e.shiftKey?1:0})});
 inp.addEventListener('input',function(){var v=inp.value;inp.value='';if(!game||game.over)return;Array.from(v).forEach(function(ch){var r=REV[ch];if(r)gFeed(r)})});
 gUi();game.raf=requestAnimationFrame(gTick)}
function gFlash(){var a=$('gA');if(a){a.classList.add('bad');setTimeout(function(){a.classList.remove('bad')},150)}}
function gUi(){var g=game;if(!g||!$('gS'))return;$('gS').textContent=g.score;$('gC').textContent=g.combo;$('gL').textContent=g.lives>0?new Array(g.lives+1).join('❤'):'—';
 var it=g.lock,k=it&&it.keys[it.idx];$('gH').innerHTML=k?'Next key: <b>'+esc(lab(k.c,k.s).split('|')[0]||(k.c==='Space'?'Space':k.c))+'</b> with <b>'+(FING[FC[k.c]]||'Thumb')+'</b>'+(k.s?' + Shift':''):'Type the first key of any object to select it.'}
function gFeed(k){var g=game,it=g.lock;
 function ok(x){return x&&x.c===k.c&&(!!x.s===!!k.s||x.c==='Space')}
 if(!it){var c=g.items.filter(function(i){return ok(i.keys[0])});c.sort(function(a,b){return b.prog-a.prog});it=c[0];if(it){g.lock=it;it.el.classList.add('lk')}}
 if(!it||!ok(it.keys[it.idx])){g.miss++;g.combo=0;gFlash();gUi();return}
 it.idx++;g.hit++;it.el.style.setProperty('--p',(100*it.idx/it.keys.length)+'%');
 if(it.idx>=it.keys.length){g.combo++;g.score+=it.keys.length*10*(1+Math.floor(g.combo/5));var e=it.el;e.classList.add('pop');setTimeout(function(){if(e.parentNode)e.parentNode.removeChild(e)},180);g.items.splice(g.items.indexOf(it),1);g.lock=null}
 gUi()}
function gSpawn(W){var g=game,A=$('gA'),t,tries=0;do{t=g.P[Math.floor(Math.random()*g.P.length)];tries++}while(tries<8&&g.items.some(function(i){return i.text===t.text}));
 var el=document.createElement('div');el.className='gi c'+Math.floor(Math.random()*6);el.textContent=t.text;A.appendChild(el);
 g.items.push({text:t.text,keys:t.keys,idx:0,d:0,prog:0,el:el,x:Math.random()*Math.max(1,W-(el.offsetWidth||60)-8)+4,ph:Math.random()*6})}
function gTick(now){var g=game;if(!g||g.over)return;var A=$('gA');if(!A)return;
 var H=A.clientHeight||280,W=A.clientWidth||300,dt=Math.min(.05,(now-g.last)/1000),lvl=1+Math.floor(g.score/150),sp=H/(10-Math.min(5,lvl*.6)),i;g.last=now;
 g.spawn-=dt;if(g.spawn<=0&&g.items.length<5){gSpawn(W);g.spawn=Math.max(1.1,2.6-lvl*.2)}
 for(i=g.items.length-1;i>=0;i--){var it=g.items[i],fall=g.type==='fall',h=it.el.offsetHeight||40;it.d+=sp*dt;it.prog=it.d/H;
  if(it.d>=H){if(it.el.parentNode)it.el.parentNode.removeChild(it.el);g.items.splice(i,1);if(g.lock===it)g.lock=null;g.lives--;g.combo=0;gFlash();gUi();if(g.lives<=0){gOver();return}continue}
  var x=it.x+(g.type==='bubble'?Math.sin(it.d/30+it.ph)*14:0),y=fall?it.d-h:H-it.d;it.el.style.transform='translate('+x+'px,'+y+'px)'}
 g.raf=requestAnimationFrame(gTick)}
function gOver(){var g=game;g.over=true;cancelAnimationFrame(g.raf);var key='RVS_ATT::TYPING_GAME:'+g.type+':'+st.gd+':'+eng(),best=gBest(g.type);
 if(g.score>best){best=g.score;try{localStorage.setItem(key,best)}catch(e){}}
 var acc=g.hit+g.miss?Math.round(g.hit*1000/(g.hit+g.miss))/10:0;
 $('gBox').innerHTML='<p class="tl-h">Game over</p><div class="tl-stats">'+[[g.score,'Score'],[best,'Best'],[acc+'%','Accuracy'],[g.miss,'Wrong keys']].map(function(x){return'<div class="tl-stat"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('')+'</div><div class="tl-row" style="margin-top:12px"><button class="tl-chip on" id="gAg">Play Again</button><button class="tl-chip" id="gBk">Back to Games</button></div>';
 $('gAg').onclick=function(){gameStart(g.type)};$('gBk').onclick=function(){gameStop();setup()}}
var PT={hi:[HP.slice(0,5).join(' '),HP.slice(5,10).join(' '),HP.slice(8,13).join(' ')],en:[EP.slice(0,4).join(' '),EP.slice(4,8).join(' ')]};
function units(){return false}
function uni(v){return st.lang==='hi'?v.normalize('NFD').replace(/\u200D/g,'').replace(/\u25CC\u093F$/,''):v}
function begin0(c){cfg=c;kchk();start()}
function startTest(){begin0({text:PT[st.lang][st.pi],mins:st.mins,exam:st.exam,label:''})}
/* exam-wise practice sets: [tab, en min, hi min, en chars, hi chars, pattern note] in EXAMS order */
var PX=[['DEO',15,15,2000,2000,'Data entry style: 8,000 key depressions per hour, 15 min.'],
['CG Vyapam',10,10,1750,1500,'10 min practice pattern. Please confirm with the latest CG Vyapam notice.'],
['CG Govt',15,15,2000,2000,'15 min practice pattern. Please confirm with the post’s notice.'],
['CPCT',15,15,2750,2750,'15 min each. Qualifying net speed: English 30, Hindi 20 WPM.'],
['SSC CHSL',10,10,1750,1500,'LDC/JSA: 10 min. English 35, Hindi 30 WPM.'],
['CGL DEST',15,15,2000,2000,'About 2,000 key depressions in 15 min. The exam is in English; Hindi is extra practice.'],
['RRB NTPC',10,10,1750,1500,'Target English 30, Hindi 25 WPM. Check your CEN: 2026 notices may not have a typing test.'],
['MP HC JJA',10,10,1750,1500,'10 min. English 35, Hindi 30 WPM.'],
['Raj HC',5,5,1200,1200,'5 min per language, at least 8,000 key depressions per hour.'],
['RSSB LDC',10,10,2500,2000,'10 min. English about 500 words, Hindi about 400 words.'],
['Allahabad HC',20,20,2500,2500,'RO/ARO style: about 500 words, 20 min, 25 WPM (English).'],
['Other State',10,10,1750,1500,'General 10 min pattern.']];
var TEN=[
['Digital India','Digital services have changed the way citizens deal with government offices. Certificates, bills and applications can now be filed online. A trained operator must enter every record with care and protect personal data.','डिजिटल सेवाओं ने सरकारी कार्यालयों में काम करने का तरीका बदल दिया है। अब प्रमाण पत्र, बिल और आवेदन ऑनलाइन जमा किए जा सकते हैं। कर्मचारी को हर अभिलेख सावधानी से दर्ज करना चाहिए।'],
['Constitution','The Constitution of India came into force on 26 January 1950. It guarantees fundamental rights and also reminds citizens of their duties. Every public servant is expected to act within its limits.','भारत का संविधान देश का सर्वोच्च कानून है। यह नागरिकों को मौलिक अधिकार देता है और कर्तव्यों की याद भी दिलाता है। प्रत्येक लोक सेवक से इसके अनुसार कार्य करने की अपेक्षा की जाती है।'],
['Environment','Clean air and safe water are essential for a healthy society. Trees reduce heat, hold the soil and support wildlife. Saving water at home is a small step with a large effect.','स्वस्थ समाज के लिए शुद्ध हवा और साफ पानी आवश्यक हैं। पेड़ गर्मी कम करते हैं और मिट्टी को बचाते हैं। घर में पानी की बचत एक छोटा कदम है, परंतु इसका प्रभाव बड़ा होता है।'],
['Judiciary','The court keeps a record of every case filed before it. Notices are issued to the parties and the next date of hearing is fixed. An error in a name or number can delay justice.','न्यायालय अपने सामने आने वाले हर मामले का अभिलेख रखता है। पक्षकारों को सूचना भेजी जाती है और अगली सुनवाई की तारीख तय होती है। नाम या संख्या की गलती से न्याय में देरी हो सकती है।'],
['Agriculture','Agriculture gives work to a large part of the rural population. Timely rain, good seed and fair prices matter to every farmer. Irrigation and storage can reduce losses after the harvest.','कृषि से गांवों की बड़ी आबादी को रोजगार मिलता है। समय पर वर्षा, अच्छे बीज और उचित मूल्य हर किसान के लिए जरूरी हैं। सिंचाई और भंडारण से फसल का नुकसान कम होता है।'],
['Education','Education builds knowledge as well as character. A library, a patient teacher and regular practice can change the future of a student. Learning should continue even after school.','शिक्षा से ज्ञान के साथ चरित्र का भी निर्माण होता है। पुस्तकालय, धैर्यवान शिक्षक और नियमित अभ्यास विद्यार्थी का भविष्य बदल सकते हैं। सीखना विद्यालय के बाद भी जारी रहना चाहिए।'],
['Health','Good health depends on balanced food, exercise and enough sleep. Primary health centres provide vaccines and basic treatment. Cleanliness prevents many common diseases.','अच्छा स्वास्थ्य संतुलित भोजन, व्यायाम और पूरी नींद पर निर्भर करता है। प्राथमिक स्वास्थ्य केंद्र टीके और सामान्य उपचार देते हैं। स्वच्छता से अनेक रोगों से बचाव होता है।'],
['Office Letter','Sir, with reference to your letter on the subject cited above, the required report is enclosed herewith. You are requested to examine the details and send your comments within fifteen days.','महोदय, उपर्युक्त विषय में आपके पत्र के संदर्भ में वांछित प्रतिवेदन इसके साथ संलग्न है। आपसे अनुरोध है कि विवरण की जांच कर पंद्रह दिन के भीतर अपनी टिप्पणी भेजें।'],
['Data Records','Record 1045: Anil Verma, Ward 12, amount Rs. 3,750, dated 08/04/2026. Record 1046: Sunita Rao, Ward 7, amount Rs. 12,480, dated 19/05/2026. Verify each entry before saving the file.','पंजी में हर आवेदक का नाम, पता, वार्ड और राशि दर्ज की जाती है। फाइल सुरक्षित करने से पहले प्रत्येक प्रविष्टि का मिलान मूल कागज से करना चाहिए।'],
['Economy','Small industries create jobs and bring income to towns and villages. Bank credit, skill training and reliable power help them grow. Honest accounts build trust with buyers.','लघु उद्योग रोजगार पैदा करते हैं और कस्बों तथा गांवों में आय बढ़ाते हैं। बैंक ऋण, कौशल प्रशिक्षण और नियमित बिजली से इनका विकास होता है। सही हिसाब से भरोसा बनता है।']];
function exText(lang,ex,i){var p=PX[ex],j=lang==='hi'?2:1,max=p[lang==='hi'?4:3],t=TEN.map(function(_,k){return TEN[(i+k*(ex%2?3:1))%10][j]}).join(' ')+' '+shuf(pool(lang),ex*31+i+1).join(' ');while(t.length<max)t+=' '+t;var c=t.lastIndexOf(' ',max);return t.slice(0,c)}
function startSet(n){var ex=Math.floor(n/100)-1,i=n%100-1,p=PX[ex],m=p[st.lang==='hi'?2:1];begin0({text:exText(st.lang,ex,i),mins:m,exam:EXAMS[ex],label:p[0]+' Set '+(i+1)+' · '+TEN[i][0],set:n})}
function startLevel(n){var l=eng(),lk=levelKeys(l==='en'?'en':l,st.lang,n),keys,text;if(!Array.isArray(lk)){keys=lk.keys;text=lk.text}else{keys=lk;text=sim(l,keys)}
 if(!keys){if(window.rvsToast)rvsToast('This level text is not typable on this layout.');return}
 begin0({text:text,mins:30,exam:'Level '+n,label:'Level '+n+' · '+LV[n-1][0],keys:keys,lvl:n})}
function start(rs){
 window.__rvsTypingActive=true;var txt=st.lang==='hi'?cfg.text.normalize('NFD'):cfg.text,leg=units(),u=leg?Array.from(rkeys(txt,'kruti')):seg(txt),lay=eng();
 document.body.classList.add('rvs-hdroff');
 root.innerHTML='<div class="tl-card" id="tlBox"><div class="tl-top"><div><b>'+esc(cfg.label||cfg.exam)+'</b><div class="tl-note" style="margin:0">'+esc(cfg.label?cfg.exam+' • ':'')+(st.lang==='hi'?'Hindi':'English')+' • '+esc(layName())+(cfg.keys?'':' • '+cfg.mins+' min')+'</div></div><div class="tl-row"><button class="tl-chip" id="tlFs">Fullscreen</button><button class="tl-chip" id="tlEx">Exit</button></div></div>'
 +'<div class="tl-stats">'+[['tT','Time Left'],['tG','Gross WPM'],['tN','Net WPM'],['tA','Accuracy'],['tY','Typed'],['tC','Correct'],['tW','Incorrect'],['tB','Backspace']].map(function(x){return'<div class="tl-stat"><b id="'+x[0]+'">0</b><span>'+x[1]+'</span></div>'}).join('')+'</div>'
 +(cfg.keys?'<div class="tl-hint" id="tlH"></div>':'')
 +'<div class="tl-pass'+(leg?' kd':'')+'" id="tlP" style="margin-top:10px">'+u.map(function(c,i){return'<span data-i="'+i+'">'+esc(c)+'</span>'}).join('')+'</div>'
 +'<textarea id="tlIn" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Start typing here…"></textarea>'
 
 +(cfg.keys?'<div class="tl-kb" id="tlKb">'+kbHtml()+'</div>':'')
 +'<button class="tl-go" id="tlFin">Finish</button><p class="tl-note">Timer starts with your first key. Paste is disabled. Speed uses 5 characters = 1 word (practice default).</p></div>';
 var ta=$('tlIn'),sp=[].slice.call($('tlP').children),ki=0,er=0;
 run={u:u,leg:leg,t0:0,end:0,bs:0,comp:false,prev:'',skip:0,dlgAt:0,ta:ta,sp:sp,done:false,get ki(){return ki},get er(){return er}};
 $('tT').textContent=cfg.keys?'—':cfg.mins+':00';
 function begin(){if(!run.t0){run.t0=Date.now();run.end=run.t0+cfg.mins*60000;tick=setInterval(function(){if(!run||run.dlgAt)return;if(run.end-Date.now()<=0)finish();else upd()},250)}}
 function setV(v,p){ta.value=v;run.prev=v;ta.setSelectionRange(p,p)}
 function hint(){if(!cfg.keys)return;var k=cfg.keys[ki],kb=$('tlKb');if(!kb||run.done)return;[].forEach.call(kb.querySelectorAll('.nx'),function(x){x.classList.remove('nx')});if(!k)return;
  var el=kb.querySelector('[data-c="'+k.c+'"]');if(el)el.classList.add('nx');
  if(k.s){var left=FC[k.c]>=4&&FC[k.c]<=7,sh=kb.querySelector('[data-c="'+(left?'ShiftLeft':'ShiftRight')+'"]');if(sh)sh.classList.add('nx')}
  var a=lab(k.c,k.s).split('|')[0]||(k.c==='Space'?'Space':k.c);$('tlH').innerHTML='Press <b>'+esc(a)+'</b> with <b>'+FING[FC[k.c]]+'</b>'+(k.s?' + <b>'+(FC[k.c]>=4&&FC[k.c]<=7?'Left':'Right')+' Shift</b>':'')+' &nbsp;<small>('+(ki+1)+'/'+cfg.keys.length+')</small>'}
 function flash(){ta.classList.add('bad');setTimeout(function(){ta.classList.remove('bad')},150)}
 ta.addEventListener('keydown',function(e){
  if(run.dlgAt){e.preventDefault();return}
  if(/^(Shift|Control|Alt|Meta|CapsLock|Tab|Escape)/.test(e.code)||e.key==='Dead')return;
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();return}
  if(CODES[e.code]===undefined||e.keyCode===229)return; /* virtual keyboard: the input handler below converts the character */
  var mapped=st.lang==='hi'&&!st.os;
  if(cfg.keys){
   var x=cfg.keys[ki];if(!x){e.preventDefault();return}
   if(e.code!==x.c||(!!e.shiftKey!==!!x.s&&x.c!=='Space')){er++;flash()}
   begin();ki++;
  }
  if(mapped){var r=press(lay,ta.value,ta.selectionStart,e.code,e.shiftKey);if(r){e.preventDefault();begin();setV(r[0],r[1]);onIn()}else if(e.key.length===1)run.skip=1}
  else if(e.key.length===1)run.skip=1;
  hint()});
 function onIn(){if(!run||run.comp||run.done)return;begin();upd(true);if(cfg.keys){if(ki>=cfg.keys.length)finish()}else if((run.leg?Array.from(ta.value).length:seg(uni(ta.value)).length)>=u.length)finish()}
 /* Works for every keyboard: compares the new text with the last accepted text, then converts newly typed characters through the selected layout. */
 ta.addEventListener('input',function(){
  if(!run||run.done)return;
  var nv=ta.value,ov=run.prev;
  if(run.skip){run.skip=0;run.prev=nv;run.comp=false;onIn();return}
  if(nv===ov)return;
  var mapped=st.lang==='hi'&&!st.os,a=0,b=0;
  while(a<ov.length&&a<nv.length&&ov[a]===nv[a])a++;
  while(b<ov.length-a&&b<nv.length-a&&ov[ov.length-1-b]===nv[nv.length-1-b])b++;
  var removed=ov.length-a-b,ins=nv.slice(a,nv.length-b);
  if(!ins){
   if(cfg.keys){ta.value=ov;ta.setSelectionRange(ov.length,ov.length);return}
   if(ov.slice(a)==='ि'&&nv.charAt(a-1)==='\u25CC'){nv=nv.slice(0,a-1)+nv.slice(a);ta.value=nv;ta.setSelectionRange(a-1,a-1)}
   if(ov.charAt(a)==='\u200D'&&nv.charAt(a-1)==='्'){nv=nv.slice(0,a-1)+nv.slice(a);ta.value=nv;ta.setSelectionRange(a-1,a-1)}
   run.bs++;pi=0;run.prev=nv;run.comp=false;begin();onIn();return}
  if(!mapped&&!cfg.keys){run.prev=nv;onIn();return}
  var v=ov.slice(0,a)+ov.slice(a+removed),p=a;
  Array.from(ins).forEach(function(ch){
   var rv=REV[ch];
   if(cfg.keys){var xk=cfg.keys[ki];if(!xk)return;if(!rv||rv.c!==xk.c||(rv.s!==xk.s&&xk.c!=='Space')){er++;flash()}ki++}
   var res=(mapped&&rv)?press(lay,v,p,rv.c,rv.s):(mapped&&lay==='kruti'&&ALT[ch])?rem(v,p,ch,lay):null;
   if(res){v=res[0];p=res[1]}else{v=v.slice(0,p)+ch+v.slice(p);p+=ch.length}});
  run.comp=false;begin();setV(v,p);onIn();hint()});
 ta.addEventListener('compositionstart',function(){if(!(st.lang==='hi'&&!st.os)&&!cfg.keys)run.comp=true});
 ta.addEventListener('compositionend',function(){run.comp=false;run.prev=ta.value;onIn()});
 ['paste','cut','drop','contextmenu'].forEach(function(n){ta.addEventListener(n,function(e){e.preventDefault()})});
 $('tlFin').onclick=finish;$('tlEx').onclick=leaveAsk;
 $('tlFs').onclick=function(){var b=$('tlBox'),h=document.documentElement,on=b.classList.toggle('tl-full');this.textContent=on?'Exit Fullscreen':'Fullscreen';try{if(on&&matchMedia('(pointer:coarse)').matches)return;var f=on?(h.requestFullscreen||h.webkitRequestFullscreen):(document.fullscreenElement||document.webkitFullscreenElement)&&(document.exitFullscreen||document.webkitExitFullscreen);var p=f&&f.call(on?h:document);if(p&&p.catch)p.catch(function(){})}catch(e){}};
$('tlFs').onmousedown=function(e){e.preventDefault()};
$('tlEx').addEventListener('click',function(){try{if(document.fullscreenElement)document.exitFullscreen().catch(function(){})}catch(e){}});
 run.hint=hint;
 if(rs){ki=rs.ki;er=rs.er;run.bs=rs.bs;ta.value=rs.val;run.prev=rs.val;if(rs.started){run.t0=Date.now()-rs.elapsed;run.end=run.t0+cfg.mins*60000;tick=setInterval(function(){if(!run||run.dlgAt)return;if(run.end-Date.now()<=0)finish();else upd()},250)}upd(true)}
 hint();ta.focus();
}
function typedUnits(){return run.leg?Array.from(run.ta.value):seg(uni(run.ta.value))}
function calc(){var t=typedUnits(),n=t.length,c=0,i,u=run.u;for(i=0;i<n;i++)if(t[i]===u[i])c++;
 var T=n,C=c;if(cfg.keys){T=run.ki;C=Math.max(0,run.ki-run.er)}
 var el=run.t0?Math.min(Math.max((Date.now()-run.t0)/60000,1/60),cfg.mins):1/60;
 return{typed:T,correct:C,wrong:T-C,gross:Math.round(T/5/el),net:Math.max(0,Math.round(C/5/el)),acc:T?Math.round(C/T*1000)/10:0,el:el,t:t}}
function upd(full){var r=calc(),rem=run.t0?Math.max(0,run.end-Date.now()):cfg.mins*60000,m=Math.floor(rem/60000),s=Math.floor(rem/1000)%60;
 if(!cfg.keys)$('tT').textContent=m+':'+(s<10?'0':'')+s;else $('tT').textContent=run.t0?Math.floor((Date.now()-run.t0)/1000)+'s':'—';
 $('tG').textContent=r.gross;$('tN').textContent=r.net;$('tA').textContent=r.acc+'%';$('tY').textContent=r.typed;$('tC').textContent=r.correct;$('tW').textContent=r.wrong;$('tB').textContent=run.bs;
 var pv=$('tlPv');if(pv)pv.textContent='Unicode preview: '+uni(run.ta.value);
 if(full){var sp=run.sp,i,k=r.t.length;for(i=0;i<sp.length;i++){sp[i].className=i<k?(r.t[i]===run.u[i]?'ok':(i===k-1&&run.u[i]&&r.t[i].indexOf(run.u[i])===0&&r.t[i].length>run.u[i].length?'cur':'bad')):(i===k?'cur':'')}
  var c=sp[Math.min(k,sp.length-1)];if(c&&c.offsetTop>$('tlP').scrollTop+120)$('tlP').scrollTop=c.offsetTop-60}}

function finish(){if(!run||run.done)return;run.done=true;window.__rvsTypingActive=false;closeDlg();clearInterval(tick);var r=calc();
 var res={exam:cfg.label||cfg.exam,lang:st.lang,lay:layName(),mins:cfg.mins,gross:r.gross,net:r.net,acc:r.acc,typed:r.typed,correct:r.correct,wrong:r.wrong,bs:run.bs,secs:Math.round(r.el*60),ts:Date.now()};
 saveH(res);document.body.classList.remove('rvs-hdroff');
 var msg='Status: Practice completed. No official pass mark applied — exam cut-offs are not configured.',nx='';
 if(cfg.lvl){saveLP('L:'+eng()+':'+cfg.lvl,Math.round(r.acc));var ok=r.acc>=90;msg=ok?'Level cleared ✓ (accuracy 90%+).':'Level not cleared yet — you need 90% accuracy. Try again.';if(ok&&cfg.lvl<20)nx='<button class="tl-chip" id="tlNx">Next Level →</button>'}
 if(cfg.set)saveLP('S:'+eng()+':'+cfg.set,r.net);
 root.innerHTML='<div class="tl-card"><p class="tl-h">Typing Result</p><h3 style="margin:0 0 10px">'+esc(res.exam)+'</h3><p class="tl-note" style="margin:0 0 10px">'+(res.lang==='hi'?'Hindi':'English')+' • '+esc(res.lay)+' • '+new Date(res.ts).toLocaleString('en-IN')+'</p><div class="tl-stats">'
 +[[res.gross,'Gross WPM'],[res.net,'Net WPM'],[res.acc+'%','Accuracy'],[res.secs+'s','Time Taken'],[res.typed,'Total Typed'],[res.correct,'Correct'],[res.wrong,'Incorrect'],[res.bs,'Backspaces']].map(function(x){return'<div class="tl-stat"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('')
 +'</div><p class="tl-note">'+msg+'</p></div><button class="tl-go" id="tlDl">⬇ Download Scorecard</button><div class="tl-row" style="margin-top:10px"><button class="tl-chip" id="tlRe">Retry</button>'+nx+'<button class="tl-chip" id="tlBk">Back to Typing Lab</button></div>';
 var c0=cfg;$('tlRe').onclick=function(){cfg=c0;start()};$('tlBk').onclick=setup;$('tlDl').onclick=function(){card(res)};
 if($('tlNx'))$('tlNx').onclick=function(){startLevel(c0.lvl+1)}}

function card(r){var c=document.createElement('canvas');c.width=900;c.height=1000;var x=c.getContext('2d');
 x.fillStyle='#f3f5f9';x.fillRect(0,0,900,1000);var g=x.createLinearGradient(0,0,900,0);g.addColorStop(0,'#101b32');g.addColorStop(1,'#244b87');x.fillStyle=g;x.fillRect(0,0,900,200);x.fillStyle='#e8a317';x.fillRect(0,200,900,6);
 function fin(){x.textAlign='center';x.fillStyle='#f5d27a';x.font='bold 44px Arial';x.fillText('RVS VIDYAPEETH',450,95+(lg?0:20));x.fillStyle='#fff';x.font='24px Arial';x.fillText('Typing Scorecard',450,140+(lg?0:20));
  var nm=(($('hpName')||{}).textContent||'').trim();x.fillStyle='#172033';x.font='bold 30px Arial';x.fillText(r.exam,450,270);x.font='20px Arial';x.fillStyle='#667085';x.fillText((nm&&nm!=='Welcome'?nm+' • ':'')+(r.lang==='hi'?'Hindi':'English')+' • '+r.lay,450,305);x.fillText(new Date(r.ts).toLocaleString('en-IN'),450,335);
  var it=[['Gross Speed',r.gross+' WPM'],['Net Speed',r.net+' WPM'],['Accuracy',r.acc+'%'],['Time Taken',r.secs+' s'],['Total Typed',r.typed],['Correct',r.correct],['Incorrect',r.wrong],['Backspaces',r.bs]];
  it.forEach(function(v,i){var X=60+(i%2)*400,Y=380+Math.floor(i/2)*135;x.fillStyle='#fff';x.strokeStyle='#e0e5ed';x.lineWidth=2;x.beginPath();x.roundRect?x.roundRect(X,Y,380,115,16):x.rect(X,Y,380,115);x.fill();x.stroke();x.textAlign='center';x.fillStyle='#101b32';x.font='bold 40px Arial';x.fillText(v[1],X+190,Y+58);x.fillStyle='#667085';x.font='20px Arial';x.fillText(v[0],X+190,Y+92)});
  x.fillStyle='#667085';x.font='16px Arial';x.fillText('Practice result • not an official examination score',450,960);
  var a=document.createElement('a');a.download='RVS_Typing_Scorecard.png';a.href=c.toDataURL('image/png');a.click()}
 var lg=0,im=document.querySelector('header .logo');if(im&&im.src){var I=new Image();I.onload=function(){var h=90,w=Math.min(110,I.width*h/I.height),h2=I.height*w/I.width;x.drawImage(I,40,100-h2/2,w,h2);lg=1;fin()};I.onerror=fin;I.src=im.src}else fin()}

root.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
 if(d.m){st.mode=d.m;setup()}
 else if(d.sub){st.sub=d.sub;setup()}
 else if(d.gd){st.gd=d.gd;setup()}
 else if(d.g)gameStart(d.g)
 else if(d.l){st.lang=d.l;st.layout=LAY[st.lang][0][0];st.pi=0;setup()}
 else if(d.d){st.mins=+d.d;setup()}
 else if(d.p){st.pi=+d.p;setup()}
 else if(d.lv)startLevel(+d.lv)
 else if(d.ex){st.ex=+d.ex;setup()}
 else if(d.set)startSet(+d.set)
 else if(b.id==='tlGo')startTest()
 else if(b.id==='tlRs')resumeSaved()
 else if(b.id==='tlDs'){setPaused(null);setup()}});
root.addEventListener('change',function(e){var t=e.target;
 if(t.id==='tlOs')st.os=t.checked;
 else if(t.id==='tlLay'){st.layout=t.value;setup()}
 else if(t.id==='tlExam'){st.exam=t.value}});
window.__tl={stop:stop,g:{start:gameStart,feed:function(k){gFeed(k)},get:function(){return game}}};setup();
})();
