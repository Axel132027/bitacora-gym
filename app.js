{
const KEY='gymlog.v1',VERSION='1.3';
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],DIA=['dom','lun','mar','mié','jue','vie','sáb'];
const GROUPS=['Pecho','Espalda','Hombro','Bíceps','Tríceps','Cuádriceps','Femoral','Glúteo','Pantorrilla','Core','Otro'];
const EQUIP={'':'Sin definir',maquina:'Máquina',libre:'Peso libre',polea:'Polea',corporal:'Peso corporal'};
const MODES={libre:'Series libres',plan:'Series con %',piramide:'Pirámide'};
const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const VIEWS=['hoy','progreso','peso','rutina','datos'];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-5)).replace(/[^a-z0-9]/g,'').slice(0,20);
const p2=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const isDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
const dnum=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const fromNum=n=>{const d=new Date(n*864e5);return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())};
const short=s=>{const [,m,d]=s.split('-').map(Number);return d+' '+MES[m-1]};
const fmt=(x,d=1)=>x==null||!isFinite(x)?'–':(Math.round(x*10**d)/10**d).toLocaleString('es-MX');
const e1=(w,r)=>r>0?w*(1+Math.min(r,15)/30):0;
const roundTo=(x,st)=>Math.round(x/st)*st;
const byDate=(a,b)=>a.date<b.date?-1:a.date>b.date?1:0;
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

/* ---------- técnica: guía general por ejercicio ---------- */
const TIPS=[
 [['press frances','skull'],'Codos apuntando al techo y quietos. Baja detrás de la cabeza para estirar el tríceps y extiende sin abrir los codos.'],
 [['tricep','pushdown','copa'],'Codos pegados al cuerpo y quietos. Extiende completo apretando el tríceps y regresa lento hasta estirar.'],
 [['extension de pierna','extensiones de pierna','extension de cuadricep','leg extension'],'Rodilla alineada con el eje de la máquina. Extiende completo, pausa 1 s arriba y baja lento.'],
 [['curl femoral','leg curl'],'Cadera pegada al asiento. Flexiona completo y baja lento hasta estirar el femoral, sin despegar la cadera.'],
 [['rumano','rdl'],'Rodillas semiflexionadas; lleva la cadera atrás con la barra pegada a las piernas. Baja hasta sentir estiramiento en el femoral con la espalda neutra.'],
 [['peso muerto','deadlift'],'Barra sobre medio pie, espalda neutra. Empuja el piso con la barra pegada al cuerpo y termina apretando glúteo.'],
 [['hip thrust','empuje de cadera','puente'],'Espalda alta en el banco y barbilla abajo. Sube con glúteo hasta extender la cadera, pausa arriba, sin arquear la zona lumbar.'],
 [['bulgara','zancada','desplante','lunge'],'Paso largo, baja vertical con la rodilla delantera siguiendo la punta del pie. Empuja con el talón de adelante.'],
 [['hack'],'Espalda pegada al respaldo, pies a media plataforma. Baja profundo y controlado sin despegar los talones.'],
 [['sentadilla','squat'],'Pecho arriba, rodillas en dirección de las puntas. Baja al menos a paralelo controlando y sube empujando con todo el pie.'],
 [['prensa','leg press'],'Espalda baja pegada al respaldo. Baja hasta donde la cadera no se despegue y no bloquees las rodillas arriba.'],
 [['abductor','aductor'],'Siéntate erguido; abre o cierra controlado con una pausa breve al final del recorrido.'],
 [['talon','pantorrilla','gemelo','calf'],'Baja hasta estirar bien, pausa 1–2 s abajo y sube a máxima punta. Sin rebotar.'],
 [['martillo','hammer'],'Agarre neutro, codos fijos junto al cuerpo. Sube sin balanceo y baja controlado.'],
 [['predicador','scott'],'Axila pegada al banco. Baja hasta casi extender sin soltar la tensión.'],
 [['curl'],'Codos fijos a los costados; sube sin balancear el torso y baja lento hasta casi extender.'],
 [['inclinado'],'Banco a 30–45°. Baja hacia la parte alta del pecho con los codos bajo las muñecas; estira abajo sin perder las escápulas atrás.'],
 [['press banca','press de banca','press plano','bench'],'Escápulas juntas y abajo, pies firmes. Baja controlado a la parte baja del pecho con codos a ~45–70° y sube sin rebotar.'],
 [['press de pecho','chest press'],'Ajusta el asiento para que las manijas queden a la altura del pecho. Empuja sin despegar la espalda y regresa lento hasta estirar.'],
 [['apertura','fly','pec deck','peck'],'Codos ligeramente flexionados y fijos. Abre hasta sentir estiramiento en el pecho y cierra sin chocar las manos.'],
 [['cruce','crossover'],'Un paso al frente, torso algo inclinado. Lleva las manos abajo y al centro como abrazando; pausa breve al cerrar.'],
 [['fondos','dips'],'Torso un poco al frente para enfocar pecho. Baja hasta que el hombro quede a la altura del codo, sin dolor, y sube sin bloquear de golpe.'],
 [['lagartija','push up','flexiones'],'Cuerpo en línea con glúteo apretado. Pecho cerca del piso y codos a ~45°.'],
 [['militar','press de hombro','press hombro','overhead'],'Glúteo y abdomen firmes, sin arquear la espalda. Empuja desde la clavícula hasta arriba de la cabeza.'],
 [['lateral'],'Codo ligeramente flexionado; sube hasta la altura del hombro guiando con el codo. Sin balanceo y baja lento.'],
 [['face pull'],'Polea a la altura de la cara. Jala hacia la frente separando las manos con codos altos y aprieta atrás.'],
 [['posterior','pajaro','reverse fly'],'Torso inclinado y brazos casi rectos. Abre hacia los lados con la parte trasera del hombro, sin encoger el trapecio.'],
 [['pullover'],'Brazos casi rectos; lleva el peso desde arriba hacia la cadera usando los dorsales y siente el estiramiento arriba.'],
 [['dominada','pull up','chin up'],'Desde brazos estirados, sube llevando el pecho a la barra con los codos hacia abajo. Baja completo y controlado.'],
 [['jalon','pulldown'],'Pecho arriba; jala los codos hacia las costillas hasta el pecho alto. Sube controlado hasta estirar los dorsales.'],
 [['remo con barra','remo barra'],'Cadera atrás, espalda neutra y torso a ~45°. Jala hacia el ombligo, aprieta las escápulas y baja sin perder la postura.'],
 [['remo'],'Pecho firme; jala con los codos pegados hacia la cadera, aprieta la espalda 1 s y estira completo al regresar.'],
 [['encogimiento','shrug'],'Sube los hombros hacia las orejas, pausa arriba y baja completo. Sin girar los hombros.'],
 [['abdominal','crunch'],'Exhala al contraer y enrolla la columna; baja controlado sin jalar el cuello.'],
 [['plancha','plank'],'Cuerpo recto con glúteo y abdomen apretados; no dejes caer la cadera.']];
const tipFor=name=>{const n=norm(name);for(const [k,t] of TIPS)if(k.some(x=>n.includes(x)))return t;return ''};
const videoURL=ex=>ex.video||'https://www.youtube.com/results?search_query='+encodeURIComponent(ex.name+' técnica correcta hipertrofia');
const okURL=u=>{if(typeof u!=='string'||!u.trim())return '';try{const x=new URL(u.trim().slice(0,400));return x.protocol==='https:'?x.href:''}catch(e){return ''}};
const parsePyr=s=>String(s).split(/[^0-9]+/).map(Number).filter(n=>n>=1&&n<=100).slice(0,12);
const DEFPLAN=()=>[{k:'cal',pct:50,r:12},{k:'pct',pct:80,r:10},{k:'pct',pct:100,r:6},{k:'pct',pct:80,r:10}];
const topInfo=ex=>{const w=ex.plan.filter(p=>p.k!=='cal');if(!w.length)return {tp:100,tgt:ex.max};const tp=Math.max(...w.map(p=>p.pct));return {tp,tgt:Math.min(...w.filter(p=>p.pct===tp).map(p=>p.r))}};

