/* Núcleo: pantalla (manda y puntúa), mando de cada equipo y panel del presentador. */
const ART='https://claude.ai/artifact/SVWmCEdmnJF8P4wfWhbZz9';
const $=s=>document.querySelector(s),app=$('#app');
const bar=a=>{a=a.slice();for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const nid=()=>Date.now().toString(36)+(Math.random()*1296|0).toString(36);
const equipo=k=>({n:TIPOS[k][0],c:TIPOS[k][1],k,p:0,m:[],por:'',j:{hielo:2,mareo:2,doble:1}});
const nuevo=()=>({rev:0,lc:0,sc:'inicio',teams:[equipo('gamba'),equipo('polvoron')],used:{},tu:{},m:null,tm:null,opt:{mus:1,voz:1},pan:0,au:null,pausa:0});
let S=nuevo(),C={items:[]},V={},vista=null,listo=false,yo=null,tab='juego',red=true,sinSala=0,seguro=0,Ls={},D={},hist=[];
try{D=JSON.parse(localStorage.cotD||'{}')}catch(e){}
const guardaD=()=>{try{localStorage.cotD=JSON.stringify(D)}catch(e){}};

/* ---------- sonido ---------- */
let ac=null,sal=null;
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform),MOVIL=IOS||/Android/.test(navigator.userAgent);
const sonido=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback';if(!ac){ac=new AudioContext();sal=ac.createDynamicsCompressor();sal.connect(ac.destination)}ac.resume()}catch(e){}};
const nota=(f,t=0,d=.2,tipo='triangle',v=.2,f2)=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),c=ac.currentTime+t;o.type=tipo;o.frequency.setValueAtTime(f,c);if(f2)o.frequency.exponentialRampToValueAtTime(f2,c+d);g.gain.setValueAtTime(v,c);g.gain.exponentialRampToValueAtTime(.001,c+d);o.connect(g).connect(sal);o.start(c);o.stop(c+d)};
const ruido=(t,d,v,fr=1200)=>{if(!ac)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fr;g.gain.value=v;s.connect(f).connect(g).connect(sal);s.start(ac.currentTime+t)};
const SON={foto(){ruido(0,.09,.8,6000);ruido(.12,.12,.5,3000)},show(){nota(440,0,.12);nota(660,.09,.22)},ok(){[523,659,784,1047].forEach((f,i)=>nota(f,i*.09,.3));ruido(0,.8,.12,5000)},ok1(){nota(784,0,.12);nota(1175,.1,.3)},mal(){nota(180,0,.35,'sawtooth',.16,120);nota(140,.36,.6,'sawtooth',.16,70)},x(){nota(130,0,.5,'sawtooth',.16)},listo(){nota(880,0,.08);nota(1320,.07,.12)},pasa(){nota(500,0,.14,'square',.07,900)},tic(){nota(1000,0,.04,'square',.06)},tic2(){nota(500,0,.09,'square',.08)},ya(){nota(1200,0,.5,'square',.16);nota(1600,0,.5,'square',.1)},tiro(){ruido(0,.35,.7,2600);nota(300,0,.2,'square',.1,60)},fin(){nota(196,0,.8,'square',.12);nota(147,.12,.9,'square',.12)},gong(){nota(392,0,2.6,'sine',.4);nota(784,0,1.5,'sine',.12)},giro(){for(let i=0,t=0;i<30;i++){nota(700,t,.04,'square',.07);t+=.04+i*i*.00042}},win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>nota(f,i*.13,.42));ruido(.1,1.6,.15,6000)},bum(){ruido(0,1.8,1.1,420);nota(90,0,1.2,'sawtooth',.4,28)},bocina(){nota(233,0,.7,'sawtooth',.2);nota(294,0,.7,'sawtooth',.2)},zumba(){nota(220,0,.4,'square',.18);nota(330,.02,.4,'square',.14)},hielo(){[2093,1760,2349,1976,2637].forEach((f,i)=>nota(f,i*.06,.3,'sine',.12))},mareo(){nota(300,0,.9,'sine',.2,900);nota(900,.4,.9,'sine',.14,250)},doble(){nota(523,0,.15);nota(523,.16,.15);nota(1047,.32,.4)},salida(){nota(880,0,.7,'square',.16)},cort(){[262,330,392,523,659,784].forEach((f,i)=>nota(f,i*.07,.35,'sawtooth',.09));ruido(.42,.7,.3,3000)},pique(){nota(620,0,.09,'square',.09,800);nota(420,.11,.16,'square',.09,300)}};
const son=n=>{if(vista==='tv')SON[n]?.()};
let sigN=0,comp=0;
const musica=t=>{if(!ac||!S.opt.mus||V.oye||V.habla||!S.tm?.run||S.tm.h&&S.m?.k!=='camellos'||t<sigN)return;const q=queda(),r=S.m?.k==='camellos'?118:q<8?150:235;sigN=t+r;const b=[131,131,196,131,156,131,196,233][comp%8];nota(b,0,.16,'triangle',.13);if(comp%2)ruido(0,.04,.09,7000);if(comp%4===0)nota(62,0,.14,'sine',.3,40);comp++};
/* ---------- presentador: frases grabadas; lo escrito en el momento lo lee la voz del navegador ---------- */
let colaV=[],suena=null,turnoV=0;const bufs={};
const az=a=>a[Math.random()*a.length|0],ult={};
const una=k=>{const n=GUION[k].length;let i=Math.random()*n|0;if(n>1&&i===ult[k])i=(i+1)%n;ult[k]=i;return k+'-'+i};
const con=(k,i)=>{const e=EQV.indexOf(S.teams[i]?.n);return e<0?null:`c-${k}-${Math.random()*GUION.con[k].length|0}-${e}`};
const Q=t=>'#'+clave('q|'+t)+'|'+t,Rs=t=>'#'+clave('a|'+t)+'|';
const trae=c=>bufs[c]||(bufs[c]=fetch('voz/'+c+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ac.decodeAudioData(b)).catch(()=>null));
const calla=()=>{turnoV++;colaV=[];try{suena?.stop()}catch(e){}suena=null;V.habla=0;try{speechSynthesis.cancel()}catch(e){}};
const lector=()=>{const l=window.speechSynthesis?.getVoices().filter(v=>/^es-ES/i.test(v.lang))||[];return l.find(v=>/natural/i.test(v.name)&&/alvaro|álvaro/i.test(v.name))||l.find(v=>/natural/i.test(v.name))||l.find(v=>/google/i.test(v.name))||l.find(v=>/pablo|jorge/i.test(v.name))||l[0]};
const leeN=t=>new Promise(ok=>{const v=lector();if(!v)return ok();const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';u.voice=v;u.rate=1.02;u.onend=u.onerror=()=>ok();setTimeout(ok,9000);speechSynthesis.speak(u)});
/* cada pieza: clave de audio, '#clave|texto' (con texto de reserva), '~texto' (leer) o un número (pausa en ms) */
async function di(...p){if(vista!=='tv'||!S.opt.voz||!ac)return;calla();const yo_=turnoV;V.habla=1;
 for(const x of p.flat().filter(x=>x!=null&&x!=='')){if(yo_!==turnoV)return;if(typeof x==='number'){await new Promise(r=>setTimeout(r,x));continue}
  if(x[0]==='~'){await leeN(x.slice(1));continue}const[c,t]=x[0]==='#'?[x.slice(1,x.indexOf('|')),x.slice(x.indexOf('|')+1)]:[x,''];
  const b=await trae(c);if(yo_!==turnoV)return;if(!b){if(t)await leeN(t);continue}
  await new Promise(ok=>{const n=ac.createBufferSource(),g=ac.createGain();g.gain.value=1.5;n.buffer=b;n.connect(g).connect(ac.destination);n.onended=ok;suena=n;n.start()})}
 if(yo_===turnoV)V.habla=0}

/* ---------- micrófono: solo mide el volumen, no graba ni envía nada ---------- */
async function pideMic(){if(window.claude||V.mic||IOS||!navigator.mediaDevices?.getUserMedia)return;try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});sonido();const an=ac.createAnalyser();an.fftSize=1024;ac.createMediaStreamSource(st).connect(an);V.mic={an,b:new Float32Array(1024)}}catch(e){V.sinmic=1}htmlE='';if(listo)pinta()}
const nivel=()=>{if(!V.mic)return 0;V.mic.an.getFloatTimeDomainData(V.mic.b);let t=0;for(const x of V.mic.b)t+=x*x;const db=20*Math.log10(Math.sqrt(t/1024)+1e-6);return Math.max(0,Math.min(100,(db+52)/46*100))};

/* ---------- tiempo ---------- */
let loc={id:null,t0:0};
const reloj=(s,h=0)=>{S.tm={id:nid(),dur:s,left:s,run:true,at:Date.now(),h}};
const miraT=ini=>{const t=S.tm;if(t&&t.id!==loc.id)loc={id:t.id,t0:ini?Math.min(Date.now(),t.at):Date.now()}};
const queda=()=>{const t=S.tm;return !t?null:t.run?Math.max(0,t.left-(Date.now()-loc.t0)/1000):t.left};

