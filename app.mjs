import {t,getLanguage,setLanguage,translateStatic,localize} from './i18n.mjs';
import {companyLogos} from './company-logos.mjs';
import {internationalLogos,missionOrganizationMarks,missionOrganizationId} from './global-logos.mjs';
import {officialMissionMedia,missionStudyBranches,youtubeVideoId,youtubeEmbedURL} from './mission-study.mjs';
import {archiveCases,searchArchive,pageArchive,archivePageSize,normalizeArchiveText} from './archive.mjs';
import {createResearchDesk,orderedArchive,detectorThresholdReview} from './research-desk.mjs';
import {renderSatelliteAcademy,satelliteGuideSections,satelliteGuideModels} from './satellite-guide.mjs';
import {analyze,evaluate,parseCsv,thermalLab,rankThermalObservation,sensorLab} from './engine.mjs';
import {createViewer,anatomyParts} from './viewer.mjs';
import {sampleState,nearestSample} from './visual-state.mjs';
import {scienceLessons,scienceSubjects} from './science-lessons.mjs';
import {findScienceLessons} from './science-classroom.mjs';
import {createStudyPlan,findStudySubjects,studyBranches} from './study-plan.mjs';
import {createValleyWorkspace,findValleyCompanies} from './valley.mjs?v=0.35';
import {findValleyJobs} from './valley-jobs.mjs';
import {exploreItems} from './explore-data.mjs?v=0.23';
import {createExploreWorkspace,findExploreItems} from './explore.mjs?v=0.23';
const $=id=>document.getElementById(id);
let mode='home',dataset=null,imported=null,report=null;
const searchRoutes=JSON.parse($('searchRouteData').textContent);
const routeMode=id=>id==='jobs'?'valley':id;
const modeRoute=id=>['real','simulation','sensor','import'].includes(id)?'science':id;
const routeFromPath=()=>{const file=location.pathname.split('/').pop();return Object.keys(searchRoutes).find(id=>searchRoutes[id].file===file)||'home';};
let currentSearchRoute=document.body.dataset.route||'home',restoringRoute=false;
function syncSearchRoute(id,push=true){
 const entry=searchRoutes[id]||searchRoutes.home;currentSearchRoute=id;document.body.dataset.route=id;
 document.title=getLanguage()==='en'?entry.titleEn:entry.title;
 document.querySelector('meta[name="description"]').content=getLanguage()==='en'?entry.descriptionEn:entry.desc;
 const canonical='https://jasso25.github.io/Tahoe-Space/'+entry.file;
 document.querySelector('link[rel="canonical"]').href=canonical;
 for(const [property,val] of [['og:title',document.title],['og:description',document.querySelector('meta[name="description"]').content],['og:url',canonical]])document.querySelector('meta[property="'+property+'"]').content=val;
 if(push&&!restoringRoute&&location.protocol!=='file:'&&routeFromPath()!==id)history.pushState({tahoeRoute:id},'', './'+entry.file);
}
let expert=false;
let active=null,selected=-1,playing=null,chartProjection=null,cursor=null;
const viewer=createViewer($('spacecraft'));
let missionId='smap',missionStep=0,archiveGroup='all',archivePage=0,missionView='catalog',archiveTab='cases',companyRegion='all',visualRevealed=false,mediaRenderKey='';
let archiveLayout='editorial';try{if(localStorage.getItem('tahoe-archive-layout')==='compact')archiveLayout='compact';}catch{}
let academyOpen=false,academySection='principles';
const researchDesk=createResearchDesk(archiveCases,{onOpen:id=>openArchiveCase(id),onChange:()=>render()});
const studyPlan=createStudyPlan($('studyPlan'));
// Academic directory: one readable detail panel, with local institutions first.
const academicRows=[...document.querySelectorAll('[data-academic-select]')];
const academicCards=[...document.querySelectorAll('[data-academic-id]')];
function chooseAcademic(id,{move=false}={}){
 const card=academicCards.find(el=>el.dataset.academicId===id);
 if(!card)return;
 for(const el of academicCards)el.hidden=el!==card;
 for(const row of academicRows)row.setAttribute('aria-pressed',String(row.dataset.academicSelect===id));
 if(move&&window.matchMedia('(max-width: 760px)').matches){card.focus({preventScroll:true});card.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
}
for(const row of academicRows)row.addEventListener('click',()=>chooseAcademic(row.dataset.academicSelect,{move:true}));
$('academicBack')?.addEventListener('click',()=>{const row=academicRows.find(el=>el.getAttribute('aria-pressed')==='true');row?.focus({preventScroll:true});row?.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
const valleyWorkspace=createValleyWorkspace($('valleyWorkspace'),{openMission:id=>openArchiveCase(id)});
const exploreWorkspace=createExploreWorkspace($('exploreWorkspace'),{openMission:id=>openArchiveCase(id)});
const observableColors={normal:'#75b6ff',reference:'#ffc477',detected:'#ff8e98',missing:'#a9b4c9',thermal:'#ffc18f',sensor:'#d7a6ff'};
const fmt=(v,n=2)=>v===null||!Number.isFinite(v)?'—':v.toFixed(n);
const mask=(points,pct)=>points.map((p,i)=>({...p,value:(i*73%100)<pct?null:p.value}));
const set=(id,s)=>{$(id).textContent=t(s);};
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=t(text);if(cls)el.className=cls;return el;}
function links(entries){$('sourceLinks').replaceChildren(...entries.map(([label,url])=>{const p=node('p'),a=node('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';p.append(a);return p;}));}
function tiles(items){const grid=node('div',undefined,'resultGrid');for(const [label,val] of items){const d=node('div',label),b=node('b',val);d.append(b);grid.append(d);}return grid;}
function textResult(...items){$('results').replaceChildren(...items);}
function legend(items){$('legend').replaceChildren(...items.map(([text,color])=>{const el=node('span',text);el.style.setProperty('--swatch',color);return el;}));}
function graph(points,{baseline=null,thresholds=[],labels=[],detections=[],compare=[]}={}){
 const svg=$('chart');svg.replaceChildren();chartProjection=null;cursor=null;if(!points.length)return;
 const ns='http://www.w3.org/2000/svg',el=(name,attrs,txt)=>{const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!==undefined)e.textContent=txt;svg.append(e);return e;};
 const W=800,H=330,L=70,R=18,T=20,B=42,vals=[...points,...compare].map(p=>p.value).concat(thresholds,baseline??[]).filter(Number.isFinite);if(!vals.length)return;
 let lo=Infinity,hi=-Infinity;for(const v of vals){lo=Math.min(lo,v);hi=Math.max(hi,v);}if(hi===lo){lo-=1;hi+=1;}const g=(hi-lo)*.08;lo-=g;hi+=g;
 const minX=points[0].sample,maxX=points.at(-1).sample,x=v=>L+(v-minX)/(maxX-minX||1)*(W-L-R),y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
 for(let j=0;j<=5;j++){const val=lo+(hi-lo)*j/5,cy=y(val);el('line',{x1:L,y1:cy,x2:W-R,y2:cy,stroke:'#213552'});el('text',{x:L-9,y:cy+4,fill:'#9aafc9','text-anchor':'end','font-size':11},fmt(val,2));}
 for(let j=0;j<=4;j++){const val=minX+(maxX-minX)*j/4,cx=x(val);el('text',{x:cx,y:H-15,fill:'#9aafc9','text-anchor':'middle','font-size':11},fmt(val,0));}
 for(const [a,b] of labels)el('rect',{x:x(a),y:T,width:Math.max(2,x(b)-x(a)),height:H-T-B,fill:'#d89143',opacity:'.23'});
 if(baseline!==null)el('line',{x1:L,y1:y(baseline),x2:W-R,y2:y(baseline),stroke:'#879bb9','stroke-dasharray':'5 6'});
 for(const t of thresholds)if(Number.isFinite(t))el('line',{x1:L,y1:y(t),x2:W-R,y2:y(t),stroke:'#ffca91','stroke-dasharray':'4 5',opacity:'.65'});
 const trace=(data,color,width,dash='')=>{let d='',open=false;for(const p of data){if(!Number.isFinite(p.value)){open=false;continue;}d+=(open?'L':'M')+x(p.sample).toFixed(2)+' '+y(p.value).toFixed(2)+' ';open=true;}el('path',{d,fill:'none',stroke:color,'stroke-width':width,'stroke-dasharray':dash,'stroke-linejoin':'round'});};
 trace(compare,'#668dbd',1.8,'5 4');trace(points,'#79bdff',2);if(points.length<=2000)for(let i=0;i<points.length;i++){const p=points[i];if(Number.isFinite(p.value)&&!Number.isFinite(points[i-1]?.value)&&!Number.isFinite(points[i+1]?.value))el('circle',{cx:x(p.sample),cy:y(p.value),r:1.9,fill:'#79bdff'});}
 for(const a of detections){const p=points[a.start];if(p&&Number.isFinite(p.value))el('circle',{cx:x(p.sample),cy:y(p.value),r:3.5,fill:'#ff8e98',stroke:'#132b38','stroke-width':1});}
 cursor={line:el('line',{x1:0,y1:T,x2:0,y2:H-B,stroke:'#a9bdde','stroke-dasharray':'3 4','stroke-width':1.5,opacity:0}),dot:el('circle',{cx:0,cy:0,r:5,fill:'#75b6ff',stroke:'#07101d','stroke-width':2,opacity:0})};chartProjection={x,y,L,R,W,minX,maxX};
}
function setupLanguage(){
 translateStatic(document);updateHeaderLanguage();
 $('language').value=getLanguage();
 $('settingsToggle').addEventListener('click',()=>{const show=$('settingsDropdown').hidden;$('settingsDropdown').hidden=!show;$('settingsToggle').setAttribute('aria-expanded',String(show));if(show)$('language').focus();});
 document.addEventListener('click',e=>{if(!e.target.closest('.settings-menu')){$('settingsDropdown').hidden=true;$('settingsToggle').setAttribute('aria-expanded','false');}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settingsDropdown').hidden){$('settingsDropdown').hidden=true;$('settingsToggle').setAttribute('aria-expanded','false');$('settingsToggle').focus();}});
 $('language').addEventListener('change',()=>{stopPlayback();setLanguage($('language').value);translateStatic(document);updateHeaderLanguage();$('language').value=getLanguage();$('settingsDropdown').hidden=true;$('settingsToggle').setAttribute('aria-expanded','false');$('settingsToggle').focus();set('levelDescription',expert?'Método, parámetros, métricas y exportación.':'Explicaciones sencillas; parámetros de referencia.');for(const part of anatomyParts){const b=document.querySelector('.part-button[data-part="'+part.id+'"]');if(b)b.textContent=t(part.title);}lesson();render();renderNotes();syncSearchRoute(currentSearchRoute,false);set('noteStatus','');});
}
const incidentLabels={normal:'Etapa documentada',incident:'Incidente documentado',partial:'Capacidad parcial',recovered:'Ciencia recuperada',ended:'Misión finalizada'};
function currentMission(){return missionView==='detail'?archiveCases.find(m=>m.id===missionId)||null:null;}
function missionCardIcon(item){
 const label=missionOrganizationId(item),mark=missionOrganizationMarks[label];
 const wrap=node('span',undefined,'mission-icon mission-org-mark');wrap.setAttribute('aria-hidden','true');
 const fallback=node('span',label,'mission-org-text');wrap.title=t('Organización documentada')+' · '+label;
 if(mark){wrap.classList.add(mark.background==='dark'?'mark-dark':'mark-light');const img=document.createElement('img');img.src=mark.image;img.alt='';img.decoding='async';img.addEventListener('error',()=>{wrap.classList.remove('mark-dark','mark-light');wrap.replaceChildren(fallback);});wrap.append(img);}
 else wrap.append(fallback);
 return wrap;
}
function sourceAnchor(title,url){const a=node('a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function updateDashboard(){set('homeCaseCount',archiveCases.length);set('homeModelCount',exploreItems.length);set('homeSavedCount',researchDesk.savedIds().length);set('homeNoteCount',notes.length);}
function showCaseDetail(id){if(!archiveCases.some(c=>c.id===id))return;missionId=id;missionStep=0;visualRevealed=false;mediaRenderKey='';missionView='detail';viewer.reset();changeMode('missions');$('detailTitle').focus({preventScroll:true});$('missionDetailHeader').scrollIntoView({block:'start',behavior:'smooth'});}
function openArchiveCase(id){if(!archiveCases.some(c=>c.id===id))return;archiveGroup='all';archiveTab='cases';$('missionSearch').value='';$('archiveOutcome').value='all';$('savedOnly').checked=false;$('archiveSort').value='recent';const index=orderedArchive(searchArchive().cases).findIndex(c=>c.id===id);archivePage=Math.max(0,Math.floor(index/archivePageSize));showCaseDetail(id);}
function showMissionCatalog(tab=archiveTab){clearMissionMedia();missionView='catalog';archiveTab=tab;changeMode('missions');$('workspaceHeading').setAttribute('tabindex','-1');$('workspaceHeading').focus({preventScroll:true});$('investigation').scrollIntoView({block:'start',behavior:'smooth'});}
function updateArchiveFilters(resetPage=true){if(resetPage)archivePage=0;render();}
$('missionSearch').addEventListener('input',()=>updateArchiveFilters());
$('archiveOutcome').addEventListener('change',()=>updateArchiveFilters());
$('savedOnly').addEventListener('change',()=>updateArchiveFilters());$('archiveSort').addEventListener('change',()=>updateArchiveFilters());
$('archiveClear').addEventListener('click',()=>{$('missionSearch').value='';$('archiveOutcome').value='all';$('savedOnly').checked=false;$('archiveSort').value='recent';archiveGroup='all';companyRegion='all';updateArchiveFilters();$('missionSearch').focus();});
document.querySelectorAll('.filter-chip[data-group]').forEach(b=>b.addEventListener('click',()=>{archiveGroup=b.dataset.group;updateArchiveFilters();}));
for(const [id,tab] of [['catalogCases','cases'],['catalogSpaceX','spacex'],['catalogNASA','nasa'],['catalogCompanies','companies'],['catalogInternational','international']])$(id).addEventListener('click',()=>{archiveTab=tab;archiveGroup='all';companyRegion='all';archivePage=0;render();});
$('directoryShortcut').addEventListener('click',()=>{const q=$('missionSearch').value;showMissionCatalog(searchArchive({query:q,directory:'international'}).companies.length?'international':'companies');});
document.querySelectorAll('.company-region-filter').forEach(b=>b.addEventListener('click',()=>{companyRegion=b.dataset.region;render();}));
$('backToArchive').addEventListener('click',()=>showMissionCatalog(archiveTab));
$('archivePrev').addEventListener('click',()=>{archivePage--;updateArchiveFilters(false);$('archiveResults').scrollIntoView({block:'start',behavior:'smooth'});});
$('archiveNext').addEventListener('click',()=>{archivePage++;updateArchiveFilters(false);$('archiveResults').scrollIntoView({block:'start',behavior:'smooth'});});
function renderResearchDesk(){report=researchDesk.render();return report;}
$('saveMission').addEventListener('click',()=>{const m=currentMission();if(!m)return;researchDesk.toggle(m.id);set('missionSaveStatus',researchDesk.persistent?'Colección actualizada.':'Colección actualizada solo durante esta sesión.');});
$('compareMission').addEventListener('click',()=>{const m=currentMission();if(!m)return;researchDesk.pick(m.id);changeMode('compare');$('researchDesk').scrollIntoView({block:'start',behavior:'smooth'});});
$('downloadComparison').addEventListener('click',()=>{const cmp=researchDesk.comparison();if(cmp)downloadObject({...cmp,version:'0.7',reportLanguage:getLanguage()},'tahoe-comparacion.json');});
$('deskArchive').addEventListener('click',()=>showMissionCatalog('cases'));
const outcomes={partial:'Objetivos parciales',recovered:'Capacidad recuperada',ended:'Pérdida o cancelación',anomaly:'Objetivo principal logrado con anomalía'};
function applyArchiveLayout(layout=archiveLayout){
 archiveLayout=layout==='compact'?'compact':'editorial';
 $('missionCards').dataset.layout=archiveLayout;
 $('catalogEditorial').setAttribute('aria-pressed',String(archiveLayout==='editorial'));
 $('catalogCompact').setAttribute('aria-pressed',String(archiveLayout==='compact'));
}
for(const [id,layout] of [['catalogEditorial','editorial'],['catalogCompact','compact']])$(id).addEventListener('click',()=>{applyArchiveLayout(layout);try{localStorage.setItem('tahoe-archive-layout',archiveLayout);}catch{}});
function editorialMissionCard(item,index){
 const b=node('button',undefined,'mission-card');
 b.type='button';b.dataset.mission=item.id;b.dataset.outcome=item.severity;b.dataset.saved=String(researchDesk.has(item.id));
 const copy=node('span',undefined,'mission-copy'),meta=node('span',undefined,'mission-year');
 meta.append(node('span',item.agency),node('span',item.incidentDate,'mission-date'));
 const outcome=node('span',outcomes[item.severity]||'Incidente documentado','mission-outcome');
 copy.append(meta,node('strong',item.name),node('small',localize(item.incident),'mission-summary'),outcome);
 if(researchDesk.has(item.id))copy.append(node('span','Guardado','saved-indicator'));
 const cue=node('span',undefined,'mission-cue');
 const position=node('span',String(index).padStart(2,'0'),'mission-position');position.setAttribute('aria-hidden','true');
 const arrow=document.createElementNS('http://www.w3.org/2000/svg','svg');arrow.setAttribute('class','mission-open-arrow');arrow.setAttribute('viewBox','0 0 20 20');arrow.setAttribute('aria-hidden','true');const arrowPath=document.createElementNS('http://www.w3.org/2000/svg','path');arrowPath.setAttribute('d','M5 15L15 5M7 5H15V13');arrowPath.setAttribute('fill','none');arrowPath.setAttribute('stroke','currentColor');arrowPath.setAttribute('stroke-width','1.35');arrowPath.setAttribute('stroke-linecap','round');arrowPath.setAttribute('stroke-linejoin','round');arrow.append(arrowPath);
 cue.append(position,arrow);
 b.append(missionCardIcon(item),copy,cue,node('span','Abrir expediente','sr-only'));
 b.addEventListener('click',()=>showCaseDetail(item.id));
 return b;
}

function renderMissions(){
 const query=$('missionSearch').value,effectiveGroup=['spacex','nasa'].includes(archiveTab)?archiveTab:archiveGroup,results=searchArchive({query,group:effectiveGroup,outcome:$('archiveOutcome').value}),filtered=orderedArchive(results.cases,{savedOnly:$('savedOnly').checked,saved:researchDesk.savedIds(),sort:$('archiveSort').value}),page=pageArchive(filtered,archivePage);archivePage=page.page;
 const isDirectory=['companies','international'].includes(archiveTab),isInternational=archiveTab==='international';
  $('openValleyDirectory').hidden=archiveTab!=='companies';
 const localResults=searchArchive({query,directory:'chihuahua'}).companies,globalResults=searchArchive({query,directory:'international'}).companies;
 const companyResults=isInternational?searchArchive({query,directory:'international',companyRegion}).companies:localResults;
 const m=currentMission(),detail=missionView==='detail'&&!!m;
 $('missionBrowser').hidden=detail;$('missionDetailHeader').hidden=!detail;
 $('caseCatalog').hidden=isDirectory;$('localDirectory').hidden=!isDirectory;$('archiveFilters').hidden=archiveTab!=='cases';for(const [id,tab] of [['catalogCases','cases'],['catalogSpaceX','spacex'],['catalogNASA','nasa'],['catalogCompanies','companies'],['catalogInternational','international']])$(id).setAttribute('aria-pressed',String(archiveTab===tab));
 const countFor=group=>orderedArchive(searchArchive({query,group,outcome:$('archiveOutcome').value}).cases,{savedOnly:$('savedOnly').checked,saved:researchDesk.savedIds()}).length;set('catalogCaseTotal',String(countFor('all')));set('catalogSpaceXTotal',String(countFor('spacex')));set('catalogNASATotal',String(countFor('nasa')));set('catalogCompanyTotal',String(localResults.length));set('catalogInternationalTotal',String(globalResults.length));
 const extraFilters=Number($('archiveOutcome').value!=='all')+Number($('archiveSort').value!=='recent')+Number($('savedOnly').checked);
 $('activeFilterCount').hidden=!extraFilters;set('activeFilterCount',String(extraFilters));
 document.querySelectorAll('.filter-chip[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===archiveGroup)));
 applyArchiveLayout();$('missionCards').replaceChildren(...page.items.map((item,i)=>editorialMissionCard(item,page.page*archivePageSize+i+1)));
 set('missionCount',String(archiveCases.length)+' '+t('expedientes'));
 set('archiveResults',String(page.total)+' '+t('de')+' '+searchArchive({group:effectiveGroup}).cases.length+' '+t('expedientes coincidentes'));
 $('archiveEmpty').hidden=page.total>0;set('archiveEmpty',$('savedOnly').checked?'No hay expedientes guardados que coincidan.':'No se encontraron incidentes con esos filtros. Prueba otro nombre o limpia la búsqueda.');
 $('directoryShortcut').hidden=!(page.total===0&&(localResults.length+globalResults.length)>0&&query.trim());
 $('archivePages').hidden=page.pages<2;$('archivePrev').disabled=page.page===0;$('archiveNext').disabled=page.page>=page.pages-1;set('archivePageLabel',t('Página')+' '+(page.page+1)+' '+t('de')+' '+page.pages);
 set('directoryLabel',isInternational?'Directorio aeroespacial internacional':'Chihuahua · directorio aeroespacial');set('directoryTitle',isInternational?'Empresas de actividad espacial civil':'Empresas con presencia verificada');set('directoryIntro',isInternational?'Explora operadores y compañías con actividad espacial pública documentada. Una ficha del directorio no indica responsabilidad en una falla ni certificación o respaldo.':'La presencia local o la relación con un programa espacial no vincula una planta con un incidente. Las siguientes fichas incluyen las fuentes de la presencia en Chihuahua.');$('companyRegionFilters').hidden=!isInternational;document.querySelectorAll('.company-region-filter').forEach(b=>b.setAttribute('aria-pressed',String(companyRegion===b.dataset.region)));set('localCount',String(companyResults.length));$('localCards').replaceChildren(...companyResults.map(c=>{const d=node('article',undefined,'local-card');const head=node('div',undefined,'company-card-head'),identity=node('div',undefined,'company-card-identity'),mark=node('div',undefined,'company-logo');const logo=companyLogos[c.name]||internationalLogos[c.name];const fallback=node('span',c.name.split(/[ /]+/).slice(0,2).map(w=>w[0]).join(''),'company-initials');if(logo){if(logo.background==='dark')mark.classList.add('company-logo-dark');const a=sourceAnchor('',logo.source);a.setAttribute('aria-label',t('Sitio oficial')+' · '+c.name);a.title=t('Logotipo de la organización')+' · '+c.name;const img=document.createElement('img');img.src=logo.image;img.alt='';img.decoding='async';img.addEventListener('error',()=>{a.replaceChildren(fallback);});a.append(img);mark.append(a);}else mark.append(fallback);identity.append(node('h4',c.name),node('small',localize(c.location)));head.append(mark,identity);d.append(head,node('p',localize(c.summary)),node('small',localize(c.status)));for(const [label,url] of c.sources)d.append(sourceAnchor(label,url));return d;}));
 if(!companyResults.length)$('localCards').append(node('p','No hay empresas del directorio que coincidan.'));
 $('archiveWorkspace').hidden=!detail;
 if(!detail){$('export').disabled=true;report=null;return;}
 const relatedScience=scienceLessons.filter(l=>l.missionId===m.id);$('missionRelatedScience').hidden=relatedScience.length===0;$('missionRelatedScience').replaceChildren();if(relatedScience.length){$('missionRelatedScience').append(node('span','Fundamentos relacionados','label'));for(const l of relatedScience){const b=node('button',localize(l.title)+' ↗','button');b.type='button';b.addEventListener('click',()=>openScienceLesson(l.id));$('missionRelatedScience').append(b);}}
 set('detailMeta',m.agency+' · '+m.incidentDate+' · '+t(outcomes[m.severity]||'Incidente documentado'));set('detailTitle',m.name);set('detailIncident',localize(m.incident));
 const saved=researchDesk.has(m.id);$('saveMission').setAttribute('aria-pressed',String(saved));set('saveMission',saved?'Quitar guardado':'Guardar expediente');set('missionSaveStatus','');
 if(missionStep>=m.events.length)missionStep=0;
 set('timelineCount',String(m.events.length)+' '+t('hitos documentados'));
 $('missionSteps').replaceChildren(...m.events.map((ev,i)=>{const b=node('button',undefined,'mission-step');b.type='button';b.dataset.step=i;b.dataset.state=ev.state;b.setAttribute('aria-pressed',String(i===missionStep));const info=node('span',undefined,'timeline-event');info.append(node('small',ev.date),node('strong',localize(ev.title)),node('span',localize(ev.detail),'timeline-description'),node('span',incidentLabels[ev.state]??'Etapa documentada','timeline-state'));b.append(node('span',String(i+1).padStart(2,'0'),'timeline-number'),info);b.addEventListener('click',()=>{missionStep=i;renderMissionStep();});return b;}));
 $('missionBranches').replaceChildren(...missionStudyBranches(m).map(branch=>{const section=node('section',undefined,'study-branch');section.dataset.branch=branch.key;section.append(node('h4',branch.title));for(const [label,value] of branch.fields){if(!value)continue;const d=node('div',undefined,'study-field');d.append(node('span',label,'label'),node('p',localize(value)));section.append(d);}return section;}));
 renderOfficialMedia(m);
 set('missionAgency',m.agency);set('missionIncident','Contexto de la misión');set('missionPurpose',localize(m.purpose));set('missionSubsystem',localize(m.subsystem));set('missionEvidence',localize(m.evidence));set('missionOutcome',localize(m.outcome));set('missionLimits',localize(m.limits));set('missionQuestion',localize(m.question));set('missionAnswer',localize(m.answer));
 $('missionSources').replaceChildren(...m.sources.map(([title,url])=>sourceAnchor(title,url)));
 $('missionRelated').hidden=!m.relatedOrganizations?.length;
 $('relatedLinks').replaceChildren(...(m.relatedOrganizations||[]).map(r=>{const d=node('div');d.append(node('p',r.name+' · '+localize(r.relationship)),sourceAnchor('Fuente de la relación',r.url));return d;}));
 const model=m.illustration==='model';
 set('viewerTitle','Resumen del expediente');set('viewNotice',model?(m.id==='intelsat'?'MODELO GENÉRICO':'MODELO ILUSTRATIVO'):'FICHA DOCUMENTAL');set('sceneCaption',model?'VISUALIZACIÓN CONCEPTUAL':'ARCHIVO · SIN MODELO DEL VEHÍCULO');set('sceneType',m.agency+' · '+m.name);
 set('viewerDisclaimer',model?'Cronología documental y modelo artístico. No es una reconstrucción del fallo ni contiene telemetría interna de este incidente.':'Representación documental simbólica. No es un modelo del vehículo, simulación del fallo ni telemetría del vuelo.');
 $('spacecraft').setAttribute('aria-label',m.name+' · '+t(model?'Modelo visual ilustrativo':'Ficha documental simbólica'));
 for(const id of ['rotateLeft','rotateRight','resetView','dragHint'])$(id).hidden=!model;
 $('export').disabled=false;renderMissionStep();
}
const mediaTypes={replay:'Retransmisión oficial', 'replay-page':'Página oficial de la transmisión', documentary:'Documental oficial', visualization:'Visualización oficial (no es grabación del fallo)', launch:'Grabación del lanzamiento (no del incidente)', context:'Material contextual (no del incidente)', overview:'Resumen de misión (no del incidente)', 'incident-context':'Material relacionado con el incidente (no necesariamente lo muestra)'};
function stopMissionPlayers(){for(const v of $('mediaList').querySelectorAll('video')){v.pause();v.removeAttribute('src');v.load();}for(const f of document.querySelectorAll('#mediaList iframe,#personalPlayer iframe'))f.remove();$('personalPlayer').replaceChildren();$('personalVideoUrl').value='';$('personalVideoStatus').textContent='';$('personalMedia').open=false;}
function clearMissionMedia(){if(!$('missionMedia'))return;stopMissionPlayers();$('missionMedia').hidden=true;$('mediaList').replaceChildren();mediaRenderKey='';}
function buildYouTubePlayer(url,title){
 const src=youtubeEmbedURL(url,location.origin);if(!src)return null;
 const player=node('div',undefined,'youtube-player');
 const frame=document.createElement('iframe');frame.src=src;frame.title=title;frame.referrerPolicy='strict-origin-when-cross-origin';frame.allow='encrypted-media; picture-in-picture; fullscreen; web-share';frame.allowFullscreen=true;player.append(frame);
 const fallback=sourceAnchor('Abrir en YouTube','https://www.youtube.com/watch?v='+youtubeVideoId(url));fallback.className='youtube-fallback';player.append(fallback);
 if(location.protocol==='file:')player.append(node('p','YouTube puede bloquear el reproductor en un archivo local. Abre Tahoe desde su servidor o utiliza el enlace original.','media-hint'));else player.append(node('p','Si el propietario restringe la reproducción integrada, utiliza el enlace original.','media-hint'));
 return player;
}
$('personalVideoForm').addEventListener('submit',e=>{e.preventDefault();const url=$('personalVideoUrl').value;const player=buildYouTubePlayer(url,t('Video personal de YouTube'));if(!player){$('personalPlayer').replaceChildren();set('personalVideoStatus','Introduce un enlace de video de YouTube válido.');return;}set('personalVideoStatus','Referencia personal, no verificada por Tahoe.');$('personalPlayer').replaceChildren(player);});
function renderOfficialMedia(m){
 const entries=officialMissionMedia[m.id]??[];const key=m.id+'|'+getLanguage();$('missionMedia').hidden=false;
 if(mediaRenderKey!==key){stopMissionPlayers();mediaRenderKey=key;$('mediaList').replaceChildren();
 set('mediaDescription',entries.length?'Material publicado por la organización responsable. El video puede ilustrar la misión sin mostrar el incidente.':'Aún no hemos verificado un video oficial de este expediente. Consulta sus fuentes documentales; no se sustituye por grabaciones de otra misión.');
 for(const media of [...entries].sort((a,b)=>Number(!!b.asset)-Number(!!a.asset))){
  const card=node('article',undefined,'official-media-card');card.append(node('span',mediaTypes[media.kind],'media-kind'),node('h4',media.title),node('p',media.publisher,'media-credit'));
  if(media.asset){const player=node('div',undefined,'official-player');const play=node('button','Reproducir video oficial','button primary');play.type='button';play.addEventListener('click',()=>{const v=document.createElement('video');v.controls=true;v.preload='none';v.playsInline=true;v.src=media.asset;v.setAttribute('aria-label',media.title);v.addEventListener('error',()=>{player.replaceChildren(node('p','No se pudo reproducir aquí. Abre la fuente oficial.'));});player.replaceChildren(v);v.play().catch(()=>{});});player.append(play);card.append(player);}
  const link=sourceAnchor(media.asset?'Abrir fuente audiovisual':media.kind==='replay-page'?'Ver transmisión en la página oficial':'Ver video en su fuente oficial',media.url);link.className='official-media-link';if(!media.asset&&youtubeVideoId(media.url)){const wrap=node('div',undefined,'youtube-preview');const play=node('button','Ver video en Tahoe','button primary');play.type='button';play.addEventListener('click',()=>{const player=buildYouTubePlayer(media.url,media.title);if(player)wrap.replaceChildren(player);});wrap.append(play,node('small','El reproductor se carga solo al seleccionarlo.'));card.append(wrap,link);}else if(!media.asset){const preview=node('div',undefined,'external-media-preview');const icon=node('span','▷','media-play-icon');icon.setAttribute('aria-hidden','true');preview.append(icon,link,node('small','Se abre en el sitio del proveedor.'));card.append(preview);}else card.append(link);$('mediaList').append(card);
 }
 if(!entries.length){const p=node('p','Sin video oficial verificado','media-unavailable');$('mediaList').append(p);for(const [title,url] of m.sources.slice(0,2))$('mediaList').append(sourceAnchor(title,url));}
 }
 $('scene').hidden=!visualRevealed;$('toggleMissionVisual').setAttribute('aria-expanded',String(visualRevealed));set('toggleMissionVisual',visualRevealed?'Ocultar representación documental':'Ver representación documental');
}
$('toggleMissionVisual').addEventListener('click',()=>{visualRevealed=!visualRevealed;const m=currentMission();if(m)renderOfficialMedia(m);});
function renderMissionStep(){
 const m=currentMission();if(!m)return;const ev=m.events[missionStep];
 document.querySelectorAll('.mission-step').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===missionStep)));
 $('missionStatus').dataset.state=ev.state;set('missionStatus',incidentLabels[ev.state]);set('missionStepDetail',localize(ev.title)+' · '+localize(ev.detail));$('missionEventSource').replaceChildren();if(ev.source){$('missionEventSource').append(sourceAnchor('Fuente de este hito',ev.source));}else{$('missionEventSource').append(node('p','Consulta las fuentes del expediente para revisar este hito.'));}
 viewer.update({mode:'missions',state:{kind:ev.state},model:null,missionId:m.id,documentary:m.illustration!=='model'});
 report={mode:'missions',mission:m.id,agency:m.agency,selectedEvent:ev,documentaryCase:m,officialMedia:officialMissionMedia[m.id]??[],analysisBranches:missionStudyBranches(m),limitations:'Historical documentary summary; not measured telemetry or a fault reconstruction.'};
}
function choosePart(id){
 const part=anatomyParts.find(p=>p.id===id);if(!part)return;
 document.querySelectorAll('.part-button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.part===id)));
 set('partTitle',part.title);set('partDescription',part.description);viewer.selectPart(id);
}
for(const part of anatomyParts){const b=node('button',part.title,'part-button');b.type='button';b.dataset.part=part.id;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>choosePart(part.id));$('parts').append(b);}
function updateAcademy(){
 const animation=false;
 $('satelliteAcademy').hidden=!animation;
 if(mode==='anatomy'){
  set('guideNext',academyOpen?'Cerrar guía ↑':'Saber más ↗');
  $('guideNext').setAttribute('aria-controls','satelliteAcademy');$('guideNext').setAttribute('aria-expanded',String(academyOpen));
 }else{$('guideNext').removeAttribute('aria-expanded');$('guideNext').removeAttribute('aria-controls');}
 if(!animation)return;
 document.querySelectorAll('.academy-tab').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.academy===academySection)));
 renderSatelliteAcademy($('academyContent'),academySection);
}
function toggleAcademy(open){
 academyOpen=open&&mode==='anatomy';updateAcademy();
 if(academyOpen){$('academyTitle').focus({preventScroll:true});$('satelliteAcademy').scrollIntoView({behavior:'smooth',block:'start'});}
 else $('guideNext').focus({preventScroll:true});
}
$('academyClose').addEventListener('click',()=>toggleAcademy(false));
document.querySelectorAll('.academy-tab').forEach(b=>b.addEventListener('click',()=>{if(satelliteGuideSections.includes(b.dataset.academy)){academySection=b.dataset.academy;updateAcademy();}}));
function lesson(){
 if(mode!=='missions'||missionView!=='detail'){clearMissionMedia();$('scene').hidden=false;}
 document.body.dataset.mode=mode;const home=mode==='home',desk=mode==='compare',science=mode==='science',valley=mode==='valley',explore=mode==='anatomy';$('exploreWorkspace').hidden=!explore;$('valleyWorkspace').hidden=!valley;$('scienceClassroom').hidden=!science;$('homeDashboard').hidden=!home;$('homeHero').hidden=!home;$('researchDesk').hidden=!desk;$('archiveWorkspace').hidden=home||desk||science||valley||explore;$('levelRow').hidden=home||desk;set('sceneCaption','VISUALIZACIÓN CONCEPTUAL');$('dragHint').hidden=false;
 const headings={home:'Centro de exploración',anatomy:'Conoce',science:'Estudios',valley:'Chihuahua Aerospace Valley',missions:'Misiones reales',real:'Observatorio de datos',simulation:'Laboratorio térmico',sensor:'Laboratorio de señales',import:'Telemetría propia',compare:'Mesa de investigación'};set('workspaceHeading',headings[mode]||headings.home);if(explore)$('workspaceHeading').textContent=getLanguage()==='en'?'Discover':'Conoce';if(valley&&currentSearchRoute==='jobs')$('workspaceHeading').textContent=getLanguage()==='en'?'Jobs and internships':'Ofertas laborales';
 const anatomy=mode==='anatomy',sim=mode==='simulation',real=mode==='real',archive=mode==='missions',sensor=mode==='sensor';
 for(const id of ['missionBrowser','missionInspector','missionTimeline','missionResearch'])$(id).hidden=!archive;
 $('missionDetailHeader').hidden=true;$('levelRow').hidden=home||desk||archive||science||valley||explore;$('notebook').hidden=archive||science||valley||explore;$('glossary').hidden=archive||science||valley||explore;
 $('sensorControls').hidden=!sensor;
 const heat=$('thermalControl');if(sim&&!expert){$('quickActions').after(heat)}else{$('settingsPanel').querySelector('#thresholdControl').after(heat)}
 for(const id of ['anatomyInspector'])$(id).hidden=!anatomy;
 for(const id of ['eventInspector','replay','stats','plotPanel','evidencePanel'])$(id).hidden=anatomy||archive;
 $('quickActions').hidden=!(real||sim||sensor);
 $('export').hidden=anatomy||home||desk||archive||science||valley;$('exportCsv').hidden=anatomy||archive||home||desk||science||valley;
 $('guide').hidden=mode==='import'||home||desk||archive||science||valley||explore;$('guideNext').hidden=!anatomy;
 $('settingsPanel').hidden=!expert||archive||anatomy||home||desk||science||valley;
 if(anatomy){
 set('guideStep','01 / CONOCE');set('guideTitle','¿Cómo funciona un satélite?');set('guideText','Un satélite artificial se mantiene en órbita alrededor de un cuerpo celeste. Usa energía para alimentar sus instrumentos, registrar información y comunicarse con la Tierra. Gira el modelo para explorar sus partes.');
 }else if(archive){
 set('guideStep','02 / DESCUBRE');set('guideTitle','¿Qué ocurrió en estas misiones?');set('guideText','Selecciona una misión, recorre la cronología y compara lo documentado con lo que aún no sabemos.');
 }else if(real){
 set('guideStep','03 / INVESTIGA');set('guideTitle','Encuentra una anomalía en los datos');set('guideText','Compara una muestra anterior, la anomalía marcada por NASA/JPL y una muestra posterior. Una anomalía es un comportamiento fuera de lo esperado, no necesariamente un fallo.');
 set('plotHelp','La franja naranja es el intervalo de anomalía publicado; los puntos rojos son alertas del detector. Selecciona la línea azul para explorar muestras. El índice no representa tiempo real.');
 }else if(sim){
 set('guideStep','04 / EXPERIMENTA');set('guideTitle','¿Qué sucede si añadimos calor?');set('guideText','El bloque representa un cuerpo térmico ideal, no SMAP. Cambia el calor añadido, compara antes y después y mira cómo evoluciona su temperatura.');
 set('plotHelp','La línea azul muestra la temperatura calculada en kelvin; la discontinua es el modelo sin calor extra. La franja naranja marca el cambio definido en el ensayo.');
 }else if(sensor){
 set('guideStep','05 / EXPERIMENTA');set('guideTitle','¿Un dato anómalo siempre significa una falla?');set('guideText','Cambia el tipo de error de una señal ficticia, su magnitud y el ruido. Compara el error definido con lo que detecta el método.');set('plotHelp','La línea discontinua representa la referencia ideal conocida del ejercicio. La línea azul contiene las mediciones artificiales; las alertas no son fallas reales.');
 }else set('plotHelp','Selecciona un punto de la gráfica para explorar la lectura de tu archivo.');
 updateAcademy();
}
function changeMode(next,routeOverride){
 if(!['home','anatomy','science','valley','missions','real','simulation','sensor','import','compare'].includes(next))return;
 const previousMode=mode;stopPlayback();if(next!=='anatomy')academyOpen=false;mode=next;selected=-1;syncSearchRoute(routeOverride||modeRoute(next));
 document.querySelectorAll('.tab').forEach(x=>{const on=x.dataset.mode===mode;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));if(on)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current');});
 updateNavSelection();lesson();render();
 // Give changing headings the same brief entry as the newly visible workspace.
 // Do not delay navigation, reset focus, or animate when reduced motion is requested.
 if(previousMode!==mode&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const heading=$('workspaceHeading');if(typeof heading.animate==='function'){
   heading.getAnimations().forEach(a=>a.cancel());
   heading.animate([{opacity:.58,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:210,easing:'cubic-bezier(.22,.75,.25,1)'});
  }
 }
}
function launchMode(next,routeOverride){closeNavigation();if(next==='missions'){showMissionCatalog('cases');return;}if(next==='import'&&!expert)setLevel(true);changeMode(next,routeOverride);if(next==='home'){document.querySelector('.brand').focus({preventScroll:true});window.scrollTo({top:0,behavior:'smooth'});return;}$('workspaceHeading').setAttribute('tabindex','-1');$('workspaceHeading').focus({preventScroll:true});$('investigation').scrollIntoView({block:'start',behavior:'smooth'});}
function openExploreItem(id){if(!exploreWorkspace.selectItem(id))return;launchMode('anatomy');exploreWorkspace.focusDetail();}
function openValleyJob(id){if(!valleyWorkspace.selectJob(id))return;launchMode('valley','jobs');valleyWorkspace.focusJob();}
function openValleyCompany(id){valleyWorkspace.selectCompany(id);launchMode('valley');valleyWorkspace.focusDetail();}
function openStudySubject(id){if(!studyPlan.selectSubject(id))return;launchMode('science');studyPlan.focusPlan();}
function openScienceLesson(id){const lesson=scienceLessons.find(l=>l.id===id);if(lesson)openStudySubject(lesson.subject);}
function setLevel(on){
 expert=on;document.body.classList.toggle('expert',on);
 $('guided').setAttribute('aria-pressed',String(!on));$('advanced').setAttribute('aria-pressed',String(on));
 set('levelDescription',on?'Método, parámetros, métricas y exportación.':'Explicaciones sencillas; parámetros de referencia.');
 if(!on){$('threshold').value='4';$('missing').value='0';$('capacity').value='300';$('emissivity').value='.85';}if(!on&&mode==='import')changeMode('real');else{lesson();render();}
}
$('guided').addEventListener('click',()=>setLevel(false));$('advanced').addEventListener('click',()=>setLevel(true));
$('guideNext').addEventListener('click',()=>{if(mode==='anatomy')toggleAcademy(!academyOpen);});
function jumpLesson(which){
 if(!active?.points.length)return;
 stopPlayback();const points=active.points;
 if(mode==='real'){const [start,end]=active.labels[0];selectSample(nearestSample(points,which==='before'?start-50:which==='event'?start:end+50));}
 if(mode==='sensor'){const p=active.params;selectSample(nearestSample(points,which==='before'?p.start-30:which==='event'?Math.floor((p.start+p.end)/2):p.end+30));}
 if(mode==='simulation'){const t=active.params.faultSeconds;selectSample(nearestSample(points,which==='before'?Math.max(0,t-300):which==='event'?t:points.at(-1).sample));}
}
for(const [id,which] of [['beforeEvent','before'],['duringEvent','event'],['afterEvent','after']])$(id).addEventListener('click',()=>jumpLesson(which));
function renderMethodReview(metrics,points,labels,threshold){
 const target=$('methodReview');target.replaceChildren();target.hidden=true;
 const review=detectorThresholdReview(points,labels,threshold);if(!metrics||!review)return null;
 target.hidden=false;target.className='method-review';target.append(node('h4','Lectura de la clasificación'),node('p','Estos conteos comparan alertas con etiquetas de muestra. No indican causas físicas ni fiabilidad operativa.'));
 const grid=node('div',undefined,'confusion-grid');for(const [label,value,kind] of [['Alertas coincidentes',metrics.tp,'hit'],['Alertas sin etiqueta',metrics.fp,'false'],['Etiquetas no detectadas',metrics.fn,'missed'],['Sin alerta ni etiqueta',metrics.tn,'none']]){const cell=node('div',undefined,'matrix-cell');cell.dataset.kind=kind;cell.append(node('span',label),node('strong',String(value)));grid.append(cell);}target.append(grid,node('p',t('Muestras excluidas por ausencia de evaluación')+': '+metrics.unknown));
 const scroll=node('div',undefined,'threshold-scroll'),table=node('table',undefined,'threshold-table'),header=node('thead'),hr=node('tr');for(const label of ['Umbral','Precisión','Sensibilidad','Alertas']){const th=node('th',label);th.scope='col';hr.append(th);}header.append(hr);table.append(header);
 const body=node('tbody');for(const r of review.rows){const tr=node('tr');tr.dataset.current=String(r.threshold===threshold);for(const value of [r.threshold.toFixed(1),r.precision==null?'—':fmt(r.precision*100,1)+'%',r.recall==null?'—':fmt(r.recall*100,1)+'%',String(r.tp+r.fp)])tr.append(node('td',value));body.append(tr);}table.append(body);scroll.append(table);target.append(node('h4','Comparación de umbrales'),node('p','La tabla muestra cómo cambian las métricas en este mismo conjunto. No selecciona un umbral óptimo ni valida el detector fuera de estas muestras.'),scroll);return review;
}
function render(){
 updateDashboard();
 const pct=Number($('missing').value),threshold=Number($('threshold').value),heat=Number($('heat').value),capacity=Number($('capacity').value),emissivity=Number($('emissivity').value);
 set('thresholdText',threshold.toFixed(1)+' '+t('σ robustas'));set('capacityText',capacity+' J/K');set('emissivityText',emissivity.toFixed(2));set('missingText',pct+'%');set('heatText',heat+' W');
 $('thresholdControl').hidden=mode==='simulation';$('thermalControl').hidden=mode!=='simulation';$('importControl').hidden=mode!=='import';
 $('export').disabled=true;$('exportCsv').disabled=true;report=null;set('status','');$('chart').replaceChildren();$('results').replaceChildren();$('methodReview').replaceChildren();$('methodReview').hidden=true;links([]);chartProjection=null;cursor=null;active=null;
 if(mode==='home')return;
 if(mode==='compare'){renderResearchDesk();return;}
 if(mode==='science'){studyPlan.render();return;}
 if(mode==='valley'){valleyWorkspace.render();return;}
 if(mode==='missions'){renderMissions();return;}
 if(mode==='anatomy'){exploreWorkspace.render();return;}
 if(mode==='simulation'){
  const event=thermalLab({extraWatts:heat,capacity,emissivity}),normal=thermalLab({extraWatts:0,capacity,emissivity}),fine=thermalLab({extraWatts:heat,capacity,emissivity,dt:2.5}),obs=mask(event.data,pct),rank=rankThermalObservation(obs.map(x=>x.value),normal.data.map(x=>x.value),event.data.map(x=>x.value));
  const convergence=Math.abs(event.data.at(-1).value-fine.data.at(-1).value);
  set('caseTitle','Calorímetro pasivo');set('caseBadge','SIMULACIÓN EDUCATIVA');set('caseDescription','Modelo de un cuerpo térmico homogéneo en vacío, con aporte térmico y radiación. No representa un vehículo específico.');
  set('count',obs.length);set('missingCount',obs.filter(p=>p.value===null).length);set('stat3Label','EQUILIBRIO FINAL');set('stat3',fmt(event.finalEquilibriumK,1)+' K');
  set('chartTitle','Temperatura vs. tiempo');set('axisUnit','K · segundos');set('evidenceTitle','Comparación de dos hipótesis');
  graph(obs,{compare:normal.data,labels:heat>0?[[event.params.faultSeconds,event.params.seconds]]:[]});legend([['Temperatura calculada','#79bdff'],['Modelo sin cambio','#668dbd'],['Aporte térmico definido','#ffc477']]);
  active={points:obs,labels:[],model:event.data,normal:normal.data,params:event.params,jump:heat>0?nearestSample(obs,event.params.faultSeconds):-1};
  textResult(tiles([['RMSE sin cambio (K)',fmt(rank.normalRMSE,4)],['RMSE con calor añadido (K)',fmt(rank.eventRMSE,4)],['Diferencia final RK4 (K)',convergence.toExponential(2)]]),node('p',rank.conclusion==='Insufficient evidence'?'Datos insuficientes.':rank.conclusion==='Indistinguishable under this experiment'?'Hipótesis indistinguibles en este ensayo.':rank.conclusion==='Normal model fits better'?'El modelo sin cambio se ajusta mejor.':'El modelo con aporte adicional se ajusta mejor.'),node('p','C·dT/dt = P − εσA(T⁴ − Tfondo⁴). Integración RK4 de 5 s. Los datos se generan con el mismo modelo; esto NO prueba que una causa real sea identificable. Los parámetros del cuerpo y el aporte se registran en el reporte. A=0.025 m², P inicial=4 W, fondo=3 K, cambio a 2400 s.'));
  report={mode,model:event.params,observations:obs,comparison:rank,numericalCheck:{dt:5,referenceDt:2.5,finalTemperatureDifferenceK:convergence,warning:'Numerical convergence check only, not physical accuracy.'},limitations:'Synthetic experiment; same-model comparison, not spacecraft validation.'};
 }else if(mode==='sensor'){
  const scenario=$('scenario').value,magnitude=Number($('magnitude').value),noise=Number($('noise').value),experiment=sensorLab({scenario,magnitude,noise});
  $('magnitude').disabled=scenario==='nominal'||scenario==='dropout';set('magnitudeText',magnitude.toFixed(1));set('noiseText',noise.toFixed(1));
  const explanations={offset:'La lectura adquiere un desplazamiento constante durante el intervalo definido.',drift:'La lectura se aleja progresivamente de la referencia durante el intervalo definido.',dropout:'No hay mediciones durante el intervalo definido. La ausencia de datos no demuestra un cambio físico.',nominal:'La señal contiene variación normal y ruido, sin un error adicional definido.'};set('scenarioDescription',explanations[scenario]);
  const obs=mask(experiment.data,pct),r=analyze(obs.map(p=>p.value),{baseline:experiment.reference,threshold}),metrics=evaluate(r.points,experiment.labels,threshold);
  const marked=scenario!=='nominal'&&(scenario==='dropout'||magnitude>0)?[[experiment.params.start,experiment.params.end]]:[];
  set('caseTitle','Medición sintética');set('caseBadge','SIMULACIÓN EDUCATIVA');set('caseDescription','Modelo estadístico de una señal ficticia. No representa sensores ni fallos de una misión real.');
  set('count',obs.length);set('missingCount',r.missing);set('stat3Label','INTERVALOS DETECTADOS');set('stat3',r.usable?r.intervals.length:'—');set('chartTitle','Señal medida y referencia ideal');set('axisUnit','UNIDAD ARBITRARIA · índice');set('evidenceTitle','Compara la simulación con la detección');
  set('status',r.usable?'El error fue definido en el ejercicio; las alertas se calculan de forma independiente.':'Referencia insuficiente o dispersión cero: no se emite detección.');
  graph(obs,{compare:experiment.ideal,labels:marked,detections:r.intervals});legend([['Medición sintética','#79bdff'],['Referencia ideal','#668dbd'],['Intervalo definido','#ffc477'],['Inicio de detección','#ff8e98']]);
  active={points:obs,labels:experiment.labels,z:r.points,threshold,params:experiment.params,jump:marked.length?nearestSample(obs,experiment.params.start):-1};
  textResult(tiles([['Precisión por muestra',metrics?.precision!=null?fmt(metrics.precision*100,1)+'%':'—'],['Sensibilidad por muestra',metrics?.recall!=null?fmt(metrics.recall*100,1)+'%':'—'],['Datos faltantes',String(r.missing)]]),node('p','Semilla fija y referencia sintética separada. Las métricas solo se calculan si existe un error de lectura etiquetado; no son validación independiente ni miden la seguridad de equipos reales.'));
  const thresholdReview=renderMethodReview(metrics,r.points,experiment.labels,threshold);
  report={mode,model:experiment.params,observations:obs,idealReference:experiment.ideal,labels:experiment.labels,analysis:r,metrics,thresholdReview,missingPercentage:pct,limitations:'Synthetic scalar measurement exercise, not a physical spacecraft sensor or validated fault model.'};
 }else{
  const real=mode==='real',source=real?dataset:imported;
  set('caseTitle',real?'SMAP · canal P-1':'Telemetría propia');set('caseBadge',real?'DATOS REALES ANONIMIZADOS':'ARCHIVO LOCAL');
  set('caseDescription',real?'SMAP estudia la humedad del suelo terrestre. Aquí exploramos un registro real y anonimizado de un canal de potencia de la misión, sin unidades originales ni hora conocida. No puede vincularse al incidente del radar.':'Importa registros de dos columnas para un análisis exploratorio sin subirlos a un servidor.');
  if(real)links([['Dataset original · Telemanom','https://github.com/khundman/telemanom'],['Publicación científica · 2018','https://arxiv.org/abs/1802.04431'],['Copia de datos utilizada','https://huggingface.co/datasets/appleparan/telemanom'],['Observatorio SMAP · JPL','https://smap.jpl.nasa.gov/observatory/specifications/']]);
  set('stat3Label','INTERVALOS DETECTADOS');set('chartTitle',real?'P-1 · ventana de muestras 1800–2599':'Valores importados');set('axisUnit',real?'NORMALIZADO · índice':'UNIDAD NO ESPECIFICADA');set('evidenceTitle','Evidencia, no causalidad');
  if(!source){set('count','—');set('missingCount','—');set('stat3','—');set('status',real?'No se pudo cargar la muestra. Verifica el servidor local.':'Selecciona un CSV con encabezado sample,value.');$('legend').replaceChildren();refreshViewer();return;}
  const observed=mask(source.points,pct),r=analyze(observed.map(p=>p.value),{baseline:real?source.training:undefined,threshold});
  const labels=real?source.labels:[],base=source.points[0].sample,relative=labels.map(([a,b])=>[a-base,b-base]),metrics=evaluate(r.points,relative,threshold);
  set('count',observed.length);set('missingCount',r.missing);set('stat3',r.usable?r.intervals.length:'—');
  set('status',!expert?(r.usable?'Explora los valores observados y compara las alertas con la referencia publicada.':'No hay suficientes datos de referencia para evaluar la señal.'):r.usable?t('Umbral |z robusta| ≥ ')+threshold+t(' · intervalos contiguos. ')+(real?t('Detector basal experimental, no fiable para decisiones.'):''):'Referencia insuficiente o dispersión cero: no se emite detección.');
  graph(observed,{baseline:r.center,thresholds:r.usable?[r.center-threshold*r.scale,r.center+threshold*r.scale]:[],labels,detections:r.intervals});
  legend([['Valor observado','#79bdff'],['Etiqueta publicada / umbral','#ffc477'],['Inicio de detección','#ff8e98'],['Muestra seleccionada','#a9bdde']]);
  active={points:observed,labels,z:r.points,threshold,jump:real&&labels.length?nearestSample(observed,labels[0][0]):r.intervals[0]?.start??-1};
  const rows=[['Mediana de referencia',fmt(r.center,4)],['MAD × 1.4826',fmt(r.scale,4)],['Muestras de referencia',String(r.baselineCount)]];
  if(metrics)rows.push(['Precisión por muestra',metrics.precision===null?'No definida':fmt(metrics.precision*100,1)+'%'],['Sensibilidad por muestra',metrics.recall===null?'No definida':fmt(metrics.recall*100,1)+'%'],['Muestras sin evaluación',String(metrics.unknown)]);
  const list=node('div',undefined,'intervals');for(const a of r.intervals){const b=node('button',observed[a.start].sample+' → '+observed[a.end].sample+' · |z| '+fmt(a.peak,2));b.type='button';b.addEventListener('click',()=>{stopPlayback();selectSample(a.start);$('investigation').scrollIntoView({block:'start'});});list.append(b);}
  textResult(tiles(rows),list,node('p',real?'El recorte contiene la primera anomalía etiquetada (2149–2349). No es una evaluación independiente del detector ni prueba una causa; sus métricas pueden ser bajas. El modelo es un detector simple de referencia.':'Sin etiquetas externas ni un modelo físico no podemos identificar la causa del cambio.'));
  const thresholdReview=renderMethodReview(metrics,r.points,relative,threshold);
  report={mode,source:real?{mission:source.mission,channel:source.channel,sourceURL:source.sourceURL,mirrorURL:source.mirrorURL,retrievedAt:source.retrievedAt,warning:source.warning}: {name:source.name},threshold,missingPercentage:pct,observations:observed,labels,analysis:r,metrics,thresholdReview};
 }
 $('export').disabled=false;$('exportCsv').disabled=false;refreshViewer();
}
const narrowNav=window.matchMedia('(max-width: 1180px)');
function setMobileNavigation(open){const show=open&&narrowNav.matches;$('mainNav').classList.toggle('mobile-open',show);$('menuToggle').setAttribute('aria-expanded',String(show));}
function setProfileMenu(open){$('profileDropdown').hidden=!open;$('profileToggle').setAttribute('aria-expanded',String(open));}
function closeNavigation(){$('scienceLabs').open=false;setMobileNavigation(false);setProfileMenu(false);}
function updateHeaderLanguage(){
 const en=getLanguage()==='en',profile=en?'Profile':'Perfil';
 $('navExplore').textContent=en?'Discover':'Conoce';$('profileToggle').setAttribute('aria-label',profile);$('profileToggle').title=profile;
 $('profileTitle').textContent=profile;$('profileGuest').textContent=en?'Guest mode':'Modo invitado';
 $('profileExplanation').textContent=en?'Accounts are not available yet. Your notes and progress are stored in this browser.':'Aún no hay cuentas. Tus notas y progreso se guardan en este navegador.';
}
$('profileToggle').addEventListener('click',()=>{const open=$('profileDropdown').hidden;closeNavigation();$('settingsDropdown').hidden=true;$('settingsToggle').setAttribute('aria-expanded','false');setProfileMenu(open);if(open)$('profileNotebook').focus();});
function updateNavSelection(){
 const lab=['real','simulation','sensor','import'].includes(mode),inScience=mode==='science'||lab;
 const mainScience=document.querySelector('#mainNav [data-mode="science"]');
 mainScience.classList.toggle('active',inScience);mainScience.setAttribute('aria-pressed',String(inScience));if(inScience)mainScience.setAttribute('aria-current','page');else mainScience.removeAttribute('aria-current');
 $('scienceNavigation').hidden=!inScience;$('scienceLessonsNav').setAttribute('aria-pressed',String(mode==='science'));
 $('scienceLabs').classList.toggle('active',lab);
 for(const b of $('scienceLabs').querySelectorAll('[data-launch-mode]'))b.setAttribute('aria-pressed',String(b.dataset.launchMode===mode));
}
$('menuToggle').addEventListener('click',()=>{const next=$('menuToggle').getAttribute('aria-expanded')!=='true';if(next){setProfileMenu(false);$('settingsDropdown').hidden=true;$('settingsToggle').setAttribute('aria-expanded','false');setMobileNavigation(true);}else closeNavigation();});
narrowNav.addEventListener('change',closeNavigation);
document.addEventListener('click',e=>{if(!e.target.closest('.profile-menu'))setProfileMenu(false);if(!e.target.closest('#scienceLabs'))$('scienceLabs').open=false;if(!e.target.closest('#mainNav,#menuToggle'))setMobileNavigation(false);});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('profileDropdown').hidden){setProfileMenu(false);$('profileToggle').focus();}else if($('scienceLabs').open){$('scienceLabs').open=false;$('scienceLabs').querySelector('summary').focus();}else if($('menuToggle').getAttribute('aria-expanded')==='true'){closeNavigation();$('menuToggle').focus();}});
$('settingsToggle').addEventListener('click',closeNavigation);
function normalRouteClick(e){return e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey;}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',e=>{if(!normalRouteClick(e))return;e.preventDefault();launchMode(b.dataset.mode);}));
document.addEventListener('click',e=>{const link=e.target.closest('[data-search-route]');if(!link||!normalRouteClick(e))return;e.preventDefault();const id=link.dataset.searchRoute;if(searchRoutes[id])launchMode(routeMode(id),id);});
window.addEventListener('popstate',()=>{if(location.protocol==='file:')return;restoringRoute=true;const id=routeFromPath();if(id==='missions')missionView='catalog';changeMode(routeMode(id),id);window.scrollTo(0,0);restoringRoute=false;});
document.querySelectorAll('[data-launch-mode]').forEach(b=>b.addEventListener('click',()=>{
 if(b.id==='scienceLessonsNav'){
  closeNavigation();changeMode('science');const heading=$('scienceIntroTitle');heading.tabIndex=-1;heading.focus({preventScroll:true});$('studyPlan').scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 }else launchMode(b.dataset.launchMode);
}));
document.querySelector('.brand').addEventListener('click',e=>{if(!normalRouteClick(e))return;e.preventDefault();launchMode('home');});
function openNotebook(){closeNavigation();$('notebook').hidden=false;$('notebook').scrollIntoView({block:'start',behavior:'smooth'});$('noteInput').focus({preventScroll:true});}
$('homeOpenNotebook').addEventListener('click',openNotebook);$('profileNotebook').addEventListener('click',openNotebook);
// Global search stays entirely local and reuses the documentary archive filters.
const globalSearchSections=[
 ['home','Inicio','Centro de exploración','home dashboard inicio tahoe'],
 ['anatomy','Conoce','Tecnología aeroespacial','satellite satellites satélites cohetes rockets robots componentes partes orbita orbit aprender conoce discover explorar explore'],
 ['science','Estudios','Plan de estudio','estudios studies plan de estudio study plan carrera asignaturas ciencias ciencia science matematicas matemáticas physics fisica física quimica química calculus cálculo calculo temas fundamentos'],
 ['valley','Chihuahua Aerospace Valley','Industria aeroespacial local','chihuahua aerospace valley empresas industria aviación mexico méxico local manufacturing'],
 ['missions','Misiones reales','Archivo de misiones','missions archive misiones historias fallas incidentes empresas'],
 ['real','Telemetría SMAP','Datos reales de NASA/JPL','telemetry datos real smap nasa jpl'],
 ['simulation','Laboratorio térmico','Simulación de temperatura','thermal heat calor temperatura simulation'],
 ['sensor','Laboratorio de señales','Errores de medición','signal sensor señales mediciones noise'],
 ['import','Importar CSV','Investiga tus propios datos','import export csv file datos archivo'],
 ['compare','Mesa de investigación','Compara expedientes','research comparison comparar guardados favoritos'],
 ['notebook','Cuaderno','Observaciones personales','notebook notes notas observaciones']
];
function openFilteredArchive(query,companies=false){
 missionId='smap';missionStep=0;archiveGroup='all';archivePage=0;$('missionSearch').value=query;$('archiveOutcome').value='all';$('savedOnly').checked=false;$('archiveSort').value='recent';companyRegion='all';showMissionCatalog(companies==='international'?'international':companies?'companies':'cases');
}
function appendSearchGroup(title,items){
 if(!items.length)return;const group=node('section',undefined,'search-result-group');group.append(node('h3',title));for(const item of items){const button=node('button',undefined,'search-result');button.type='button';button.append(node('strong',item.title),node('small',item.detail));button.addEventListener('click',()=>{$('globalSearchDialog').close();item.open();});group.append(button);}$('globalSearchResults').append(group);
}
function renderGlobalSearch(){
 const query=$('globalSearchInput').value.trim(),normalized=normalizeArchiveText(query),tokens=normalized.split(/\s+/).filter(Boolean);
 $('globalSearchResults').replaceChildren();
 const sections=globalSearchSections.filter(([,title,detail,aliases])=>{const hay=normalizeArchiveText([title,detail,t(title),t(detail),aliases].join(' '));return tokens.every(word=>hay.includes(word));}).map(([id,title,detail])=>({title,detail,open:()=>id==='notebook'?openNotebook():launchMode(id)}));
 appendSearchGroup('Secciones',sections);
 if(!tokens.length){set('globalSearchStatus','Escribe el nombre de una misión, empresa o tema.');return;}
 const results=searchArchive({query}),scienceResults=findScienceLessons(query),studyResults=findStudySubjects(query),valleyResults=findValleyCompanies(query),jobResults=findValleyJobs(query),exploreResults=findExploreItems(query);
 appendSearchGroup('Misiones reales',results.cases.slice(0,6).map(c=>({title:c.name,detail:c.agency+' · '+c.incidentDate,open:()=>openArchiveCase(c.id)})));
 appendSearchGroup('Empresas y operadores',results.companies.slice(0,4).map(c=>({title:c.name,detail:localize(c.location),open:()=>openFilteredArchive(c.name,c.region?'international':true)})));
 appendSearchGroup('Chihuahua Aerospace Valley',valleyResults.slice(0,6).map(c=>({title:c.name,detail:localize(c.category),open:()=>openValleyCompany(c.id)})));
 appendSearchGroup(getLanguage()==='en'?'Valley career opportunities':'Ofertas laborales de Valley',jobResults.slice(0,5).map(j=>({title:localize(j.title),detail:j.company,open:()=>openValleyJob(j.id)})));
 appendSearchGroup(getLanguage()==='en'?'Explore technology':'Explorar tecnología',exploreResults.slice(0,6).map(c=>({title:localize(c.name),detail:c.agency,open:()=>openExploreItem(c.id)})));
 appendSearchGroup(getLanguage()==='en'?'Study plan':'Plan de estudio',studyResults.slice(0,6).map(v=>({title:localize(v.title),detail:localize(studyBranches.find(b=>b.id===v.branch).title),open:()=>openStudySubject(v.id)})));
 appendSearchGroup(getLanguage()==='en'?'Downloadable lessons':'Lecciones descargables',scienceResults.slice(0,5).map(l=>({title:localize(l.title),detail:localize(scienceSubjects.find(s=>s.id===l.subject)?.title)+' · '+t(l.level==='basic'?'Básico':'Avanzado'),open:()=>openScienceLesson(l.id)})));
 if(results.cases.length>6||results.companies.length>4)appendSearchGroup('Más resultados',[{title:'Ver todo en el archivo',detail:getLanguage()==='en'?'Open the complete archive':'Consulta el archivo completo',open:()=>openFilteredArchive(query)}]);
 set('globalSearchStatus',sections.length||results.cases.length||results.companies.length||scienceResults.length||studyResults.length||valleyResults.length||jobResults.length||exploreResults.length?'Selecciona un resultado para abrirlo.':'No se encontraron resultados. Prueba otro término.');
}
function openGlobalSearch(){closeNavigation();$('settingsDropdown').hidden=true;$('settingsToggle').setAttribute('aria-expanded','false');$('globalSearchInput').value='';renderGlobalSearch();$('globalSearchDialog').showModal();$('globalSearchInput').focus();}
$('globalSearchTrigger').addEventListener('click',openGlobalSearch);
$('closeGlobalSearch').addEventListener('click',()=>$('globalSearchDialog').close());
$('globalSearchInput').addEventListener('input',renderGlobalSearch);
$('globalSearchInput').addEventListener('keydown',e=>{if(e.key==='Enter'){const first=$('globalSearchResults').querySelector('.search-result');if(first){e.preventDefault();first.click();}}});
$('globalSearchDialog').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();$('globalSearchDialog').close();}});
$('globalSearchDialog').addEventListener('click',e=>{if(e.target===$('globalSearchDialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});

// Decorative globe using the actual NASA/Suomi NPP VIIRS Blue Marble 2015 map.
// This is a visual illustration, not live telemetry, an orbital model or current lighting.
function initEarthHero(){
 const hero=$('homeHero'),canvas=$('earthCanvas'),globe=canvas?.parentElement;
 if(!hero||!canvas||!globe)return;
 let gl,ready=false,frame=0,last=0,lastDraw=0,angle=-1.6,visible=true,program,buffer,texture,angleLoc,position;
 const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
 const image=new Image();
 const stop=()=>{if(frame){cancelAnimationFrame(frame);frame=0;}last=lastDraw=0;};
 const permitted=()=>ready&&visible&&!document.hidden&&!hero.hidden&&!preference.matches;
 const resize=()=>{const n=Math.max(256,Math.min(900,Math.round(globe.clientWidth*Math.min(devicePixelRatio||1,1.4))));if(canvas.width!==n||canvas.height!==n){canvas.width=canvas.height=n;}};
 function paint(){if(!ready)return;resize();gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);gl.uniform1f(angleLoc,angle);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
 function animate(now){frame=0;if(!permitted()){last=lastDraw=0;return;}if(last===0)last=now;angle=(angle+Math.min(now-last,100)*Math.PI*2/110000)%(Math.PI*2);last=now;if(now-lastDraw>=28){paint();lastDraw=now;}frame=requestAnimationFrame(animate);}
 function sync(){if(permitted()){if(!frame)frame=requestAnimationFrame(animate);}else stop();}
 function fallback(){ready=false;stop();globe.removeAttribute('data-ready');hero.classList.add('earth-motion-unavailable');}
 const vertex='attribute vec2 a_position; varying vec2 v_point; void main(){v_point=a_position;gl_Position=vec4(a_position,0.,1.);}';
 const fragment=`precision highp float;
 varying vec2 v_point;
 uniform sampler2D earthMap;
 uniform float yaw;
 const float PI=3.141592653589793;
 void main(){
   vec2 p=v_point;
   float r=length(p);
   if(r>=1.0){gl_FragColor=vec4(0.0);return;}
   float z=sqrt(max(0.0,1.0-dot(p,p)));
   float tilt=0.15, pitch=-0.27;
   vec2 q=vec2(p.x*cos(tilt)+p.y*sin(tilt),-p.x*sin(tilt)+p.y*cos(tilt));
   float lat=asin(clamp(q.y*cos(pitch)+z*sin(pitch),-1.0,1.0));
   float zz=z*cos(pitch)-q.y*sin(pitch);
   float lon=atan(q.x,zz)+yaw;
   vec2 uv=vec2(fract(lon/(2.0*PI)+0.5),0.5-lat/PI);
   vec3 day=texture2D(earthMap,uv).rgb;
   vec3 normal=vec3(p,z);
   vec3 sun=normalize(vec3(-0.87,0.36,0.48));
   float ndl=dot(normal,sun);
   float lit=smoothstep(-0.065,0.125,ndl);
   float shade=0.025+0.95*pow(max(0.,ndl),0.58)*lit;
   float limb=pow(1.0-z,2.7)*clamp((ndl+0.15)/0.6,0.0,1.0);
   vec3 atmosphere=vec3(0.04,0.13,0.31)*limb;
   float alpha=1.0-smoothstep(0.996,1.0,r);
   gl_FragColor=vec4(clamp(day*shade+atmosphere,0.,1.),alpha);
 }`;
 function prepare(){
  try{
   gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'});
   if(!gl)throw Error('WebGL unavailable');
   function compile(kind,src){const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader;}
   const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
   program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   position=gl.getAttribLocation(program,'a_position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
   texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.uniform1i(gl.getUniformLocation(program,'earthMap'),0);angleLoc=gl.getUniformLocation(program,'yaw');
   ready=true;paint();globe.dataset.ready='true';hero.classList.remove('earth-motion-unavailable');sync();
  }catch{fallback();}
 }
 image.onload=prepare;image.onerror=fallback;image.src=canvas.dataset.texture;
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback();});
 canvas.addEventListener('webglcontextrestored',()=>{if(image.complete&&image.naturalWidth)prepare();});
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:0.02}).observe(hero);
 new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['class','hidden']});
 document.addEventListener('visibilitychange',sync);
 preference.addEventListener('change',sync);
 window.addEventListener('resize',()=>{if(ready&&!hero.hidden)paint();});
}
initEarthHero();

