import {scienceLessons,scienceSubjects} from './science-lessons.mjs';
import {t,localize,getLanguage} from './i18n.mjs';
const scienceNorm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').trim();
const scienceLevelName=level=>level==='advanced'?'Avanzado':'Básico';
export function findScienceLessons(query='',subject='all',level='all'){
 const tokens=scienceNorm(query).split(/\s+/).filter(Boolean);
 return scienceLessons.filter(x=>(subject==='all'||x.subject===subject)&&(level==='all'||x.level===level)&&tokens.every(word=>scienceNorm([x.id,x.title.es,x.title.en,x.objective.es,x.objective.en,x.explanation.es,x.explanation.en,x.formula,x.connection.es,x.connection.en,scienceSubjects.find(s=>s.id===x.subject)?.title.es,scienceSubjects.find(s=>s.id===x.subject)?.title.en].join(' ')).includes(word))).sort((a,b)=>Number(a.level==='advanced')-Number(b.level==='advanced'));
}
export function normalizeScienceProgress(raw){
 try{const input=typeof raw==='string'?JSON.parse(raw):raw;if(!Array.isArray(input))return[];return [...new Set(input.filter(id=>typeof id==='string'&&scienceLessons.some(l=>l.id===id)))];}catch{return[];}
}
const scienceLabDefs={
 math:{title:'Conversor de unidades',description:'Cambia una longitud ficticia y observa la misma cantidad en centímetros y metros.',params:[{key:'cm',label:'Longitud (cm)',min:0,max:500,step:25,value:250}],formula:'L(m) = L(cm) / 100'},
 physics:{title:'Energía de una lámpara ideal',description:'Explora la relación entre potencia constante, tiempo y energía; cantidades ficticias de aula.',params:[{key:'power',label:'Potencia (W)',min:1,max:30,step:1,value:15},{key:'time',label:'Duración (s)',min:1,max:60,step:1,value:12}],formula:'E = P × t'},
 chemistry:{title:'Concentración ideal',description:'Observa cómo cambia la concentración al modificar dos cantidades abstractas; no es una instrucción de laboratorio.',params:[{key:'moles',label:'Cantidad de soluto (mol)',min:.05,max:1,step:.05,value:.2},{key:'volume',label:'Volumen final (L)',min:.25,max:2,step:.05,value:1}],formula:'C = n / V'},
 calculus:{title:'Cambio y acumulación',description:'Mueve el punto a sobre la curva f(x) = x². Compara la pendiente local y el área bajo la curva.',params:[{key:'a',label:'Punto a',min:0,max:4,step:.25,value:2}],formula:'f(a) = a² ; f′(a) = 2a ; ∫₀ᵃ x² dx = a³/3'}
};
export function evaluateScienceLab(subject,values){
 const def=scienceLabDefs[subject];if(!def)throw Error('Unknown science subject');
 const v={};
 for(const p of def.params){const value=Number(values?.[p.key]);if(!Number.isFinite(value)||value<p.min||value>p.max)throw RangeError('Input outside classroom exercise');v[p.key]=value;}
 if(subject==='math')return {meters:v.cm/100};
 if(subject==='physics')return {energy:v.power*v.time};
 if(subject==='chemistry')return {concentration:v.moles/v.volume};
 return {value:v.a*v.a,slope:2*v.a,area:v.a**3/3};
}
const sciEl=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=t(text);if(cls)el.className=cls;return el;};
const sciSvgNS='http://www.w3.org/2000/svg';
function sciSvgElement(tag,attrs={},text){const e=document.createElementNS(sciSvgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e;}
const sciNum=n=>Number(n).toLocaleString(getLanguage()==='en'?'en-US':'es-MX',{maximumFractionDigits:3});
function sciGraph(subject,values,result){
 const svg=sciSvgElement('svg',{viewBox:'0 0 500 190',role:'img','aria-label':t(scienceLabDefs[subject].title)});
 const add=(tag,attrs,text)=>{const e=sciSvgElement(tag,attrs,text);svg.append(e);return e;};
 if(subject==='calculus'){
  const X=x=>46+x/4.4*430,Y=y=>160-y/19.36*138,a=values.a,fy=a*a;
  for(let i=0;i<=4;i++){const px=X(i);add('line',{x1:px,x2:px,y1:22,y2:160,stroke:'#26313d','stroke-width':.75});add('text',{x:px,y:179,fill:'#9aa8b7','font-size':10,'text-anchor':'middle'},String(i));}
  for(let i=0;i<=16;i+=4){const py=Y(i);add('line',{x1:46,x2:476,y1:py,y2:py,stroke:'#26313d','stroke-width':.75});add('text',{x:36,y:py+3,fill:'#9aa8b7','font-size':10,'text-anchor':'end'},String(i));}
  let curve='',area='M'+X(0)+' '+Y(0);
  for(let i=0;i<=80;i++){const x=i*4.4/80;curve+=(i?'L':'M')+X(x)+' '+Y(x*x);}
  for(let i=0;i<=50;i++){const x=i*a/50;area+=' L'+X(x)+' '+Y(x*x);}area+=' L'+X(a)+' '+Y(0)+' Z';
  add('path',{d:area,fill:'#739fcf',opacity:.25});add('path',{d:curve,fill:'none',stroke:'#bddef9','stroke-width':2});
  const xa=Math.max(0,a-1,result.slope?a-fy/result.slope:0),xb=Math.min(4.4,a+1,result.slope?a+(19.36-fy)/result.slope:4.4);const yAt=x=>fy+result.slope*(x-a);
  add('line',{x1:X(xa),y1:Y(yAt(xa)),x2:X(xb),y2:Y(yAt(xb)),stroke:'#b4c3d2','stroke-width':1.3,'stroke-dasharray':'5 4'});
  add('line',{x1:X(a),y1:Y(fy),x2:X(a),y2:Y(0),stroke:'#aab9c8','stroke-dasharray':'3 3'});
  add('circle',{cx:X(a),cy:Y(fy),r:4.2,fill:'#f1f5f9',stroke:'#0c1117','stroke-width':1.2});
  add('text',{x:476,y:179,fill:'#c9d6e2','font-size':11,'text-anchor':'end'},'x');add('text',{x:47,y:15,fill:'#c9d6e2','font-size':11},'f(x) = x²');
  return svg;
 }
 const bar=(y,label,value,ratio)=>{add('text',{x:27,y:y-7,fill:'#aebdcc','font-size':12},label);add('rect',{x:27,y,width:446,height:20,rx:2,fill:'#19232d'});if(ratio>0)add('rect',{x:27,y,width:Math.min(446,446*ratio),height:20,rx:2,fill:'#9ebbd5'});add('text',{x:473,y:y-7,fill:'#edf4fb','font-size':13,'text-anchor':'end'},value);};
 if(subject==='math'){bar(50,'cm',sciNum(values.cm)+' cm',values.cm/500);bar(121,'m',sciNum(result.meters)+' m',result.meters/5);}
 if(subject==='physics'){bar(50,t('Potencia (W)'),sciNum(values.power)+' W',values.power/30);bar(121,t('Energía (J)'),sciNum(result.energy)+' J',result.energy/1800);}
 if(subject==='chemistry'){
  add('rect',{x:32,y:26,width:182,height:140,rx:4,fill:'#111d2a',stroke:'#3c4d60'});
  add('rect',{x:38,y:160-125*values.volume/2,width:170,height:125*values.volume/2,fill:'#779cbb',opacity:.3});
  const points=Math.min(40,Math.max(2,Math.round(values.moles*35)));
  for(let i=0;i<points;i++){const cx=46+(i*31%146),cy=156-((i*23%100)/100)*Math.max(8,125*values.volume/2-7);add('circle',{cx,cy,r:2.8,fill:'#d5e7f6',opacity:.85});}
  add('text',{x:240,y:50,fill:'#aebdcc','font-size':12},t('Concentración'));
  add('text',{x:240,y:86,fill:'#f0f3f7','font-size':25},sciNum(result.concentration)+' mol/L');
  add('text',{x:240,y:116,fill:'#9daebf','font-size':11},'n = '+sciNum(values.moles)+' mol');
  add('text',{x:240,y:136,fill:'#9daebf','font-size':11},'V = '+sciNum(values.volume)+' L');
  add('text',{x:32,y:183,fill:'#8e9eab','font-size':9.5},t('Esquema conceptual, no a escala.'));
 }
 return svg;
}

export function createScienceClassroom(root,{openMission=()=>{}}={}){
 const $s=id=>root.querySelector('#'+id);
 let subject='math',level='all',selected=scienceLessons.find(l=>l.subject==='math')?.id,answers=new Map(),completed=[],persistent=true;
 try{completed=normalizeScienceProgress(localStorage.getItem('tahoe-science-progress-v1'));}catch{persistent=false;}
 const labValues=Object.fromEntries(Object.entries(scienceLabDefs).map(([key,def])=>[key,Object.fromEntries(def.params.map(p=>[p.key,p.value]))]));
 const list=$s('scienceLessonList'),detail=$s('scienceLessonDetail'),query=$s('scienceSearch'),lab=$s('scienceLab');
 function saveProgress(id){if(!completed.includes(id)){completed.push(id);try{localStorage.setItem('tahoe-science-progress-v1',JSON.stringify(completed));}catch{persistent=false;}}}
 function currentList(){return findScienceLessons(query.value,subject,level);}
 function updateStatus(){
  const count=scienceLessons.filter(l=>l.subject===subject&&completed.includes(l.id)).length,total=scienceLessons.filter(l=>l.subject===subject).length;
  $s('scienceProgress').textContent=completed.length+' / '+scienceLessons.length+' '+t('temas completados');
  $s('scienceProgressBar').value=completed.length;$s('scienceProgressBar').max=scienceLessons.length;
  $s('scienceSubjectProgress').textContent=count+' / '+total+' '+t('en esta materia');
  $s('scienceProgressNotice').textContent=persistent?t('Progreso local · sin cuenta'):t('Progreso válido solo durante esta sesión');
 }
 function updateTabs(){
  root.querySelectorAll('[data-science-subject]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scienceSubject===subject)));
  root.querySelectorAll('[data-science-level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scienceLevel===level)));
 }
 function renderList(focusId){
  const lessons=currentList();if(!lessons.some(l=>l.id===selected))selected=lessons[0]?.id??null;
  $s('scienceLessonCount').textContent=String(lessons.length)+' '+t('temas');
  list.replaceChildren();
  for(const item of lessons){
   const button=sciEl('button',undefined,'science-topic');button.type='button';button.dataset.lesson=item.id;button.setAttribute('aria-pressed',String(item.id===selected));button.append(sciEl('span',scienceLevelName(item.level),'science-topic-level'),sciEl('strong',localize(item.title)),sciEl('small',localize(item.objective)));
   if(completed.includes(item.id))button.append(sciEl('span','Completado','science-topic-completed'));
   button.addEventListener('click',()=>{selected=item.id;renderList(item.id);renderDetail();if(window.matchMedia('(max-width: 760px)').matches){detail.querySelector('h3')?.focus({preventScroll:true});detail.scrollIntoView({block:'start',behavior:'smooth'});}});
   list.append(button);
  }
  if(!lessons.length)list.append(sciEl('p','No hay temas con esa búsqueda.','science-empty'));
  if(focusId)list.querySelector('[data-lesson="'+focusId+'"]')?.focus({preventScroll:true});
 }
 function renderDetail(focusChoice){
  detail.replaceChildren();
  const item=scienceLessons.find(l=>l.id===selected);
  if(!item){detail.append(sciEl('p','Elige otro tema o cambia los filtros.','science-empty'));return;}
  const subjectName=localize(scienceSubjects.find(s=>s.id===item.subject)?.title);
  const head=sciEl('header',undefined,'science-lesson-head');
  head.append(sciEl('span',subjectName+' / '+t(scienceLevelName(item.level)),'science-label'));
  const title=sciEl('h3',localize(item.title));title.tabIndex=-1;head.append(title,sciEl('p',localize(item.objective)));
  if(completed.includes(item.id))head.append(sciEl('span','Tema completado','science-completed'));
  const theory=sciEl('section',undefined,'science-theory');
  theory.append(sciEl('h4','Concepto'),sciEl('p',localize(item.explanation)));
  const formula=sciEl('div',undefined,'science-formula');formula.append(sciEl('span','Relación matemática','science-label'),sciEl('strong',item.formula),sciEl('p',localize(item.variables)));theory.append(formula);
  const example=sciEl('section',undefined,'science-example');example.append(sciEl('span','EJEMPLO RESUELTO','science-label'),sciEl('h4','Aplica la idea'),sciEl('p',localize(item.example)),sciEl('small','Valores idealizados de aula. No son telemetría ni especificaciones reales.'));
  const practice=sciEl('section',undefined,'science-practice');practice.append(sciEl('span','PRACTICA','science-label'),sciEl('h4',localize(item.question)));
  const row=sciEl('div',undefined,'science-options');row.setAttribute('role','group');row.setAttribute('aria-label',t('Opciones de respuesta'));
  const choice=answers.get(item.id);
  for(let i=0;i<item.options.length;i++){const b=sciEl('button',undefined,'science-option');b.type='button';b.dataset.choice=String(i);b.setAttribute('aria-pressed',String(choice===i));b.append(sciEl('span',String.fromCharCode(65+i),'science-option-key'),sciEl('span',localize(item.options[i])));
   if(choice===i)b.dataset.state=String(i===item.answer?'correct':'retry');
   b.addEventListener('click',()=>{answers.set(item.id,i);if(i===item.answer)saveProgress(item.id);updateStatus();renderList();renderDetail(i);});row.append(b);}
  practice.append(row);const feedback=sciEl('p',choice===undefined?'Selecciona una respuesta.':choice===item.answer?t('Correcto.')+' '+localize(item.feedback):'Aún no. Revisa la relación y el ejemplo; puedes intentarlo de nuevo.','science-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');practice.append(feedback);
  const connection=sciEl('section',undefined,'science-connection');connection.append(sciEl('span','CONEXIÓN ESPACIAL','science-label'),sciEl('p',localize(item.connection)));
  if(item.missionId){const button=sciEl('button','Consultar expediente relacionado ↗','button');button.type='button';button.addEventListener('click',()=>openMission(item.missionId));connection.append(button);}
  const refs=sciEl('section',undefined,'science-sources');refs.append(sciEl('h4','Fuentes para profundizar'));for(const [name,url] of item.sources){const a=sciEl('a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';refs.append(a);}
  detail.append(head,theory,example,practice,connection,refs);
  if(Number.isInteger(focusChoice))row.querySelector('[data-choice="'+focusChoice+'"]')?.focus({preventScroll:true});
 }
 function renderLab(){
  const def=scienceLabDefs[subject],values=labValues[subject];
  lab.replaceChildren();
  const head=sciEl('header');head.append(sciEl('span','MINILABORATORIO · MODELO DIDÁCTICO','science-label'),sciEl('h3',def.title),sciEl('p',def.description));
  const grid=sciEl('div',undefined,'science-lab-grid'),controls=sciEl('div',undefined,'science-lab-controls'),visual=sciEl('div',undefined,'science-lab-visual'),outputs=sciEl('div',undefined,'science-lab-output');
  controls.append(sciEl('code',def.formula,'science-lab-equation'));
  const sliders=[];
  for(const par of def.params){const group=sciEl('div',undefined,'science-lab-control'),id='science-lab-'+par.key,label=sciEl('label');label.htmlFor=id;const name=sciEl('span',par.label),value=sciEl('b',sciNum(values[par.key]));label.append(name,value);const range=sciEl('input');range.id=id;range.type='range';range.min=par.min;range.max=par.max;range.step=par.step;range.value=values[par.key];range.addEventListener('input',()=>{values[par.key]=Number(range.value);value.textContent=sciNum(values[par.key]);draw();});group.append(label,range);controls.append(group);sliders.push(range);}
  const graph=sciEl('div',undefined,'science-graph');outputs.setAttribute('aria-live','polite');outputs.setAttribute('role','status');visual.append(graph,outputs);
  function draw(){const result=evaluateScienceLab(subject,values);graph.replaceChildren(sciGraph(subject,values,result));const labels={meters:['Longitud (m)','m'],energy:['Energía (J)','J'],concentration:['Concentración','mol/L'],value:['Valor de f(a)',''],slope:['Pendiente local',''],area:['Área acumulada','']};outputs.replaceChildren(...Object.entries(result).map(([key,n])=>{const box=sciEl('div');box.append(sciEl('small',labels[key][0]),sciEl('strong',sciNum(n)+(labels[key][1]?' '+labels[key][1]:'')));return box;}));}
  grid.append(controls,visual);lab.append(head,grid,sciEl('p','Ejercicio matemático idealizado, no representa un equipo real ni una operación de vuelo.','science-lab-disclaimer'));draw();
 }
 function render(){updateTabs();updateStatus();renderList();renderDetail();renderLab();}
 root.querySelectorAll('[data-science-subject]').forEach(b=>b.addEventListener('click',()=>{subject=b.dataset.scienceSubject;level='all';query.value='';selected=null;render();}));
 root.querySelectorAll('[data-science-level]').forEach(b=>b.addEventListener('click',()=>{level=b.dataset.scienceLevel;renderList();updateTabs();renderDetail();}));
 query.addEventListener('input',()=>{renderList();renderDetail();});
 $s('scienceClear').addEventListener('click',()=>{query.value='';query.focus();renderList();renderDetail();});
 function selectLesson(id){const item=scienceLessons.find(l=>l.id===id);if(!item)return false;subject=item.subject;level='all';query.value='';selected=id;render();return true;}
 function focusLesson(){detail.querySelector('h3')?.focus({preventScroll:true});detail.scrollIntoView({block:'start',behavior:'smooth'});}
 return {render,selectLesson,focusLesson,completedCount:()=>completed.length};
}
