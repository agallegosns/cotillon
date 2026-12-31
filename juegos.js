/* Los juegos. En cada uno: carga (elige pregunta), va (arranca), resp (llega algo de un mando), fin (se acaba el tiempo),
   tv (pantalla), mando (móvil del equipo) y panel (presentador). La pantalla es quien manda y puntúa. */
const OPC=['#ff9189','#8bdcf7','#ffc861','#8debbd'];
const LAD=[90,70,50,40,30,20];
const fmt=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:3,useGrouping:n>=10000});
const lee=x=>{x=String(x??'').trim().replace(/\s/g,'');if(!x)return null;if(x.includes(','))x=x.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(x))x=x.replace(/\./g,'');x=Number(x);return isFinite(x)?x:null};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,'').replace(/\b(el|la|los|las|un|una|unos|unas|de|del|en)\b/g,'').replace(/\s+/g,' ').trim();
const B=(a,t,c='',x='')=>`<button data-a="${a}" class="${c}" ${x}>${t}</button>`;
const F=(k,ph='',x='')=>`<input id="f-${k}" data-d="${k}" placeholder="${esc(ph)}" autocomplete="off" ${x}>`;
const eq=i=>S.teams[i]||{n:'',c:'#fff',k:'uva'};
const cab=i=>`<span class="cab" style="--c:${eq(i).c}">${mascota(eq(i).k,'feliz',1)}</span>`;
const turnoTv=m=>`<p class="turno" style="--c:${eq(m.tu).c}">${esc(eq(m.tu).n)}</p>`;
const ficha=(q,a,s='')=>`<div class="ficha">${s?`<small>${esc(s)}</small>`:''}<p class="q">${q}</p>${a?`<p class="a">${a}</p>`:''}</div>`;
const crono=()=>S.tm?`<div class="fila cr">${S.tm.run?B('tpau','Pausar'):B('tseg','Seguir')}${B('tmas','+10 s')}<b class="cuenta"></b></div>`:'';
const eqs=(a,on)=>`<div class="fila">${S.teams.map((t,i)=>`<button class="eq ${on(i)?'on':''}" style="background:${t.c}" data-a="${a}" data-i="${i}">${esc(t.n)}</button>`).join('')}</div>`;
const espera=(t,s='')=>`<div class="centro">${mascota(eq(yo).k,'feliz')}<h2>${t}</h2><p>${s}</p></div>`;
const faltan=m=>S.teams.map((t,i)=>m.r?.[i]===undefined?t.n:0).filter(Boolean);
const estadoR=m=>{const f=faltan(m);return `<p>${f.length?'Falta: '+f.map(esc).join(', '):'Han contestado todos.'}</p>`};
const todos=m=>S.teams.every((_,i)=>m.r[i]!==undefined);
const cierra=m=>{if(todos(m)){S.tm=null;luego(900,()=>S.m===m&&m.ph===1&&J[m.k].fin(m))}};
/* mandan los puntos: apunta también lo ganado en la pregunta para animar a las mascotas */
const suma=(i,p)=>{if(!p)return;S.teams[i].p+=p;S.m.g=S.m.g||{};S.m.g[i]=(S.m.g[i]||0)+p};
const J={};

/* ===== elegir opción: trivial y verdadero o falso ===== */
const elige={u:2,ron:4,
 va(m){m.ph=1;m.r={};m.sb={};m.t0=Date.now();reloj(m.k==='vf'?14:26)},
 resp(m,i,d){
  if(m.ph!==1)return 0;let c=0;
  if(d.sab&&!m.sb[i]){const t=S.teams[i],x=d.sab.c,to=d.sab.to;if((t.j?.[x]||0)>0){if(x!=='doble'&&(m.r[to]!==undefined||!S.teams[to]||to===i))m.sb[i]={c:'tarde'};else{t.j[x]--;m.sb[i]={c:x,to};son(x==='hielo'?'hielo':x==='mareo'?'mareo':'doble');bocadillo(i,x==='hielo'?'¡Hielo para '+eq(to).n+'!':x==='mareo'?'¡A marearse, '+eq(to).n+'!':'¡Doble o nada!')}c=1}}
  if(d.v!=null&&m.r[i]===undefined){m.r[i]=d.v;(m.or=m.or||[]).push(i);son('listo');cierra(m);c=1}
  return c},
 fin(m){m.ph=2;S.tm=null;const ok=m.o.indexOf(m.a),pri=(m.or||[]).find(i=>m.r[i]===ok);S.teams.forEach((_,i)=>{const b=m.r[i]===ok,d=m.sb[i]?.c==='doble';if(b)suma(i,(m.pts+(i===pri&&S.teams.length>1?50:0))*(d?2:1));else if(d)suma(i,-m.pts)});efecto(S.teams.some((_,i)=>m.r[i]===ok)?'ok':'mal')},
 tv(m){return `<div class="con"><p class="cat">${esc(m.cat)}, ${m.pts} puntos</p><p class="preg">${esc(m.q)}</p>${RL}<div class="ops ${m.o.length<3?'dos':''}">${m.o.map((o,i)=>`<div style="--c:${OPC[i]}" class="${m.ph>1?(o===m.a?'si':'no'):''}"><i>${i+1}</i><span>${esc(o)}</span>${m.ph>1?`<em>${S.teams.map((_,e)=>m.r[e]===i?cab(e):'').join('')}</em>`:''}</div>`).join('')}</div>${m.ph>1&&m.x?`<p class="nota">${esc(m.x)}</p>`:''}</div>`},
 mando(m,i,L){
  if(m.ph===2){const ok=m.r[i]===m.o.indexOf(m.a);return espera(m.r[i]===undefined?'Os habéis dormido':ok?'¡Acertasteis!':'Fallo…',ok?'':'Era: '+esc(m.a))}
  if(m.r[i]!==undefined||L.r.v!=null)return espera('Respuesta enviada','Ya no se puede cambiar. Poned cara de saberlo.');
  const at=Object.entries(m.sb).map(([e,s])=>({e:+e,...s})).filter(s=>s.to===i&&s.c!=='doble'&&s.c!=='tarde'&&!L['fin'+s.e]);
  const h=at.find(s=>s.c==='hielo'),ma=at.find(s=>s.c==='mareo');
  if(h){L.hi=L.hi??14;return `<button class="hielo" data-a="pica" data-e="${h.e}"><h2>¡Os han congelado!</h2><p>Regalo de ${esc(eq(h.e).n)}. Picad el hielo a toques.</p><b>${L.hi}</b></button>`}
  if(ma&&!L.mar){L.mar=setInterval(()=>{L.ord=bar(m.o.map((_,x)=>x));pinta()},850);L.ord=bar(m.o.map((_,x)=>x));setTimeout(()=>{clearInterval(L.mar);L['fin'+ma.e]=1;L.ord=null;pinta()},8000)}
  const j=S.teams[i].j||{},ord=L.ord||m.o.map((_,x)=>x),mio=m.sb[i]||L.r.sab;
  return `<h2 class="mq">${esc(m.q)}</h2><div class="mops ${ma?'mareo':''}">${ord.map(x=>`<button data-a="v" data-v="${x}" style="background:${OPC[x]}"><i>${x+1}</i>${esc(m.o[x])}</button>`).join('')}</div>${mio?`<p class="nota">${m.sb[i]?.c==='tarde'?'Llegaste tarde: ya habían contestado. No gastas la carta.':'Jugarreta enviada.'}</p>`:L.car?`<h3>¿Contra quién?</h3><div class="fila">${S.teams.map((t,e)=>e===i?'':`<button class="eq on" style="background:${t.c}" data-a="contra" data-i="${e}">${esc(t.n)}</button>`).join('')}</div>`:`<h3>Jugarretas</h3><div class="cartas">${[['hielo','Hielo','Congela su mando'],['mareo','Mareo','Baraja sus botones'],['doble','Doble o nada','Para vosotros']].map(([c,n,t])=>`<button data-a="carta" data-c="${c}" ${j[c]>0?'':'disabled'}><b>${n}</b><small>${t}</small><i>×${j[c]||0}</i></button>`).join('')}</div>`}`},
 panel(m){return[ficha(esc(m.q),`${m.o.indexOf(m.a)+1}. ${esc(m.a)}`,m.cat+', '+m.pts+' puntos')+(m.ph===1?estadoR(m)+crono():''),m.ph===1?B('revela','Revelar ya','go'):null]}};
J.trivia={...elige,n:'Trivial absurdo',g:'risa',e:'pensar',d:'Preguntas tontas y jugarretas al rival.',r:['Hablad en equipo. El portavoz marca la respuesta en el móvil.','Podéis congelar o marear el mando del rival antes de que conteste.','El primero que acierta se lleva 50 puntos extra.'],
 carga(m,q){m.cat=q[0];m.pts=q[1];m.q=q[2];m.a=q[3];m.o=bar(q.slice(3))}};
