import {scienceLessons,scienceSubjects,scienceTeachingNotes} from './science-lessons.mjs';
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

// Local resume state contains only a known topic ID and a bounded step number.
export function normalizeScienceResume(raw){
 try{const x=typeof raw==='string'?JSON.parse(raw):raw;if(!x||typeof x.id!=='string'||!scienceLessons.some(l=>l.id===x.id)||!Number.isInteger(x.step)||x.step<0||x.step>3)return null;return{id:x.id,step:x.step};}catch{return null;}
}
const scienceStepNames=['Entiende','Ejemplo','Practica','Conecta'];
export function createScienceClassroom(root,{openMission=()=>{}}={}){
 const $s=id=>root.querySelector('#'+id);
 let subject='math',level='basic',selected=scienceLessons.find(l=>l.subject==='math'&&l.level==='basic')?.id,step=0,full=false,answers=new Map(),revealed=new Set(),completed=[],persistent=true;
 try{completed=normalizeScienceProgress(localStorage.getItem('tahoe-science-progress-v1'));const resume=normalizeScienceResume(localStorage.getItem('tahoe-science-resume-v1'));if(resume){const item=scienceLessons.find(l=>l.id===resume.id);selected=item.id;subject=item.subject;level=item.level;step=resume.step;}}catch{persistent=false;}
 const labValues=Object.fromEntries(Object.entries(scienceLabDefs).map(([key,def])=>[key,Object.fromEntries(def.params.map(p=>[p.key,p.value]))]));
 const list=$s('scienceLessonList'),detail=$s('scienceLessonDetail'),query=$s('scienceSearch'),lab=$s('scienceLab'),picker=$s('scienceIndex'),pickToggle=$s('sciencePickToggle'),labDisclosure=$s('scienceLabDisclosure');
 function saveProgress(id){if(!completed.includes(id)){completed.push(id);try{localStorage.setItem('tahoe-science-progress-v1',JSON.stringify(completed));}catch{persistent=false;}}}
 function saveResume(){try{localStorage.setItem('tahoe-science-resume-v1',JSON.stringify({id:selected,step}));}catch{persistent=false;}}
 function focusElement(el){if(!el)return;el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
 function setPicker(open,focus=false){
  picker.hidden=!open;pickToggle.setAttribute('aria-expanded',String(open));pickToggle.textContent=t(open?'Cerrar temario':'Elegir tema');
  if(open&&focus){renderList();query.focus({preventScroll:true});}
  else if(!open&&focus)pickToggle.focus({preventScroll:true});
 }
 function currentList(){return findScienceLessons(query.value,subject,level);}
 function updateStatus(){
  const route=findScienceLessons('',subject,level),done=route.filter(l=>completed.includes(l.id)).length;
  $s('scienceProgress').textContent=completed.length?completed.length+' '+t(completed.length===1?'tema practicado':'temas practicados'):t('Comienza cuando quieras');
  $s('scienceProgressBar').value=completed.length;$s('scienceProgressBar').max=scienceLessons.length;
  $s('scienceSubjectProgress').textContent=route.length+' '+t('temas en este nivel')+(done?' · '+done+' '+t('practicados'):'');
  $s('scienceProgressNotice').textContent=persistent?t('Progreso local · sin plazos'):t('Progreso válido solo durante esta sesión');
 }
 function updateTabs(){
  root.querySelectorAll('[data-science-subject]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scienceSubject===subject)));
  root.querySelectorAll('[data-science-level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scienceLevel===level)));
  pickToggle.textContent=t(picker.hidden?'Elegir tema':'Cerrar temario');
 }
 function renderList(){
  const lessons=currentList();$s('scienceLessonCount').textContent=String(lessons.length)+' '+t('temas');list.replaceChildren();
  for(const item of lessons){
   const button=sciEl('button',undefined,'science-topic');button.type='button';button.dataset.lesson=item.id;button.setAttribute('aria-pressed',String(item.id===selected));button.append(sciEl('strong',localize(item.title)),sciEl('small',localize(item.objective)));
   if(completed.includes(item.id))button.append(sciEl('span','Practicado','science-topic-completed'));
   button.addEventListener('click',()=>{chooseLesson(item.id);focusElement(detail.querySelector('h3'));});list.append(button);
  }
  if(!lessons.length)list.append(sciEl('p','No hay temas con esa búsqueda.','science-empty'));
 }
 function showStep(index,focus=true){step=Math.max(0,Math.min(3,index));full=false;saveResume();renderDetail();if(focus)focusElement(detail.querySelector('.science-step-title'));}
 function makeStepTitle(index,text){const section=sciEl('section',undefined,'science-learning-step');section.dataset.step=String(index+1);const item=scienceLessons.find(l=>l.id===selected);section.append(sciEl('span',t('Paso')+' '+(index+1)+' '+t('de')+' 4 · '+localize(item.title),'science-step-kicker'));const h=sciEl('h4',text,'science-step-title');h.tabIndex=-1;section.append(h);return section;}
 function optDetails(summary,content,open=false){const d=sciEl('details',undefined,'science-optional');d.open=open;d.append(sciEl('summary',summary),content);return d;}
 function conceptSection(item,notes){
  const section=makeStepTitle(0,'En palabras simples');
  section.append(sciEl('p',localize(notes.simple),'science-simple'));
  section.append(sciEl('p','Empieza por entender la idea. La fórmula viene después.','science-gentle'));
  section.append(optDetails('Leer explicación técnica',sciEl('p',localize(item.explanation)),full));
  return section;
 }
 function workedSection(item,notes){
  const section=makeStepTitle(1,'Vamos paso a paso');
  const formula=sciEl('div',undefined,'science-formula');formula.append(sciEl('span','La fórmula','science-label'),sciEl('strong',item.formula),sciEl('p',localize(item.variables)));section.append(formula);
  const steps=sciEl('ol',undefined,'science-walkthrough');
  notes.steps.forEach(text=>{const li=sciEl('li');li.append(sciEl('p',localize(text)));steps.append(li);});
  section.append(steps,optDetails('Ver ejemplo completo',sciEl('p',localize(item.example)),full),sciEl('small','Valores idealizados de aula. No son telemetría ni especificaciones reales.','science-gentle'));
  return section;
 }
 function practiceSection(item,notes){
  const section=makeStepTitle(2,'Intenta una pregunta');
  section.append(sciEl('p','No es un examen. Puedes probar todas las veces que quieras o seguir al siguiente paso.','science-gentle'),sciEl('p',localize(item.question),'science-question'));
  const row=sciEl('div',undefined,'science-options');row.setAttribute('role','group');row.setAttribute('aria-label',t('Opciones de respuesta'));
  const choice=answers.get(item.id);
  for(let i=0;i<item.options.length;i++){
   const b=sciEl('button',undefined,'science-option');b.type='button';b.dataset.choice=String(i);b.setAttribute('aria-pressed',String(choice===i));b.append(sciEl('span',String.fromCharCode(65+i),'science-option-key'),sciEl('span',localize(item.options[i])));
   if(choice===i)b.dataset.state=String(i===item.answer?'correct':'retry');
   b.addEventListener('click',()=>{answers.set(item.id,i);if(i===item.answer)saveProgress(item.id);updateStatus();renderList();renderDetail(i);});row.append(b);}
  section.append(row);
  const feedback=sciEl('div',undefined,'science-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  if(choice===undefined){feedback.append(sciEl('p','Tómate tu tiempo. Selecciona una respuesta cuando estés listo.'));}
  else if(choice===item.answer){feedback.append(sciEl('strong','¡Bien!'),sciEl('p',localize(item.feedback)));}
  else if(revealed.has(item.id)){feedback.append(sciEl('strong','Veamos la solución'),sciEl('p',t('Respuesta')+': '+localize(item.options[item.answer])),sciEl('p',localize(item.feedback)));}
  else{
   feedback.append(sciEl('strong','Casi. Probemos con una pista.'),sciEl('p',localize(notes.hint)));
   const help=sciEl('button','Ver solución','science-text-action');help.type='button';help.addEventListener('click',()=>{revealed.add(item.id);renderDetail();detail.querySelector('.science-feedback')?.setAttribute('tabindex','-1');detail.querySelector('.science-feedback')?.focus({preventScroll:true});});feedback.append(help);
  }
  section.append(feedback);
  return section;
 }
 function connectSection(item){
  const section=makeStepTitle(3,'¿Cómo se relaciona con el espacio?');
  section.append(sciEl('p',localize(item.connection),'science-simple'));
  if(item.missionId){const action=sciEl('button','Consultar expediente relacionado ↗','button');action.type='button';action.addEventListener('click',()=>openMission(item.missionId));section.append(action);}
  const refs=sciEl('div',undefined,'science-sources');for(const [name,url] of item.sources){const a=sciEl('a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';refs.append(a);}
  section.append(optDetails('Fuentes para profundizar',refs,full),sciEl('p','Puedes volver a cualquier paso cuando quieras.','science-gentle'));
  return section;
 }
 function nextTopic(){
  const route=findScienceLessons('',subject,level),i=route.findIndex(l=>l.id===selected);
  if(i>=0&&i<route.length-1){chooseLesson(route[i+1].id);focusElement(detail.querySelector('h3'));}
  else{setPicker(true,true);picker.scrollIntoView({block:'start',behavior:'auto'});}
 }
 function renderDetail(focusChoice){
  detail.replaceChildren();const item=scienceLessons.find(l=>l.id===selected);
  if(!item){detail.append(sciEl('p','Elige otro tema o cambia los filtros.','science-empty'));return;}
  const notes=scienceTeachingNotes[item.id],route=findScienceLessons('',subject,level),position=route.findIndex(l=>l.id===selected);
  const head=sciEl('header',undefined,'science-lesson-head');
  const line=sciEl('div',undefined,'science-lesson-topline');line.append(sciEl('span',localize(scienceSubjects.find(s=>s.id===item.subject)?.title)+' / '+t(scienceLevelName(item.level)),'science-label'));
  const mode=sciEl('button',full?'Volver a guía':'Ver lección completa','science-text-action science-mode-toggle');mode.type='button';mode.setAttribute('aria-pressed',String(full));mode.addEventListener('click',()=>{full=!full;renderDetail();detail.querySelector('.science-mode-toggle')?.focus({preventScroll:true});});line.append(mode);
  head.append(line);const title=sciEl('h3',localize(item.title));title.tabIndex=-1;head.append(title,sciEl('p',localize(item.objective)));
  if(completed.includes(item.id))head.append(sciEl('span','Tema practicado','science-completed'));
  detail.append(head);
  const stepper=sciEl('nav',undefined,'science-stepper');stepper.setAttribute('aria-label',t('Pasos de la lección'));
  for(let i=0;i<scienceStepNames.length;i++){const b=sciEl('button',undefined,'science-step-button');b.type='button';b.dataset.studyStep=String(i);b.setAttribute('aria-current',i===step?'step':'false');b.append(sciEl('span',String(i+1).padStart(2,'0'),'science-step-number'),sciEl('span',scienceStepNames[i]));b.addEventListener('click',()=>showStep(i));stepper.append(b);}
  stepper.hidden=full;detail.append(stepper);
  const content=sciEl('div',undefined,'science-step-content');const sections=[()=>conceptSection(item,notes),()=>workedSection(item,notes),()=>practiceSection(item,notes),()=>connectSection(item)];
  if(full){for(const make of sections)content.append(make());}else content.append(sections[step]());
  detail.append(content);
  if(!full){
   const actions=sciEl('div',undefined,'science-step-actions');
   const back=sciEl('button','← Anterior','button');back.type='button';back.disabled=step===0;back.addEventListener('click',()=>showStep(step-1));actions.append(back);
   const stepText=sciEl('span',t('Paso')+' '+(step+1)+' / 4','science-step-count');actions.append(stepText);
   const labels=['Ver ejemplo →','Practicar →','Ver conexión →',position<route.length-1?'Siguiente tema →':'Elegir otro tema →'];
   const next=sciEl('button',labels[step],'button science-next');next.type='button';next.addEventListener('click',()=>step===3?nextTopic():showStep(step+1));actions.append(next);detail.append(actions);
  }
  labDisclosure.hidden=!(step===1||full);if(labDisclosure.hidden)labDisclosure.open=false;
  if(Number.isInteger(focusChoice))detail.querySelector('[data-choice="'+focusChoice+'"]')?.focus({preventScroll:true});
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
 function chooseLesson(id){const item=scienceLessons.find(l=>l.id===id);if(!item)return false;subject=item.subject;level=item.level;query.value='';selected=id;step=0;full=false;labDisclosure.open=false;setPicker(false);saveResume();render();return true;}
 root.querySelectorAll('[data-science-subject]').forEach(b=>b.addEventListener('click',()=>{if(subject===b.dataset.scienceSubject)return;const item=findScienceLessons('',b.dataset.scienceSubject,'basic')[0];if(item)chooseLesson(item.id);}));
 root.querySelectorAll('[data-science-level]').forEach(b=>b.addEventListener('click',()=>{if(level===b.dataset.scienceLevel)return;const item=findScienceLessons('',subject,b.dataset.scienceLevel)[0];if(item)chooseLesson(item.id);}));
 query.addEventListener('input',renderList);
 $s('scienceClear').addEventListener('click',()=>{query.value='';query.focus();renderList();});
 pickToggle.addEventListener('click',()=>setPicker(picker.hidden,true));
 function selectLesson(id){return chooseLesson(id);}
 function focusLesson(){focusElement(detail.querySelector('h3'));}
 return {render,selectLesson,focusLesson,completedCount:()=>completed.length};
}
