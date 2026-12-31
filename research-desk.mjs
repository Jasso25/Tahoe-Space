// Civilian documentary research comparison and browser-local collection.
// Neither the comparison nor favorites are a safety rating or an engineering diagnosis.
import {t,localize} from './i18n.mjs';
import {evaluate} from './engine.mjs';
export function normalizeSavedCases(raw,cases){
 const ids=new Set(cases.map(c=>c.id));let parsed;
 try{parsed=typeof raw==='string'?JSON.parse(raw):raw;}catch{return [];}
 if(!Array.isArray(parsed))return [];
 return [...new Set(parsed.filter(id=>typeof id==='string'&&ids.has(id)))];
}
export function orderedArchive(cases,{savedOnly=false,saved=[],sort='recent'}={}){
 const idset=new Set(saved);const result=cases.filter(c=>!savedOnly||idset.has(c.id));
 const names=(a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'})||a.id.localeCompare(b.id);
 if(sort==='name')return result.sort(names);
 if(sort==='oldest')return result.sort((a,b)=>a.incidentDate.localeCompare(b.incidentDate)||names(a,b));
 return result.sort((a,b)=>b.incidentDate.localeCompare(a.incidentDate)||names(a,b));
}
export function compareDocumentaryCases(cases,left,right){
 const a=cases.find(c=>c.id===left),b=cases.find(c=>c.id===right);
 if(!a||!b||a.id===b.id)return null;
 const select=c=>({id:c.id,name:c.name,agency:c.agency,incidentDate:c.incidentDate,type:c.type,purpose:c.purpose,incident:c.incident,subsystem:c.subsystem,outcome:c.outcome,evidence:c.evidence,limits:c.limits,events:c.events,sources:c.sources,relatedOrganizations:c.relatedOrganizations||[]});
 return {mode:'documentary-comparison',cases:[select(a),select(b)],limitations:'Public documented cases of different missions. Outcomes are not comparable safety or reliability scores. No operational simulation, causal inference or attribution to suppliers.'};
}
const deskLabels=[['Misión y organización',c=>c.name+' · '+c.agency],['Fecha documentada',c=>c.incidentDate],['Tipo de misión',c=>localize(c.type)],['Objetivo científico o de servicio',c=>localize(c.purpose)],['Incidente documentado',c=>localize(c.incident)],['Sistema o aspecto afectado',c=>localize(c.subsystem)],['Resultado documentado',c=>localize(c.outcome)],['Evidencia disponible',c=>localize(c.evidence)],['Límites de la documentación',c=>localize(c.limits)]];
function deskElement(tag,value,cls){const el=document.createElement(tag);if(value!==undefined)el.textContent=value;if(cls)el.className=cls;return el;}
const deskLink=([label,url])=>{const a=deskElement('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
export function createResearchDesk(cases,{onOpen,onChange}={}){
 const known=id=>cases.some(c=>c.id===id);
 let saved=[],persistent=true,left=known('smap')?'smap':cases[0]?.id,right=known('hubble')?'hubble':cases.find(c=>c.id!==left)?.id;
 try{saved=normalizeSavedCases(localStorage.getItem('tahoe-favorite-cases-v07')||'[]',cases);}catch{persistent=false;}
 const byId=id=>document.getElementById(id);
 function persist(){try{localStorage.setItem('tahoe-favorite-cases-v07',JSON.stringify(saved));persistent=true;}catch{persistent=false;}}
 function toggle(id){if(!known(id))return false;const found=saved.includes(id);saved=found?saved.filter(x=>x!==id):[id,...saved];persist();onChange?.();return !found;}
 function pick(id){if(!known(id))return;left=id;if(right===id||!known(right))right=saved.find(x=>x!==id)||cases.find(c=>c.id!==id)?.id;}
 function comparison(){return compareDocumentaryCases(cases,left,right);}
 function buildOptions(el,value){el.replaceChildren(...orderedArchive(cases,{sort:'name'}).map(c=>{const o=deskElement('option',c.name+' · '+c.agency+' · '+c.incidentDate);o.value=c.id;return o;}));el.value=value;}
 function renderCollection(target){
  if(!target)return;
  const selected=saved.map(id=>cases.find(c=>c.id===id)).filter(Boolean);
  target.replaceChildren(...selected.map(c=>{const row=deskElement('article',undefined,'saved-case');const info=deskElement('div');info.append(deskElement('small',c.agency+' · '+c.incidentDate),deskElement('strong',c.name),deskElement('p',localize(c.incident)));const actions=deskElement('div',undefined,'saved-actions');const open=deskElement('button',t('Abrir expediente'),'button'),remove=deskElement('button',t('Quitar guardado'),'button');open.type=remove.type='button';open.addEventListener('click',()=>onOpen?.(c.id));remove.addEventListener('click',()=>toggle(c.id));actions.append(open,remove);row.append(info,actions);return row;}));
  if(!selected.length)target.append(deskElement('p',t('Aún no has guardado expedientes. Abre una misión real y guarda los casos que quieras estudiar.'),'muted'));
 }
 function render(){
  const el=byId('comparisonResult');if(!el)return null;
  buildOptions(byId('compareLeft'),left);buildOptions(byId('compareRight'),right);
  byId('savedCount').textContent=String(saved.length);byId('savedStatus').textContent=t(persistent?'Guardados en este navegador.':'Guardados solo durante esta sesión.');
  renderCollection(byId('savedCases'));
  const cmp=comparison();el.replaceChildren();byId('downloadComparison').disabled=!cmp;
  if(!cmp){el.append(deskElement('p',t('Selecciona dos expedientes distintos para compararlos.'),'research-empty'));return null;}
  const [a,b]=cmp.cases;
  const table=deskElement('table',undefined,'comparison-table');const caption=deskElement('caption',t('Comparación de expedientes documentales'));table.append(caption);
  const header=deskElement('thead'),hr=deskElement('tr');const h0=deskElement('th',t('Criterio')),h1=deskElement('th',a.name),h2=deskElement('th',b.name);for(const th of [h0,h1,h2])th.scope='col';hr.append(h0,h1,h2);header.append(hr);table.append(header);
  const body=deskElement('tbody');
  for(const [label,value] of deskLabels){const row=deskElement('tr'),th=deskElement('th',t(label));th.scope='row';row.append(th,deskElement('td',value(a)),deskElement('td',value(b)));body.append(row);}
  const row=deskElement('tr'),th=deskElement('th',t('Fuentes oficiales'));th.scope='row';row.append(th);
  for(const c of [a,b]){const d=deskElement('td');d.append(...c.sources.map(deskLink));row.append(d);}body.append(row);table.append(body);
  const wrap=deskElement('div',undefined,'comparison-scroll');wrap.tabIndex=0;wrap.setAttribute('aria-label',t('Comparación de expedientes documentales'));wrap.append(table);el.append(wrap);
  const question=deskElement('details',undefined,'desk-check');question.append(deskElement('summary',t('Pregunta para investigar')),deskElement('p',t('¿Qué diferencia existe entre el resultado observado y la causa que sería necesario investigar? Compara los límites de ambos expedientes antes de formular una hipótesis.')));el.append(question);return cmp;
 }
 byId('compareLeft').addEventListener('change',()=>{left=byId('compareLeft').value;onChange?.();});
 byId('compareRight').addEventListener('change',()=>{right=byId('compareRight').value;onChange?.();});
 return {savedIds:()=>saved.slice(),has:id=>saved.includes(id),toggle,pick,comparison,render,renderCollection,get persistent(){return persistent;}};
}

export function detectorThresholdReview(points,labels,current=4){
 if(!Array.isArray(points)||!Array.isArray(labels)||!labels.length||!Number.isFinite(current)||current<2||current>10)return null;
 if(!points.some(p=>Number.isFinite(p.z)))return null;
 const thresholds=[...new Set([2,4,6,8,10,current])].sort((a,b)=>a-b);
 return {sampleCount:points.length,selectedThreshold:current,rows:thresholds.map(threshold=>({threshold,...evaluate(points,labels,threshold)})),limitations:'Exploratory comparison against sample labels, not independent model validation or operational threshold recommendation.'};
}