/* ---------- elegir preguntas ---------- */
const saca=k=>{const l=C.items.filter(x=>x.k===k).map(x=>({u:'c'+x.id,q:x.q})).concat((BANCO[k]||[]).map((q,i)=>({u:i,q})));let us=S.used[k]||[],lib=l.filter(x=>!us.includes(x.u));if(!lib.length){us=[];lib=l}const mi=lib.filter(x=>typeof x.u==='string'),x=bar(mi.length?mi:lib)[0];S.used[k]=us.concat([x.u]);return x.q};
const BANCO2={final:'trivia'};
const SINB=['camellos','duelo','ruleta','labios','mimica','tararea','tabu','dibujo','defiende'];
const QD=(m,i)=>{const x=m.qs?.[i]||'';return Q('Hay que defender que '+x.charAt(0).toLowerCase()+x.slice(1)+'.')};
function carga(k){const n=S.m?.k===k?S.m.n+1:1,m={k,id:nid(),ph:0,n,g:{}};if(J[k].turnos){m.tu=((S.tu[k]??-1)+1)%S.teams.length;S.tu[k]=m.tu}S.tm=null;S.m=m;S.sc='juego';J[k].carga(m,SINB.includes(k)?null:saca(BANCO2[k]||k));V.dw=null}

/* ================= PANTALLA ================= */
let sucio=false,enHace=0;
function hace(f){if(vista!=='tv')return;enHace++;let r;try{r=f()}finally{enHace--}if(r===0)return;S.rev++;miraT();Net.set('state',S);pinta()}
const luego=(ms,f)=>setTimeout(()=>hace(f),ms);
const punto=i=>{const e=document.querySelector(`#tabla .act[data-i="${i}"] .mas`);if(!e)return[innerWidth/2,innerHeight*.8];const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/3]};
function efecto(n){if(vista!=='tv')return;SON[n]?.();setTimeout(()=>{const g=S.m?.g||{};if(n==='ok'||n==='win'||n==='ok1')Object.keys(g).forEach(i=>g[i]>0&&FX.canon(...punto(i),n==='ok1'?26:70));if(n==='win'){for(let i=0;i<4;i++)setTimeout(()=>FX.cohete(),i*320)}
 if(n==='bum'){FX.bum(innerWidth/2,innerHeight*.45);app.classList.remove('tiembla');void app.offsetWidth;app.classList.add('tiembla')}if(n==='mal'||n==='bocina'){app.classList.remove('tiembla');void app.offsetWidth;app.classList.add('tiembla')}},60)}
let tDi=0;function bocadillo(i,t){const e=$('#dicho'),a=document.querySelector(`#tabla .act[data-i="${i}"]`);if(!e)return;e.innerHTML=cab(i)+'<q>'+esc(t)+'</q>';e.style.setProperty('--c',eq(i).c);$('#cual').hidden=true;e.hidden=false;e.classList.remove('ve');void e.offsetWidth;e.classList.add('ve');cabe($('#medio'));a?.classList.add('hablando');clearTimeout(tDi);tDi=setTimeout(()=>{e.hidden=true;$('#cual').hidden=false;document.querySelectorAll('.hablando').forEach(x=>x.classList.remove('hablando'))},3600)}
const qr=t=>{try{const q=qrcode(0,'M');q.addData(t);q.make();return `<div class="qr">${q.createSvgTag({cellSize:4,margin:2,scalable:true})}</div>`}catch(e){return ''}};
const enlace=x=>Net.modo==='claude'?ART+'#'+x:location.href.split('#')[0]+'#'+x+(Net.modo==='php'?'-'+Net.sala+(x==='panel'?'-'+Net.clave:''):Net.modo==='mqtt'?'-'+Net.sala+'-'+Net.clave+'-'+Net.via:'');
const orden=()=>S.teams.map((t,i)=>({...t,i})).sort((a,b)=>b.p-a.p);
const ESC={
inicio(){const h=S.teams.some(t=>t.m?.length),c=S.teams.filter(t=>t.por).length;return `<div class="con ini"><div><h1 class="t0">El Cotillón</h1><p class="sub">El concurso familiar que acaba en pique</p>${h?`<div class="alin">${S.teams.map(t=>`<div style="--c:${t.c}"><b>${esc(t.n)}</b>${t.m.map(esc).join(', ')}</div>`).join('')}</div>`:`<ol class="pasos"><li>Haced equipos y elegid portavoz</li><li>El portavoz escanea el código con su móvil</li><li>${c>=S.teams.length?'¡Ya estáis todos! Pulsad «Empezar» en un móvil':'Cuando estéis todos, pulsad «Empezar» en un móvil'}</li></ol>`}${!window.claude&&!V.mic&&!IOS?B('mic',V.sinmic?'Sin micro: votaréis con el móvil':'Activar el aplausómetro','micb'):''}</div><div class="qrs">${Net.modo==='local'?'<p class="nota">Sin red: abre los mandos en otras pestañas de este navegador.</p>':`<div>${qr(enlace('mando'))}<b>Un móvil por equipo</b>${Net.modo==='php'?`<span>Código <strong>${Net.sala}</strong></span>`:Net.modo==='claude'?'<span>Con acceso a esta página</span>':''}</div>${S.pan||Net.modo!=='php'?'':`<div class="chi">${qr(enlace('panel'))}<b>Ajustes</b></div>`}`}</div></div>`},
elige(){const e=S.el;return `<div class="con cen"><p class="turno" style="--c:${eq(e.i).c}">Eligen ${esc(eq(e.i).n)}</p><h1 class="t2">¿A qué jugamos ahora?</h1><div class="cartel">${e.o.map((k,x)=>`<div style="--c:${OPC[x]}"><div class="arte">${(ARTE[k]||(()=>mascota('uva','feliz')))()}</div><b>${J[k].n}</b><span>${J[k].d}</span></div>`).join('')}</div></div>`},
marcador(){const o=orden(),mx=Math.max(100,...o.map(t=>Math.abs(t.p)));return `<div class="con cen mar"><h1 class="t2">Así está el pique</h1><div class="cuca">${S.teams.map(t=>`<div style="--c:${t.c};--h:${Math.max(0,t.p)/mx}">${mascota(t.k,o[0].p===t.p&&t.p>0?'feliz':t.p<=0?'triste':'')}<i><b>${t.p}</b></i><span>${esc(t.n)}</span></div>`).join('')}</div></div>`},
podio(){const o=orden(),pu=t=>1+o.filter(x=>x.p>t.p).length,g=o.filter(t=>pu(t)===1),v=[o[1],o[0],o[2]].filter(Boolean),l=o[o.length-1];const fo=(V.album||[]).slice(-4),fc=(l,x)=>`<div class="fcol">${l.map((f,i)=>`<figure class="pola"><img alt="" src="${f[0]}"></figure>`).join('')}</div>`;return `<div class="con cen pod"><h1 class="t1">${g.length>1?'¡Empate!':'¡Ganan '+esc(o[0].n)+'!'}</h1><div class="pfila">${fo.length?fc(fo.slice(0,2)):''}<div class="podio">${v.map(t=>`<div style="--c:${t.c}" class="p${Math.min(3,pu(t))}">${mascota(t.k,pu(t)===1?'feliz canta':'triste')}<i><b>${pu(t)}</b><span>${esc(t.n)}<br>${t.p} puntos</span></i></div>`).join('')}</div>${fo.length?fc(fo.slice(2)):''}</div>${g.length>1?'<p class="nota gr">Se arregla con un duelo al sol</p>':`<p class="cond"><b>La condena:</b> ${esc(l.n)} ${esc(S.cond||'')}</p>`}</div>`},
medianoche(){return `<div class="con act med"><div style="width:100%">${relojU()}</div><div><h1 class="t2" id="mt">Hasta las uvas quedan</h1><p class="d t0" id="mc"></p></div></div>`},
juego(){const m=S.m,j=J[m.k];if(m.ph>0)return j.tv(m);
 if(j.turnos&&m.n>1)return `<div class="con act"><div class="escn">${mascota(eq(m.tu).k,'feliz canta')}</div><div><p class="cat">${j.n}</p><h1 class="t1">Os toca, ${esc(eq(m.tu).n)}</h1><p class="nota gr">Cuando estéis, pulsad «Listos» en el móvil</p></div></div>`;
 return `<div class="con reg"><h1 class="t1">${j.n}</h1><div class="arte">${(ARTE[m.k]||(()=>mascota('gamba','feliz canta')))()}</div><ol>${j.r.map(x=>`<li>${x}</li>`).join('')}</ol>${j.turnos?turnoTv({tu:m.tu}).replace('>','>Empiezan '):''}</div>`}};