// Earth motion follows the device’s reduced-motion preference.
for(const id of ['threshold','heat','missing','capacity','emissivity','scenario','magnitude','noise'])$(id).addEventListener('input',()=>{stopPlayback();render();});
$('csv').addEventListener('change',async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>5*1024*1024)throw new Error('Archivo demasiado grande (5 MB).');imported={points:parseCsv(await file.text()),name:file.name};selected=-1;stopPlayback();render();}catch(err){imported=null;render();set('status',err.message);}});
$('exportMission').addEventListener('click',()=>{if(mode==='missions'&&report)downloadObject({...report,visualization:'Illustrative; does not indicate actual position, attitude, or fault location.'},'tahoe-expediente-'+missionId+'.json');});
$('export').addEventListener('click',()=>{if(!report)return;const blob=new Blob([JSON.stringify({...report,selectedSample:active?.points[selected]??null,visualization:'Illustrative; does not indicate actual position, attitude, or fault location.'},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download='tahoe-analysis-'+mode+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);});

$('exportCsv').addEventListener('click',()=>{if(!active?.points.length)return;const content='sample,value\n'+active.points.map(p=>p.sample+','+(Number.isFinite(p.value)?p.value:'')).join('\n'),blob=new Blob([content],{type:'text/csv'}),url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download='tahoe-'+mode+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);});
let notes=[];let notesPersistent=true;
try{const saved=JSON.parse(localStorage.getItem('tahoe-notes-v04')||'[]');if(Array.isArray(saved))notes=saved.filter(n=>n&&typeof n.text==='string'&&typeof n.date==='string'&&typeof n.context==='string').slice(0,100);}catch{notesPersistent=false;}
function downloadObject(data,filename){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
function storeNotes(){try{localStorage.setItem('tahoe-notes-v04',JSON.stringify(notes));notesPersistent=true;}catch{notesPersistent=false;}}
function renderNotes(){
 set('noteCount',String(notes.length));set('homeNoteCount',notes.length);$('downloadNotes').disabled=!notes.length;
 $('noteList').replaceChildren(...notes.map((n,i)=>{const d=node('div',undefined,'note-entry'),body=node('div'),remove=node('button','Eliminar','button');const paragraph=node('p');paragraph.textContent=n.text;body.append(node('small',n.date+' · '+n.context),paragraph);remove.type='button';remove.addEventListener('click',()=>{notes.splice(i,1);storeNotes();renderNotes();set('noteStatus',notesPersistent?'Observación eliminada.':'Cambios disponibles solo en esta sesión.');});d.append(body,remove);return d;}));
}
$('saveNote').addEventListener('click',()=>{const content=$('noteInput').value.trim();if(!content){set('noteStatus','Escribe una nota antes de guardar.');return;}if(notes.length>=100){set('noteStatus','Límite de 100 notas. Exporta el cuaderno antes de liberar espacio.');return;}
 const mission=mode==='missions'?currentMission():null;
 const cmp=mode==='compare'?researchDesk.comparison():null;const context=cmp?cmp.cases.map(c=>c.name).join(' / '):mission?mission.name+' · '+mission.events[missionStep].date:mode==='missions'?'Archive (no selection)':mode==='anatomy'?'Anatomy':mode==='home'?'Tahoe dashboard':mode==='real'?'SMAP P-1':mode==='simulation'?'Thermal model':mode==='sensor'?'Synthetic measurement':'Local CSV';
 const snapshot=cmp?{mode:'documentary-comparison',cases:cmp.cases.map(c=>({id:c.id,name:c.name,sources:c.sources}))}:mission?{mission:mission.id,event:mission.events[missionStep],sources:mission.sources}:mode==='anatomy'?{component:document.querySelector('.part-button[aria-pressed=true]')?.dataset.part}:report?{mode,model:report.model??null,threshold:report.threshold??active?.threshold??null,selectedSample:active?.points[selected]??null,source:mode==='real'?report.source:null,metrics:report.metrics??null}:null;
 notes.unshift({date:new Date().toISOString(),context,text:content,snapshot});storeNotes();$('noteInput').value='';renderNotes();set('noteStatus',notesPersistent?'Observación guardada.':'Guardada solo en esta sesión; exporta para conservarla.');});
$('downloadNotes').addEventListener('click',()=>downloadObject({version:'0.7',notes,warning:'User notes and educational research context; not verified operational findings.'},'tahoe-notebook.json'));
function stopPlayback(){if(playing!==null){clearInterval(playing);playing=null;}set('play','▶ Reproducir');$('play').setAttribute('aria-label',t('Reproducir datos'));}
function refreshViewer(){
 const real=mode==='real',sim=mode==='simulation',sensor=mode==='sensor';
 set('viewerTitle',real?'SMAP / Observatorio':sim?'Cuerpo térmico / Modelo':sensor?'Medición / Experimento':'Archivo / Señal');
 set('viewNotice',real?'MODELO ESQUEMÁTICO':(sim||sensor)?'MODELO SINTÉTICO':'SIN GEOMETRÍA');set('sceneType',real?'NASA · SMAP':sim?'TAHOE · THERMAL LAB':sensor?'TAHOE · SIGNAL LAB':'CSV · SEÑAL LOCAL');
 $('spacecraft').setAttribute('aria-label',t(real?'Dibujo tridimensional esquemático del observatorio SMAP, con anillo de estado no localizado':sim?'Dibujo conceptual de cuerpo térmico con temperatura calculada':'Representación abstracta de una señal sin modelo de vehículo'));
 set('viewerDisclaimer',real?'Geometría original ilustrativa inspirada en el observatorio SMAP de JPL. El anillo representa el estado de la muestra, no una ubicación de fallo, posición o actitud reales.':sim?'El color representa de forma ilustrativa la temperatura calculada por el propio modelo. No es una imagen térmica ni una simulación de una misión real.':sensor?'La señal es una representación sintética de medición. No muestra un fallo físico ni una ubicación.':'Sin datos geométricos: esta representación abstracta no corresponde a un satélite ni a un componente.');
 for(const id of ['rotateLeft','rotateRight','resetView'])$(id).hidden=mode==='import'||sensor;
 const count=active?.points.length??0;
 for(const id of ['beforeEvent','duringEvent','afterEvent'])$(id).disabled=!count;for(const id of ['play','timeline'])$(id).disabled=count===0;
 $('timeline').max=String(Math.max(0,count-1));$('jumpEvent').disabled=!count||active.jump<0;
 set('jumpEvent',sim?'Ir al cambio térmico':real?'Ir a etiqueta publicada':sensor?'Ir al intervalo definido':'Ir a la primera alerta');
 if(!count){selected=-1;selectSample(-1);return;}
 if(selected<0)selected=0;
 selectSample(Math.min(count-1,selected));
}
function selectSample(i){
 const ctx=active,real=mode==='real',sim=mode==='simulation',sensor=mode==='sensor';
 selected=ctx?.points.length?Math.max(0,Math.min(ctx.points.length-1,Math.round(i))):-1;
 const p=ctx?.points[selected],model=sim?ctx?.model[selected]?.value:null,normal=sim?ctx?.normal[selected]?.value:null,z=ctx?.z?.[selected]?.z??null;
 const state=sampleState({mode,point:p,labels:ctx?.labels,z,threshold:ctx?.threshold,model,normal,params:ctx?.params});
 $('sampleStatus').dataset.state=state.kind;set('sampleStatus',state.title);set('sampleHeading',sim?'Temperatura calculada':'Valor observado');set('sampleValue',fmt(p?.value??null,sim?2:4));set('sampleUnit',sim?'K · kelvin':real?'valor normalizado · sin unidad':sensor?'unidad arbitraria':'unidad no especificada');
 set('sampleIndexLabel',sim?'Tiempo simulado (s)':'Índice de muestra');set('sampleIndex',p?String(p.sample):'—');set('scoreLabel',sim?'Diferencia vs. modelo base (K)':'Desviación robusta');set('sampleScore',sim?fmt(state.delta,3):fmt(z,2));set('detectorLabel',sim?'Modelo':'Detector');set('sampleDetector',state.detection);set('referenceLabel',sim||sensor?'Escenario':'Etiqueta publicada');set('sampleReference',state.reference);set('sampleExplanation',state.explanation);
 if(!expert&&real&&p&&Number.isFinite(p.value)){
  set('sampleExplanation',state.reference==='Sí'?(state.detection==='Alerta'?'El registro publicado marca una anomalía y el detector también genera una alerta. No sabemos qué parte falló.':'El registro publicado marca una anomalía, pero nuestro detector no la reconoce. Un detector puede pasar por alto un evento; no sabemos qué pieza falló.'):(state.detection==='Alerta'?'El detector advierte un valor inusual, pero no hay una etiqueta publicada en esta muestra. Una alerta no confirma un fallo.':state.explanation));
 }
 $('timeline').value=String(Math.max(0,selected));set('timelinePosition',p?(sim?p.sample+' s':String(p.sample)):'—');
 if(cursor&&chartProjection&&p){const x=chartProjection.x(p.sample);cursor.line.setAttribute('x1',x);cursor.line.setAttribute('x2',x);cursor.line.setAttribute('opacity',1);cursor.dot.setAttribute('cx',x);cursor.dot.setAttribute('fill',observableColors[state.kind]);cursor.dot.setAttribute('opacity',Number.isFinite(p.value)?1:0);if(Number.isFinite(p.value))cursor.dot.setAttribute('cy',chartProjection.y(p.value));}
 viewer.update({mode,state,model});
}
$('timeline').addEventListener('input',()=>{stopPlayback();selectSample(Number($('timeline').value));});
$('jumpEvent').addEventListener('click',()=>{stopPlayback();if(active?.jump>=0)selectSample(active.jump);});
$('play').addEventListener('click',()=>{if(playing!==null){stopPlayback();return;}if(!active?.points.length)return;if(selected>=active.points.length-1)selectSample(0);set('play','Ⅱ Pausar');$('play').setAttribute('aria-label',t('Pausar reproducción'));playing=setInterval(()=>{const step=Math.max(1,Math.ceil(active.points.length/160));const next=Math.min(active.points.length-1,selected+step);selectSample(next);if(next===active.points.length-1)stopPlayback();},125);});
$('chart').addEventListener('pointerdown',e=>{if(!active?.points.length||!chartProjection)return;const matrix=$('chart').getScreenCTM();if(!matrix)return;const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());const q=chartProjection;const sample=q.minX+(pt.x-q.L)/(q.W-q.L-q.R)*(q.maxX-q.minX);stopPlayback();selectSample(nearestSample(active.points,sample));});
$('rotateLeft').addEventListener('click',()=>viewer.rotate(-.25));$('rotateRight').addEventListener('click',()=>viewer.rotate(.25));$('resetView').addEventListener('click',()=>viewer.reset());

setupLanguage();restoringRoute=true;changeMode(routeMode(currentSearchRoute),currentSearchRoute);restoringRoute=false;document.body.classList.add('route-ready');$('searchLanding')?.remove();renderNotes();
try{const resp=await fetch('./smap-p1.json');if(!resp.ok)throw Error('dataset');dataset=await resp.json();if(dataset.points.length!==800||dataset.training.length!==300)throw Error('sample length');}catch(e){console.error(e)}render();
