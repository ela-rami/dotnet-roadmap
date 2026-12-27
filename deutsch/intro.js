'use strict';
const el=id=>document.getElementById(id);
const lines=[
 ['Hallo!', 'Ciao!', 'Fai sentire la h con un soffio leggero.'],
 ['Ich heiße Lea.', 'Mi chiamo Lea.', 'In heiße, ei suona circa come “ai” e ß è una s sorda.'],
 ['Ich komme aus Graz.', 'Vengo da Graz.', 'La z finale di Graz suona come ts.'],
 ['Ich komme aus Italien.', 'Vengo dall’Italia.', 'Ripeti aus Italien prima di aggiungere il resto.'],
 ['Und du?', 'E tu?', 'Allunga la u di du senza aggiungere una vocale finale.'],
 ['Wie heißt du?', 'Come ti chiami?', 'La w suona come una v italiana. In wie la i è lunga.'],
 ['Woher kommst du?', 'Da dove vieni?', 'Ascolta la seconda sillaba accentata di woher. Rispondi con Ich komme aus …']
];
const prompts={intro:'Hallo! Ich heiße Lea. Ich komme aus Graz. Und du? Wie heißt du?',test:'Hallo! Woher kommst du? Und wie heißt du?'};
const player=new Audio();
const synth=window.speechSynthesis, Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
let voices=[],index=1,stream,recorder,recognizer,busy=false,timer,clip,utterance;
const target=()=>lines[index][0];
const buttons=[...document.querySelectorAll('[data-sound]')];
const canRecord=!!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
function lock(value){
 busy=value;
 el('record').disabled=value||!canRecord;
 el('recognize').disabled=value||!Rec;
 buttons.forEach(b=>b.disabled=value);
 document.querySelectorAll('.phrase').forEach(b=>b.disabled=value);
}
function silence(){player.pause();utterance=null;synth?.cancel();el('take').pause()}
function populate(){
 const old=el('voice').value;
 voices=(synth?.getVoices()||[]).filter(v=>/^de([-_]|$)/i.test(v.lang));
 const weight=v=>(/premium|enhanced|natural|neural/i.test(v.name)?4:0)+(/de-DE/i.test(v.lang)?2:0)+(v.localService?1:0);
 voices.sort((a,b)=>weight(b)-weight(a));
 el('voice').replaceChildren(new Option('Lea · voce sintetica della lezione','lesson'));
 voices.forEach(v=>el('voice').add(new Option(v.name+' · '+v.lang,v.voiceURI)));
 el('voice').value=voices.some(v=>v.voiceURI===old)?old:'lesson';
}
populate();synth?.addEventListener('voiceschanged',populate);
function play(key,slow=false){
 if(busy)return;
 silence();
 const info=key==='intro'?el('soundInfo'):key==='test'?el('testInfo'):el('mic');
 if(!el('voice').value||el('voice').value==='lesson'){
  const name=key==='target'?(index===6?'woher':index):key;
  player.src='./'+name+'.mp3';player.playbackRate=slow?0.76:1;
  info.textContent='';
  player.play().catch(e=>{if(e.name!=='AbortError')info.textContent='Audio non disponibile. Riprova o scegli una voce del dispositivo nella sezione 01.'});
  return;
 }
 if(!synth||!window.SpeechSynthesisUtterance){info.textContent='Audio vocale non disponibile. Prova un altro browser.';return}
 const u=new SpeechSynthesisUtterance(prompts[key]||target());
 utterance=u;
 const voice=voices.find(v=>v.voiceURI===el('voice').value);
 if(voice)u.voice=voice;
 u.lang=voice?.lang||'de-DE';u.rate=slow?0.74:1;
 info.textContent=voice?'Voce · '+voice.name:'Voce automatica richiesta in tedesco. Se non funziona, verifica le voci installate.';
 u.onerror=()=>{if(utterance===u)info.textContent='Audio non disponibile. Seleziona un’altra voce tedesca o installane una.'};
 synth.speak(u);
}
buttons.forEach(b=>b.onclick=()=>play(b.dataset.sound,b.hasAttribute('data-slow')));
el('silence').onclick=silence;
function clearClip(){
 el('take').pause();el('take').hidden=true;el('take').removeAttribute('src');el('take').load();
 if(clip)URL.revokeObjectURL(clip);clip=null;el('clear').disabled=true;
}
function choose(i){
 if(busy)return;
 if(index!==i){clearClip();el('heard').textContent=Rec?'':'Riconoscimento non supportato qui.'}
 index=i;el('target').textContent=target();el('tip').textContent=lines[i][2];
 [...el('choices').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
}
lines.forEach(([de,it],i)=>{
 const b=document.createElement('button'),title=document.createElement('span'),sub=document.createElement('small');
 b.className='phrase';title.lang='de';title.textContent='▶ '+de;sub.textContent=it;
 b.append(title,sub);b.onclick=()=>{choose(i);play('target')};el('choices').append(b);
});
choose(index);lock(false);
if(!canRecord)el('mic').textContent='Registratore non supportato qui. Usa il registratore del telefono.';
if(!Rec)el('heard').textContent='Riconoscimento non supportato qui. Puoi comunque ripetere a voce.';
el('listenForm').onsubmit=e=>{
 e.preventDefault();const p=el('person').value==='Lea',c=el('place').value==='Graz';
 el('feedback').textContent=p&&c?'Esatto! Ora ripeti le prime tre frasi.':!p&&!c?'Riascolta a velocità ridotta. Cerca heiße e aus.':p?'Nome corretto. Quale città segue aus?':'Città corretta. Che nome segue heiße?';
};
const norm=s=>s.toLowerCase().normalize('NFC').replace(/[.!?,]/g,'').trim().replace(/\s+/g,' ');
el('writeForm').onsubmit=e=>{
 e.preventDefault();const t=norm(el('write').value);
 el('written').textContent=t==='wie heißt du'?'Corretto! Ora chiedilo a voce.':t==='wie heisst du'?'Corretto in ortografia svizzera. In Austria scrivi heißt.':t==='wie heiße du'?'Con du cambia la desinenza del verbo. Riprova.':'Riprova. Prima la parola interrogativa, poi il verbo e infine il pronome.';
};
function release(){
 clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;
 el('stop').disabled=true;lock(false);
}
function stop(){if(recorder?.state==='recording')recorder.stop()}
el('stop').onclick=stop;
el('clear').onclick=()=>{clearClip();el('mic').textContent='Registrazione eliminata.'};
el('record').onclick=async()=>{
 if(busy)return;
 silence();lock(true);el('mic').textContent='Attendo il microfono…';
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(document.hidden){release();return}
  const chunks=[];recorder=new MediaRecorder(stream);
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onstop=()=>{
   release();if(!chunks.length){el('mic').textContent='Nessun audio ricevuto. Riprova.';return}
   clearClip();clip=URL.createObjectURL(new Blob(chunks,{type:chunks[0].type||recorder.mimeType}));
   el('take').src=clip;el('take').hidden=false;el('clear').disabled=false;
   el('mic').textContent='Riascoltati, poi premi Modello. Confronta un suono alla volta.';
  };
  recorder.onerror=()=>{release();el('mic').textContent='Registrazione interrotta.'};
  recorder.start();clearClip();el('stop').disabled=false;timer=setTimeout(stop,12000);
  el('mic').textContent='Sto registrando. Ripeti la frase.';
 }catch{release();el('mic').textContent='Microfono non disponibile. Verifica permessi e connessione HTTPS.'}
};
el('take').onplay=()=>{player.pause();synth?.cancel()};
el('recognize').onclick=()=>{
 if(busy||!Rec)return;
 silence();lock(true);const msg=el('heard');msg.textContent='Ripeti ora la frase selezionata.';
 try{
  const r=recognizer=new Rec();r.lang='de-DE';r.continuous=false;r.interimResults=false;
  r.onresult=e=>{
   const t=e.results[0][0].transcript;
   msg.textContent='Ho capito “'+t+'”. '+(norm(t)===norm(target())?'Le parole coincidono.':'Il testo è diverso. Riprova o confronta la registrazione. Anche il riconoscitore può sbagliare.');
  };
  r.onerror=()=>msg.textContent='Trascrizione non disponibile. Controlla rete, permessi e supporto del browser.';
  r.onend=()=>{clearTimeout(timer);lock(false);recognizer=null;if(msg.textContent.startsWith('Ripeti ora'))msg.textContent='Nessuna frase rilevata.'};
  r.start();timer=setTimeout(()=>r.stop(),10000);
 }catch{lock(false);msg.textContent='Impossibile avviare il riconoscimento.'}
};
function pause(){silence();stop();recognizer?.abort()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
const boxes=[...document.querySelectorAll('[data-done]')],key='de-a1-01-v1',names=['ascolto','domanda scritta','ripetizione','dialogo'];
function summary(){
 const count=boxes.filter(b=>b.checked).length,idx=boxes.findIndex(b=>!b.checked);
 document.querySelector('progress').value=count;
 el('status').textContent=count+'/4 attività · '+(idx<0?'Prossimo passo: verifica con il tutor':'Riprendi da '+names[idx]);
}
try{const data=JSON.parse(localStorage.getItem(key)||'[]');boxes.forEach((b,i)=>b.checked=data[i]===true)}catch{}
boxes.forEach(b=>b.onchange=()=>{
 summary();try{localStorage.setItem(key,JSON.stringify(boxes.map(x=>x.checked)))}catch{el('storage').textContent='Salvataggio locale non disponibile. Copia il punto di ripresa.'}
});
summary();
async function copy(text,id){
 try{await navigator.clipboard.writeText(text);el(id).textContent='Copiato.'}
 catch{el(id).textContent=text}
}
el('copy').onclick=()=>copy(el('prompt').textContent,'copied');
el('resume').onclick=()=>copy('DE-A1-01 · Autovalutazione. '+boxes.map((b,i)=>names[i]+(b.checked?' fatto':' in sospeso')).join(', ')+'. '+el('status').textContent,'report');