let htmlE='',claveE='';
function pantalla(){
 if(!$('#tv')){app.innerHTML='<div id="tv"><header><b>El Cotillón</b><div id="medio"><span id="cual"></span><span id="dicho" hidden></span></div><div id="der"><em id="cod"></em><button data-a="full">Pantalla completa</button><div id="tiempo" hidden>'+relojU()+'</div></div></header><section id="esc" aria-live="polite"></section><footer id="tabla"></footer><div id="prog"><i></i></div><div id="pau" hidden></div><div id="gira"><h1>Gira el móvil</h1><p>La pantalla va en horizontal.</p></div></div>';htmlE=''}
 const m=S.m,k=S.sc==='juego'?m?.k:null;document.body.dataset.e=k?J[k].e:S.sc;$('#tv').dataset.sc=S.sc;const pz=$('#pau');if(pz.hidden===!!S.pausa){pz.hidden=!S.pausa;pz.innerHTML=S.pausa?`<h1 class="t0">En pausa</h1><p>Id a por turrón. Se sigue desde cualquier móvil.</p>${Net.modo==='local'?'':qr(enlace('mando'))}<p>¿Se ha perdido un mando? Que vuelva a escanear.</p>`:''}
 $('#cual').textContent=!red?'Sin conexión, reintentando…':!listo?'Conectando…':k?J[k].n:'';$('#cod').textContent=Net.modo==='php'&&S.sc!=='inicio'?'Sala '+Net.sala:'';$('#tv [data-a=full]').hidden=!!document.fullscreenElement;
 const h=listo?ESC[S.sc==='juego'&&!m?'inicio':S.sc]():'<div class="con cen"><h1 class="t1">El Cotillón</h1></div>',cl=S.sc+(m&&k?m.id+m.ph:'');
 if(h!==htmlE){const e=$('#esc');e.innerHTML=h;htmlE=h;if(cl!==claveE){e.classList.remove('entra');void e.offsetWidth;e.classList.add('entra')}claveE=cl;V.inkn=0;tabla();encaja()}else tabla();luz()}
/* cada texto cabe en su caja: primero se escala la escena y luego, si hace falta, cada pieza */
const CAJAS='.enc div,.ops>div,.lado,.bur,.cartel>div,.papeles div,.tiros>div,.turno,.res,.banda,.podio i,.cuca>div,.alin div,.pola figcaption,.preg,h1,.placa b,.placa span,#cual,#dicho,.mops button,.gente button,.cartas button,.carta,.dura button,.go,.rosa,.elegir button,.eq,.mq,.centro h2,.disparo span,.boton b,.tienes b,.relevo h2,.hielo h2';
const sale=e=>e.scrollHeight>e.clientHeight+Math.max(3,parseFloat(getComputedStyle(e).fontSize)*.5)||e.scrollWidth>e.clientWidth+2;
function cabe(r){r.querySelectorAll(CAJAS).forEach(e=>{e.style.fontSize='';if(!e.clientWidth||getComputedStyle(e).display==='inline'||!sale(e))return;let f=parseFloat(getComputedStyle(e).fontSize);for(let n=0;n<16&&sale(e);n++){f*=.94;e.style.fontSize=f+'px'}})}
function encaja(){const e=$('#esc');if(!e)return;const t=$('#tv');t.classList.add('quieto');const c=e.firstElementChild;if(c?.classList.contains('pista')){e.style.setProperty('--u','min(1vw,1.78vh)');cabe(t);t.classList.remove('quieto');return}for(const f of [1,.94,.88,.82,.76,.7,.64,.58,.52,.46]){e.style.setProperty('--u',`min(${f}vw,${1.78*f}vh)`);if(e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1&&(!c||c.scrollWidth<=c.clientWidth+2))break}cabe(t);t.classList.remove('quieto')}
function animo(i){const m=S.m;if(S.sc!=='juego'||!m)return'';if(m.sb)for(const s of Object.values(m.sb))if(s.to===i&&m.r[i]===undefined&&m.ph===1)return s.c;if(m.k==='bomba'&&m.ph===1)return m.tu===i?'susto':'';const g=m.g?.[i]||0;return g>0?'feliz':g<0?'triste':(m.r?.[i]!==undefined&&m.ph===1)?'listo':''}
let firmaT='';
function tabla(){const f=$('#tabla'),T=S.teams,fi=T.map(t=>t.k+t.c).join();f.hidden=!listo||['podio','marcador','medianoche','elige'].includes(S.sc);f.className=T.length>4?'muchos':T.length===2?'dosq':'medio';
 if(fi!==firmaT||!f.children.length){firmaT=fi;f.innerHTML=T.map((t,i)=>`<div class="act" data-i="${i}" style="--c:${t.c};--i:${i}"><div class="mo">${mascota(t.k)}</div><div class="placa"><b></b><span>0</span></div></div>`).join('')+(T.length===2?'<div class="pulso"><i></i></div>':'')}
 T.forEach((t,i)=>{const a=f.querySelector(`[data-i="${i}"]`),b=a.querySelector('b'),s=a.querySelector('span'),an=animo(i);if(b.textContent!==t.n)b.textContent=t.n;a.classList.toggle('turno2',S.sc==='juego'&&S.m?.tu===i&&S.m.ph<3);a.classList.toggle('sin',S.sc==='inicio'&&!t.por);const mo=a.querySelector('.mas'),cl='mas '+an;if(mo.getAttribute('class')!==cl)mo.setAttribute('class',cl);
  if(a._p===undefined){a._p=t.p;s.textContent=t.p}else if(a._p!==t.p){const d=t.p-a._p,de=+s.textContent||0,t0=performance.now();a._p=t.p;const x=document.createElement('em');x.className='gana '+(d<0?'n':'');x.textContent=(d>0?'+':'−')+Math.abs(d);a.append(x);setTimeout(()=>x.remove(),1900);const paso=n=>{if(a._p!==t.p)return;const q=Math.min(1,(n-t0)/900);s.textContent=Math.round(de+(t.p-de)*q);if(q<1)requestAnimationFrame(paso)};requestAnimationFrame(paso)}});
 if(T.length===2){const[a,b]=T.map(t=>Math.max(0,t.p)+150),i=f.querySelector('.pulso i');i.style.width=a/(a+b)*100+'%';i.style.background=T[0].c;i.parentNode.style.background=T[1].c}}
function cortinilla(k){const T=S.teams,c=$('#cort');c.innerHTML=`<div class="cr"></div>${T.slice(0,2).map((t,i)=>`<div class="ch${i}">${mascota(t.k,'feliz')}</div>`).join('')}<h1>${J[k].n}</h1>`;c.className='';void c.offsetWidth;c.className='va';c.dataset.e=J[k].e;SON.cort();setTimeout(()=>c.className='',2300);trae('g-'+k)}
function tinta(){const c=$('#liz'),k=V.ink;if(!c)return;const x=c.getContext('2d'),ok=k&&k.q===S.m?.id&&k.w===S.m.w?k.s:[],tot=ok.reduce((a,s)=>a+s.length-1,0);if(V.inks!==c){V.inks=c;V.inkn=0;V.inkd=-1}if(V.inkn>tot)V.inkn=0;V.inkn=Math.min(tot,V.inkn+Math.max(2,(tot-V.inkn)*.16));if(V.inkd===V.inkn&&V.inkt===tot)return;V.inkd=V.inkn;V.inkt=tot;pintaT(x,ok,V.inkn)}
const TINTAS=['#2b0a14','#e23b4e','#2f7fd1','#2f9e4f'];
function pintaT(x,tr,max=1e9){x.clearRect(0,0,1000,640);x.lineWidth=11;x.lineCap=x.lineJoin='round';for(const s of tr){if(max<=0)break;x.strokeStyle=TINTAS[s[0]]||TINTAS[0];x.beginPath();x.moveTo(s[1],s[2]);if(s.length<4)x.lineTo(s[1]+.1,s[2]);for(let i=3;i<s.length&&i<=max+1;i+=2)x.lineTo(s[i],s[i+1]);x.stroke();max-=s.length-1}}
function luz(){const q=queda(),t=S.tm,vis=t&&!t.h,s=q==null?'':Math.ceil(q);
 document.querySelectorAll('.cuenta').forEach(e=>{const v=e.classList.contains('tres')||vista!=='tv'?s:vis?s:'';if(e.textContent!==String(v))e.textContent=v});
 if(vista!=='tv')return;const n=new Date();
 document.querySelectorAll('.hh').forEach(e=>e.setAttribute('transform',`rotate(${n.getHours()*30+n.getMinutes()/2})`));document.querySelectorAll('.mm').forEach(e=>e.setAttribute('transform',`rotate(${n.getMinutes()*6})`));
 if(S.sc!=='medianoche')document.querySelectorAll('#tiempo').forEach(e=>{e.hidden=!vis;if(!vis)return;e.querySelector('.manos').style.display='none';e.querySelector('.nm').textContent=s;e.classList.toggle('prisa',s<=5);const u=q/t.dur*12;e.querySelectorAll('.uvi').forEach(g=>g.style.opacity=g.dataset.i<u?1:.12)});
 if(S.sc==='medianoche'&&$('#mc')){const ene=n.getMonth()===0&&n.getDate()===1&&n.getHours()<12,ob=new Date(n.getFullYear()+(ene?0:1),0,1),f=(ob-n)/1000,c=$('#mc'),h=$('#mt');
  if(f>0){const r=Math.ceil(f);c.textContent=[r/3600|0,(r%3600)/60|0,r%60].map((x,i)=>i?String(x).padStart(2,'0'):x).join(':');V.camp=0}
  else{const i=Math.floor(-f/3)+1;if(-f<36){h.textContent='¡Uvas!';c.textContent=i;if(V.camp!==i){V.camp=i;SON.gong();FX.cohete()}document.querySelectorAll('.uvi').forEach(g=>g.style.opacity=g.dataset.i<12-i?1:.12)}else{h.textContent='¡Feliz '+n.getFullYear()+'!';c.textContent='';if(V.camp!==99){V.camp=99;SON.win();FX.lluvia(300)}if(Math.random()<.05)FX.cohete()}}}}