/* ---------- datos y validación ---------- */
const mk=(name,group,sets,min,max,inc,x)=>Object.assign({id:uid(),name,group,equip:'',mode:'libre',sets,min,max,inc,top:null,plan:DEFPLAN(),pyr:[12,10,8,6],video:'',notes:''},x||{});
const DEF=()=>[
 {id:uid(),name:'Empuje',ex:[mk('Press banca','Pecho',4,6,10,2.5,{equip:'libre',mode:'plan',top:70}),mk('Press inclinado mancuernas','Pecho',3,8,12,2,{equip:'libre'}),mk('Press militar','Hombro',3,6,10,2.5,{equip:'libre'}),mk('Elevaciones laterales','Hombro',3,12,20,1,{equip:'libre'}),mk('Extensión de tríceps en polea','Tríceps',3,10,15,2.5,{equip:'polea'})]},
 {id:uid(),name:'Jalón',ex:[mk('Jalón al pecho','Espalda',3,8,12,2.5,{equip:'polea'}),mk('Remo con barra','Espalda',3,6,10,2.5,{equip:'libre'}),mk('Remo en polea baja','Espalda',3,10,12,2.5,{equip:'polea'}),mk('Curl con barra','Bíceps',3,8,12,2.5,{equip:'libre'}),mk('Face pull','Hombro',3,12,20,2.5,{equip:'polea'})]},
 {id:uid(),name:'Pierna',ex:[mk('Sentadilla','Cuádriceps',3,6,10,5,{equip:'libre'}),mk('Peso muerto rumano','Femoral',3,8,12,5,{equip:'libre'}),mk('Prensa','Cuádriceps',4,10,15,10,{equip:'maquina',mode:'piramide',pyr:[15,12,10,8]}),mk('Curl femoral','Femoral',3,10,15,2.5,{equip:'maquina'}),mk('Elevación de talones','Pantorrilla',3,10,20,5,{equip:'maquina'})]}];
const fresh=()=>({v:1,routine:DEF(),sessions:[],body:[],draft:null,settings:{rest:90,lastBackup:null}});
const str=(x,n=60)=>typeof x==='string'?x.replace(/[\u0000-\u001f]/g,'').trim().slice(0,n):'';
const strN=(x,n)=>typeof x==='string'?x.replace(/[\u0000-\u0009\u000b-\u001f]/g,'').slice(0,n):'';
const num=(x,lo,hi)=>{if(x===null||x===undefined||x==='')return null;x=Number(x);return Number.isFinite(x)?Math.min(hi,Math.max(lo,x)):null};
const idok=x=>typeof x==='string'&&/^[a-z0-9]{1,24}$/.test(x)?x:uid();
function sanitize(o){
 if(!o||typeof o!=='object'||o.v!==1)throw new Error('formato');
 const arr=(a,n)=>Array.isArray(a)?a.slice(0,n).filter(x=>x&&typeof x==='object'):[];
 const ex=e=>{let mn=num(e.min,1,60)??8,mx=num(e.max,1,60)??12;if(mn>mx)[mn,mx]=[mx,mn];
  const plan=arr(e.plan,12).map(p=>({k:p.k==='cal'?'cal':'pct',pct:Math.round(num(p.pct,5,150)??80),r:Math.round(num(p.r,1,100)??10)}));
  const pyr=Array.isArray(e.pyr)?e.pyr.slice(0,12).map(n=>Math.round(Number(n))).filter(n=>n>=1&&n<=100):[];
  return {id:idok(e.id),name:str(e.name)||'Ejercicio',group:GROUPS.includes(e.group)?e.group:'Otro',equip:has(EQUIP,e.equip)?e.equip:'',mode:has(MODES,e.mode)?e.mode:'libre',
   sets:Math.round(num(e.sets,1,10)??3),min:Math.round(mn),max:Math.round(mx),inc:num(e.inc,0.25,50)??2.5,top:num(e.top,1,1000),
   plan:plan.length?plan:DEFPLAN(),pyr:pyr.length?pyr:[12,10,8,6],video:okURL(e.video),notes:strN(e.notes,400)}};
 const set=s=>({w:num(s.w,0,1000),r:num(s.r,0,200),rir:num(s.rir,0,10),done:s.done===true,k:['cal','w','top'].includes(s.k)?s.k:'w',t:num(s.t,0,200),pct:num(s.pct,0,200)});
 const ent=e=>({exId:idok(e.exId),name:str(e.name)||'Ejercicio',sets:arr(e.sets,15).map(set)});
 const ses=x=>({id:idok(x.id),date:isDate(x.date)?x.date:today(),dayId:str(x.dayId,24),dayName:str(x.dayName)||'Sesión',demo:x.demo===true,entries:arr(x.entries,25).map(ent)});
 const routine=arr(o.routine,14).map(d=>({id:idok(d.id),name:str(d.name)||'Día',ex:arr(d.ex,20).map(ex)}));
 const st=o.settings&&typeof o.settings==='object'?o.settings:{};
 return {v:1,routine,sessions:arr(o.sessions,5000).map(ses),
  body:arr(o.body,5000).filter(b=>isDate(b.date)&&num(b.kg,20,400)!=null).map(b=>({date:b.date,kg:num(b.kg,20,400),demo:b.demo===true})),
  draft:o.draft&&typeof o.draft==='object'?ses(o.draft):null,
  settings:{rest:Math.round(num(st.rest,15,600)??90),lastBackup:isDate(st.lastBackup)?st.lastBackup:null}};
}
let S,storageOK=true;
try{const raw=localStorage.getItem(KEY);S=raw?sanitize(JSON.parse(raw)):fresh()}catch(e){storageOK=false;S=fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));storageOK=true}catch(e){storageOK=false}$('#warn').hidden=storageOK}

