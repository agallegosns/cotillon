/* Red: la misma partida por cuatro caminos. Claude (base de datos de la página), hosting con api.php,
   GitHub Pages u otra web fija (mensajes cifrados por un servicio público de MQTT) o pestañas del mismo navegador. */
const BROKERS=window.COT_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const Net=(()=>{
 const oye={},cache={},vuelo={},pend={};let modo=null,db=null,cli=null,llave=null,bi=0,dado={},cola=Promise.resolve(),bc=null,sala='',clave='',v=0,mal=0,listo=null;
 const avisa=(d,x)=>{const s=JSON.stringify(x);if(cache[d]===s)return;cache[d]=s;oye[d]?.forEach(f=>f(x))};
 const copia=o=>JSON.parse(JSON.stringify(o));
 const tema=d=>'cotillon-familia/'+sala+'/'+d,azar=n=>{const L='BCDFGHJKLMNPRSTVWXYZ';return Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>L[x%20]).join('')};
 const cifra=async x=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},llave,new TextEncoder().encode(JSON.stringify(x)))),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o};
 const abreM=async b=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},llave,b.slice(12))));
 const conM=u=>new Promise(ok=>{const c=mqtt.connect(u,{protocolVersion:5,clean:true,clientId:'cot'+azar(12),connectTimeout:6000,reconnectPeriod:1500,keepalive:25});let f=0;const t=setTimeout(()=>{if(!f){f=1;c.end(true);ok(null)}},7000);c.on('connect',()=>{if(!f){f=1;clearTimeout(t);ok(c)}});c.on('error',()=>{})});
 async function abreMq(vista,docs,cod,cla,br){
  if(!window.mqtt)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='mqtt.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  if(vista==='tv'){let g=null;try{g=JSON.parse(localStorage.cotSala2)}catch(e){}if(!g?.r)g={r:azar(10),k:azar(24),b:0};sala=g.r;clave=g.k;
   for(let i=0;i<BROKERS.length&&!cli;i++){bi=(g.b+i)%BROKERS.length;cli=await conM(BROKERS[bi])}if(!cli)return false;try{localStorage.cotSala2=JSON.stringify({r:sala,k:clave,b:bi})}catch(e){}}
  else{if(!cod||!cla){N.sin?.();modo='mqtt';return true}sala=cod;clave=cla;bi=+br||0;for(let n=0;n<4&&!cli;n++)cli=await conM(BROKERS[bi]);if(!cli){N.sin?.();modo='mqtt';return true}}
  llave=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode(clave)),'AES-GCM',false,['encrypt','decrypt']);
  modo='mqtt';let hay=0,bien;const llega=new Promise(f=>bien=f);
  cli.on('message',(t,b)=>{const d=t.split('/').pop();if(d==='pide'){setTimeout(reparte,Math.random()*120);return}b=new Uint8Array(b);if(b.length<13)return;cola=cola.then(()=>abreM(b)).then(x=>{avisa(d,x);if(d==='state'){hay=1;bien()}}).catch(()=>{})});
  /* el servicio no guarda nada: quien llega pide y cada aparato repite lo último que dijo */
  let rep=0;const reparte=()=>{if(Date.now()-rep<400)return;rep=Date.now();for(const d in dado)if(!(d in pend)&&!vuelo[d]){pend[d]=dado[d];manda(d)}};
  const pideT=()=>cli.connected&&cli.publish(tema('pide'),'?',{qos:1});
  const sus=async()=>{try{await cli.subscribeAsync(Object.fromEntries([...Object.keys(docs),'pide'].map(d=>[tema(d),{qos:1,nl:true}])));pideT()}catch(e){}};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)pideT()});if(vista!=='tv'){const t=setInterval(()=>hay?clearInterval(t):pideT(),1500)}
  if(vista==='tv')for(const d of ['state','custom'])try{const g=JSON.parse(localStorage['cotG_'+d]);if(Date.now()-g.t<43200000){avisa(d,g.x);if(d==='state')dado[d]=g.x}}catch(e){}
  cli.on('close',()=>N.estado?.(false));cli.on('connect',()=>{N.estado?.(true);sus()});await sus();
  await Promise.race([vista==='tv'?new Promise(f=>setTimeout(f,1200)):llega,new Promise(f=>setTimeout(f,vista==='tv'?1200:7000))]);await cola;
  if(vista!=='tv'&&!hay)N.sin?.();return true}
 async function manda(d){if(vuelo[d])return;vuelo[d]=1;
  while(d in pend){const x=pend[d];delete pend[d];try{
   if(modo==='claude')await db.doc('sala/'+d).set(x);
   else if(modo==='mqtt')await cli.publishAsync(tema(d),await cifra(x),{qos:d==='ink'?0:1});
   else if(modo==='php'){const r=await fetch(`api.php?r=${sala}&d=${d}&k=${clave}`,{method:'POST',body:JSON.stringify(x)});if(!r.ok)throw r.status}
   if(mal){mal=0;N.estado?.(true)}}
  catch(e){mal++;N.estado?.(false);if(mal<40&&!(d in pend)){pend[d]=x;await new Promise(r=>setTimeout(r,700))}else if(mal>=40)break}
  if(modo==='claude')await new Promise(r=>setTimeout(r,d==='state'||d==='cmd'?0:120))}
  vuelo[d]=0}
 async function sondea(){try{const r=await fetch(`api.php?r=${sala}&s=${v}&q=${Object.keys(oye).join(',')}`,{cache:'no-store'});if(r.status===404){if(N.sin)N.sin();}
   else{const j=await r.json();v=j.v;for(const d in j.d)avisa(d,j.d[d]);if(!listo.ok){listo.ok=1;listo.f()}if(mal){mal=0;N.estado?.(true)}}}catch(e){mal++;if(mal>3)N.estado?.(false)}
  setTimeout(sondea,document.hidden?1500:mal?900:300)}
 const N={get modo(){return modo},get sala(){return sala},get clave(){return clave},get via(){return bi},
 /* vista: tv, panel o mando. docs: {nombre: función} */
 async abre(vista,docs,cod,cla,br){
  for(const d in docs)(oye[d]=oye[d]||[]).push(docs[d]);
  if(!modo){
   if(window.claude?.use){try{db=await window.claude.use('db')}catch(e){}if(db)modo='claude'}
   if(!modo&&!window.claude)try{const r=await fetch('api.php?ping=1',{cache:'no-store'});if(r.ok&&(await r.text()).trim()==='cotillon')modo='php'}catch(e){}
   if(!modo&&!window.claude&&crypto.subtle&&/^http/.test(location.protocol))try{if(await abreMq(vista,docs,cod,cla,br))return modo}catch(e){console.warn(e)}
   if(!modo)modo='local'}
  if(modo==='claude'){await Promise.race([Promise.all(Object.keys(docs).map(d=>new Promise(ok=>db.doc('sala/'+d).onSnapshot(s=>{if(s.exists)avisa(d,copia(s.data()));if(!s.metadata.fromCache)ok()},()=>{N.estado?.(false);ok()})))),new Promise(ok=>setTimeout(ok,12000))])}
  else if(modo==='php'){
   if(vista==='tv'){let g=null;try{g=JSON.parse(localStorage.cotSala)}catch(e){}if(!g){const L='BCDFGHJKLMNPRSTVWXYZ',a=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>L[x%20]).join('');g={r:a(4),k:a(16)};try{localStorage.cotSala=JSON.stringify(g)}catch(e){}}
    sala=g.r;clave=g.k;const r=await fetch(`api.php?r=${sala}&k=${clave}&crea=1`,{method:'POST'});if(!r.ok){try{delete localStorage.cotSala}catch(e){}return N.abre(vista,{},cod,cla)}}
   else{sala=(cod||'').toUpperCase();clave=cla||''}
   await new Promise(f=>{listo={f};sondea();setTimeout(f,12000)})}
  else{bc=new BroadcastChannel('cotillon2');bc.onmessage=e=>{const{d,x}=e.data;if(d in oye)avisa(d,x)};for(const d in docs)try{const s=localStorage['cot_'+d];if(s)avisa(d,JSON.parse(s))}catch(e){}}
  return modo},
 set(d,x){x=copia(x);if(modo==='local'){try{localStorage['cot_'+d]=JSON.stringify(x)}catch(e){}bc.postMessage({d,x});return}if(modo==='mqtt'){dado[d]=x;if(d==='state'||d==='custom')try{localStorage['cotG_'+d]=JSON.stringify({t:Date.now(),x})}catch(e){}}pend[d]=x;manda(d)}};
 return N})();