let ultS=null;
function bucle(t){requestAnimationFrame(bucle);if(vista==='tv'&&listo){piloto(t);const m=S.m;V.oye=S.sc==='juego'&&m?.ph===2&&m.jm;if(S.sc==='juego'&&m&&!S.pausa){J[m.k].tick?.(m);if(m.k==='dibujo'&&m.ph===1)tinta()}
  if(S.tm?.run){const q=queda(),s=Math.ceil(q);if(s!==ultS){ultS=s;if(s>0&&s<=5&&!S.tm.h)SON.tic()}if(q<=0){hace(()=>{S.tm=null;if(S.sc==='elige')T.jug({k:bar(S.el.o)[0]});else if(S.sc==='juego'&&S.m)J[S.m.k].fin(S.m)})}}
  musica(t);if(S.sc==='podio'&&Math.random()<.02)FX.cohete()}
 if(!bucle.u||t-bucle.u>150){bucle.u=t;luz()}}

/* ---------- piloto automático: la tele lleva el concurso ---------- */
const ronda=k=>J[k].turnos?S.teams.length:(J[k].ron||3);
const gana=()=>{const g=S.m?.g||{},w=S.teams.filter((_,i)=>g[i]>0).map(t=>t.n);return w.length?(w.length===S.teams.length&&w.length>1?'Puntos para todos.':'Puntos para '+w.join(' y ')+'.'):'Nadie se lleva nada.'};
function aElegir(){const l=k=>Object.keys(J).filter(x=>J[x].g===k&&!S.au.h.includes(x)),p=bar(l('pique')),q=bar(l('risa')),o=bar([p[0],q[0],q[1]||p[1]].filter(Boolean));while(o.length<3)o.push(bar(Object.keys(J).filter(x=>['pique','risa'].includes(J[x].g)&&!o.includes(x)))[0]);const con=orden().filter(t=>t.por),od=con.length?con:orden(),mn=od.at(-1).p,i=bar(od.filter(t=>t.p===mn))[0].i;S.m=null;S.sc='elige';S.el={i,o};reloj(25);son('show');di(con('eligen',i)||una('elige'))}
function piloto(t){if(!S.au||S.pausa){const p=$('#prog');if(p)p.hidden=true;return}
 const m=S.m,j=m&&J[m.k],k=S.sc+(S.sc==='juego'&&m?m.id+'/'+m.ph:'');if(V.pk!==k){V.pk=k;V.p0=t;V.sig={};
  if(S.sc==='juego'&&m){if(m.ph===0)setTimeout(()=>V.pk===k&&di(m.n===1?['g-'+m.k,j.turnos?con('toca',m.tu):null]:con('toca',m.tu)),m.n===1?2000:300);
   else if(m.ph>=j.u){const g=m.g||{},w=S.teams.map((_,i)=>i).filter(i=>g[i]>0),T_=S.teams.length,p=[];
    if(m.k==='bomba')p.push(una('bum'));else if(m.k==='camellos')p.push(una('camfin'),w.length===1?con('punto',w[0]):null);else if(m.k==='ruleta')p.push(una(m.ok?'superado':'nosup'));
    else{if(m.k==='vf')p.push('#'+clave('v|'+m.q)+'|'+m.a+'. '+m.x);else if(m.k==='numero')p.push(Rs(m.a+(m.un?' '+m.un:'')));else if(m.a!=null)p.push(Rs(m.a));
     p.push(120,!w.length?una('fallo'):w.length===T_&&T_>1&&!['ocurre','foto','grito','defiende'].includes(m.k)?una('todos'):w.length===1?con('punto',w[0])||una('acierto'):m.gana?.length===1?con('punto',m.gana[0])||una('acierto'):una('acierto'))}
    setTimeout(()=>V.pk===k&&di(p),m.k==='bomba'?1300:700)}}
  else if(S.sc==='marcador')di(una('marcador'));
  else if(S.sc==='podio'){const o=orden();setTimeout(()=>V.pk===k&&di(una('podio'),con('ganan',o[0].i),400,'condena-0',Q('Los perdedores '+S.cond+'.')),900)}}
 let e=0,f=null;if(S.sc==='marcador'){e=8;f=()=>S.au.h.includes('final')?T.podio():S.au.h.length>=S.au.n?T.jug({k:'final'}):aElegir()}
 else if(S.sc==='juego'&&m){if(m.ph===0){e=m.n===1?(j.turnos?34:24):30;f=()=>T.va()}else if(m.ph>=j.u){e=j.esp||8;f=()=>{if(m.n>=ronda(m.k)){if(m.k==='final')T.podio();else{S.sc='marcador';S.tm=null}}else T.otra()}}}
 const p=$('#prog');if(!f){if(p)p.hidden=true;return}
 let q=(t-V.p0)/1000;const habla=V.habla&&S.opt.voz;if(q>=e&&habla&&q<e+14)q=e-.05;if(Object.keys(V.sig).length>=Math.max(1,S.teams.filter(x=>x.por).length))q=e;
 if(p){p.hidden=false;p.firstChild.style.width=Math.min(100,q/e*100)+'%'}
 if(q>=e){V.pk=null;hace(f)}}
const deMandos={arr(i,d){if(!['inicio','podio'].includes(S.sc))return 0;if(S.sc==='podio'||S.teams.some(t=>t.p))S.teams.forEach(t=>{t.p=0;t.j={hielo:2,mareo:2,doble:1}});S.au={n:Math.max(2,Math.min(16,+d.n||6)),h:[]};S.pausa=0;V.album=[];FX.lluvia(200);aElegir()},
 sig(i,d){if(d.k!==S.sc+(S.m?S.m.id+'/'+S.m.ph:''))return 0;(V.sig=V.sig||{})[i]=1;SON.listo();return 0},
 elige(i,d){if(S.sc!=='elige'||S.el.i!==i||!S.el.o.includes(d.k))return 0;T.jug({k:d.k})},pausa(){T.pausa()},
 fuera(){S.sc='inicio';S.au=null;S.m=null;S.tm=null}};