/* ---------- lógica de entrenamiento ---------- */
const findEx=id=>{for(const d of S.routine)for(const e of d.ex)if(e.id===id)return e;return null};
const validSets=en=>(en&&en.sets||[]).filter(s=>s.w!=null&&s.r!=null&&s.r>0);
const workSets=en=>validSets(en).filter(s=>s.k!=='cal');
function hist(exId){
 const out=[];
 for(const s of [...S.sessions].sort(byDate)){
  const en=s.entries.find(e=>e.exId===exId),all=validSets(en),v=all.filter(x=>x.k!=='cal');if(!v.length)continue;
  const best=v.reduce((a,b)=>e1(b.w,b.r)>e1(a.w,a.r)?b:a);
  out.push({date:s.date,all,sets:v,tops:v.filter(x=>x.k==='top'),best,e1:e1(best.w,best.r),topW:Math.max(...v.map(x=>x.w)),vol:v.reduce((a,x)=>a+x.w*x.r,0)});
 }
 return out;
}
function rec(ex){
 const h=hist(ex.id),L=h[h.length-1];let r;
 if(ex.mode==='plan'){
  const {tp,tgt}=topInfo(ex);
  if(!L||!L.tops.length)return ex.top?{k:'new',t:`Tu máximo: ${fmt(ex.top,2)} kg`,d:'Cada serie se calcula sola con su porcentaje de tu máximo.',w:ex.top}:{k:'new',t:'Pon tu peso máximo',d:`Escríbelo en Rutina, o anótalo hoy en la serie al ${tp}%, y la app calcula el peso de cada serie.`,w:null};
  const W=Math.max(...L.tops.map(s=>s.w));
  if(L.tops.every(s=>s.r>=(s.t||tgt))){const nw=roundTo(W+ex.inc,0.25);r={k:'up',t:`Sube tu máximo a ${fmt(nw,2)} kg`,d:`Lograste ${tgt} reps al ${tp}%. Las demás series se recalculan solas.`,w:nw}}
  else{const P=h[h.length-2],low=x=>x&&x.tops.some(s=>s.w===W&&s.r<(s.t||tgt)-1);
   r=low(L)&&low(P)?{k:'down',t:`Baja tu máximo a ${fmt(roundTo(W*0.95,ex.inc),2)} kg`,d:`Dos sesiones lejos de ${tgt} reps al ${tp}%. Baja ~5% y vuelve a construir.`,w:roundTo(W*0.95,ex.inc)}
   :{k:'hold',t:`Mantén ${fmt(W,2)} kg de máximo`,d:`Busca llegar a ${tgt} reps en la serie al ${tp}%.`,w:W}}
 } else if(ex.mode==='piramide'){
  if(!L)return {k:'new',t:'Primera vez',d:`Pirámide ${ex.pyr.join('-')}: sube el peso en cada escalón. Solo anota el peso.`,w:null,step:0};
  r=ex.pyr.every((t,j)=>L.sets[j]&&L.sets[j].r>=t)?{k:'up',t:`Sube ${fmt(ex.inc,2)} kg por escalón`,d:'Completaste toda la pirámide. Los pesos de hoy ya vienen con el aumento.',w:null,step:ex.inc}
   :{k:'hold',t:'Repite los mismos pesos',d:'Te faltaron reps en algún escalón; complétalos antes de subir.',w:null,step:0};
 } else {
  if(!L)return {k:'new',t:'Primera vez',d:`Elige un peso con el que logres ${ex.min}–${ex.max} reps dejando 1–3 en reserva.`,w:null};
  const W=L.topW,atW=L.sets.filter(s=>s.w===W);
  if(atW.length>=ex.sets&&atW.every(s=>s.r>=ex.max)){const nw=roundTo(W+ex.inc,0.25);r={k:'up',t:`Sube a ${fmt(nw,2)} kg`,d:`Llegaste a ${ex.max} reps en todas las series. Con el nuevo peso vuelve a empezar en ${ex.min}.`,w:nw}}
  else if(atW.some(s=>s.r<ex.min)){
   const P=h[h.length-2],prev=P&&P.topW===W&&P.sets.some(s=>s.w===W&&s.r<ex.min);
   if(prev){const nw=roundTo(W*0.9,ex.inc>=2.5?2.5:ex.inc);r={k:'down',t:`Baja a ${fmt(nw,2)} kg`,d:`Dos sesiones por debajo de ${ex.min} reps. Baja ~10% y vuelve a subir con buena técnica.`,w:nw}}
   else r={k:'hold',t:`Mantén ${fmt(W,2)} kg`,d:`Quedaste debajo de ${ex.min} reps. Repite el peso y busca entrar al rango.`,w:W};
  } else {const miss=Math.max(0,ex.sets-atW.length)*ex.max+atW.reduce((a,s)=>a+Math.max(0,ex.max-s.r),0);r={k:'hold',t:`Mantén ${fmt(W,2)} kg`,d:`Te faltan ${miss} reps para tener ${ex.sets}×${ex.max}. Suma 1–2 reps hoy.`,w:W}}
 }
 if(h.length>=4&&r.k!=='up'){const a=Math.max(...h.slice(-3).map(x=>x.e1)),b=Math.max(...h.slice(0,-3).map(x=>x.e1));
  if(a<=b*1.005){r.k='stall';r.t+=' · estancado';r.d+=' Tu 1RM estimado no mejora en 3 sesiones: revisa sueño y comida o haz una semana de descarga.'}}
 return r;
}
function makeSets(ex){
 const r=rec(ex),L=hist(ex.id).slice(-1)[0];
 if(ex.mode==='plan'){const M=r.w??ex.top,{tp}=topInfo(ex);
  return ex.plan.map(p=>({w:M?roundTo(M*p.pct/100,ex.inc):null,r:null,rir:null,done:false,k:p.k==='cal'?'cal':p.pct>=tp?'top':'w',t:p.r,pct:p.pct}))}
 if(ex.mode==='piramide')return ex.pyr.map((t,j)=>{const l=L&&(L.sets[j]||L.sets[L.sets.length-1]);return {w:l?roundTo(l.w+(r.step||0),0.25):null,r:t,rir:null,done:false,k:'w',t,pct:null}});
 return Array.from({length:ex.sets},()=>({w:r.w,r:null,rir:null,done:false,k:'w',t:null,pct:null}));
}
const scheme=ex=>ex.mode==='plan'?ex.plan.map(p=>p.k==='cal'?'Cal '+p.r:p.pct+'%×'+p.r).join(' · ')+(ex.top?` · máx ${fmt(ex.top,2)} kg`:''):ex.mode==='piramide'?'Pirámide '+ex.pyr.join('-'):`${ex.sets} × ${ex.min}–${ex.max} reps`;
function trend(h){
 const p=h.slice(-8);if(p.length<3)return null;
 const xs=p.map(x=>dnum(x.date)),ys=p.map(x=>x.e1);if(xs[xs.length-1]-xs[0]<7)return null;
 const n=p.length,mx=xs.reduce((a,b)=>a+b)/n,my=ys.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0;
 for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2}
 const b=sxy/sxx,a=my-b*mx;
 return {kgw:b*7,pct:b*7/my*100,line:[{x:xs[0],y:a+b*xs[0]},{x:xs[n-1],y:a+b*xs[n-1]}]};
}
function nextDay(){if(!S.routine.length)return null;const L=[...S.sessions].sort(byDate).pop();if(!L)return S.routine[0].id;const i=S.routine.findIndex(d=>d.id===L.dayId);return S.routine[(i+1)%S.routine.length].id}

/* ---------- gráficas ---------- */
let charts=[];
const ro=new ResizeObserver(es=>{for(const e of es){const c=charts[+e.target.dataset.c];if(c)drawLine(e.target,c)}});
function chart(cfg,cls=''){charts.push(cfg);return `<div class="fig ${cls}"><svg data-c="${charts.length-1}" role="img" aria-label="${esc(cfg.label||'Gráfica')}"></svg></div>`}
function niceStep(r){const p=10**Math.floor(Math.log10(r||1)),n=r/p;return (n<1.5?1:n<3?2:n<7?5:10)*p}
function drawLine(svg,cfg){
 const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
 const P={l:44,r:12,t:12,b:26},pts=cfg.lines.flatMap(l=>l.pts);if(!pts.length){svg.innerHTML='';return}
 let x0=Math.min(...pts.map(p=>p.x)),x1=Math.max(...pts.map(p=>p.x));if(x1===x0){x0-=3;x1+=3}
 let y0=cfg.zero?0:Math.min(...pts.map(p=>p.y)),y1=Math.max(...pts.map(p=>p.y));
 const m=(y1-y0)*0.12||Math.max(1,Math.abs(y1)*0.05);if(!cfg.zero)y0-=m;y1+=m;
 const bars=cfg.lines.some(l=>l.bars),bw=bars?Math.max(4,Math.min(20,(W-P.l-P.r)/(pts.length+1)*0.6)):0;
 const X=x=>P.l+bw/2+(x-x0)/(x1-x0)*(W-P.l-P.r-bw),Y=y=>P.t+(1-(y-y0)/(y1-y0))*(H-P.t-P.b);
 let g='';const st=niceStep((y1-y0)/4);
 for(let v=Math.ceil(y0/st)*st;v<=y1;v+=st){const y=Y(v).toFixed(1);g+=`<line class="gr" x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}"/><text class="tk" x="${P.l-6}" y="${+y+4}" text-anchor="end">${esc(fmt(v,st<1?1:0))}</text>`}
 const xl=W<520?[x0,x1]:[x0,(x0+x1)/2,x1];
 xl.forEach((x,i)=>{g+=`<text class="tk" x="${X(x).toFixed(1)}" y="${H-6}" text-anchor="${i===0?'start':i===xl.length-1?'end':'middle'}">${esc(short(fromNum(Math.round(x))))}</text>`});
 for(const l of cfg.lines){
  if(l.bars){g+=l.pts.map(p=>`<rect class="b-${l.c}" x="${(X(p.x)-bw/2).toFixed(1)}" y="${Y(p.y).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0,Y(0)-Y(p.y)).toFixed(1)}" rx="2"/>`).join('');continue}
  g+=`<path class="l-${l.c}${l.dash?' dash':''}" d="${l.pts.map((p,i)=>(i?'L':'M')+X(p.x).toFixed(1)+' '+Y(p.y).toFixed(1)).join('')}"/>`;
  if(l.dots)g+=l.pts.map(p=>`<circle class="d-${l.c}" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${l.pts.length>30?2:3.5}"/>`).join('');
 }
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g;
}

