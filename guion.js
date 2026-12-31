/* Lo que dice el presentador. Cada frase tiene una clave; el audio está en voz/<clave>.mp3 */
const EQV=['Las Gambas','Los Polvorones','Las Uvas','Las Croquetas','Los Roscones','Las Mandarinas','Los Descorches','Los Turrones'];
const GUION={
hola:['Buenas noches, familia. Cuando estéis todos, le dais a empezar... y que gane el menos malo.','Venga, id cogiendo sitio. Un móvil por equipo, y el que lo lleva, que sepa usarlo.'],
juego:{
trivia:'Trivial absurdo. Preguntas tontas... y respuestas, peores. Ah, y podéis fastidiar al rival. Yo no os he dicho nada.',
cultura:'Venga, el trivial de los serios. Para el que siempre dice que él, de esto, sabe.',
vf:'Verdadero o falso. No lo penséis mucho, que se os nota.',
flash:'Frases de madre. Yo empiezo la frase, y vosotros la acabáis. Seguro que os la han dicho mil veces.',
emojis:'Adivina con emojis. Mirad los dibujitos, y el que lo sepa, que pulse.',
mentiras:'Mentirosos. Inventaos algo que cuele. Aquí, el que mejor miente, gana. Como en la vida.',
labios:'Lee mis labios. Uno, con cascos y la música a tope. El otro, que vocalice... pero sin voz, ¿eh?',
mimica:'Mímica. Sin hablar, sin ruiditos, y perdiendo la dignidad. Con que adivinen la idea, vale.',
tararea:'Tararea. Ni una palabra de la letra. Bueno, y si alguien desafina, pues mejor.',
tabu:'Palabra prohibida. Explicadla sin decir las que salen. Los otros están vigilando, y tienen bocina.',
dibujo:'Dibujo en directo. Pintáis en el móvil y sale aquí. Tranquilos, que nadie espera un Velázquez.',
camellos:'¡Carrera de camellos! Dedos listos. Y cuando salte el relevo, pasad el móvil, no lo tiréis.',
bomba:'La bomba. Decís una cosa que valga, le dais a pasar... y que le explote a otro.',
duelo:'Duelo al sol. Tocad solo cuando ponga ya. Y digo ya. No yate, ni yogur.',
encuesta:'La encuesta dice. Pensad como piensa la gente. O sea, no penséis demasiado.',
probable:'¿Quién es más probable? Votad en secreto. Luego ya, si eso, os peleáis.',
numero:'El número exacto. No hay que saberlo. Hay que equivocarse menos que los otros.',
ruleta:'Ruleta de retos. Giráis, os toca una tontería, y la hacéis. Así de fácil.',
ocurre:'Ocurrencias. Acabad la frase con la mayor burrada que se os ocurra. Y ganan los aplausos.',
foto:'La foto de la vergüenza. Hacedla con el móvil y sale aquí, en grande. Para siempre.',
grito:'Berridos. Todos a la vez, y con ganas. Los vecinos, que se aguanten, que es Nochevieja.',
defiende:'Defiende lo indefendible. Medio minuto para convencernos de una barbaridad. Con cara seria.',
prefieres:'¿Qué prefieres? Elegís lo vuestro, y luego adivináis lo del otro. A ver si os conocéis tanto.',
final:'Y llegamos a la gran apuesta. Todo o nada. Aquí es donde se rompen las familias.'},
acierto:['¡Muy bien, hombre!','Mira tú, si al final saben.','Eso es. Y sin copiar, creo.','Toma ya.','¡Correcto! Yo tampoco me lo creo.','Bien, bien. No os lo creáis mucho.','Ole. Así, sí.','Anda, pues era esa.'],
fallo:['Madre mía, qué nivel.','Uy... casi. Bueno, no. Ni de lejos.','Nadie. Cero. Qué maravilla.','Pues nada, otra vez será.','Qué bonito es participar, ¿verdad?','Vamos a hacer como que no ha pasado.','Me han dicho que en el cole ibais bien...','Ay, señor. Seguimos.'],
todos:['¡Puntos para todos! Hoy estoy generoso.','Todos bien. Esto es sospechoso.','Pues empate. Qué aburridos sois.'],
marcador:['A ver cómo va esto...','Mirad el marcador. Algunos, mejor que no.','Así está el pique. Y no quiero señalar.','Venga, los números, que no mienten.','Esto se pone interesante.','Alguno va a fregar hoy, ya os lo digo.','Tranquilos los últimos, que queda noche. Poca, pero queda.'],
elige:['¿A qué jugamos?','Venga, elegid. Y con cabeza.','A ver qué escogéis.'],
pulsad:['¿Quién se la sabe?','Venga, ese dedo.','El que la sepa, que pulse.'],
mentid:['Venga, una mentira creíble.','Escribid algo que cuele.'],
votad:['¿Cuál es la verdad? Pensadlo bien.','A ver quién pica.'],
escribid:['Venga, esa cabecita.','Lo primero que se os ocurra. Mejor lo segundo.'],
aplauso:['¡Aplausos!','Venga, ese ruido.','¡A ver esas palmas!'],
vota:['Ahora, votad en el móvil. Y sed justos, ¿eh?','¿Cuánto os habéis reído? Votad.'],
reto:['Y el reto es...','Agarraos, que os toca...'],
superado:['¡Superado! Qué poca vergüenza tenéis.','Prueba superada. Y grabada en mi memoria.'],
nosup:['No cuela. Lo siento. Bueno, no lo siento.','Pues no. Otra vez será.'],
bum:['¡Bum! Os ha tocado.','¡Y explotó! Qué cara se os ha quedado.','¡Pum! Por lentos.'],
camfin:['¡Tenemos camello campeón!','¡Y llega a meta! El otro camello sigue buscando aparcamiento.'],
duelo:['Silencio...','Quietos todos...'],
pausa:['Hacemos una pausa. Id a por turrón.','Paramos un momento, que alguien tendrá pis.'],
podio:['Y se acabó. Vamos a ver quién ha ganado...','Señoras, señores, cuñados... tenemos ganador.'],
apuesta:['Mirad el tema y apostad. Con valentía, que son puntos, no euros.'],
condena:['Y para los que han perdido, la condena:'],
/* con el nombre del equipo */
con:{
toca:['Os toca, @.','Turno de @. Cuando queráis.','Venga, @, que es para hoy.'],
eligen:['Eligen @, que falta les hace.','@, elegís vosotros.','Ahora mandan @. Miedo me da.'],
punto:['¡Punto para @!','Se lo llevan @.','¡Bien por @!','Mira @, qué calladito lo tenían.'],
pulsan:['¡@!','¡Han pulsado @!'],
palmas:['¿Y para @?','Ese ruido para @.'],
ganan:['¡Ganan @! A ver quién los aguanta ahora.','¡Campeones, @! Disfrutadlo, que mañana se os olvida.']}};
/* claves: tipo + texto */
const clave=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
const NEXO=['Era: ','La buena era: ','Pues era: ','La respuesta es: '];
/* todas las frases que hay que grabar: [clave, lo que se dice] */
function todasLasFrases(B){const o=new Map(),q=t=>o.set(clave('q|'+t),t),a=t=>o.set(clave('a|'+t),NEXO[t.length%4]+t+'.');
 for(const k in GUION.juego)o.set('g-'+k,GUION.juego[k]);
 for(const k in GUION)if(Array.isArray(GUION[k]))GUION[k].forEach((t,i)=>o.set(k+'-'+i,t));
 for(const k in GUION.con)GUION.con[k].forEach((t,i)=>EQV.forEach((n,e)=>o.set(`c-${k}-${i}-${e}`,t.replace(/@/g,n))));
 for(const k of ['trivia','cultura'])B[k].forEach(x=>{q(x[2]);a(x[3])});
 B.vf.forEach(x=>{q(x[0]);o.set(clave('v|'+x[0]),(x[1]?'¡Verdadero! ':'¡Falso! ')+x[2])});
 B.flash.forEach(x=>{q(x[0]);a(x[1])});B.emojis.forEach(x=>a(x[2]));B.mentiras.forEach(x=>{q(x[0]);a(x[1])});
 B.numero.forEach(x=>{q(x[0]);a(x[1]+(x[2]?' '+x[2]:''))});
 B.probable.forEach(x=>q('¿Quién es más probable que '+x+'?'));B.prefieres.forEach(x=>q('¿Qué preferís? '+x[0]+'... ¿o '+x[1].charAt(0).toLowerCase()+x[1].slice(1)+'?'));
 B.defiende.forEach(x=>q('Hay que defender que '+x.charAt(0).toLowerCase()+x.slice(1)+'.'));
 for(const k of ['ocurre','foto','grito','bomba','ruleta'])B[k].forEach(q);B.encuesta.forEach(x=>q(x[0]));B.condenas.forEach(x=>q('Los perdedores '+x+'.'));
 return [...o]}
if(typeof module!=='undefined')module.exports={todasLasFrases};