/* órdenes del presentador */
const foto=()=>{hist.push(JSON.stringify(S));if(hist.length>30)hist.shift()};
const otro=s=>{const u=Object.keys(TIPOS).find(k=>!S.teams.some(t=>t.k===k))||'uva';return equipo(u)};
const T={
hola(){S.pan=1},
pausa(){if(S.pausa){S.pausa=0;if(S.ptm){S.ptm=0;T.tseg()}if(S.m?.bt)S.m.bt+=Date.now()-S.pt;V.p0=performance.now()}else{S.pausa=1;S.pt=Date.now();S.ptm=S.tm?.run?1:0;if(S.ptm)T.tpau();di(una('pausa'))}},
jug(d){const an=S.m&&S.m.k!==d.k;carga(d.k);if(an&&['trivia','cultura','vf'].includes(d.k)){const o=orden();const l=S.teams[o[o.length-1].i];if(o[0].p>l.p)l.j.hielo++}if(S.au&&!S.au.h.includes(d.k))S.au.h.push(d.k);cortinilla(d.k)},
va(){const m=S.m;if(!m||m.ph)return 0;m.g={};J[m.k].va(m);SON.show();const v={trivia:[Q(m.q)],cultura:[Q(m.q)],vf:[Q(m.q)],flash:[Q(m.q)],emojis:[una('pulsad')],mentiras:[Q(m.q),una('mentid')],ocurre:[Q(m.q),una('escribid')],foto:[Q(m.q)],grito:[Q(m.q)],prefieres:[Q(m.o?'¿Qué preferís? '+m.o[0]+'... ¿o '+m.o[1].charAt(0).toLowerCase()+m.o[1].slice(1)+'?':'')],probable:[Q('¿Quién es más probable que '+m.q+'?')],encuesta:[Q(m.q)],numero:[Q(m.q)],bomba:[Q(m.q)],duelo:[una('duelo')],defiende:[con('toca',0),QD(m,0)],final:['apuesta-0']}[m.k];if(v)di(v)},
otra(){const k=S.m?.k;if(!k)return 0;carga(k);if(!J[k].turnos&&k!=='final')T.va()},
cambia(){const m=S.m,n=m.n,tu=m.tu;carga(m.k);S.m.n=n;if(tu!=null){S.m.tu=tu;S.tu[m.k]=tu}},
revela(){const m=S.m;if(!m||!m.ph)return 0;S.tm=null;J[m.k].fin(m)},real(d){S.m.a=d.v;S.tm=null;J.numero.fin(S.m)},
bien(){J[S.m.k].juzga?.(S.m,1)},mal(){J[S.m.k].juzga?.(S.m,0)},hit(){S.m.ph===1&&J[S.m.k].hit?.(S.m)},pasa(){S.m.ph===1&&J[S.m.k].pasa?.(S.m)},
turno(d){S.m.tu=+d.i;S.tu[S.m.k]=+d.i},abre(d){J.encuesta.abre(S.m,+d.i)},fallo(){J.encuesta.fallo(S.m)},
devuelve(){const m=S.m;if(m.k!=='bomba'||!m.hist?.length)return 0;m.tu=m.hist.pop();efecto('bocina')},
juz(d){const m=S.m,i=+d.i,v=m.ju[i]===+d.v?0:+d.v,x=(v-(m.ju[i]||0))*m.r[i];m.ju[i]=v;suma(i,x);efecto(v>0?'ok':'mal')},
tini(){reloj(60)},tpau(){const q=queda();S.tm={...S.tm,id:nid(),left:q,run:false}},tseg(){S.tm={...S.tm,id:nid(),run:true,at:Date.now()}},tmas(){const q=queda();S.tm={...S.tm,id:nid(),left:q+10,dur:Math.max(S.tm.dur,q+10),at:Date.now()}},
sc(d){S.sc=d.k;S.tm=null},podio(){S.sc='podio';S.tm=null;S.cond=bar(BANCO.condenas)[0];SON.win();FX.lluvia(260)},condena(){S.cond=bar(BANCO.condenas)[0]},
pt(d){S.teams[d.i].p+=+d.v},opt(d){S.opt[d.k]=S.opt[d.k]?0:1},cartas(){S.teams.forEach(t=>t.j={hielo:2,mareo:2,doble:1});SON.doble()},
mas(){if(S.teams.length>7||S.au)return 0;S.teams.push(otro());T.corta()},quita(d){if(S.teams.length<3||S.au)return 0;S.teams.splice(+d.i,1);T.corta()},corta(){S.m=null;S.tm=null;S.tu={};if(S.sc==='juego')S.sc='inicio'},
nom(d){S.teams[d.i].n=String(d.n).slice(0,22)},masc(d){const t=S.teams[d.i],l=Object.keys(TIPOS);let k=t.k;do k=l[(l.indexOf(k)+1)%l.length];while(S.teams.some(x=>x!==t&&x.k===k)&&k!==t.k);if(t.n===TIPOS[t.k][0])t.n=TIPOS[k][0];t.k=k;t.c=TIPOS[k][1]},
sorteo(d){const g=bar(d.g||[]);S.teams.forEach(t=>t.m=[]);g.forEach((x,i)=>S.teams[i%S.teams.length].m.push(String(x).slice(0,20)));S.sc='inicio';S.tm=null;SON.win();FX.lluvia(140)},
cero(){S.teams.forEach(t=>{t.p=0;t.j={hielo:2,mareo:2,doble:1}});S.used={};S.tu={};S.m=null;S.tm=null;S.au=null;S.pausa=0;S.sc='inicio'}};
function orden_(l){for(const c of l){if(!(c.id>S.lc)||!(c.a==='undo'||T[c.a]))continue;hace(()=>{
  if(c.a==='undo'){const h=hist.pop();if(h){const r=S.rev;S=JSON.parse(h);S.rev=r;if(S.tm)S.tm={...S.tm,id:nid(),run:false};if(S.m?.bt&&S.m.ph===1)S.m.bt=Date.now()+20000}}
  else{if(c.a!=='hola'&&c.a!=='opt')foto();try{T[c.a](c.d||{})}catch(e){console.error(e)}}
  S.lc=c.id})}}
const inicio=Date.now();
function saludo(i,x){V.hi=V.hi||{};const a=V.hi[i];V.hi[i]=x;if(S.teams[i]&&x.n!==undefined&&S.teams[i].por!==x.n)hace(()=>{S.teams[i].por=String(x.n).slice(0,16)||'Portavoz'});if(x.pq&&x.pq.id!==a?.pq?.id){bocadillo(i,String(x.pq.t).slice(0,42));SON.pique();if(!V.habla&&!BANCO.piques.includes(x.pq.t))di('~'+String(x.pq.t).slice(0,42))}
 if(x.o&&x.o.id!==a?.o?.id&&deMandos[x.o.a]&&S.teams[i])hace(()=>deMandos[x.o.a](i,x.o.d||{}))}

/* ================= MANDO ================= */
const L0=()=>{const m=S.m;if(!m)return{r:{}};const l=Ls[yo];return l&&l.mid===m.id?l:(Ls[yo]={mid:m.id,r:{}})};
const manda=o=>{const L=L0();Object.assign(L.r,o);Net.set('r'+yo,{q:S.m.id,...L.r})};
const evento=a=>manda({ev:(L0().r.ev||[]).concat([a])});
const pide=(a,d={})=>Net.set('hi'+yo,{n:V.miN||S.teams[yo]?.por||'Portavoz',o:{id:Date.now(),a,d}});
const fase=()=>S.sc+(S.m?S.m.id+'/'+S.m.ph:'');
function mando(){
 if(sinSala)return Net.modo==='php'?`<div class="puer"><h1>No encuentro esa sala</h1><p>Mira el código de cuatro letras en la pantalla.</p>${F('cod','Código','maxlength="4" style="text-transform:uppercase"')}${B('sala','Entrar','go ancho')}</div>`:`<div class="puer"><h1>No encuentro la partida</h1><p>Abre primero la pantalla en el aparato conectado a la tele y escanea con la cámara el código que sale en ella.</p>${B('recarga','Volver a intentarlo','go ancho')}</div>`;
 if(!listo)return `<div class="centro" style="padding-top:20dvh">${mascota('uva','feliz canta')}<h2>Conectando…</h2></div>`;
 if(yo==null||!S.teams[yo])return `<div class="puer"><h1>¿De qué equipo sois?</h1><label for="f-por">Nombre del portavoz</label>${F('por','Quien lleva el móvil','maxlength="16"')}<div class="elegir">${S.teams.map((t,i)=>`<button data-a="soy" data-i="${i}" style="background:${t.c}">${mascota(t.k,'feliz',1)}<b>${esc(t.n)}</b><small>${t.por?'Portavoz: '+esc(t.por):'Sin portavoz'}</small></button>`).join('')}</div>${S.sc==='inicio'&&S.teams.length<8&&(Net.modo!=='php'||Net.clave)?B('mas','Añadir otro equipo','ancho'):''}</div>`;
 const t=S.teams[yo],m=S.m,o=orden(),pu=1+o.filter(x=>x.p>t.p).length,j=m&&J[m.k];let h,sg='';
 const arr=x=>`<h3>¿Cuánto queréis jugar?</h3><div class="dura">${[[4,'Un ratito','30 min'],[7,'Una buena','1 hora'],[11,'Hasta las uvas','hora y media']].map(([n,a,b])=>`<button data-a="arr" data-v="${n}"><b>${a}</b><small>unos ${b}</small></button>`).join('')}</div>`;
 if(S.pausa)h=espera('En pausa','La partida os espera.')+B('pausa','Seguir jugando','go ancho alto');
 else if(S.sc==='juego'&&m){if(m.ph===0){const mt=j.turnos&&m.tu===yo;h=`<div class="centro">${mascota(t.k,mt?'feliz canta':'')}<h2>${mt?'¡Os toca!':j.turnos?'Les toca a '+esc(eq(m.tu).n):j.n}</h2><p>${mt||!j.turnos?j.r[0]:'Podéis ir picándolos.'}</p>${mt?B('listos','¡Listos!','go ancho alto'):''}</div>`;if(!j.turnos)sg='Entendido'}else{h=j.mando(m,yo,L0());if(m.ph>=j.u)sg='Siguiente'}}
 else if(S.sc==='elige'){h=S.el.i===yo?`<h2 class="mq">Elegís vosotros. ¿A qué jugamos?</h2><div class="mops">${S.el.o.map((k,x)=>`<button data-a="eligeM" data-k="${k}" style="background:${OPC[x]};min-height:92px"><span><b style="font-size:22px">${J[k].n}</b><br><small>${J[k].d}</small></span></button>`).join('')}</div>`:espera('Eligen '+esc(eq(S.el.i).n),'Van los últimos, así que mandan ellos.')}
 else if(S.sc==='podio')h=espera(pu===1?'¡CAMPEONES!':'Otra vez será',pu===1?'A presumir hasta el año que viene.':'Mirad vuestra condena en la pantalla.')+arr();
 else if(S.sc==='medianoche')h=espera('Uvas a mano');
 else if(S.sc==='marcador'){h=espera(pu===1?'Vais primeros':'A remontar','Puesto '+pu+' de '+S.teams.length+'.');sg='Siguiente'}
 else h=espera('Estáis dentro',S.teams.every(x=>x.por)?'Ya estáis todos.':'Falta: '+S.teams.filter(x=>!x.por).map(x=>esc(x.n)).join(', '))+arr()+(Net.modo!=='php'||Net.clave?B('ajustes','Nombres, equipos y preguntas propias','ancho'):'');
 const L=L0(),hs=S.au&&sg&&!S.pausa;
 return `<div id="man" style="--c:${t.c}"><header><button data-a="deja" aria-label="Cambiar de equipo">${mascota(t.k,'',1)}</button><b>${esc(t.n)}</b><span>${t.p}</span></header><section>${h}</section><footer>${tab==='dosm'?B('apanel','Volver'):''}${hs?B('sig',V.sk===fase()?'Esperando al resto…':sg,'go',V.sk===fase()?'disabled':''):''}${B('picar','Picar','rosa')}${S.au&&!S.pausa?B('pausa','Pausa'):''}</footer>${V.hoja?`<div class="hoja"><h2>¿Qué les decimos?</h2><div class="gente">${BANCO.piques.map((p,i)=>B('pq',esc(p),'','data-i="'+i+'"')).join('')}</div>${F('pq','O escribid la vuestra','maxlength="40"')}<div class="fila">${B('nopicar','Cerrar')}${B('pql','Soltarla','go')}</div></div>`:''}</div>`}