/* ---------- vistas ---------- */
let view=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'hoy',selDay=null,selEx=null,confirmKey=null,pendingImport=null,pendingRoutine=null,dl=true;
const openEx=new Set();
const setLabel=(s,j,ex)=>s.k==='cal'?'Cal':s.pct!=null?s.pct+'%':ex.mode==='piramide'&&s.t?s.t+'r':String(j+1);
const lastTxt=L=>L.all.map(s=>(s.k==='cal'?'cal ':'')+esc(fmt(s.w,2))+'×'+s.r).join(' · ');
function techBox(ex){
 const tip=tipFor(ex.name);
 return `<details class="tec"><summary>Técnica y video</summary>${ex.notes?`<p><b>Tus notas:</b> ${esc(ex.notes)}</p>`:''}${tip?`<p>${esc(tip)}</p>`:''}${!ex.notes&&!tip?'<p class="mut">Agrega tus notas de técnica en Rutina.</p>':''}<p class="mut">Para hipertrofia: recorrido completo, bajada controlada de 2–3 s y la mayoría de series a 1–3 reps del fallo.</p><a class="btn sm ghost" href="${esc(videoURL(ex))}" target="_blank" rel="noopener noreferrer">▶ Ver video${ex.video?'':' en YouTube'}</a></details>`;
}
function exCard(ex,en,i){
 const h=hist(ex.id),L=h[h.length-1],r=rec(ex);
 let rows='';
 if(en)rows=`<div class="sets"><div class="sh"><span></span><span>kg</span><span>reps</span><span>RIR</span><span></span></div>${en.sets.map((s,j)=>{const ph=s.t??(L&&L.sets[j]?L.sets[j].r:'reps');
  return `<div class="set${s.done?' done':''}${s.k==='cal'?' cal':''}${s.k==='top'?' top':''}"><span class="n">${esc(setLabel(s,j,ex))}</span><input inputmode="decimal" data-i="w" data-e="${i}" data-s="${j}" value="${esc(s.w??'')}" placeholder="kg" aria-label="Peso serie ${j+1}"><input inputmode="numeric" data-i="r" data-e="${i}" data-s="${j}" value="${esc(s.r??'')}" placeholder="${esc(ph)}" aria-label="Repeticiones serie ${j+1}"><input inputmode="numeric" data-i="rir" data-e="${i}" data-s="${j}" value="${esc(s.rir??'')}" placeholder="–" aria-label="Reps en reserva serie ${j+1}"><button class="ck" data-a="done" data-e="${i}" data-s="${j}" aria-label="Marcar serie ${j+1} hecha">✓</button></div>`}).join('')}</div>
  <div class="setbtns"><button class="btn sm ghost" data-a="addset" data-e="${i}">+ Serie</button><button class="btn sm ghost" data-a="delset" data-e="${i}">− Serie</button></div>`;
 return `<article class="ex"><h3>${esc(ex.name)}</h3><p class="mut">${ex.equip?esc(EQUIP[ex.equip])+' · ':''}${esc(ex.group)} · ${esc(scheme(ex))}</p>
 <div class="rec k-${r.k}"><b>${esc(r.t)}</b><span>${esc(r.d)}</span></div>
 ${L?`<p class="last"><span>Última vez, ${esc(short(L.date))}:</span> ${lastTxt(L)}</p>`:''}${rows}${techBox(ex)}</article>`;
}
function vHoy(){
 if(!S.routine.length)return `<div class="empty"><h2>Sin rutina</h2><p>Crea tus días de entrenamiento primero.</p><button class="btn" data-a="go" data-v="rutina">Crear rutina</button></div>`;
 const D=S.draft,did=D?D.dayId:(S.routine.some(d=>d.id===selDay)?selDay:nextDay()),day=S.routine.find(d=>d.id===did)||S.routine[0];
 let h=`<div class="scroll">${S.routine.map(d=>`<button class="chip${(D?D.dayId:day.id)===d.id?' on':''}" data-a="day" data-id="${esc(d.id)}"${D?' disabled':''}>${esc(d.name)}</button>`).join('')}</div>`;
 const real=S.sessions.filter(s=>!s.demo).length,lb=S.settings.lastBackup;
 if(real>=3&&(!lb||dnum(today())-dnum(lb)>14))h+=`<div class="note"><span>${lb?'Tu último respaldo fue el '+esc(short(lb)):'Aún no haces respaldo'}. Si borras el navegador pierdes tus datos.</span><button class="btn sm" data-a="go" data-v="datos">Respaldar</button></div>`;
 if(!D){
  h+=`<div class="intro"><div><h2>${esc(day.name)}</h2><p class="mut">${day.ex.length} ejercicios</p></div><button class="btn big" data-a="start">Empezar entrenamiento</button></div>`;
  return h+day.ex.map(ex=>exCard(ex,null,-1)).join('');
 }
 h+=`<div class="intro"><div><h2>${esc(D.dayName)}</h2><p class="mut">Los pesos sugeridos ya vienen puestos. Anota reps y toca ✓.</p></div><label>Fecha<input type="date" data-i="date" value="${esc(D.date)}" max="${today()}"></label></div>`;
 h+=D.entries.map((en,i)=>exCard(findEx(en.exId)||mk(en.name,'Otro',en.sets.length,8,12,2.5,{id:en.exId}),en,i)).join('');
 return h+`<div class="actions"><button class="btn big" data-a="finish">${confirmKey==='finish'?'Toca otra vez para guardar':'Terminar y guardar sesión'}</button><button class="btn ghost" data-a="discard">${confirmKey==='discard'?'¿Seguro? Toca otra vez para descartar':'Descartar sesión'}</button></div>`;
}
function exList(){const m=new Map();for(const d of S.routine)for(const e of d.ex)if(!m.has(e.id))m.set(e.id,e);
 for(const s of S.sessions)for(const en of s.entries)if(!m.has(en.exId))m.set(en.exId,mk(en.name,'Otro',en.sets.length,8,12,2.5,{id:en.exId}));return [...m.values()]}
