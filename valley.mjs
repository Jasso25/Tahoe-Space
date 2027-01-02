import {getLanguage,localize} from './i18n.mjs';
import {valleyCompanies,valleyCategories,valleyStatuses,valleyRegionalSources} from './valley-data.mjs';
import {companyLogos} from './company-logos.mjs';
import {archiveCases,normalizeArchiveText} from './archive.mjs';
import {createValleyJobs} from './valley-jobs.mjs';

const vt=(es,en)=>getLanguage()==='en'?en:es;
const vel=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
const vbtn=(txt,cls,fn)=>{const b=vel('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b;};
const vlink=(src)=>{const a=vel('a',src.label+' →','valley-source');a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';return a;};
export function findValleyCompanies(query='',category='all',state='all'){
 const tokens=normalizeArchiveText(query).split(/\s+/).filter(Boolean);
 return valleyCompanies.filter(c=>(category==='all'||c.key===category)&&(state==='all'||c.state===state)&&tokens.every(word=>normalizeArchiveText([c.name,...c.aliases,c.category.es,c.category.en,c.status.es,c.status.en,c.program.es,c.program.en,c.activity.es,c.activity.en].join(' ')).includes(word)));
}
function valleyIdentity(c){
 const box=vel('span',undefined,'valley-mark'),mark=companyLogos[c.logo];
 const fallback=()=>{box.classList.remove('has-mark');box.replaceChildren(vel('span',c.name.split(/[ /]+/).slice(0,2).map(v=>v[0]).join(''),'valley-monogram'));box.title=vt('Identificador editorial, no logotipo oficial','Editorial identifier, not an official logo');};
 if(!mark){fallback();return box;}
 box.classList.add('has-mark');const im=vel('img');im.src=mark.image;im.alt='';im.decoding='async';
 box.title=vt('Marca corporativa de referencia','Reference corporate mark')+' · '+c.logo;
 im.addEventListener('error',fallback,{once:true});box.append(im);return box;
}
export function createValleyWorkspace(root,{openMission}={}){
 let category='all',state='all',query='',selected=null;
 const header=vel('header',undefined,'valley-intro'),intro=vel('div'),heading=vel('h2'),lead=vel('p'),landmark=vel('figure',undefined,'valley-landmark'),landmarkPhoto=vel('img'),landmarkCaption=vel('figcaption'),scope=vel('details',undefined,'valley-scope'),scopeTitle=vel('summary'),scopeBody=vel('div'),sourceList=vel('div',undefined,'valley-source-list');
 intro.append(vel('span','TAHOE / CHIHUAHUA, MX','valley-kicker'),heading,lead);
 landmarkPhoto.src='./valley-media/chihuahua-aerospace-map.webp';landmarkPhoto.width=1536;landmarkPhoto.height=1024;landmarkPhoto.loading='lazy';landmarkPhoto.decoding='async';
 const mapDialog=vel('dialog',undefined,'valley-map-dialog'),mapHead=vel('div',undefined,'valley-map-heading'),mapTitle=vel('h3'),mapClose=vbtn('×','valley-map-close',()=>mapDialog.close()),mapViewport=vel('div',undefined,'valley-map-viewport'),mapPreview=vel('img'),mapNote=vel('p',undefined,'valley-map-note');
 mapTitle.id='valleyMapTitle';mapDialog.setAttribute('aria-labelledby',mapTitle.id);mapHead.append(mapTitle,mapClose);mapPreview.src=landmarkPhoto.src;mapPreview.width=1536;mapPreview.height=1024;mapPreview.loading='lazy';mapViewport.append(mapPreview);mapDialog.append(mapHead,mapViewport,mapNote);
 const mapOpen=vbtn('','valley-map-open',()=>{mapDialog.showModal();mapClose.focus();});mapOpen.setAttribute('aria-haspopup','dialog');mapOpen.append(landmarkPhoto);
 mapDialog.addEventListener('close',()=>mapOpen.focus({preventScroll:true}));
 landmark.append(mapOpen,landmarkCaption);header.append(intro,landmark);scope.append(scopeTitle,scopeBody,sourceList);
 const controls=vel('div',undefined,'valley-toolbar'),searchWrap=vel('label',undefined,'valley-search'),searchLabel=vel('span'),search=vel('input'),reset=vbtn('×','valley-clear',()=>{query='';search.value='';renderList();search.focus();}),filters=vel('div',undefined,'valley-filters'),categoryLabel=vel('label'),categoryText=vel('span'),categorySelect=vel('select'),stateLabel=vel('label'),stateText=vel('span'),stateSelect=vel('select');
 search.type='search';search.id='valleySearch';search.autocomplete='off';search.maxLength=120;searchWrap.append(searchLabel,search,reset);categoryLabel.append(categoryText,categorySelect);stateLabel.append(stateText,stateSelect);filters.append(categoryLabel,stateLabel);controls.append(searchWrap,filters);
 const listStatus=vel('p',undefined,'valley-kicker valley-count');listStatus.setAttribute('role','status');listStatus.setAttribute('aria-live','polite');
 const workspace=vel('div',undefined,'valley-layout'),list=vel('div',undefined,'valley-list'),detail=vel('article',undefined,'valley-detail');detail.id='valleyDetail';detail.tabIndex=-1;workspace.append(list,detail);
 const foot=vel('p',undefined,'valley-footnote'),jobsSection=vel('section',undefined,'valley-jobs');jobsSection.id='valleyJobs';
 const jobsUI=createValleyJobs(jobsSection,{identity:key=>valleyIdentity(valleyCompanies.find(c=>c.id===key))});
 const jobsJump=vel('a',undefined,'valley-jobs-jump');jobsJump.href='./ofertas-laborales.html';jobsJump.dataset.searchRoute='jobs';intro.append(jobsJump);
 const returnValley=vel('a',undefined,'valley-jobs-return');returnValley.href='./valley.html';returnValley.dataset.searchRoute='valley';jobsSection.prepend(returnValley);
 root.append(header,scope,controls,listStatus,workspace,foot,jobsSection,mapDialog);
 function setOptions(select,items,value){select.replaceChildren(...items.map(([id,label])=>{const opt=vel('option',label);opt.value=id;return opt;}));select.value=value;}
 const resultRows=()=>findValleyCompanies(query,category,state);
 function drawDetail(){
  detail.replaceChildren();const c=valleyCompanies.find(v=>v.id===selected);
  if(!c){detail.append(vel('h3',vt('Explora una empresa','Explore a company')),vel('p',vt('Selecciona una ficha para ver su contribución, programas y evidencia.','Select a profile to see its contribution, programs and evidence.')));return;}
  const top=vel('header',undefined,'valley-detail-head'),copy=vel('div');
  copy.append(vel('span',localize(c.status),'valley-state status-'+c.state),vel('h3',c.name),vel('p',localize(c.category)));
  if(c.logo&&['ezair','beechcraft','cessna'].includes(c.id))copy.append(vel('small',vt('Marca de referencia del grupo actual','Current group reference mark'),'valley-brand-note'));top.append(valleyIdentity(c),copy);detail.append(top);
  for(const [label,value] of [[vt('Presencia en Chihuahua','Chihuahua presence'),c.activity],[vt('Programas y contribución civil','Civil programs and contribution'),c.program],[vt('Contexto y límites de la evidencia','Evidence context and limits'),c.context]]){
   const part=vel('section',undefined,'valley-detail-section');part.append(vel('h4',label),vel('p',localize(value)));detail.append(part);
  }
  if(c.related.length){
   const related=vel('section',undefined,'valley-detail-section');related.append(vel('h4',vt('Expedientes relacionados a nivel corporativo','Related dossiers at corporate level')),vel('p',vt('Estas referencias no implican responsabilidad por un incidente.','These references do not imply responsibility for an incident.')));
   for(const id of c.related){const item=archiveCases.find(a=>a.id===id);if(item)related.append(vbtn(item.name+' ↗','button valley-crosslink',()=>openMission?.(id)));}
   detail.append(related);
  }
  const sources=vel('section',undefined,'valley-detail-section');sources.append(vel('h4',vt('Fuentes primarias','Primary sources')),vel('p',vt('Consulta los documentos originales para ampliar la investigación.','Read the original documents to explore further.')));const items=vel('div',undefined,'valley-source-list');for(const src of c.sources)items.append(vlink(src));sources.append(items);detail.append(sources);
 }
 function focusDetail(){detail.focus({preventScroll:true});if(window.matchMedia('(max-width: 760px)').matches)detail.scrollIntoView({block:'start',behavior:'smooth'});}
 function renderList(){
  const rows=resultRows();if(!rows.some(c=>c.id===selected))selected=rows[0]?.id??null;
  listStatus.textContent=rows.length+' / '+valleyCompanies.length+' '+vt('fichas documentales','documentary profiles');
  list.replaceChildren(...rows.map(c=>{
   const b=vbtn('','valley-row',()=>{selected=c.id;renderList();focusDetail();});b.dataset.valleyCompany=c.id;b.setAttribute('aria-pressed',String(selected===c.id));
   const words=vel('span',undefined,'valley-row-copy');words.append(vel('strong',c.name),vel('small',localize(c.status),'valley-state status-'+c.state));b.append(valleyIdentity(c),words,vel('span','→','valley-arrow'));return b;
  }));if(!rows.length)list.append(vel('p',vt('No hay coincidencias. Prueba otro nombre o filtro.','No matches. Try another name or filter.'),'valley-empty'));
  drawDetail();
 }
 function render(){
  heading.textContent=vt('De Chihuahua al mundo.','From Chihuahua to the world.');
  lead.textContent=vt('Descubre la industria aeronáutica y espacial civil de la región: quién fabrica, qué programas se documentan y cómo se conectan las empresas.','Discover the region’s civil aviation and space industry: who manufactures, which programs are documented and how companies are connected.');
  landmarkPhoto.alt=vt('Mapa ilustrativo de la industria aeroespacial de Chihuahua, con zonas industriales y proveedores del sector.','Illustrative map of Chihuahua’s aerospace industry, including industrial areas and sector suppliers.');
  landmarkCaption.textContent=vt('Mapa ilustrativo · ubicaciones aproximadas, no verificadas individualmente. Pulsa para ampliar.','Illustrative map · approximate locations, not independently verified. Select to enlarge.');
  mapOpen.setAttribute('aria-label',vt('Ampliar mapa aeroespacial de Chihuahua','Enlarge Chihuahua aerospace map'));mapOpen.title=vt('Ampliar mapa','Enlarge map');
  mapTitle.textContent=vt('Chihuahua · Industria aeroespacial','Chihuahua · Aerospace industry');mapPreview.alt=landmarkPhoto.alt;mapClose.setAttribute('aria-label',vt('Cerrar mapa','Close map'));mapClose.title=vt('Cerrar mapa','Close map');
  mapNote.textContent=vt('Imagen aportada al proyecto. Ubicaciones aproximadas; consulta las fichas y fuentes oficiales para verificar la presencia de cada empresa. Las marcas pertenecen a sus titulares.','Image supplied to the project. Approximate locations; consult profiles and official sources to verify each company’s presence. Trademarks belong to their owners.');
  scopeTitle.textContent=vt('Sobre el ecosistema y las fuentes','About the ecosystem and sources');
  scopeBody.replaceChildren(vel('p',vt('El Clúster Aeroespacial de Chihuahua conecta industria, academia y gobierno. El atlas de SRE y ONUDI describe un corredor regional que incluye Chihuahua, Delicias, Rosales y otros municipios.','The Chihuahua Aerospace Cluster connects industry, academia and government. The SRE and UNIDO atlas describes a regional corridor including Chihuahua, Delicias, Rosales and other municipalities.')),vel('p',vt('Las fichas distinguen instalaciones documentadas, marcas de grupo, nombres históricos, vínculos de proveeduría y presencia no verificada. Los programas industriales no son expedientes de fallas y no se atribuyen incidentes sin evidencia.','Profiles distinguish documented facilities, group brands, historical names, supply relationships and unverified presence. Industrial programs are not failure dossiers and incidents are not attributed without evidence.')));
  sourceList.replaceChildren(...valleyRegionalSources.map(vlink));
  searchLabel.textContent=vt('Buscar empresa o programa','Search company or program');search.placeholder=vt('Ej. Embraer, King Air, Safran…','E.g. Embraer, King Air, Safran…');search.setAttribute('aria-label',searchLabel.textContent);reset.setAttribute('aria-label',vt('Limpiar búsqueda','Clear search'));
  categoryText.textContent=vt('Especialidad','Specialty');stateText.textContent=vt('Evidencia','Evidence');
  setOptions(categorySelect,[['all',vt('Todas las especialidades','All specialties')],...Object.entries(valleyCategories).map(([k,v])=>[k,localize(v)])],category);
  setOptions(stateSelect,[['all',vt('Todos los estados','All statuses')],...Object.entries(valleyStatuses).map(([k,v])=>[k,localize(v)])],state);
  foot.textContent=vt('Consulta editorial independiente · Revisión documental: diciembre de 2026. Las marcas pertenecen a sus titulares. Los identificadores tipográficos no son logotipos oficiales; esta sección no implica afiliación, autorización ni certificación de las organizaciones.','Independent editorial resource · Documentary review: December 2026. Trademarks belong to their owners. Typographic identifiers are not official logos; this section does not imply affiliation, authorization or certification by the organizations.');
  returnValley.textContent=vt('← Volver a Valley','← Back to Valley');jobsJump.textContent=vt('Ver ofertas laborales y pasantías ↓','View jobs and internships ↓');jobsUI.render();renderList();
 }
 search.addEventListener('input',()=>{query=search.value;renderList();});categorySelect.addEventListener('change',()=>{category=categorySelect.value;renderList();});stateSelect.addEventListener('change',()=>{state=stateSelect.value;renderList();});
 return {render,selectJob:jobsUI.selectJob,focusJob:jobsUI.focus,selectCompany(id){if(!valleyCompanies.some(c=>c.id===id))return false;category='all';state='all';query='';search.value='';selected=id;return true;},focusDetail};
}