/* ================= PANEL ================= */
let cl=[],cT=0;
const orden1=(a,d={})=>{const id=Math.max(Date.now(),S.lc+1,(cl.at(-1)?.id||0)+1);cl=cl.concat([{id,a,d}]).slice(-12);cT=Date.now();Net.set('cmd',{l:cl});setTimeout(pinta,2600)};
const TIP={trivia:'Trivial (4 opciones)',vf:'Verdadero o falso',flash:'Frases de madre',numero:'El número exacto',probable:'¿Quién es más probable que…?',emojis:'Adivina con emojis',mentiras:'Mentirosos'};
const P={
juego(){const m=S.m;if(S.sc!=='juego'||!m){const G=[['pique','Para picarse'],['risa','Para reírse'],['cultura','Cultura general, si os da por ahí'],['final','Para acabar']];return[`<h2>¿A qué jugamos?</h2>${m?B('sc','Volver a '+J[m.k].n,'go ancho','data-k="juego"'):''}${B('sorpresa','Sorpréndeme','ancho')}${G.map(([g,t])=>`<h3>${t}</h3><div class="lista ju">${Object.keys(J).filter(k=>J[k].g===g).map(k=>`<button data-a="jug" data-k="${k}"><b>${J[k].n}</b><small>${J[k].d}</small></button>`).join('')}</div>`).join('')}<h3>En la pantalla</h3><div class="fila">${B('pausa',S.pausa?'Seguir':'Pausa')}${B('sc','Bienvenida y códigos','','data-k="inicio"')}${B('sc','Cuenta atrás de medianoche','','data-k="medianoche"')}</div>`,'']}
 const j=J[m.k];if(m.ph===0)return[`<h2>${j.n}</h2>${m.q&&!SINB.includes(m.k)?ficha(esc(m.q),m.a!=null?esc(m.o?m.a:m.a):'')+B('cambia','Cambiar pregunta','ancho'):''}${j.turnos?'<h3>Empieza</h3>'+eqs('turno',i=>m.tu===i):''}`,B('va','¡Empezar!','go')];
 const[h,g]=j.panel(m);return[`<h2>${j.n}</h2>${h}`,g===null?B('otra',j.turnos?'Siguiente equipo':m.k==='bomba'?'Otra bomba':'Siguiente','go'):g+(m.ph>=(j.ph1||1)&&!['camellos','final','ruleta'].includes(m.k)&&m.ph===1?'':'')]},
marcador(){return[`<h2>Marcador</h2>${S.teams.map((t,i)=>`<div class="linea m"><i style="background:${t.c}"></i><span>${esc(t.n)}</span><b>${t.p}</b>${B('pt','−50','','data-i="'+i+'" data-v="-50"')}${B('pt','+50','','data-i="'+i+'" data-v="50"')}</div>`).join('')}<h3>En la pantalla</h3><div class="fila">${B('sc','Mostrar marcador','go','data-k="marcador"')}${B('podio','Podio y condena')}${S.sc==='podio'?B('condena','Otra condena'):''}</div><h3>Ambiente</h3><div class="fila">${B('opt','Música: '+(S.opt.mus?'sí':'no'),'','data-k="mus"')}${B('opt','Voz del locutor: '+(S.opt.voz?'sí':'no'),'','data-k="voz"')}</div>${B('cartas','Repartir jugarretas nuevas','ancho')}<h3>Nueva partida</h3>${seguro?`<p>Se borran puntos y preguntas usadas. Los equipos se quedan.</p><div class="fila">${B('cero','Sí, empezar de cero','rosa')}${B('nocero','No')}</div>`:B('pide','Empezar de cero')}`,'']},
equipos(){return[`<h2>Equipos</h2><p>Lo normal son dos, pero puedes tener hasta ocho. Toca la mascota para cambiarla.</p>${S.teams.map((t,i)=>`<div class="linea e"><button data-a="masc" data-i="${i}" style="background:${t.c}" aria-label="Cambiar mascota">${mascota(t.k,'',1)}</button><input data-n="${i}" id="n${i}" value="${esc(t.n)}" maxlength="22" aria-label="Nombre del equipo">${B('quita','Quitar','','data-i="'+i+'" '+(S.teams.length<3?'disabled':''))}</div><p class="sub2">${t.por?'Portavoz: '+esc(t.por)+'. ':'Sin móvil todavía. '}${(t.m||[]).map(esc).join(', ')}</p>`).join('')}${S.teams.length<8?B('mas','Añadir equipo','ancho'):''}<h3>Repartir a la familia al azar</h3><label for="f-gente">Un nombre por línea</label><textarea id="f-gente" data-d="gente" rows="6"></textarea>${B('sorteo','Sortear equipos','go ancho')}<h3>¿Falta un móvil?</h3><p>Usa este como mando de un equipo.</p><div class="fila">${S.teams.map((t,i)=>`<button class="eq on" style="background:${t.c}" data-a="dosm" data-i="${i}">${esc(t.n)}</button>`).join('')}</div>`,'']},
mias(){const k=D.k||'trivia',Lx={trivia:['Pregunta','¿En qué año se casaron los abuelos?'],vf:['Frase','El tío suspendió el carné cinco veces.'],numero:['Pregunta','¿Cuántos primos somos en total?'],probable:['Termina la frase','llegue tarde a la cena'],emojis:['Emojis','🐟🍚'],flash:['Empieza la frase','Lo que siempre dice el abuelo es…'],mentiras:['Frase acabada en hueco','En la boda de los abuelos, el cura llegó montado en…']}[k];
 return[`<h2>Tus preguntas</h2><p>Las de la familia salen antes que las demás en su juego.</p><label for="f-k">Juego</label><select id="f-k" data-d="k">${Object.keys(TIP).map(x=>`<option value="${x}">${TIP[x]}</option>`).join('')}</select><label for="f-q">${Lx[0]}</label>${F('q',Lx[1])}${k==='probable'?'':k==='vf'?`<label for="f-vfa">Respuesta</label><select id="f-vfa" data-d="vfa"><option value="1">Verdadero</option><option value="0">Falso</option></select>`:`<label for="f-a">Respuesta correcta</label>${F('a')}`}${k==='trivia'?`<label for="f-w1">Tres respuestas falsas</label>${F('w1')}${F('w2')}${F('w3')}`:''}${V.err?`<p class="aviso">${V.err}</p>`:''}${B('anade','Guardar pregunta','go ancho')}<h3>${C.items.length} guardadas</h3>${C.items.map(x=>`<div class="linea q"><span>${esc(Array.isArray(x.q)?(x.k==='trivia'?x.q[2]:x.k==='emojis'?x.q[1]+' '+x.q[2]:x.q[0]):x.q)}<br><small>${TIP[x.k]||''}</small></span>${B('borra','Borrar','','data-i="'+esc(x.id)+'"')}</div>`).join('')}`,'']}};