function vProg(){
 if(!S.sessions.length)return `<div class="empty"><h2>Aún no hay sesiones</h2><p>Cuando guardes tu primer entrenamiento verás tu 1RM estimado, la tendencia y cuándo subir peso.</p><button class="btn" data-a="demo">Ver con datos de ejemplo</button></div>`;
 const L=exList().filter(e=>hist(e.id).length);if(!L.length)return '<div class="empty"><p>Sin series registradas todavía.</p></div>';
 if(!L.some(e=>e.id===selEx))selEx=L[0].id;
 const ex=L.find(e=>e.id===selEx),h=hist(ex.id),t=trend(h),r=rec(ex),last=h[h.length-1];
 const ref=[...h].reverse().find(x=>dnum(x.date)<=dnum(last.date)-28),d4=ref?last.e1-ref.e1:null;
 const tl=!t?'Faltan datos':t.pct>0.5?'Subiendo':t.pct<-0.5?'Bajando':'Plano';
 let o=S.sessions.some(s=>s.demo)?`<div class="note"><span>Estás viendo datos de ejemplo.</span><button class="btn sm ghost" data-a="undemo">Quitar ejemplo</button></div>`:'';
 o+=`<label>Ejercicio<select data-i="selex">${L.map(e=>`<option value="${esc(e.id)}"${e.id===ex.id?' selected':''}>${esc(e.name)}</option>`).join('')}</select></label>`;
 o+=`<div class="tiles"><div class="tile hl"><small>1RM estimado</small><b>${esc(fmt(last.e1))} kg</b><span>${d4==null?'—':(d4>=0?'+':'')+esc(fmt(d4))+' kg en 4 sem'}</span></div>
 <div class="tile"><small>Tendencia</small><b>${t?(t.pct>=0?'+':'')+esc(fmt(t.pct))+'%':'—'}</b><span>${esc(tl)}${t?' · por semana':''}</span></div>
 <div class="tile"><small>Mejor serie</small><b>${esc(fmt(last.best.w,2))}×${last.best.r}</b><span>última sesión</span></div>
 <div class="tile"><small>Siguiente paso</small><b style="font-size:22px;white-space:normal">${esc(r.t.replace(' · estancado',''))}</b><span>${r.k==='stall'?'estancado':esc(h.length+' sesiones')}</span></div></div>`;
 const pts=h.map(x=>({x:dnum(x.date),y:x.e1}));
 o+=`<section class="blk"><h3>Fuerza estimada</h3><p class="mut">Sin contar calentamientos.</p><div class="leg"><span><i></i>1RM estimado</span><span><i class="b"></i>Peso más alto</span>${t?'<span><i class="t"></i>Tendencia</span>':''}</div>`+
  chart({label:'1RM estimado por sesión',lines:[{c:'a',dots:1,pts},{c:'b',dots:1,pts:h.map(x=>({x:dnum(x.date),y:x.topW}))},...(t?[{c:'t',dash:1,pts:t.line}]:[])]})+`</section>`;
 o+=`<section class="blk"><h3>Volumen por sesión</h3><p class="mut">kg × reps de las series efectivas</p>`+chart({label:'Volumen por sesión',zero:1,lines:[{c:'a',bars:1,pts:h.map(x=>({x:dnum(x.date),y:x.vol}))}]},'s')+`</section>`;
 o+=`<section class="blk"><h3>Historial</h3><table><thead><tr><th>Fecha</th><th>Pesos × reps</th><th>1RM est.</th></tr></thead><tbody>${[...h].reverse().slice(0,10).map(x=>`<tr><td>${esc(short(x.date))}</td><td style="white-space:normal">${x.sets.map(s=>esc(fmt(s.w,2))+'×'+s.r).join(' · ')}</td><td>${esc(fmt(x.e1))}</td></tr>`).join('')}</tbody></table></section>`;
 const from=dnum(today())-6,gs={};for(const s of S.sessions){if(dnum(s.date)<from)continue;for(const en of s.entries){const g=(findEx(en.exId)||{}).group||'Otro';gs[g]=(gs[g]||0)+workSets(en).length}}
 const groups=[...new Set(S.routine.flatMap(d=>d.ex.map(e=>e.group)))];
 o+=`<section class="blk"><h3>Series por músculo, últimos 7 días</h3><p class="mut">Zona verde: 10–20 series efectivas por semana, el rango típico para hipertrofia.</p><div class="bars">${groups.map(g=>{const n=gs[g]||0;return `<div class="bar"><span>${esc(g)}</span><div class="track"><div class="zone"></div><div class="fill" style="width:${Math.min(100,n/20*100)}%"></div></div><span class="v${n<10?' lo':''}">${n} series</span></div>`}).join('')}</div></section>`;
 const T=dnum(today()),wk=[];for(let i=7;i>=0;i--){const a=T-7*i-6,b=T-7*i;wk.push({x:a,y:S.sessions.filter(s=>{const d=dnum(s.date);return d>=a&&d<=b}).length})}
 o+=`<section class="blk"><h3>Entrenamientos por semana</h3>`+chart({label:'Sesiones por semana',zero:1,lines:[{c:'a',bars:1,pts:wk}]},'s')+`</section>`;
 return o+guideHTML();
}
const guideHTML=()=>`<details><summary>Cómo decide la app cuándo subir peso</summary><ul>
<li><b>Series libres (doble progresión).</b> Cada ejercicio tiene un rango (ej. 8–12). Mantienes el peso y sumas reps; cuando todas las series llegan al tope, subes el salto que definiste y vuelves al mínimo.</li>
<li><b>Series con %.</b> Defines tu peso máximo y cada serie como calentamiento o % del máximo. Cuando logras las reps objetivo en la serie más pesada, la app sube tu máximo y recalcula todas las series.</li>
<li><b>Pirámide.</b> Defines las reps de cada escalón (ej. 12-10-8-6) y solo anotas el peso. Si completas todos los escalones, la siguiente vez sube el salto en cada uno.</li>
<li><b>Calentamientos</b> no cuentan para tu fuerza, volumen ni series por músculo.</li>
<li><b>RIR</b> (reps en reserva): deja 1–3 reps en el tanque en la mayoría de series; acercarte a 0 en aislamientos es razonable.</li>
<li><b>1RM estimado</b> = peso × (1 + reps/30). Sirve para comparar sesiones con pesos y reps distintos.</li>
<li><b>Estancado</b>: 3 sesiones sin superar tu mejor 1RM estimado. Revisa sueño, comida y descanso; una semana de descarga (≈mitad de series) cada 4–8 semanas ayuda.</li></ul></details>`;
function vPeso(){
 const b=[...S.body].sort(byDate),L=b[b.length-1];
 let o=`<h2 style="margin-top:8px">Peso corporal</h2><div class="grid2" style="margin-top:12px"><label>Fecha<input type="date" id="bdate" value="${today()}" max="${today()}"></label><label>Kg<input id="bkg" inputmode="decimal" placeholder="${L?esc(fmt(L.kg)):'75.0'}"></label><button class="btn" data-a="addbody">Guardar</button></div>`;
 if(!b.length)return o+`<div class="empty"><p>Pésate a la misma hora (en ayunas es lo más estable) 2–4 veces por semana. Aquí verás el promedio, que importa más que el dato del día.</p></div>`;
 const ma=b.map(x=>{const d=dnum(x.date),w=b.filter(y=>{const k=dnum(y.date);return k>d-7&&k<=d});return {x:d,y:w.reduce((a,y)=>a+y.kg,0)/w.length}});
 const last=ma[ma.length-1],ref=[...ma].reverse().find(p=>p.x<=last.x-28),wk=ref?(last.y-ref.y)/((last.x-ref.x)/7):null;
 o+=`<div class="tiles"><div class="tile hl"><small>Último</small><b>${esc(fmt(L.kg))} kg</b><span>${esc(short(L.date))}</span></div><div class="tile"><small>Promedio 7 días</small><b>${esc(fmt(last.y))}</b><span>kg</span></div><div class="tile"><small>Ritmo</small><b>${wk==null?'—':(wk>=0?'+':'')+esc(fmt(wk,2))}</b><span>kg por semana</span></div><div class="tile"><small>Registros</small><b>${b.length}</b><span>desde ${esc(short(b[0].date))}</span></div></div>`;
 o+=`<div class="leg"><span><i></i>Promedio 7 días</span><span><i class="b"></i>Pesajes</span></div>`+chart({label:'Peso corporal',lines:[{c:'b',dots:1,pts:b.map(x=>({x:dnum(x.date),y:x.kg}))},{c:'a',pts:ma}]});
 o+=`<p class="mut">En volumen para hipertrofia, muchos entrenadores buscan subir ~0.25–0.5% del peso por semana; en definición, bajar ~0.5–1%.</p>`;
 return o+`<table style="margin-top:14px"><thead><tr><th>Fecha</th><th>Kg</th><th></th></tr></thead><tbody>${[...b].reverse().slice(0,12).map(x=>`<tr><td>${esc(short(x.date))}</td><td>${esc(fmt(x.kg))}</td><td><button class="btn sm ghost" data-a="delbody" data-id="${esc(x.date)}" aria-label="Borrar registro">Borrar</button></td></tr>`).join('')}</tbody></table>`;
}
function exEditor(e,di,xi){
 let m='';
 if(e.mode==='plan'){
  m=`<div class="two"><label>Peso máximo (kg)<input type="number" inputmode="decimal" step="0.25" data-c="top" value="${esc(e.top??'')}" placeholder="ej. 80"></label><label>Salto de peso (kg)<input type="number" inputmode="decimal" step="0.25" data-c="inc" value="${e.inc}" min="0.25" max="50"></label></div>
  <div class="plan"><div class="prow ph"><span>Serie</span><span>% máx</span><span>Reps</span><span></span></div>${e.plan.map((p,j)=>`<div class="prow"><select data-c="pk" data-p="${j}" aria-label="Tipo de serie ${j+1}"><option value="cal"${p.k==='cal'?' selected':''}>Calentar</option><option value="pct"${p.k!=='cal'?' selected':''}>Serie al %</option></select><input type="number" inputmode="numeric" data-c="pp" data-p="${j}" value="${p.pct}" min="5" max="150" aria-label="Porcentaje serie ${j+1}"><input type="number" inputmode="numeric" data-c="pr" data-p="${j}" value="${p.r}" min="1" max="100" aria-label="Reps serie ${j+1}"><button class="btn sm ghost" data-a="delrow" data-p="${j}" aria-label="Quitar serie ${j+1}">✕</button></div>`).join('')}</div>
  ${e.top?`<p class="mut">Hoy sería: ${e.plan.map(p=>`${p.k==='cal'?'cal':p.pct+'%'} ${esc(fmt(roundTo(e.top*p.pct/100,e.inc),2))} kg×${p.r}`).join(' · ')}</p>`:'<p class="mut">Pon tu peso máximo para ver los kilos de cada serie.</p>'}
  <button class="btn sm" data-a="addrow" style="justify-self:start">+ Serie</button>`;
 } else if(e.mode==='piramide'){
  m=`<div class="two"><label>Reps por escalón<input inputmode="numeric" data-c="pyr" value="${esc(e.pyr.join(', '))}" placeholder="12, 10, 8, 6"></label><label>Salto de peso (kg)<input type="number" inputmode="decimal" step="0.25" data-c="inc" value="${e.inc}" min="0.25" max="50"></label></div><p class="mut">${e.pyr.length} escalones · ${e.pyr.reduce((a,b)=>a+b,0)} reps en total. En el gym solo anotas el peso de cada escalón.</p>`;
 } else {
  m=`<div class="nums"><label>Series<input type="number" data-c="sets" value="${e.sets}" min="1" max="10"></label><label>Mín reps<input type="number" data-c="min" value="${e.min}" min="1" max="60"></label><label>Máx reps<input type="number" data-c="max" value="${e.max}" min="1" max="60"></label><label>Salto kg<input type="number" step="0.25" data-c="inc" value="${e.inc}" min="0.25" max="50"></label></div>`;
 }
 return `<details class="exed" data-id="${esc(e.id)}" data-d="${di}" data-x="${xi}"${openEx.has(e.id)?' open':''}><summary><b>${esc(e.name)}</b> <span class="mut">${esc(MODES[e.mode])}${e.equip?' · '+esc(EQUIP[e.equip]):''}</span></summary><div class="edb">
 <label>Nombre<input data-i="xname" value="${esc(e.name)}" maxlength="60"></label>
 <div class="two"><label>Equipo<select data-c="equip">${Object.keys(EQUIP).map(k=>`<option value="${k}"${k===e.equip?' selected':''}>${EQUIP[k]}</option>`).join('')}</select></label><label>Músculo<select data-c="group">${GROUPS.map(g=>`<option${g===e.group?' selected':''}>${g}</option>`).join('')}</select></label></div>
 <div class="seg" role="group" aria-label="Tipo de series">${Object.keys(MODES).map(k=>`<button class="${k===e.mode?'on':''}" data-a="mode" data-m="${k}" aria-pressed="${k===e.mode}">${MODES[k]}</button>`).join('')}</div>
 ${m}
 <label>Enlace de video (opcional)<input type="url" inputmode="url" data-c="video" value="${esc(e.video)}" placeholder="https://… vacío = busca en YouTube"></label>
 <label>Notas de técnica<textarea data-c="notes" maxlength="400" placeholder="${esc(tipFor(e.name)||'Ej. asiento en 4, agarre cerrado')}">${esc(e.notes)}</textarea></label>
 <div class="rowb"><a class="btn sm ghost" href="${esc(videoURL(e))}" target="_blank" rel="noopener noreferrer">▶ Probar video</a><button class="btn sm ghost" data-a="upex" aria-label="Subir ejercicio">↑ Subir</button><button class="btn sm ghost" data-a="delex" data-id="${esc(e.id)}">${confirmKey==='delex:'+e.id?'¿Quitar? Toca otra vez':'Quitar'}</button></div></div></details>`;
}
function vRutina(){
 let sh=`<div class="card"><h3>Compartir rutina</h3><p class="mut">Comparte solo los días y ejercicios (sin tu historial ni tus pesos máximos). Mándalo por WhatsApp o Notas.</p><div class="rowb"><button class="btn" data-a="copyroutine">Copiar mi rutina</button></div><textarea id="rk" readonly hidden aria-label="Rutina"></textarea>
 <label style="margin-top:10px">¿Te pasaron una rutina? Pégala aquí<textarea id="rpaste" maxlength="200000"></textarea></label><label>O ábrela desde archivo<input type="file" accept=".json,.txt,application/json,text/plain" data-c="rfile"></label><div class="rowb"><button class="btn ghost" data-a="checkroutine">Revisar rutina</button></div>`;
 if(pendingRoutine)sh+=`<p><b>Rutina válida:</b> ${pendingRoutine.map(d=>esc(d.name)+' ('+d.ex.length+')').join(', ')}. Reemplaza tu rutina actual; tu historial se queda y se une por nombre de ejercicio.</p><div class="rowb"><button class="btn" data-a="doroutine">${confirmKey==='doroutine'?'Toca otra vez para usarla':'Usar esta rutina'}</button><button class="btn ghost" data-a="cancelroutine">Cancelar</button></div>`;
 sh+='</div>';
 return `<h2 style="margin-top:8px">Tu rutina</h2><p class="mut">Toca un ejercicio para editarlo. Los cambios se guardan solos y renombrar conserva su historial.</p>`+S.routine.map((d,di)=>`<div class="card"><label>Nombre del día<input data-i="dname" data-d="${di}" value="${esc(d.name)}" maxlength="60"></label>
 <div class="exl">${d.ex.map((e,xi)=>exEditor(e,di,xi)).join('')}</div>
 <div class="rowb"><button class="btn sm" data-a="addex" data-d="${di}">+ Ejercicio</button><button class="btn sm ghost" data-a="delday" data-d="${di}" data-id="${esc(d.id)}">${confirmKey==='delday:'+d.id?'Toca otra vez para borrar el día':'Borrar día'}</button></div></div>`).join('')+
 `<button class="btn big" data-a="addday" style="margin-top:8px">+ Agregar día</button>`+sh;
}
function vDatos(){
 let o=`<h2 style="margin-top:8px">Tus datos</h2><div class="card"><h3>Privacidad</h3><p>Todo se guarda solo en este navegador de tu teléfono. La app no envía nada a internet, no tiene cuentas, ni anuncios, ni rastreadores, y no pide cámara, ubicación, contactos, fotos ni notificaciones. Los botones de video solo abren YouTube o tu enlace cuando tú los tocas.</p><p class="mut">Versión ${VERSION} · Almacenamiento: ${storageOK?'funcionando':'no disponible en este navegador'} · ${S.sessions.length} sesiones · ${S.body.length} pesajes</p></div>`;
 o+=`<div class="card"><h3>Descanso entre series</h3><label>Segundos<input type="number" data-c="rest" value="${S.settings.rest}" min="15" max="600"></label></div>`;
 o+=`<div class="card"><h3>Respaldo</h3><p class="mut">${S.settings.lastBackup?'Último: '+esc(short(S.settings.lastBackup)):'Aún no has hecho respaldo.'} Guárdalo donde tú quieras (notas, correo a ti mismo, tu nube).</p><div class="rowb">${dl?'<button class="btn" data-a="download">Descargar archivo</button>':''}<button class="btn ghost" data-a="copy">Copiar respaldo</button></div><textarea id="bk" readonly hidden aria-label="Respaldo"></textarea></div>`;
 o+=`<div class="card"><h3>Restaurar</h3><label>Desde archivo .json<input type="file" accept=".json,application/json" data-c="file"></label><label style="margin-top:8px">O pega el texto del respaldo<textarea id="paste" maxlength="5000000"></textarea></label><div class="rowb"><button class="btn ghost" data-a="checkpaste">Revisar respaldo</button></div>`;
 if(pendingImport)o+=`<p><b>Respaldo válido:</b> ${pendingImport.sessions.length} sesiones, ${pendingImport.body.length} pesajes, ${pendingImport.routine.length} días de rutina. Reemplazará lo que tienes ahora.</p><div class="rowb"><button class="btn" data-a="doimport">${confirmKey==='doimport'?'Toca otra vez para reemplazar':'Reemplazar mis datos'}</button><button class="btn ghost" data-a="cancelimport">Cancelar</button></div>`;
 o+=`</div><div class="card"><h3>Ejemplo y borrado</h3><div class="rowb">${S.sessions.some(s=>s.demo)?'<button class="btn ghost" data-a="undemo">Quitar datos de ejemplo</button>':'<button class="btn ghost" data-a="demo">Cargar datos de ejemplo</button>'}<button class="btn danger" data-a="wipe">${confirmKey==='wipe'?'Toca otra vez: se borra todo':'Borrar todo'}</button></div></div>`;
 return o;
}
function render(){
 charts=[];ro.disconnect();
 const D=new Date(),nd=S.routine.find(d=>d.id===nextDay());
 $('#sub').textContent=`${DIA[D.getDay()]} ${D.getDate()} ${MES[D.getMonth()]}`+(S.draft?' · sesión en curso':nd?' · toca '+nd.name:'');
 $('#app').innerHTML={hoy:vHoy,progreso:vProg,peso:vPeso,rutina:vRutina,datos:vDatos}[view]();
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===view));
 document.querySelectorAll('svg[data-c]').forEach(s=>ro.observe(s));
 $('#warn').hidden=storageOK;
}