J.cultura={...J.trivia,n:'Trivial de los serios',g:'cultura',d:'Cultura general, por si os ponéis exquisitos.'};
J.vf={...elige,n:'Verdadero o falso',g:'cultura',e:'pensar',d:'Rápido y con sorpresas.',r:['Sale una frase en la pantalla.','Tenéis 14 segundos para decidir si es verdad o mentira.','También valen las jugarretas.'],
 carga(m,q){m.cat='¿Verdadero o falso?';m.pts=100;m.q=q[0];m.o=['Verdadero','Falso'];m.a=q[1]?'Verdadero':'Falso';m.x=q[2]}};

/* ===== pulsador: quien pulsa elige entre las opciones ===== */
const pulsa={u:2,ron:5,
 va(m){m.ph=1;m.bz=null;m.out=[];m.no=[];reloj(20)},
 resp(m,i,d){if(m.ph!==1)return 0;if(d.z&&m.bz==null&&!m.out.includes(i)){m.bz=i;reloj(9);efecto('zumba');return 1}if(m.bz===i&&d.v!=null&&m.o[d.v]!==undefined&&!m.no.includes(d.v)){this.juzga(m,m.o[d.v]===m.a,d.v);return 1}return 0},
 fin(m){if(m.bz!=null)this.juzga(m,0);else{m.ph=2;S.tm=null;son('fin')}},
 juzga(m,ok,v){if(m.bz==null)return;const i=m.bz;S.tm=null;if(ok){suma(i,150);m.ph=2;m.gana=i;efecto('ok')}else{suma(i,-50);m.out.push(i);if(v!=null)m.no.push(v);m.bz=null;efecto('mal');if(m.out.length>=S.teams.length)m.ph=2;else reloj(14)}},
 tv(m){return `<div class="con cen">${m.ph===1&&m.bz==null?RL:''}<p class="cat">${esc(m.cat)}</p><p class="${m.k==='emojis'?'emo':'preg gr'}">${esc(m.q)}</p>${m.ph>1?`<div class="res">${esc(m.a)}</div>`:m.bz!=null?`<div class="banda" style="--c:${eq(m.bz).c}">${cab(m.bz)}<b>¡${esc(eq(m.bz).n)}!</b><span class="cuenta"></span></div>`:`<div class="pul">${pulsador('#ff5a5f')}</div>`}</div>`},
 mando(m,i,L){if(m.ph===2)return espera(m.gana===i?'¡Vuestro!':'Era: '+esc(m.a));if(m.bz===i)return L.r.v!=null?espera('Veamos…'):`<div class="mt"><h2>¡Rápido, elegid!</h2><b class="cuenta"></b></div><div class="mops">${m.o.map((o,x)=>m.no.includes(x)?'':`<button data-a="v" data-v="${x}" style="background:${OPC[x]}">${esc(o)}</button>`).join('')}</div>`;if(m.bz!=null)return espera('Se os han adelantado','Si fallan, podéis robarla.');if(m.out.includes(i))return espera('Ya habéis fallado','Ahora, a rezar.');return `<button class="boton" data-a="z" aria-label="Pulsador">${pulsador(eq(i).c)}<b>¡PULSA!</b></button>`},
 panel(m){return[ficha(esc(m.q),esc(m.a),m.cat),m.ph===1?B('revela','Saltar','go'):null]}};
const otras=(l,a,n)=>bar([...new Set(l)].filter(x=>x!==a)).slice(0,n);
J.flash={...pulsa,n:'Frases de madre',g:'risa',e:'fuego',d:'Acaba la frase antes que nadie.',r:['Sale el principio de una frase que os han dicho mil veces.','Quien la sepa, que pulse. Luego elige el final en el móvil.','Bien, 150. Mal, 50 menos, y el rival puede robarla.'],carga(m,q){m.cat='Acaba la frase';m.q=q[0];m.a=q[1];m.o=bar([q[1],...(q.length>3?q.slice(2):otras(BANCO.flash.map(x=>x[1]),q[1],2))])}};
J.emojis={...pulsa,n:'Adivina con emojis',g:'risa',e:'fuego',d:'Películas, villancicos, refranes y canciones.',r:['Descifrad los emojis.','El primero que pulsa elige la respuesta en el móvil.','Si falla, pierde 50 y el rival puede robarla.'],carga(m,q){m.cat=q[0];m.q=q[1];m.a=q[2];const l=BANCO.emojis.filter(x=>x[0]===q[0]).map(x=>x[2]);m.o=bar([m.a,...otras(l.length>3?l:BANCO.emojis.map(x=>x[2]),m.a,2)])}};

/* ===== mentirosos ===== */
J.mentiras={u:3,ron:2,esp:13,n:'Mentirosos',g:'risa',e:'mentira',d:'Inventad una mentira y que se la traguen.',r:['Sale una frase rara, pero cierta, con un hueco.','Cada equipo escribe una mentira creíble para rellenarlo.','Luego buscáis la verdad: 200 por encontrarla y 150 por cada equipo que engañéis.'],
 carga(m,q){m.q=q[0];m.a=q[1];m.dec=q.slice(2)},
 va(m){m.ph=1;m.r={};reloj(75)},
 resp(m,i,d){if(m.ph===1&&d.tx&&m.r[i]===undefined){m.r[i]=String(d.tx).slice(0,60);son('listo');cierra(m);return 1}if(m.ph===2&&d.v!=null&&m.vo[i]===undefined&&!m.o[d.v]?.de.includes(i)){m.vo[i]=d.v;son('listo');if(S.teams.every((_,e)=>m.vo[e]!==undefined)){S.tm=null;luego(900,()=>S.m===m&&m.ph===2&&this.fin(m))}return 1}return 0},
 fin(m){if(m.ph===1){const o=[{t:m.a,ok:1,de:[]}];Object.entries(m.r).forEach(([i,t])=>{const y=o.find(x=>norm(x.t)===norm(t));y?y.de.push(+i):o.push({t,de:[+i]})});for(const t of m.dec)if(o.length<4)o.push({t,de:[]});m.o=bar(o);m.vo={};m.ph=2;reloj(35);efecto('show')}
  else if(m.ph===2){m.ph=3;S.tm=null;S.teams.forEach((_,i)=>{const o=m.o[m.vo[i]];if(!o)return;if(o.ok)suma(i,200);else o.de.forEach(a=>a!==i&&suma(a,150))});efecto('ok')}},
 tv(m){const q=`<p class="preg">${esc(m.q).replace('…','<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>')}</p>`;
  if(m.ph===1)return `<div class="con cen">${RL}${q}<p class="nota gr">Escribid una mentira que parezca verdad</p><div class="papeles">${S.teams.map((t,i)=>`<div class="${m.r[i]!==undefined?'ya':''}" style="--c:${t.c}">${m.r[i]!==undefined?'Mentira lista':'Pensando…'}</div>`).join('')}</div></div>`;
  return `<div class="con">${m.ph===2?RL:''}${q}<div class="ops ment">${m.o.map((o,x)=>`<div style="--c:${OPC[x%4]}" class="${m.ph>2?(o.ok?'si':'no'):''}"><i>${x+1}</i><span>${esc(o.t)}${m.ph>2?`<small>${o.ok?'¡La verdad!':o.de.length?'Mentira de '+o.de.map(a=>esc(eq(a).n)).join(' y '):'Mentira de la casa'}</small>`:''}</span>${m.ph>2?`<em>${S.teams.map((_,e)=>m.vo[e]===x?cab(e):'').join('')}</em>`:''}</div>`).join('')}</div></div>`},
 mando(m,i,L){
  if(m.ph===1)return m.r[i]!==undefined||L.r.tx?espera('Mentira enviada','Ahora, cara de póker.'):`<h2 class="mq">${esc(m.q)}</h2><label for="f-mt">Vuestra mentira</label>${F('mt','Algo creíble','maxlength="60"')}${L.err?`<p class="aviso">${L.err}</p>`:''}${B('miente','Enviar mentira','go ancho')}`;
  if(m.ph===2)return m.vo[i]!==undefined||L.r.v!=null?espera('Voto enviado','A ver si os la han colado.'):`<h2 class="mq">¿Cuál es la verdad?</h2><div class="mops">${m.o.map((o,x)=>o.de.includes(i)?'':`<button data-a="v" data-v="${x}" style="background:${OPC[x%4]}"><i>${x+1}</i>${esc(o.t)}</button>`).join('')}</div>`;
  const o=m.o[m.vo[i]];return espera(!o?'Sin voto':o.ok?'¡Pillasteis la verdad!':'Os la han colado','Era: '+esc(m.a))},
 panel(m){return[ficha(esc(m.q),esc(m.a))+(m.ph===1?estadoR(m)+crono():m.ph===2?`<p>Han votado ${Object.keys(m.vo).length} de ${S.teams.length}.</p>`+crono():''),m.ph===1?B('revela','Pasar a votar','go'):m.ph===2?B('revela','Revelar la verdad','go'):null]}};