function panel(){if(sinSala)return `<div class="puer"><h1>Sala no encontrada</h1><p>Escanea otra vez el código de la pantalla.</p></div>`;const[h,g]=P[tab==='dosm'?'equipos':tab]();const ult=cl.at(-1)?.id||0,bien=S.lc>=ult,mal=!bien&&Date.now()-cT>2500;
 return `<div id="panel" class="${D.ver==='1'?'':'tapa'}"><div class="estado"><span class="${listo&&red&&!mal?'ok':''}">${!red?'Sin conexión, reintentando':!listo?'Conectando…':mal?'La pantalla no responde. ¿Está abierta?':'Conectado con la pantalla'}</span>${tab==='juego'&&S.sc==='juego'?B('sc','Cambiar juego','','data-k="marcador"'):''}${B('undo','Deshacer')}</div>${tab==='juego'&&S.sc==='juego'?B('ver',D.ver==='1'?'Ocultar respuestas':'Ver respuestas'):''}${h}</div><div id="pie"><div>${g?`<div class="ppal">${g}</div>`:''}${yo!=null?B('almando','Volver al mando','cre ancho'):''}<nav>${[['juego','Juego'],['marcador','Marcador'],['equipos','Equipos'],['mias','Preguntas']].map(([k,n])=>`<button data-a="tab" data-k="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</nav></div></div>`}
const guardada=()=>{try{const g=JSON.parse(localStorage.cotG_state);return g?.x&&g.x.sc!=='inicio'&&Date.now()-g.t<43200000?Date.now()-g.t:0}catch(e){return 0}};
const despierta=()=>{if(vista&&vista!=='panel'&&!document.hidden)navigator.wakeLock?.request('screen').catch(()=>{})};
document.addEventListener('visibilitychange',despierta);
const puerta=()=>`<div class="porta"><div><h1>El Cotillón</h1><p>El concurso familiar de Nochevieja que acaba en pique.</p>${guardada()?B('ir','Seguir la partida a medias<small>Con sus puntos y sus equipos</small>','cre','data-k="tv"'):''}${B('nueva',(guardada()?'Pantalla: partida nueva':'Esta es la pantalla')+'<small>Un móvil, tablet u ordenador que mandaréis a la tele</small>','go')}${B('ir','Somos un equipo<small>El móvil del portavoz</small>','cre','data-k="mando"')}${B('tele',V.tele?'Cerrar':'¿Cómo lo paso a la tele?')}${V.tele?`<ol class="tele"><li><b>iPhone o iPad:</b> pulsa «Esta es la pantalla», ponlo en horizontal, abre el Centro de control, «Duplicar pantalla» y elige la tele.</li><li><b>Android:</b> ajustes rápidos, «Smart View», «Enviar pantalla» o «Transmitir», y elige la tele.</li><li><b>Ordenador con Windows:</b> Windows + K y elige la tele.</li><li><b>Si la tele no sale:</b> cable o adaptador HDMI.</li><li>Déjalo enchufado al cargador, con el volumen alto y sin avisos: activa «No molestar».</li></ol>`:''}</div><div class="grupo">${['gamba','roscon','cava','polvoron','croqueta'].map((k,i)=>mascota(k,i%2?'feliz':'feliz canta')).join('')}</div></div>`;

/* ---------- pintar sin perder lo que se escribe ---------- */
let htmlA='';
function pon(h){if(h===htmlA)return;htmlA=h;const a=document.activeElement,i=a?.id,v=a?.value,s=a?.selectionStart,n=a?.dataset?.n;app.innerHTML=h;app.querySelectorAll('[data-d]').forEach(e=>{if(D[e.dataset.d]!==undefined)e.value=D[e.dataset.d]});if(i){const e=document.getElementById(i);if(e&&/INPUT|TEXTAREA/.test(e.tagName)){if(n!=null)e.value=v;e.focus({preventScroll:true});try{e.setSelectionRange(s,s)}catch(x){}}}const c=$('#lienzo');if(c){const k=L0();if(k.w!==S.m.w){k.w=S.m.w;k.s=[]}pintaT(c.getContext('2d'),k.s)}}
function ajusta(){if(vista!=='tv')cabe(app)}
function pinta(){document.body.dataset.v=vista||'puerta';if(vista==='tv')return pantalla();document.body.dataset.e=vista==='mando'&&S.sc==='juego'&&S.m?J[S.m.k].e:'';pon(vista==='panel'?panel():vista==='mando'?mando():puerta());ajusta();luz()}

/* ---------- acciones de cada aparato ---------- */
const num=x=>{const L=L0(),v=lee(D[x]);if(v==null){L.err='Escribid solo cifras.';pinta();return null}delete D[x];guardaD();return v};
const A={
ir(d){entra(d.k,D.cod)},nueva(){try{delete localStorage.cotG_state;delete localStorage.cotSala2}catch(e){}entra('tv')},recarga(){location.reload()},tele(){V.tele=!V.tele;pinta()},mic(){pideMic()},arr(d){pide('arr',{n:+d.v});vib(60)},sig(){V.sk=fase();pide('sig',{k:V.sk});pinta()},eligeM(d){pide('elige',{k:d.k});vib(60)},pausa(){if(vista==='panel')orden1('pausa');else pide('pausa')},mas(){orden1('mas')},
ajustes(){vista='panel';tab='equipos';pinta();scrollTo(0,0)},almando(){vista='mando';tab='juego';pinta();scrollTo(0,0)},ver(){D.ver=D.ver==='1'?'0':'1';guardaD();pinta()},
dice(){const t=(D.en||'').trim();if(!t)return $('#f-en').focus();delete D.en;guardaD();manda({tx:t,int:S.m.int});vib(30);const e=$('#f-en');if(e)e.value=''},ad(d){manda({ad:+d.v});vib(40);pinta()},
risa(d){const L=L0();L.pu[d.i]=+d.v;vib(20);pinta()},risas(){manda({pu:L0().pu});pinta()},ocurr(){const t=(D.oc||'').trim();if(!t)return $('#f-oc').focus();delete D.oc;guardaD();manda({tx:t});vib(40);pinta()},sala(){location.hash='mando-'+(D.cod||'').toUpperCase();location.reload()},
full(){document.documentElement.requestFullscreen?.().catch(()=>{});navigator.wakeLock?.request('screen').catch(()=>{})},
tab(d){tab=d.k;seguro=0;V.err='';pinta();scrollTo(0,0)},pide(){seguro=1;pinta()},nocero(){seguro=0;pinta()},
sorpresa(){const l=Object.keys(J).filter(k=>k!=='final'&&k!==S.m?.k);orden1('jug',{k:bar(l)[0]});scrollTo(0,0)},
sorteo(){const g=(D.gente||'').split(/\n|,/).map(x=>x.trim()).filter(Boolean);if(g.length)orden1('sorteo',{g});else $('#f-gente').focus()},
real(){const v=lee(D.real);if(v==null)return $('#f-real')?.focus();delete D.real;guardaD();orden1('real',{v})},
anade(){const k=D.k||'trivia',v=x=>(D[x]||'').trim(),mal=t=>{V.err=t;pinta()};if(!v('q'))return mal('Falta la pregunta.');if(!['probable','vf'].includes(k)&&!v('a'))return mal('Falta la respuesta correcta.');if(k==='numero'&&lee(v('a'))==null)return mal('La respuesta tiene que ser un número.');if(k==='trivia'&&new Set([v('a'),v('w1'),v('w2'),v('w3')].filter(Boolean)).size<4)return mal('Faltan respuestas falsas, o hay alguna repetida.');
 const q={trivia:()=>['Familia',200,v('q'),v('a'),v('w1'),v('w2'),v('w3')],vf:()=>[v('q'),D.vfa==='0'?0:1,''],numero:()=>[v('q'),lee(v('a')),''],emojis:()=>['Familia',v('q'),v('a')],flash:()=>[v('q'),v('a')],mentiras:()=>[v('q').replace(/\.*…*$/,'')+'…',v('a'),'un pato','nada de nada'],probable:()=>v('q').replace(/[?…]+$/,'')}[k]();
 C={items:C.items.concat([{id:nid(),k,q}])};['q','a','w1','w2','w3'].forEach(x=>delete D[x]);guardaD();V.err='';Net.set('custom',C);htmlA='';pinta()},
borra(d){C={items:C.items.filter(x=>x.id!==d.i)};Net.set('custom',C);pinta()},
dosm(d){yo=+d.i;vista='mando';tab='dosm';pinta();scrollTo(0,0)},apanel(){vista='panel';tab='equipos';yo=null;pinta()},
soy(d){yo=+d.i;try{localStorage.cotYo=yo;localStorage.cotEn=location.hash.split('-')[1]||''}catch(e){}V.miN=(D.por||'').trim()||'Portavoz';Net.set('hi'+yo,{n:V.miN,t:Date.now()});pinta();scrollTo(0,0);navigator.wakeLock?.request('screen').catch(()=>{})},
deja(){if(tab==='dosm')return A.apanel();yo=null;try{delete localStorage.cotYo}catch(e){}pinta()},
picar(){V.hoja=1;pinta()},nopicar(){V.hoja=0;pinta()},pq(d){A.suelta1(BANCO.piques[d.i])},pql(){const t=(D.pq||'').trim();if(t){delete D.pq;guardaD();A.suelta1(t)}},
suelta1(t){V.hoja=0;if(Date.now()-(V.pqt||0)>2500){V.pqt=Date.now();Net.set('hi'+yo,{n:V.miN||S.teams[yo].por||'Portavoz',pq:{id:Date.now(),t}})}pinta()},
listos(){manda({go:1})},v(d){manda({v:+d.v});vib(40);pinta()},z(){manda({z:1});vib(80)},carta(d){const L=L0();if(d.c==='doble')manda({sab:{c:'doble',to:yo}});else if(S.teams.length===2)manda({sab:{c:d.c,to:1-yo}});else L.car=d.c;vib(40);pinta()},contra(d){const L=L0();manda({sab:{c:L.car,to:+d.i}});L.car=null;pinta()},
pica(d){const L=L0();L.hi--;vib(20);if(L.hi<=0)L['fin'+d.e]=1;pinta()},
miente(){const L=L0(),t=(D.mt||'').trim();if(!t)return $('#f-mt').focus();if(norm(t)===norm(S.m.a)){L.err='¡Esa es la verdad! Os la sabíais. Escribid una mentira.';return pinta()}delete D.mt;guardaD();manda({tx:t});pinta()},
envn(){const v=num('nu');if(v!=null){manda({v});pinta()}},envt(){const t=(D.ft||'').trim();if(!t)return;delete D.ft;guardaD();manda({tx:t});pinta()},apuesta(){manda({ap:+$('#f-ap').value});delete D.ap;guardaD();pinta()},
hit2(){evento('hit');vib(40)},pasa2(){evento('pasa')},mal2(){evento('mal');vib(200)},suelta(){evento('pasa');vib(60)},relevo(){const L=L0();if(L.n>=100)L.r2=1;else L.r1=1;pinta()},
lapiz(d){L0().col=+d.c},borra2(){const L=L0();L.s=[];pintaT($('#lienzo').getContext('2d'),[]);dibuja()}};
const vib=n=>{try{navigator.vibrate?.(n)}catch(e){}};
let tD=0;const dibuja=()=>{if(tD)return;tD=setTimeout(()=>{tD=0;const L=L0();if(S.m?.k==='dibujo')Net.set('ink',{q:S.m.id,w:S.m.w,s:L.s||[]})},220)};
let tP=0;
document.addEventListener('pointerdown',e=>{const p=e.target.closest('[data-pata]'),L=S.m&&yo!=null?L0():null;
 if(p&&L){e.preventDefault();if(L.ult!==p.dataset.pata){L.ult=p.dataset.pata;L.n=(L.n||0)+1;const c=$('#cn');if(c)c.textContent=L.n;if((L.n>=50&&!L.r1)||(L.n>=100&&!L.r2)){vib(200);pinta()}if(!tP)tP=setTimeout(()=>{tP=0;manda({n:L.n})},260)}return}
 if(e.target.closest('[data-dis]')&&L&&L.r.ms==null){const ok=L.w==='¡YA!';manda({ms:ok?Math.max(1,Math.round(performance.now()-L.wt)):-1});vib(ok?60:300);pinta();return}
 const c=e.target.closest('#lienzo');if(c){e.preventDefault();c.setPointerCapture(e.pointerId);const xy=v=>{const b=c.getBoundingClientRect();return[Math.round((v.clientX-b.left)/b.width*1000),Math.round((v.clientY-b.top)/b.height*640)]};L.s=L.s||[];const s=[L.col||0,...xy(e)];L.s.push(s);const x=c.getContext('2d');c.onpointermove=v=>{for(const q of v.getCoalescedEvents?.()||[v]){const[a,b]=xy(q),n=s.length;if(Math.hypot(a-s[n-2],b-s[n-1])>7&&L.s.reduce((t,r)=>t+r.length,0)<12000)s.push(a,b)}pintaT(x,L.s);dibuja()};c.onpointerup=c.onpointercancel=()=>{c.onpointermove=null;dibuja()};pintaT(x,L.s);dibuja()}});
document.addEventListener('click',e=>{if(vista==='tv')sonido();const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a;if(A[a])A[a](b.dataset);else if(vista==='panel'){if(a==='cero')seguro=0;if(['jug','sc','otra','va'].includes(a))scrollTo(0,0);orden1(a,{...b.dataset});vib(15)}});
document.addEventListener('input',e=>{const k=e.target.dataset.d;if(!k)return;D[k]=e.target.value;guardaD();if(k==='ap'){const v=$('#apv');if(v)v.textContent=e.target.value}if(k==='k'){V.err='';pinta()}});
async function subeFoto(f){const L=L0(),id=S.m.id;L.subo=1;L.err='';pinta();try{const u=URL.createObjectURL(f),im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});let w=720,q=.62,d;for(;;){const e=Math.min(1,w/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*e;c.height=im.height*e;c.getContext('2d').drawImage(im,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q);if(d.length<90000||w<300)break;w*=.82;q=Math.max(.45,q-.05)}URL.revokeObjectURL(u);if(S.m?.id!==id)return;Net.set('f'+yo,{q:id,d});await new Promise(r=>setTimeout(r,900));if(S.m?.id!==id)return;manda({v:1})}catch(e){L.err='No he podido leer esa foto. Probad otra vez.'}L.subo=0;pinta()}
document.addEventListener('change',e=>{if(e.target.id==='cam'&&e.target.files[0])return void subeFoto(e.target.files[0]);const n=e.target.dataset.n;if(n!=null&&e.target.value.trim())orden1('nom',{i:+n,n:e.target.value.trim()})});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[data-d]')){const b=app.querySelector('.hoja .go')||app.querySelector('.go.ancho');b?.click()}});
document.addEventListener('fullscreenchange',()=>vista==='tv'&&pinta());
addEventListener('resize',()=>vista==='tv'&&encaja());document.fonts?.addEventListener('loadingdone',()=>vista==='tv'&&encaja());