/* ---------- temporizador y avisos ---------- */
let restEnd=0,restT=null,toastT=null;
function startRest(sec){restEnd=Date.now()+sec*1000;$('#rest').hidden=false;$('#rest').classList.remove('fin');clearInterval(restT);restT=setInterval(tick,250);tick()}
function tick(){const s=Math.max(0,Math.ceil((restEnd-Date.now())/1000));$('#rt').textContent=s?Math.floor(s/60)+':'+p2(s%60):'¡A la siguiente serie!';if(!s){$('#rest').classList.add('fin');clearInterval(restT)}}
function stopRest(){clearInterval(restT);$('#rest').hidden=true}
function toast(t){const el=$('#toast');el.textContent=t;el.hidden=false;el.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>{el.style.opacity=0;setTimeout(()=>el.hidden=true,260)},4200)}
function twice(k){if(confirmKey===k){confirmKey=null;return true}confirmKey=k;render();return false}
const backupText=()=>JSON.stringify(S);
const routineText=()=>JSON.stringify({v:1,tipo:'rutina',routine:S.routine.map(d=>({name:d.name,ex:d.ex.map(e=>({name:e.name,group:e.group,equip:e.equip,mode:e.mode,sets:e.sets,min:e.min,max:e.max,inc:e.inc,plan:e.plan,pyr:e.pyr,video:e.video,notes:e.notes}))}))});
function checkImport(t){try{if(t.length>5e6)throw 0;pendingImport=sanitize(JSON.parse(t));confirmKey=null;render()}catch(e){pendingImport=null;toast('Ese texto no es un respaldo válido de esta app.')}}
function checkRoutine(t){try{t=t.trim();const i=t.indexOf('{'),j=t.lastIndexOf('}');if(i<0||t.length>2e5)throw 0;const o=JSON.parse(t.slice(i,j+1));if(!o||o.tipo!=='rutina'||!Array.isArray(o.routine))throw 0;
 const r=sanitize({v:1,routine:o.routine.map(d=>({name:d&&d.name,ex:d&&Array.isArray(d.ex)?d.ex.map(e=>Object.assign({},e,{id:undefined,top:undefined})):[]}))}).routine;if(!r.length)throw 0;pendingRoutine=r;confirmKey=null;render()}
 catch(e){pendingRoutine=null;toast('Ese texto no es una rutina válida de esta app.')}}