/* ===== cartas: un equipo actúa y adivina, los demás vigilan ===== */
const cartas={u:2,esp:7,turnos:1,
 va(m){m.ph=1;m.hits=[];m.ne={};m.w=saca(m.k);reloj(m.k==='dibujo'||m.k==='mimica'?80:60)},
 resp(m,i,d){const ev=d.ev||[];let n=m.ne[i]||0,c=0;for(;n<ev.length;n++){if(m.ph!==1)continue;const a=ev[n];if(i===m.tu&&a==='hit')this.hit(m);else if(i===m.tu&&a==='pasa')this.pasa(m);else if(i!==m.tu&&a==='mal'&&m.k==='tabu'){suma(m.tu,-50);efecto('bocina');bocadillo(i,'¡PROHIBIDA!');m.w=saca(m.k)}c=1}m.ne[i]=ev.length;return c},
 hit(m){m.hits.push(m.k==='tabu'?m.w[0]:m.w);suma(m.tu,100);m.w=saca(m.k);efecto('ok1')},
 pasa(m){m.w=saca(m.k);son('pasa')},
 fin(m){m.ph=2;S.tm=null;son('fin');if(m.hits.length)efecto('ok')},
 tv(m){const h=`<ul class="chips">${m.hits.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`,n=m.hits.length;
  if(m.ph===2)return `<div class="con cen">${turnoTv(m)}<h1 class="t1">${n} ${n===1?'acierto':'aciertos'}</h1>${h}</div>`;
  if(m.k==='dibujo')return `<div class="con dib">${RL}<div>${turnoTv(m)}<p class="d t3">${n} ${n===1?'acierto':'aciertos'}</p>${h}</div><canvas id="liz" width="1000" height="640"></canvas></div>`;
  return `<div class="con act">${RL}<div class="escn ${m.k}">${mascota(eq(m.tu).k,m.k==='labios'?'habla':m.k==='tararea'?'feliz canta':'feliz')}</div><div>${turnoTv(m)}<p class="d t1">${n}</p><p class="nota gr" style="margin:0">${n===1?'acierto':'aciertos'}</p>${h}</div></div>`},
 mando(m,i){const act=i===m.tu;
  if(m.ph===2)return espera(act?`${m.hits.length} ${m.hits.length===1?'acierto':'aciertos'}`:'Tiempo',act?'Pasad el testigo.':'Preparaos, que os toca pronto.');
  const w=m.k==='tabu'?m.w:[m.w,[]];
  const c=`<div class="carta"><p>${esc(w[0])}</p>${w[1].length?`<ul>${w[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`;
  if(!act)return m.k==='tabu'?`<h3>Vigilad que no diga ninguna</h3>${c}${B('mal2','¡HA DICHO UNA!','rosa ancho alto')}`:espera('Le toca a '+esc(eq(m.tu).n),m.k==='dibujo'?'Mirad la pantalla y reíos del dibujo.':'Podéis picarlos con el botón de abajo.');
  return `<div class="mt"><b class="cuenta"></b><span>${m.hits.length} ${m.hits.length===1?'acierto':'aciertos'}</span></div>${c}${m.k==='dibujo'?`<canvas id="lienzo" width="1000" height="640"></canvas><div class="fila lap">${['#2b0a14','#e23b4e','#2f7fd1','#2f9e4f'].map((x,n)=>`<button data-a="lapiz" data-c="${n}" style="background:${x}" aria-label="Color ${n+1}"></button>`).join('')}${B('borra2','Borrar')}</div>`:''}<div class="fila">${B('pasa2','Paso')}${B('hit2','¡Acertada!','go')}</div>`},
 panel(m){return[`<div class="ficha"><small>${esc(eq(m.tu).n)}, ${m.hits?.length||0} aciertos</small><p class="big">${esc(m.k==='tabu'?m.w[0]:m.w)}</p>${m.k==='tabu'?`<p class="a">Prohibido: ${m.w[1].map(esc).join(', ')}</p>`:''}</div>`+(m.ph===1?`<p>Los aciertos se marcan en el mando del equipo o aquí.</p><div class="fila">${B('pasa','Paso')}${B('hit','Acertada','go')}</div>${crono()}`:''),m.ph===1?B('revela','Terminar turno','go'):null]},
 carga(m){m.w='';m.hits=[]}};
J.labios={...cartas,n:'Lee mis labios',g:'risa',e:'fiesta',d:'Auriculares con música a tope y frases absurdas.',r:['Uno del equipo se pone auriculares con la música alta. Si no hay, se tapa bien los oídos.','Otro coge el móvil y le dice la frase moviendo solo los labios.','Un minuto. Cada frase que repita entera vale 100.']};
J.mimica={...cartas,n:'Mímica',g:'risa',e:'fiesta',d:'Escenas ridículas, sin decir ni mu.',r:['Quien actúa coge el móvil: ahí sale lo que tiene que representar.','Ni palabras, ni ruidos, ni señalar cosas.','Vale con que adivinen la idea, no hace falta la frase exacta.']};
J.tararea={...cartas,n:'Tararea',g:'risa',e:'fiesta',d:'La canción, sin decir ni una palabra.',r:['Quien tiene el móvil tararea la canción que sale.','Nada de letra. Bailar sí se puede.','Un minuto. Cada canción vale 100.']};
J.tabu={...cartas,n:'Palabra prohibida',g:'pique',e:'fiesta',d:'El rival vigila con la bocina.',r:['Describid la palabra sin decir las cuatro prohibidas.','El rival las ve en su móvil. Si se os escapa una, toca la bocina.','Acierto, 100. Bocina, 50 menos.']};
J.dibujo={...cartas,n:'Dibujo en directo',g:'risa',e:'fiesta',d:'Dibujas en el móvil y sale en la tele.',r:['Quien dibuja coge el móvil y pinta con el dedo.','El dibujo sale en directo en la pantalla. Ni letras ni números.','Vale con acertar la idea. Cada dibujo, 100.']};

/* ===== carrera de camellos ===== */
const META=150;
J.camellos={u:3,ron:1,esp:9,n:'Carrera de camellos',g:'pique',e:'desierto',d:'A toques de dedo y con relevos.',r:['Tocad los dos botones, uno detrás de otro, lo más rápido que podáis.','Dos veces por carrera saltará el relevo: hay que pasar el móvil a otra persona.','El primer camello en llegar gana 300. El segundo, 100.'],
 carga(m){m.q='La carrera de camellos'},
 va(m){m.ph=1;m.fi=[];V.cam={};V.camv={};reloj(3)},
 resp(m,i,d){if(m.ph!==2||m.fi.includes(i))return 0;V.cam=V.cam||{};V.cam[i]=Math.min(META,d.n||0);if(V.cam[i]>=META){m.fi.push(i);suma(i,m.fi.length===1?300:m.fi.length===2&&S.teams.length>2?100:0);if(m.fi.length===1)efecto('win');if(m.fi.length>=Math.max(1,S.teams.length-1))luego(1600,()=>S.m===m&&m.ph===2&&this.fin(m));return 1}return 0},
 fin(m){if(m.ph===1){m.ph=2;reloj(75,1);efecto('salida')}else{m.ph=3;S.tm=null;if(!m.fi.length){const o=S.teams.map((_,i)=>i).sort((a,b)=>(V.cam[b]||0)-(V.cam[a]||0));if(V.cam[o[0]]){m.fi=[o[0]];suma(o[0],300)}}}},
 tv(m){return `<div class="pista"><div class="luna"></div><div class="dunas"></div>${S.teams.map((t,i)=>`<div class="calle"><b>${esc(t.n)}</b><div class="meta"></div><div class="corre" id="cam${i}">${camello(t.k,t.c)}</div></div>`).join('')}${m.ph===1?'<div class="tres cuenta"></div>':m.ph===3&&m.fi.length?`<div class="res">¡Ganan ${esc(eq(m.fi[0]).n)}!</div>`:''}</div>`},
 tick(m){if(m.ph<2)return;V.camv=V.camv||{};S.teams.forEach((_,i)=>{const o=V.cam?.[i]||0,a=V.camv[i]=(V.camv[i]||0)+(o-(V.camv[i]||0))*.09,e=document.getElementById('cam'+i);if(e){e.style.left=a/META*84+'%';const vel=o-a;e.classList.toggle('anda',m.ph===2&&vel>.4);if(vel>1&&Math.random()<.25){const b=e.getBoundingClientRect();FX.polvo(b.left+b.width*.25,b.bottom-8)}}})},
 mando(m,i,L){if(m.ph===1)return `<div class="centro alerta"><h2>Dedos preparados</h2><b class="cuenta"></b></div>`;if(m.ph===3||m.fi.includes(i))return espera(m.fi[0]===i?'¡Camello campeón!':m.ph===3?'Vuestro camello pide la jubilación':'¡Habéis llegado!');
  L.n=L.n||0;if((L.n>=50&&!L.r1)||(L.n>=100&&!L.r2))return `<button class="relevo" data-a="relevo"><h2>¡RELEVO!</h2><p>Pasad el móvil a otra persona. Quien lo reciba, que pulse aquí.</p></button>`;
  return `<div class="mt"><span>${esc(eq(i).n)}</span><b id="cn">${L.n}</b></div><div class="patas"><button data-pata="0" style="background:${eq(i).c}">Izquierda</button><button data-pata="1" style="background:${eq(i).c}">Derecha</button></div>`},
 panel(m){return['<p>La carrera va sola. Tú, narra.</p>'+(m.ph===3?`<p>${m.fi.length?'Ganan '+esc(eq(m.fi[0]).n):'Nadie se ha movido'}.</p>`:''),m.ph===2?B('revela','Parar la carrera','go'):null]}};

/* ===== la bomba ===== */
J.bomba={u:2,ron:3,n:'La bomba',g:'pique',e:'fuego',d:'Di una, pulsa y que explote al otro.',r:['Sale una categoría. Quien tiene la bomba dice algo que valga y pulsa «Pasar».','Si el otro equipo dice algo que no vale, devolvédsela con «No vale». Solo dos veces.','Explota sin avisar: 100 menos para quien la tenga y 100 más para el resto.'],
 carga(m,q){m.q=q},va(m){m.ph=1;m.tu=Math.random()*S.teams.length|0;m.ne={};m.nv={};m.hist=[];m.bt=Date.now()+24000+Math.random()*30000;son('show')},
 resp(m,i,d){const ev=d.ev||[];let n=m.ne[i]||0;const de=n;m.ne[i]=ev.length;if(m.ph!==1||ev.length<=n)return 0;const a=ev.at(-1);if(a==='pasa'&&i===m.tu){m.hist.push(i);m.tu=(i+1)%S.teams.length;son('pasa');return 1}if(a==='mal'&&i===m.tu&&m.hist.length&&(m.nv[i]||0)<2){m.nv[i]=(m.nv[i]||0)+1;m.tu=m.hist.pop();efecto('bocina');bocadillo(i,'¡ESO NO VALE!');return 1}return 0},
 fin(m){m.ph=2;S.teams.forEach((_,i)=>suma(i,i===m.tu?-100:100));efecto('bum')},
 tick(m){if(m.ph!==1||S.pausa)return;const q=(m.bt-Date.now())/1000;if(q<=0&&!V.cong){hace(()=>this.fin(m));return}const e=document.querySelector('.bom');if(e)e.style.setProperty('--ag',Math.max(.09,q/60)+'s');if(Date.now()-(V.tt||0)>Math.max(140,q*28)){V.tt=Date.now();son('tic')}},
 tv(m){return m.ph===2?`<div class="con cen"><h1 class="t0 bumt">¡BUM!</h1><p class="d t3">Le ha explotado a ${esc(eq(m.tu).n)}</p></div>`:`<div class="con cen bmb"><p class="preg gr">${esc(m.q)}</p><div class="bomw" style="--c:${eq(m.tu).c}">${bomba()}</div><p class="turno" style="--c:${eq(m.tu).c}">La tienen ${esc(eq(m.tu).n)}</p></div>`},
 mando(m,i){if(m.ph===2)return espera(m.tu===i?'¡BUM! Os ha tocado':'¡Os habéis librado!',m.tu===i?'100 puntos menos.':'100 puntos más.');return m.tu===i?`<button class="tienes" data-a="suelta"><h2>¡LA TENÉIS VOSOTROS!</h2><p>${esc(m.q)}</p><b>PASAR</b></button>${m.hist.length&&(m.nv[i]||0)<2?B('mal2','Lo que han dicho no vale: devolver','ancho'):''}`:`<div class="centro"><h2>${esc(m.q)}</h2><p>La bomba la tienen ${esc(eq(m.tu).n)}. Id pensando la siguiente.</p></div>`},
 panel(m){return[ficha(esc(m.q))+(m.ph===1?`<p>La tienen <b>${esc(eq(m.tu).n)}</b>.</p>${B('devuelve','No vale: devolver la bomba','rosa ancho',m.hist.length?'':'disabled')}`:''),null]}};

/* ===== duelo al sol ===== */
J.duelo={u:2,ron:3,n:'Duelo al sol',g:'pique',e:'fuego',d:'Reflejos. Y no todo lo que brilla es «¡YA!».',r:['Cada equipo elige a su pistolero y le da el móvil.','Tocad la pantalla del móvil solo cuando ponga «¡YA!». Ojo a las trampas.','El más rápido gana 150. Quien dispare antes pierde 50.'],
 carga(m){m.q='Duelo de reflejos'},
 va(m){m.ph=1;m.r={};let t=1800+Math.random()*1500;m.sec=[];const n=2+Math.random()*4|0,s=bar(BANCO.senuelos);for(let i=0;i<n;i++){m.sec.push([t|0,s[i]]);t+=650+Math.random()*1300}m.sec.push([t|0,'¡YA!']);reloj(t/1000+5,1);son('show')},
 resp(m,i,d){if(m.ph!==1||d.ms==null||m.r[i]!==undefined)return 0;m.r[i]=d.ms;son(d.ms<0?'x':'tiro');cierra(m);return 1},
 fin(m){m.ph=2;S.tm=null;let g=null;S.teams.forEach((_,i)=>{const x=m.r[i];if(x<0)suma(i,-50);else if(x!=null&&(g==null||x<m.r[g]))g=i});if(g!=null){suma(g,150);m.gana=g}efecto('ok')},
 tv(m){return m.ph===1?'<div class="con cen"><p class="d t0" id="due">Quietos…</p></div>':`<div class="con cen"><h1 class="t1">${m.gana!=null?'¡El más rápido!':'Un desastre'}</h1><div class="tiros">${S.teams.map((t,i)=>`<div style="--c:${t.c}" class="${m.gana===i?'w':''}">${cab(i)}<b>${esc(t.n)}</b><span>${m.r[i]==null?'Sin disparar':m.r[i]<0?'Se adelantó':m.r[i]+' ms'}</span></div>`).join('')}</div></div>`},
 tick(m){if(m.ph!==1)return;if(V.du!==m.id){V.du=m.id;V.d0=Date.now();V.dw=''}const w=m.sec.filter(x=>x[0]<=Date.now()-V.d0).pop();if(w&&w[1]+w[0]!==V.dw){V.dw=w[1]+w[0];const e=document.getElementById('due');if(e){e.textContent=w[1];e.className='d t0';void e.offsetWidth;e.classList.add('pop')}son(w[1]==='¡YA!'?'ya':'tic2')}},
 mando(m,i,L){if(m.ph===2)return espera(m.gana===i?'¡Pistolero de oro!':m.r[i]<0?'Os habéis precipitado':'Lentos, muy lentos',m.r[i]>0?m.r[i]+' milésimas':'');if(L.r.ms!=null)return espera(L.r.ms<0?'¡Todavía no era!':'¡Pum!',L.r.ms<0?'50 puntos menos.':L.r.ms+' milésimas');
  if(!L.due){L.due=1;L.d0=performance.now();const id=m.id;m.sec.forEach(([t,w])=>setTimeout(()=>{if(S.m?.id!==id)return;L.w=w;L.wt=performance.now();const e=document.getElementById('dm');if(e){e.textContent=w}},t))}
  return `<button class="disparo" data-dis="1"><span id="dm">${L.w||'Quietos…'}</span><small>Toca solo con «¡YA!»</small></button>`},
 panel(m){return[`<p>${m.ph===1?'Silencio en la sala.':'Pide revancha o cambia de pistoleros.'}</p>`+(m.ph===1?estadoR(m):''),null]}};

/* ===== la encuesta dice: se escribe y la tele decide ===== */
J.encuesta={u:2,ron:2,esp:9,n:'La encuesta dice',g:'risa',e:'pensar',d:'Escribid lo que diría todo el mundo.',r:['El primero que pulsa se queda el turno.','El portavoz escribe respuestas en el móvil. Si están en el panel, engordan el bote.','Con tres fallos, el rival puede robarlo todo con una sola respuesta.'],
 carga(m,q){m.q=q[0];m.l=q[1];m.kk=q[2]},
 va(m){m.ph=1;m.ab=[0,0,0,0,0,0];m.f=0;m.bote=0;m.tu=null;m.dado=null;m.robo=0;m.int=0;reloj(15)},
 resp(m,i,d){if(m.ph!==1)return 0;if(d.z&&m.tu==null){m.tu=i;reloj(25);efecto('zumba');return 1}if(m.tu===i&&d.tx&&d.int===m.int&&m.dado==null){this.dice(m,String(d.tx).slice(0,50));return 1}return 0},
 dice(m,t){m.int++;const n=norm(t),x=m.l.findIndex((r,e)=>norm(r)===n||(m.kk?.[e]||'').split('|').some(k=>k&&n.includes(k)));if(x>=0&&m.ab[x]){m.msg=[t,2];son('x');reloj(20);return}m.msg=[t,x>=0?1:0];if(x>=0){this.abre(m,x)}else this.fallo(m);if(m.dado==null)reloj(25)},
 fin(m){if(m.dado!=null||m.ph!==1){m.ph=2;m.ab=m.ab.map(()=>1);S.tm=null}else if(m.tu==null){m.tu=Math.random()*S.teams.length|0;reloj(25);son('show')}else{m.int++;m.msg=['Tiempo',0];this.fallo(m);if(m.dado==null)reloj(25)}},
 da(m,i){m.dado=i;suma(i,m.bote);S.tm=null;efecto('win');luego(3200,()=>S.m===m&&m.ph===1?this.fin(m):0)},
 abre(m,x){if(m.ab[x])return;m.ab[x]=1;if(m.dado==null){m.bote+=LAD[x];if(m.robo||m.ab.every(Boolean)){this.da(m,m.tu);return}}efecto('ok1')},
 fallo(m){if(m.dado!=null||m.tu==null)return;efecto('mal');if(m.robo){this.da(m,m.pri);return}m.f++;if(m.f>=3){m.robo=1;m.pri=m.tu;m.tu=(m.tu+1)%S.teams.length;son('bocina')}},
 tv(m){const g=m.msg;return `<div class="con">${m.dado!=null?`<div class="res chi">${m.bote} puntos para ${esc(eq(m.dado).n)}</div>`:m.tu==null?'<p class="cat">¡Pulsad para quedaros el turno!</p>':`<p class="turno" style="--c:${eq(m.tu).c}">${m.robo?'¡Pueden robar ':'Juegan '}${esc(eq(m.tu).n)}${m.robo?'!':''} <span class="cuenta"></span></p>`}<p class="preg">${esc(m.q)}</p><div class="enc">${m.l.map((r,i)=>m.ab[i]?`<div class="ab"><span>${esc(r)}</span><b>${LAD[i]}</b></div>`:`<div class="ce">${i+1}</div>`).join('')}</div><div class="pief"><div class="fallos">${[0,1,2].map(i=>`<span class="${i<m.f?'f':''}">✕</span>`).join('')}</div>${g?`<span class="dicho ${g[1]===1?'si':''}">«${esc(g[0])}»${g[1]===2?', repetida':''}</span>`:''}<span class="d t3">Bote: ${m.bote}</span></div></div>`},
 mando(m,i,L){if(m.dado!=null||m.ph===2)return espera(m.dado===i?'¡El bote es vuestro!':'El bote ha volado');if(m.tu==null)return `<button class="boton" data-a="z" aria-label="Pulsador">${pulsador(eq(i).c)}<b>¡PULSA!</b></button>`;return m.tu===i?`<div class="mt"><h2>${m.robo?'¡Una para robar!':'¡Os toca!'}</h2><b class="cuenta"></b></div><h2 class="mq">${esc(m.q)}</h2>${F('en','Vuestra respuesta','maxlength="50" enterkeyhint="send"')}${B('dice','Decirla','go ancho')}${m.msg?`<p class="nota">Última: «${esc(m.msg[0])}», ${['no está','¡está!','ya había salido'][m.msg[1]]}</p>`:''}`:espera(m.robo?'Que no la acierten…':'Id pensando para robar','Fallos: '+m.f+' de 3')},
 panel(m){return[ficha(esc(m.q))+(m.ph===1&&m.dado==null&&m.tu!=null?`<p>Si la tele no ha entendido una respuesta buena, destápala aquí.</p><div class="lista sec">${m.l.map((r,i)=>B('abre',esc(r),'','data-i="'+i+'" '+(m.ab[i]?'disabled':''))).join('')}</div>`:''),m.ph===1?B('revela','Saltar','go'):null]}};

/* ===== quién es más probable ===== */
J.probable={u:2,ron:4,esp:10,n:'¿Quién es más probable que…?',g:'risa',e:'mentira',d:'Votación secreta para señalar culpables.',r:['Sale una situación y cada equipo vota en secreto a una persona.','Se destapan todos los votos a la vez.','Si coincidís todos, 100 para cada equipo. Y pobre de quien salga elegido.'],
 carga(m,q){m.q=q;const g=S.teams.flatMap(t=>t.m||[]);m.o=g.length>2?g:S.teams.map(t=>t.n)},
 va(m){m.ph=1;m.r={};reloj(30)},resp(m,i,d){if(m.ph!==1||d.v==null||m.r[i]!==undefined)return 0;m.r[i]=d.v;son('listo');cierra(m);return 1},
 fin(m){m.ph=2;S.tm=null;const v=S.teams.map((_,i)=>m.r[i]);if(v.every(x=>x!=null&&x===v[0])){m.un=1;v.forEach((_,i)=>suma(i,100));efecto('win')}else efecto('show')},
 tv(m){return `<div class="con cen">${m.ph===1?RL:''}<p class="cat">¿Quién es más probable que…</p><p class="preg gr">${esc(m.q)}?</p>${m.ph===1?`<div class="papeles">${S.teams.map((t,i)=>`<div class="${m.r[i]!==undefined?'ya':''}" style="--c:${t.c}">${m.r[i]!==undefined?'Voto listo':'Deliberando…'}</div>`).join('')}</div>`:m.un?`<div class="res">¡Unanimidad! ${esc(m.o[m.r[0]])}</div>`:`<div class="tiros">${S.teams.map((t,i)=>`<div style="--c:${t.c}">${cab(i)}<b>${esc(m.o[m.r[i]]??'Sin voto')}</b><span>según ${esc(t.n)}</span></div>`).join('')}</div>`}</div>`},
 mando(m,i,L){if(m.ph===2)return espera(m.un?'¡Todos de acuerdo!':'No hay consenso','Que hable la persona acusada.');if(m.r[i]!==undefined||L.r.v!=null)return espera('Voto enviado','Disimulad.');return `<h2 class="mq">¿Quién es más probable que ${esc(m.q)}?</h2><div class="gente">${m.o.map((o,x)=>B('v',esc(o),'','data-v="'+x+'"')).join('')}</div>`},
 panel(m){return[ficha('¿Quién es más probable que '+esc(m.q)+'?')+(m.ph===1?estadoR(m)+crono():'')+(m.o.length===S.teams.length?'<p>Si apuntas los nombres en Equipos, podrán votar a personas.</p>':''),m.ph===1?B('revela','Destapar votos','go'):null]}};

/* ===== número exacto ===== */
J.numero={u:2,ron:3,esp:10,n:'El número exacto',g:'cultura',e:'pensar',d:'Gana quien más se acerque.',r:['La respuesta es un número.','El portavoz lo escribe en el móvil. Una sola oportunidad.','El más cercano gana 200. Si lo clava, 400.'],
 carga(m,q){m.q=q[0];m.a=q[1];m.un=q[2]},va(m){m.ph=1;m.r={};reloj(40)},
 resp(m,i,d){if(m.ph!==1||d.v==null||m.r[i]!==undefined)return 0;m.r[i]=d.v;son('listo');cierra(m);return 1},
 fin(m){S.tm=null;if(m.a==null){m.pide=1;return}m.ph=2;const v=Object.values(m.r);m.win=[];if(v.length){const d=Math.min(...v.map(x=>Math.abs(x-m.a)));S.teams.forEach((_,i)=>{if(m.r[i]!=null&&Math.abs(m.r[i]-m.a)===d){m.win.push(i);suma(i,d?200:400)}})}efecto('ok')},
 tv(m){if(m.ph===1)return `<div class="con cen">${RL}<p class="preg gr">${esc(m.q)}</p><div class="papeles">${S.teams.map((t,i)=>`<div class="${m.r[i]!==undefined?'ya':''}" style="--c:${t.c}">${m.r[i]!==undefined?'Número listo':'Calculando…'}</div>`).join('')}</div></div>`;
  const v=S.teams.map((_,i)=>m.r[i]).filter(x=>x!=null).concat(m.a),a=Math.min(...v),b=Math.max(...v),r=b-a||1,x=n=>10+(n-a)/r*80,px={},sep=Math.min(13,88/S.teams.length);let ul=-99;S.teams.map((_,i)=>i).filter(i=>m.r[i]!=null).sort((p,q)=>m.r[p]-m.r[q]).forEach(i=>{ul=px[i]=Math.max(x(m.r[i]),ul+sep)});const pas=Math.max(0,ul-95);for(const i in px)px[i]-=pas;return `<div class="con cen"><p class="preg">${esc(m.q)}</p><div class="recta" style="--k:1"><div class="real" style="left:${x(m.a)}%"><b>${fmt(m.a)} ${esc(m.un)}</b></div>${S.teams.map((t,i)=>m.r[i]==null?'':`<div class="mio ${m.win.includes(i)?'w':''}" style="left:${px[i]}%;--n:0;--c:${t.c}">${cab(i)}<b>${fmt(m.r[i])}</b></div>`).join('')}</div></div>`},
 mando(m,i,L){if(m.ph===2)return espera(m.win.includes(i)?'¡Los más cercanos!':'Os habéis ido lejos','Era '+fmt(m.a)+' '+esc(m.un));if(m.r[i]!==undefined||L.r.v!=null)return espera('Número enviado','Sin calculadora, ¿eh?');return `<h2 class="mq">${esc(m.q)}</h2>${F('nu','Vuestro número','inputmode="decimal"')}${L.err?`<p class="aviso">${L.err}</p>`:''}${B('envn','Enviar número','go ancho')}`},
 panel(m){return[ficha(esc(m.q),m.a==null?'La respuesta la pones tú':fmt(m.a)+' '+esc(m.un))+(m.ph===1?estadoR(m)+crono():'')+(m.a==null&&m.ph===1?`<label for="f-real">Respuesta correcta</label>${F('real','Solo cifras','inputmode="decimal"')}`:''),m.ph===1?(m.a==null?B('real','Revelar con ese número','go'):B('revela','Revelar ya','go')):null]}};

/* ===== ruleta ===== */
J.ruleta={u:4,esp:7,turnos:1,n:'Ruleta de retos',g:'risa',e:'fiesta',d:'Gira, cumple y cobra hasta 1000.',r:['El equipo gira la ruleta desde su móvil.','El premio es lo que toque, pero antes hay que cumplir el reto.','El rival elige quién lo hace y decide si vale. Sed justos: luego os toca a vosotros.'],
 carga(m){m.q=''},va(m){m.ph=1;m.q=saca('ruleta');reloj(20)},
 resp(m,i,d){if(m.ph===3&&i!==m.tu&&d.v!=null&&m.vt[i]===undefined){m.vt[i]=d.v;son('listo');if(Object.keys(m.vt).length>=S.teams.length-1)this.falla(m);return 1}if(m.ph!==1||i!==m.tu||!d.z)return 0;this.gira(m);return 1},
 falla(m){const v=Object.values(m.vt);this.juzga(m,v.filter(x=>x).length*2>=v.length?1:0)},
 gira(m){m.ph=2;m.x=Math.random()*8|0;m.pts=SECT[m.x];V.gira=Date.now();son('giro');luego(4800,()=>{if(S.m===m&&m.ph===2){m.ph=3;m.vt={};reloj(75);efecto('show');voz(m.q)}})},
 fin(m){if(m.ph===1)this.gira(m);else if(m.ph===3)this.falla(m)},
 juzga(m,ok){m.ph=4;m.ok=ok;S.tm=null;if(ok){suma(m.tu,m.pts);efecto('win')}else efecto('mal')},
 tv(m){return m.ph<3?`<div class="con act">${rueda().replace('class="gir"',`class="gir ${m.ph===2?'da':''}" style="--fin:${2160-(m.x||0)*45}deg"`)}<div>${turnoTv(m)}<p class="d t2">${m.ph===1?'¡Girad la ruleta!':'Redoble…'}</p></div></div>`:`<div class="con cen">${turnoTv(m)}<p class="preg gr">${esc(m.q)}</p><div class="res">${m.ph===4?(m.ok?'¡Superado! +'+m.pts:'No ha podido ser'):'Vale '+m.pts+' puntos'}</div>${S.tm?RL:''}</div>`},
 mando(m,i){const t=m.tu===i;if(m.ph===1)return t?`<button class="boton" data-a="z"><div style="max-width:300px;margin:auto">${rueda()}</div><b>¡GIRAR!</b></button>`:espera('Giran '+esc(eq(m.tu).n),'Id pensando a quién vais a elegir.');if(m.ph===2)return espera('Redoble…');if(m.ph===4)return espera(m.ok?(t?'¡Reto superado!':'Lo han conseguido'):(t?'Otra vez será':'¡Ja!'));return `<div class="centro"><h2>${t?'Vuestro reto':'Elegid a la víctima'}</h2><p style="font-size:20px">${esc(m.q)}</p></div>${t?'':m.vt?.[i]!==undefined?'<p class="nota">Veredicto enviado.</p>':`<h3>Cuando acaben: ¿superado?</h3><div class="fila">${B('v','No','rosa','data-v="0"')}${B('v','Sí','go','data-v="1"')}</div>`}`},
 panel(m){return[(m.ph<3?`<p>${m.ph===1?'Gira <b>'+esc(eq(m.tu).n)+'</b> desde su móvil.':'Girando…'}</p>`:ficha(esc(m.q),m.pts+' puntos',eq(m.tu).n)+(m.ph===3?`<div class="fila">${B('bien','Superado','go')}${B('mal','No superado','rosa')}</div>${S.tm?crono():B('tini','Poner 60 segundos','ancho')}`:'')),m.ph===1?B('revela','Girar desde aquí','go'):null]}};

/* ===== gran apuesta ===== */
J.final={u:3,ron:1,esp:13,n:'La gran apuesta',g:'final',e:'',d:'Todo o nada para cerrar la noche.',r:['Primero veis solo el tema. Apostad en secreto desde el móvil.','Luego sale la pregunta con cuatro opciones.','Quien acierta gana lo apostado. Quien falla lo pierde.'],
 carga(m,q){m.cat=q[0];m.q=q[2];m.a=q[3];m.o=bar(q.slice(3))},va(m){m.ph=1;m.r={};m.tx={};reloj(35)},max:i=>Math.max(300,eq(i).p),
 resp(m,i,d){if(m.ph===1&&d.ap!=null&&m.r[i]===undefined){m.r[i]=Math.max(0,Math.min(this.max(i),Math.round(+d.ap||0)));son('listo');cierra(m);return 1}if(m.ph===2&&d.v!=null&&m.tx[i]===undefined){m.tx[i]=d.v;son('listo');if(S.teams.every((_,e)=>m.tx[e]!==undefined)){S.tm=null;luego(1200,()=>S.m===m&&m.ph===2?this.fin(m):0)}return 1}return 0},
 fin(m){if(m.ph===1){m.ph=2;S.teams.forEach((_,i)=>m.r[i]??=0);reloj(35);efecto('show');voz(m.q)}else if(m.ph===2){m.ph=3;S.tm=null;S.teams.forEach((_,i)=>suma(i,m.o[m.tx[i]]===m.a?m.r[i]:-m.r[i]));efecto('win')}},
 tv(m){if(m.ph===1)return `<div class="con cen">${RL}<p class="nota gr">El tema es</p><h1 class="t1">${esc(m.cat)}</h1><div class="papeles">${S.teams.map((t,i)=>`<div class="${m.r[i]!==undefined?'ya':''}" style="--c:${t.c}">${m.r[i]!==undefined?'Apuesta hecha':'Dudando…'}</div>`).join('')}</div></div>`;
  return `<div class="con">${m.ph===2?RL:''}<p class="cat">Se juegan: ${S.teams.map((t,i)=>esc(t.n)+' '+m.r[i]).join(', ')}</p><p class="preg">${esc(m.q)}</p><div class="ops">${m.o.map((o,x)=>`<div style="--c:${OPC[x]}" class="${m.ph>2?(o===m.a?'si':'no'):''}"><i>${x+1}</i><span>${esc(o)}</span>${m.ph>2?`<em>${S.teams.map((_,e)=>m.tx[e]===x?cab(e):'').join('')}</em>`:''}</div>`).join('')}</div></div>`},
 mando(m,i,L){if(m.ph===1){if(m.r[i]!==undefined||L.r.ap!=null)return espera('Apuesta hecha: '+(m.r[i]??L.r.ap),'Ya no hay marcha atrás.');const x=this.max(i),y=Math.round(x/2/10)*10;return `<h2 class="mq">Tema: ${esc(m.cat)}</h2><p>Podéis apostar hasta ${x} puntos.</p><div class="apu" id="apv">${D.ap&&+D.ap<=x?D.ap:y}</div><input type="range" id="f-ap" data-d="ap" min="0" max="${x}" step="10" value="${y}" aria-label="Apuesta">${B('apuesta','Apostar','go ancho')}`}
  if(m.ph===2)return m.tx[i]!==undefined||L.r.v!=null?espera('Respuesta enviada','Que Dios reparta suerte.'):`<h2 class="mq">${esc(m.q)}</h2><div class="mops">${m.o.map((o,x)=>`<button data-a="v" data-v="${x}" style="background:${OPC[x]}"><i>${x+1}</i>${esc(o)}</button>`).join('')}</div>`;return espera(m.o[m.tx[i]]===m.a?'¡A cobrar!':'Adiós a los puntos','Era: '+esc(m.a))},
 panel(m){return[ficha(esc(m.q),esc(m.a),m.cat)+(m.ph===1?estadoR(m):''),m.ph<3?B('revela','Seguir','go'):B('podio','¡Al podio!','go')]}};

/* ===== jurado: aplausómetro con el micro de la pantalla o, si no hay, votos ===== */
const jura={
 abre(m){m.db={};m.ap=0;m.ph=2;if(!m.par.length){m.ph=3;S.tm=null;return}if(V.mic){m.jm=1;V.ap=[];reloj(7);son('show');voz('Aplausos para '+eq(m.par[0]).n)}else{m.jm=0;m.vt={};reloj(30);son('show')}},
 cierra(m){m.ph=3;S.tm=null;const v=m.par.map(i=>m.db[i]||0),mx=Math.max(...v);m.gana=m.par.filter(i=>(m.db[i]||0)===mx);m.par.forEach(i=>suma(i,m.gana.includes(i)?200:50));efecto('win')},
 fin(m){if(m.jm){const i=m.par[m.ap],a=(V.ap||[]).sort((x,y)=>y-x).slice(0,Math.max(1,(V.ap||[]).length*.6|0));m.db[i]=Math.round(a.reduce((t,x)=>t+x,0)/(a.length||1));m.ap++;V.ap=[];if(m.ap<m.par.length){reloj(7);son('show');voz('Ahora, '+eq(m.par[m.ap]).n)}else this.cierra(m)}
  else{m.par.forEach(i=>{const v=Object.entries(m.vt).filter(([e])=>+e!==i).map(([,x])=>+x[i]||0).filter(Boolean);m.db[i]=v.length?Math.round(v.reduce((t,x)=>t+x,0)/v.length*20):0});this.cierra(m)}},
 vota(m,i,d){if(m.jm||!d.pu||m.vt[i])return 0;m.vt[i]=d.pu;son('listo');if(S.teams.every((_,e)=>m.vt[e]||(m.par.length===1&&m.par[0]===e))){S.tm=null;luego(700,()=>S.m===m&&m.ph===2?this.fin(m):0)}return 1},
 tick(m){if(m.ph!==2||!m.jm)return;const l=nivel(),q=queda();if(q<5.5&&q>0)V.ap.push(l);const e=document.getElementById('apl');if(e){V.apv=(V.apv||0)+(l-(V.apv||0))*.35;e.style.setProperty('--l',V.apv/100);e.querySelector('b').textContent=Math.round(V.apv)}},
 mando(m,i,L){if(m.jm)return espera(m.par[m.ap]===i?'¡HACED RUIDO!':'Les toca a '+esc(eq(m.par[m.ap]).n),m.par[m.ap]===i?'Aplausos, gritos, cazuelas. Todo suma.':'Ni respiréis, que suma para ellos.');if(m.vt[i]||L.r.pu)return espera('Votos enviados');const o=m.par.filter(x=>x!==i);if(!o.length)return espera('Esperad el veredicto');L.pu=L.pu||{};return `<h2 class="mq">¿Cuánto os habéis reído?</h2>${o.map(x=>`<h3>${esc(eq(x).n)}</h3><div class="risas">${[1,2,3,4,5].map(n=>`<button data-a="risa" data-i="${x}" data-v="${n}" class="${L.pu[x]===n?'on':''}">${n}</button>`).join('')}</div>`).join('')}${B('risas','Enviar','go ancho',o.every(x=>L.pu[x])?'':'disabled')}`},
 metro:()=>`<div class="apl" id="apl"><div class="tubo"><i></i></div><b>0</b></div>`,
 notas:(m,i)=>m.ph===3?`<strong class="${m.gana?.includes(i)?'w':''}">${m.db[i]||0}</strong>`:''};
const cola=(m,t)=>`<div class="papeles">${S.teams.map((x,i)=>`<div class="${m.r[i]!==undefined?'ya':''}" style="--c:${x.c}">${m.r[i]!==undefined?t[0]:t[1]}</div>`).join('')}</div>`;

/* ===== ocurrencias ===== */
J.ocurre={u:3,ron:3,esp:11,n:'Ocurrencias',g:'risa',e:'mentira',d:'Acaba la frase con la mayor burrada.',r:['Sale una frase a medias. Acabadla con lo más gracioso que se os ocurra.','La tele enseña y lee todas las respuestas.','Gana la que más aplausos y risas se lleve. Animad a los vuestros.'],
 carga(m,q){m.q=q},va(m){m.ph=1;m.r={};reloj(70)},
 resp(m,i,d){if(m.ph===2)return jura.vota(m,i,d);if(m.ph!==1||!d.tx||m.r[i]!==undefined)return 0;m.r[i]=String(d.tx).slice(0,90);son('listo');cierra(m);return 1},
 fin(m){if(m.ph===1){m.par=S.teams.map((_,i)=>i).filter(i=>m.r[i]!==undefined);jura.abre(m);if(m.par.length)voz((m.jm?m.par.slice(0,1):m.par).map(i=>m.r[i]).join('. O también: ')+(m.jm?'. ¡Aplausos!':''))}else{jura.fin(m);if(m.ph===2)voz(m.r[m.par[m.ap]]+'. ¡Aplausos!')}},tick:m=>jura.tick(m),
 tv(m){const q=`<p class="preg">${esc(m.q)}</p>`;if(m.ph===1)return `<div class="con cen">${RL}<p class="preg gr">${esc(m.q)}</p>${cola(m,['¡La tenemos!','Escribiendo…'])}</div>`;if(m.ph===2&&m.jm){const i=m.par[m.ap];return `<div class="con cen apw">${q}<div class="bur gr" style="--c:${eq(i).c}">${cab(i)}<span>${esc(m.r[i])}</span></div>${jura.metro()}</div>`}return `<div class="con cen">${m.ph===2?RL:''}${q}<div class="burs">${(m.par||[]).map(i=>`<div class="bur ${m.gana?.includes(i)?'w':''}" style="--c:${eq(i).c}">${cab(i)}<span>${esc(m.r[i])}</span>${jura.notas(m,i)}</div>`).join('')||'<p class="nota gr">Nadie ha escrito nada. Vaya panda.</p>'}</div></div>`},
 mando(m,i,L){if(m.ph===1)return m.r[i]!==undefined||L.r.tx?espera('Enviada','Preparad el aplauso.'):`<h2 class="mq">${esc(m.q)}</h2><textarea id="f-oc" data-d="oc" rows="3" maxlength="90" placeholder="Cuanto más burra, mejor"></textarea>${B('ocurr','Enviar','go ancho')}`;if(m.ph===2)return jura.mando(m,i,L);return espera(m.gana?.includes(i)?'¡Los más graciosos!':'Os falta chispa')},
 panel(m){return[ficha(esc(m.q))+(m.ph===1?estadoR(m):''),m.ph<3?B('revela','Seguir','go'):null]}};

/* ===== la foto ===== */
J.foto={u:3,ron:2,esp:13,n:'La foto de la vergüenza',g:'risa',e:'fiesta',d:'Posad y salid en la tele.',r:['La tele pide una escena. Tenéis un minuto y medio.','Haced la foto con el móvil del equipo. Cuantos más salgáis, mejor.','Se ven todas en grande y gana la más aplaudida.'],
 carga(m,q){m.q=q},va(m){m.ph=1;m.r={};V.fo={};reloj(100)},
 resp(m,i,d){if(m.ph===2)return jura.vota(m,i,d);if(m.ph!==1||!d.v||m.r[i]!==undefined)return 0;m.r[i]=1;son('foto');cierra(m);return 1},
 fin(m){if(m.ph===1){m.par=S.teams.map((_,i)=>i).filter(i=>m.r[i]&&V.fo?.[i]?.q===m.id);jura.abre(m)}else{jura.fin(m);if(m.ph===3)m.par.forEach(i=>V.fo[i]&&(V.album=V.album||[]).push([V.fo[i].d,i,m.q]))}},tick:m=>jura.tick(m),
 pola:(m,i,c='')=>`<figure class="pola ${c}" style="--c:${eq(i).c};--g:${i%2?4:-4}deg">${V.fo?.[i]?`<img alt="" src="${V.fo[i].d}">`:'<div class="hueco"></div>'}<figcaption>${esc(eq(i).n)}${jura.notas(m,i)}</figcaption></figure>`,
 tv(m){if(m.ph===1)return `<div class="con cen">${RL}<p class="cat">Haced esta foto:</p><p class="preg gr">${esc(m.q)}</p>${cola(m,['¡Foto lista!','Posando…'])}</div>`;if(m.ph===2&&m.jm)return `<div class="con cen apw">${this.pola(m,m.par[m.ap],'una')}${jura.metro()}</div>`;return `<div class="con cen">${m.ph===2?RL:''}<p class="cat">${esc(m.q)}</p><div class="polas n${(m.par||[]).length>4?'8':''}">${(m.par||[]).map(i=>this.pola(m,i,m.gana?.includes(i)?'w':'')).join('')||'<p class="nota gr">Nadie se ha atrevido. Cobardes.</p>'}</div></div>`},
 mando(m,i,L){if(m.ph===1)return m.r[i]!==undefined||L.r.v?espera('¡Foto enviada!','Vais a salir en la tele.'):`<h2 class="mq">${esc(m.q)}</h2>${L.subo?'<p class="nota">Preparando la foto…</p>':`<label class="cam-b go" for="cam">Hacer la foto</label><input type="file" id="cam" accept="image/*" capture="user" class="oculto">`}${L.err?`<p class="aviso">${L.err}</p>`:''}<p class="nota">Podéis darle la vuelta a la cámara para que salga más gente.</p>`;if(m.ph===2)return jura.mando(m,i,L);return espera(m.gana?.includes(i)?'¡Los más feos! Digo, los mejores':'Otra vez será')},
 panel(m){return[ficha(esc(m.q))+(m.ph===1?estadoR(m):''),m.ph<3?B('revela','Seguir','go'):null]}};

/* ===== berridos ===== */
J.grito={u:3,ron:2,esp:9,n:'Berridos',g:'risa',e:'fuego',d:'Imitar a lo bestia. Todos a la vez.',r:['La tele pide un sonido. Cada equipo lo hace por turnos, todos a la vez.','Seis segundos por equipo. Cuando salga el vuestro, a muerte.','Gana el más bestia. Avisad antes a los vecinos.'],
 carga(m,q){m.q=q},va(m){m.ph=1;m.db={};m.ap=0;m.par=S.teams.map((_,i)=>i);m.jm=V.mic?1:0;reloj(9)},
 resp(m,i,d){return m.ph===2&&!m.jm&&m.vt?jura.vota(m,i,d):0},
 fin(m){if(m.ph===1){m.ph=2;V.ap=[];if(m.jm)reloj(7);else{m.sh=1;reloj(7)}son('salida')}else if(m.sh){m.ap++;if(m.ap<m.par.length){reloj(7);son('salida')}else{m.sh=0;jura.abre(m)}}else jura.fin(m)},tick:m=>m.sh?0:jura.tick(m),
 tv(m){if(m.ph===1)return `<div class="con cen"><p class="cat">Preparaos para sonar como…</p><p class="preg gr">${esc(m.q)}</p><p class="d t0 cuenta"></p></div>`;if(m.ph===2&&(m.jm||m.sh)){const i=m.par[m.ap];return `<div class="con cen apw"><p class="preg">${esc(m.q)}</p><div class="gri">${mascota(eq(i).k,'habla susto')}</div><p class="turno" style="--c:${eq(i).c}">¡${esc(eq(i).n)}! <span class="cuenta"></span></p>${m.jm?jura.metro():''}</div>`}return `<div class="con cen">${m.ph===2?RL:''}<p class="preg">${esc(m.q)}</p><div class="tiros">${m.par.map(i=>`<div style="--c:${eq(i).c}" class="${m.gana?.includes(i)?'w':''}">${cab(i)}<b>${esc(eq(i).n)}</b><span>${m.ph===3?(m.db[i]||0)+' de bestialidad':'Votad en el móvil'}</span></div>`).join('')}</div></div>`},
 mando(m,i,L){if(m.ph===1)return espera('Coged aire',esc(m.q));if(m.ph===2)return m.sh?espera(m.par[m.ap]===i?'¡AHORA!':'Aguantad la risa'):jura.mando(m,i,L);return espera(m.gana?.includes(i)?'¡Qué animales!':'Muy finos vosotros')},
 panel(m){return[ficha(esc(m.q)),m.ph<3?B('revela','Seguir','go'):null]}};

/* ===== defiende lo indefendible ===== */
J.defiende={u:3,ron:1,esp:12,n:'Defiende lo indefendible',g:'risa',e:'mentira',d:'30 segundos para defender una burrada.',r:['A cada equipo le cae una opinión absurda. Elegid a quien tenga más cara.','Tiene 30 segundos para defenderla muy en serio. Los demás podéis abuchear.','Al final, aplausos: gana el discurso más convincente.'],
 carga(m){m.qs=S.teams.map(()=>saca('defiende'));m.q=m.qs[0]},va(m){m.ph=1;m.ap=0;m.st=0;m.db={};m.par=S.teams.map((_,i)=>i);reloj(10)},
 resp(m,i,d){return m.ph===2?jura.vota(m,i,d):0},
 fin(m){if(m.ph===1){if(!m.st){m.st=1;reloj(30);son('salida');return}m.ap++;m.st=0;if(m.ap<m.par.length){reloj(10);son('show');voz('Turno de '+eq(m.ap).n+'. Hay que defender que: '+m.qs[m.ap])}else jura.abre(m)}else jura.fin(m)},tick:m=>jura.tick(m),
 tv(m){if(m.ph===1)return `<div class="con act">${RL}<div class="escn">${mascota(eq(m.ap).k,m.st?'habla':'susto')}</div><div>${turnoTv({tu:m.ap})}<p class="cat" style="margin:.6em 0 .2em">${m.st?'¡Convencednos!':'Elegid a quien hable. Tiene que defender que…'}</p><p class="preg gr">${esc(m.qs[m.ap])}</p></div></div>`;if(m.ph===2&&m.jm){const i=m.par[m.ap];return `<div class="con cen apw"><p class="cat">Aplausos para…</p><div class="bur gr" style="--c:${eq(i).c}">${cab(i)}<span>${esc(m.qs[i])}</span></div>${jura.metro()}</div>`}return `<div class="con cen">${m.ph===2?RL:''}<div class="burs">${m.par.map(i=>`<div class="bur ${m.gana?.includes(i)?'w':''}" style="--c:${eq(i).c}">${cab(i)}<span>${esc(m.qs[i])}</span>${jura.notas(m,i)}</div>`).join('')}</div></div>`},
 mando(m,i,L){if(m.ph===1)return i===m.ap?`<div class="centro"><h2>${m.st?'¡Hablad!':'Os toca defender'}</h2><div class="carta"><p>${esc(m.qs[i])}</p></div><b class="cuenta"></b></div>`:espera('Habla '+esc(eq(m.ap).n),'Abuchear está permitido.');if(m.ph===2)return jura.mando(m,i,L);return espera(m.gana?.includes(i)?'¡Podríais ser políticos!':'No habéis convencido a nadie')},
 panel(m){return[ficha(esc(m.qs[Math.min(m.ap||0,m.qs.length-1)])),m.ph<3?B('revela','Seguir','go'):null]}};

/* ===== qué prefieres ===== */
J.prefieres={u:2,ron:5,esp:10,n:'¿Qué prefieres?',g:'risa',e:'fiesta',d:'Elegid lo vuestro y adivinad lo del rival.',r:['Salen dos opciones, a cual peor.','Elegid en equipo cuál preferís. Es obligatorio discutirlo.','Después adivinad qué ha elegido el rival: 150 si lo clavas.'],
 carga(m,q){m.q=q[0]+', o '+q[1].charAt(0).toLowerCase()+q[1].slice(1);m.o=q},va(m){m.ph=1;m.r={};reloj(45)},riv:i=>(i+1)%S.teams.length,
 resp(m,i,d){if(m.ph!==1||d.v==null||d.ad==null||m.r[i]!==undefined)return 0;m.r[i]=[d.v,d.ad];son('listo');cierra(m);return 1},
 fin(m){m.ph=2;S.tm=null;let b=0;S.teams.forEach((_,i)=>{const x=m.r[i],y=m.r[this.riv(i)];if(x&&y&&x[1]===y[0]){suma(i,150);b=1}});efecto(b?'ok':'mal')},
 tv(m){return `<div class="con pre">${m.ph===1?RL:''}${m.o.map((o,x)=>`<div class="lado l${x}"><p>${esc(o)}</p>${m.ph===2?`<div class="cabs">${S.teams.map((_,i)=>m.r[i]?.[0]===x?cab(i):'').join('')}</div>`:''}</div>`).join('<b class="oo">o</b>')}</div>`},
 mando(m,i,L){if(m.ph===2){const x=m.r[i],y=m.r[this.riv(i)];return espera(x&&y&&x[1]===y[0]?'¡Los conocéis bien!':'No los conocéis nada',y?'Prefieren: '+esc(m.o[y[0]]):'')}if(m.r[i]||L.r.ad!=null)return espera('Enviado','Ni una pista al rival.');const n=L.r.v==null;return `<h2 class="mq">${n?'¿Qué preferís vosotros?':'¿Y qué han elegido '+esc(eq(this.riv(i)).n)+'?'}</h2><div class="mops">${m.o.map((o,x)=>`<button data-a="${n?'v':'ad'}" data-v="${x}" style="background:${OPC[x]};min-height:110px">${esc(o)}</button>`).join('')}</div>`},
 panel(m){return[ficha(esc(m.q))+(m.ph===1?estadoR(m):''),m.ph<2?B('revela','Seguir','go'):null]}};

const ARTE={defiende:()=>mascota('polvoron','habla'),mimica:()=>mascota('roscon','feliz canta'),tararea:()=>mascota('turron','feliz canta'),foto:()=>mascota('cava','feliz canta'),grito:()=>mascota('gamba','habla susto'),ocurre:()=>mascota('croqueta','feliz canta'),prefieres:()=>mascota('mandarina','mareo'),cultura:relojU,flash:()=>pulsador('#ff5a5f'),emojis:()=>pulsador('#8bdcf7'),encuesta:()=>pulsador('#ffc861'),bomba,camellos:()=>camello(S.teams[0].k,S.teams[0].c),ruleta:rueda,numero:relojU,final:rueda,vf:relojU,trivia:()=>mascota(eq(1).k,'hielo'),tabu:()=>mascota('cava','susto'),labios:()=>mascota('croqueta','habla'),mentiras:()=>mascota('roscon','feliz'),probable:()=>mascota('turron','susto'),dibujo:()=>mascota('uva','feliz canta'),duelo:()=>mascota('mandarina','susto')};
const RL='<div class="rel">'+relojU()+'</div>';