/* ---------- entrar ---------- */
function acepta(x){if(!x||!Array.isArray(x.teams)||(listo&&x.rev<S.rev&&S.rev-x.rev<50&&vista==='tv'))return;const id=S.m?.id,ph=S.m?.ph,tu=S.m?.tu,ini=!listo;S={...nuevo(),...x};miraT(ini);if(vista==='mando'&&yo!=null&&S.m&&!ini&&(S.m.id!==id||S.m.ph!==ph||S.m.tu!==tu)){V.hoja=0;if(S.m.tu===yo||S.m.ph===1)vib([60,40,60])}if(sinSala&&Net.modo==='mqtt')sinSala=0;if(listo)pinta()}
async function entra(v,cod,cla,br){
 vista=v;try{history.replaceState(null,'','#'+(v==='tv'?'pantalla':v+(cod?'-'+cod:'')+(cla?'-'+cla:'')+(br?'-'+br:'')))}catch(e){}
 if(v==='tv'){sonido();A.full();if(!MOVIL)pideMic()}
 Net.estado=x=>{if(red!==x){red=x;pinta()}};Net.sin=()=>{if(vista!=='tv'&&!sinSala){sinSala=1;pinta()}};
 pinta();const docs={state:acepta};
 if(v==='tv'){delete docs.state;let pr=1;docs.state=x=>{if(pr)acepta(x)};docs.custom=x=>{if(x&&Array.isArray(x.items))C=x};docs.cmd=x=>{if(!Array.isArray(x?.l))return;if(listo)orden_(x.l);else V.cm=x.l};docs.ink=x=>{if(Array.isArray(x?.s))V.ink=x};
  for(let i=0;i<8;i++){docs['f'+i]=x=>{if(x&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.d||''))(V.fo=V.fo||{})[i]={q:x.q,d:x.d}};docs['hi'+i]=x=>{if(x)listo?saludo(i,x):((V.hi=V.hi||{})[i]=x)};docs['r'+i]=x=>{const m=S.m;if(!listo||!x||S.pausa||S.sc!=='juego'||!m||x.q!==m.id||!S.teams[i])return;hace(()=>{if(m.ph===0){if(x.go&&J[m.k].turnos&&m.tu===i)return T.va();return 0}return J[m.k].resp(m,i,x)?1:0})}}
  await Net.abre(v,docs);pr=0;listo=true;setTimeout(()=>S.sc==='inicio'&&di(una('hola')),1200);if(V.cm&&!S.rev)S.lc=V.cm.at(-1)?.id||0;if(S.m?.k==='ruleta'&&S.m.ph===2)S.m.ph=3;hace(()=>{S.pan=0});if(V.cm)orden_(V.cm)}
 else{docs.custom=x=>{if(x&&Array.isArray(x.items)){C=x;if(listo&&vista==='panel')pinta()}};
  await Net.abre(v,docs,cod,cla,br);listo=true;
  if(v==='mando'){const g=localStorage.cotYo;if(g!=null&&localStorage.cotEn===(cod||'')&&S.teams[g]?.por){yo=+g;V.miN=S.teams[g].por}}else{if((Net.modo==='php'||Net.modo==='mqtt')&&!cla)sinSala=1;else orden1('hola')}}
 pinta()}
requestAnimationFrame(bucle);
const [hv,hc,hk,hb]=location.hash.slice(1).split('-');
if((hv==='pantalla'||hv==='tv')&&guardada()<12e5)entra('tv');else if(hv==='pantalla'||hv==='tv')pinta();else if(hv==='panel'||hv==='mando')entra(hv,hc,hk,hb);else pinta();