const exOf=el=>{const d=el.closest('.exed');return d&&S.routine[+d.dataset.d]&&S.routine[+d.dataset.d].ex[+d.dataset.x]||null};

/* ---------- acciones ---------- */
const A={
 go:b=>{location.hash=b.dataset.v},
 day:b=>{selDay=b.dataset.id;render()},
 start:()=>{const day=S.routine.find(d=>d.id===(S.routine.some(d=>d.id===selDay)?selDay:nextDay()))||S.routine[0];
  S.draft={id:uid(),date:today(),dayId:day.id,dayName:day.name,demo:false,entries:day.ex.map(e=>({exId:e.id,name:e.name,sets:makeSets(e)}))};save();render();scrollTo(0,0)},
 done:b=>{const s=S.draft&&S.draft.entries[+b.dataset.e].sets[+b.dataset.s];if(!s)return;s.done=!s.done;b.closest('.set').classList.toggle('done',s.done);save();if(s.done)startRest(S.settings.rest)},
 addset:b=>{const en=S.draft.entries[+b.dataset.e];if(en.sets.length>=15)return;const l=en.sets[en.sets.length-1];en.sets.push({w:l?l.w:null,r:null,rir:null,done:false,k:l&&l.k==='cal'?'w':(l?l.k:'w'),t:l?l.t:null,pct:l?l.pct:null});save();render()},
 delset:b=>{const en=S.draft.entries[+b.dataset.e];if(en.sets.length>1){en.sets.pop();save();render()}},
 finish:()=>{if(!twice('finish'))return;const D=S.draft;
  const entries=D.entries.map(en=>({exId:en.exId,name:en.name,sets:validSets(en).map(s=>({w:s.w,r:s.r,rir:s.rir,done:true,k:s.k,t:s.t,pct:s.pct}))})).filter(en=>en.sets.length);
  if(!entries.length){toast('Anota peso y reps en al menos una serie.');render();return}
  const prs=entries.filter(en=>{const h=hist(en.exId),w=en.sets.filter(s=>s.k!=='cal');return h.length&&w.length&&Math.max(...w.map(s=>e1(s.w,s.r)))>Math.max(...h.map(x=>x.e1))}).map(en=>en.name);
  for(const en of entries){const x=findEx(en.exId),tops=en.sets.filter(s=>s.k==='top');if(x&&x.mode==='plan'&&tops.length)x.top=Math.max(...tops.map(s=>s.w))}
  S.sessions.push({id:D.id,date:D.date,dayId:D.dayId,dayName:D.dayName,demo:false,entries});S.draft=null;selDay=null;save();stopRest();
  const ws=entries.flatMap(e=>e.sets.filter(s=>s.k!=='cal')),vol=ws.reduce((a,s)=>a+s.w*s.r,0);
  toast(`Guardado: ${ws.length} series efectivas, ${fmt(vol,0)} kg de volumen.`+(prs.length?' Récord en '+prs.join(', ')+'.':''));render();scrollTo(0,0)},
 discard:()=>{if(!twice('discard'))return;S.draft=null;save();stopRest();render()},
 rest15:()=>{restEnd+=15000;$('#rest').classList.remove('fin');clearInterval(restT);restT=setInterval(tick,250);tick()},
 reststop:stopRest,
 addbody:()=>{const d=$('#bdate').value,k=num(String($('#bkg').value).replace(',','.'),20,400);
  if(!isDate(d)||k==null||!/^\s*\d/.test($('#bkg').value)){toast('Escribe un peso entre 20 y 400 kg.');return}
  S.body=S.body.filter(x=>x.date!==d);S.body.push({date:d,kg:Math.round(k*10)/10,demo:false});save();render()},
 delbody:b=>{S.body=S.body.filter(x=>x.date!==b.dataset.id);save();render()},
 addday:()=>{if(S.routine.length>=14)return;S.routine.push({id:uid(),name:'Día '+(S.routine.length+1),ex:[]});save();render()},
 delday:b=>{if(!twice('delday:'+b.dataset.id))return;S.routine.splice(+b.dataset.d,1);save();render()},
 addex:b=>{const d=S.routine[+b.dataset.d];if(d.ex.length>=20)return;const e=mk('Nuevo ejercicio','Otro',3,8,12,2.5);d.ex.push(e);openEx.add(e.id);save();render()},
 delex:b=>{const d=b.closest('.exed');if(!twice('delex:'+b.dataset.id))return;S.routine[+d.dataset.d].ex.splice(+d.dataset.x,1);save();render()},
 upex:b=>{const d=b.closest('.exed'),ex=S.routine[+d.dataset.d].ex,i=+d.dataset.x;if(i>0){[ex[i-1],ex[i]]=[ex[i],ex[i-1]];save();render()}},
 mode:b=>{const x=exOf(b);if(x&&has(MODES,b.dataset.m)){x.mode=b.dataset.m;save();render()}},
 addrow:b=>{const x=exOf(b);if(x&&x.plan.length<12){x.plan.push({k:'pct',pct:80,r:10});save();render()}},
 delrow:b=>{const x=exOf(b);if(x&&x.plan.length>1){x.plan.splice(+b.dataset.p,1);save();render()}},
 download:()=>{try{const u=URL.createObjectURL(new Blob([backupText()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=`gym-respaldo-${today()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);S.settings.lastBackup=today();save();toast('Respaldo descargado. En iPhone queda en Archivos → Descargas.');render()}catch(e){toast('No se pudo descargar. Usa “Copiar respaldo”.')}},
 copy:async()=>{const t=backupText();try{await navigator.clipboard.writeText(t);S.settings.lastBackup=today();save();toast('Respaldo copiado. Pégalo en tus notas o mándatelo por correo.');render()}catch(e){const ta=$('#bk');ta.hidden=false;ta.value=t;ta.focus();ta.select();toast('Selecciona el texto y cópialo.')}},
 copyroutine:async()=>{const t='Rutina para Bitácora de gym (pégala en Rutina → Compartir rutina):\n'+routineText();try{await navigator.clipboard.writeText(t);toast('Rutina copiada. Mándala por WhatsApp o Notas.')}catch(e){const ta=$('#rk');ta.hidden=false;ta.value=t;ta.focus();ta.select();toast('Selecciona el texto y cópialo.')}},
 checkroutine:()=>{const t=$('#rpaste').value;if(t.trim())checkRoutine(t)},
 doroutine:()=>{if(!pendingRoutine||!twice('doroutine'))return;const known=new Map(),tops=new Map(),k=n=>norm(n).trim();
  for(const d of S.routine)for(const e of d.ex){known.set(k(e.name),e.id);if(e.top)tops.set(e.id,e.top)}
  for(const s of S.sessions)for(const en of s.entries)if(!known.has(k(en.name)))known.set(k(en.name),en.exId);
  const used=new Set();for(const d of pendingRoutine)for(const e of d.ex){const id=known.get(k(e.name));if(id&&!used.has(id)){e.id=id;if(tops.has(id))e.top=tops.get(id)}used.add(e.id)}
  S.routine=pendingRoutine;pendingRoutine=null;save();toast('Rutina actualizada.');render()},
 cancelroutine:()=>{pendingRoutine=null;render()},
 checkpaste:()=>{const t=$('#paste').value.trim();if(t)checkImport(t)},
 doimport:()=>{if(!pendingImport||!twice('doimport'))return;S=pendingImport;pendingImport=null;save();toast('Datos restaurados.');render()},
 cancelimport:()=>{pendingImport=null;render()},
 demo:()=>{let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280,T=dnum(today()),st=new Map();
  const base={Pecho:50,Espalda:45,Hombro:30,'Bíceps':25,'Tríceps':20,'Cuádriceps':70,Femoral:50,'Glúteo':60,Pantorrilla:60,Core:10,Otro:20};
  for(let w=8;w>=0;w--)S.routine.forEach((d,di)=>{const dn=T-7*w-6+di*2;if(dn>=T)return;
   S.sessions.push({id:uid(),date:fromNum(dn),dayId:d.id,dayName:d.name,demo:true,entries:d.ex.map(ex=>{
    let s=st.get(ex.id);if(!s){s={w:Math.max(ex.inc,roundTo((base[ex.group]||30)*(ex.inc<=1?.25:1)*(ex.mode==='plan'?1.3:1),ex.inc)),r:ex.mode==='plan'?Math.max(1,topInfo(ex).tgt-2):ex.min,n:0};st.set(ex.id,s)}
    let sets;
    if(ex.mode==='plan'){const {tp}=topInfo(ex);
     sets=ex.plan.map(p=>{const top=p.k!=='cal'&&p.pct>=tp;return {w:roundTo(s.w*p.pct/100,ex.inc),r:top?Math.min(p.r,s.r):p.r,rir:null,done:true,k:p.k==='cal'?'cal':top?'top':'w',t:p.r,pct:p.pct}});
     if(sets.filter(x=>x.k==='top').every(x=>x.r>=x.t)){s.w=roundTo(s.w+ex.inc,0.25);s.r=Math.max(1,topInfo(ex).tgt-2)}else s.r+=1;
    } else if(ex.mode==='piramide'){
     sets=ex.pyr.map((t,j)=>({w:roundTo(s.w*(1+j*0.12),ex.inc),r:s.n%3===2?t:Math.max(1,t-1),rir:null,done:true,k:'w',t,pct:null}));s.n++;if(s.n%3===0)s.w+=ex.inc;
    } else {
     sets=[];for(let i=0;i<ex.sets;i++)sets.push({w:s.w,r:Math.max(ex.min-1,Math.min(ex.max,s.r-(i&&rnd()<.3?1:0))),rir:Math.max(0,2-i),done:true,k:'w',t:null,pct:null});
     if(sets.every(x=>x.r>=ex.max)){s.w=roundTo(s.w+ex.inc,0.25);s.r=ex.min}else s.r+=1;
    }
    return {exId:ex.id,name:ex.name,sets}})})});
  for(let i=56;i>=1;i-=2+Math.floor(rnd()*2))if(!S.body.some(b=>b.date===fromNum(T-i)))S.body.push({date:fromNum(T-i),kg:Math.round((78+(56-i)*0.035+(rnd()-.5)*0.8)*10)/10,demo:true});
  save();toast('Datos de ejemplo cargados. Quítalos cuando quieras.');render()},
 undemo:()=>{S.sessions=S.sessions.filter(s=>!s.demo);S.body=S.body.filter(b=>!b.demo);save();render()},
 wipe:()=>{if(!twice('wipe'))return;S=fresh();pendingImport=null;save();stopRest();toast('Todo borrado.');render()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,k=a+(b.dataset.id&&/^del/.test(a)?':'+b.dataset.id:'');
 if(confirmKey&&confirmKey!==k)confirmKey=null;if(has(A,a))A[a](b)});
document.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('exed')){if(d.open)openEx.add(d.dataset.id);else openEx.delete(d.dataset.id)}},true);
document.addEventListener('input',e=>{const el=e.target,k=el.dataset.i;if(!k)return;
 if(k==='w'||k==='r'||k==='rir'){const s=S.draft&&S.draft.entries[+el.dataset.e]&&S.draft.entries[+el.dataset.e].sets[+el.dataset.s];if(!s)return;
  const v=el.value.replace(',','.').trim(),n=v===''?null:Number(v);if(n!==null&&(!Number.isFinite(n)||n<0)){el.classList.add('bad');return}el.classList.remove('bad');
  const lim={w:1000,r:200,rir:10}[k];s[k]=n===null?null:Math.min(lim,k==='w'?Math.round(n*100)/100:Math.round(n));save();return}
 if(k==='date'&&S.draft&&isDate(el.value)&&el.value<=today()){S.draft.date=el.value;save();return}
 if(k==='dname'){const d=S.routine[+el.dataset.d];if(d){d.name=el.value.slice(0,60)||'Día';save()}return}
 if(k==='xname'){const x=exOf(el);if(x){x.name=el.value.slice(0,60)||'Ejercicio';const sm=el.closest('.exed').querySelector('summary b');if(sm)sm.textContent=x.name;save()}return}
 if(k==='selex'){selEx=el.value;render()}});
document.addEventListener('change',e=>{const el=e.target,c=el.dataset.c;if(!c)return;
 if(c==='rest'){S.settings.rest=Math.round(num(el.value,15,600)??90);el.value=S.settings.rest;save();return}
 if(c==='file'){const f=el.files&&el.files[0];if(!f)return;if(f.size>5e6){toast('El archivo es demasiado grande.');return}f.text().then(checkImport,()=>toast('No se pudo leer el archivo.'));return}
 if(c==='rfile'){const f=el.files&&el.files[0];if(!f)return;if(f.size>2e5){toast('El archivo es demasiado grande.');return}f.text().then(checkRoutine,()=>toast('No se pudo leer el archivo.'));return}
 const x=exOf(el);if(!x)return;
 if(c==='group'){if(GROUPS.includes(el.value))x.group=el.value}
 else if(c==='equip'){if(has(EQUIP,el.value))x.equip=el.value}
 else if(c==='top'){x.top=num(el.value.replace(',','.'),1,1000)}
 else if(c==='pyr'){const p=parsePyr(el.value);if(p.length)x.pyr=p;else toast('Escribe las reps separadas por coma, ej. 12, 10, 8, 6')}
 else if(c==='video'){const u=okURL(el.value);if(el.value.trim()&&!u)toast('El enlace debe empezar con https://');x.video=u}
 else if(c==='notes'){x.notes=strN(el.value,400);save();return}
 else if(c==='pk'||c==='pp'||c==='pr'){const p=x.plan[+el.dataset.p];if(!p)return;
  if(c==='pk')p.k=el.value==='cal'?'cal':'pct';else if(c==='pp'){const v=num(el.value,5,150);if(v!=null)p.pct=Math.round(v)}else{const v=num(el.value,1,100);if(v!=null)p.r=Math.round(v)}}
 else{const L={sets:[1,10],min:[1,60],max:[1,60],inc:[0.25,50]}[c];if(!L)return;const v=num(el.value,L[0],L[1]);if(v!=null)x[c]=c==='inc'?Math.round(v*4)/4:Math.round(v);
  if(x.min>x.max){if(c==='min')x.max=x.min;else x.min=x.max}}
 save();render()});
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(VIEWS.includes(v)&&v!==view){view=v;confirmKey=null;render();scrollTo(0,0)}});
render();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
try{if(navigator.storage&&navigator.storage.persist&&matchMedia('(display-mode: standalone)').matches)navigator.storage.persist().catch(()=>{})}catch(e){}
}
