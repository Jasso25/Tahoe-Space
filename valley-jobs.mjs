import {getLanguage,localize} from './i18n.mjs';
import {valleyJobs,valleyJobsReviewed,valleyCareerPortals} from './valley-jobs-data.mjs';

const vj=(es,en)=>getLanguage()==='en'?en:es;
const vjNorm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const vjEl=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
const vjBtn=(text,cls,fn)=>{const b=vjEl('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;};
const vjLink=(title,url,cls)=>{const a=vjEl('a',title,cls);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
const vjDate=value=>value?new Intl.DateTimeFormat(getLanguage()==='en'?'en-US':'es-MX',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z')):vj('No publicada','Not published');
const vjKind=kind=>kind==='job'?vj('Trabajo','Job'):vj('Pasantía / práctica','Internship');
const vjValue=value=>value?(typeof value==='string'?value:localize(value)):vj('No publicado','Not published');
export function findValleyJobs(query='',kind='all',company='all'){
 const tokens=vjNorm(query).trim().split(/\s+/).filter(Boolean);
 return valleyJobs.filter(j=>(kind==='all'||j.kind===kind)&&(company==='all'||j.group===company)&&tokens.every(word=>vjNorm([j.company,j.location,j.reference,j.source,j.kind,j.kind==='job'?'trabajo empleo job':'pasantia becario practica internship',j.title.es,j.title.en,j.field.es,j.field.en,j.description.es,j.description.en,j.education?.es,j.education?.en,j.requirements?.es,j.requirements?.en,j.language?.es,j.language?.en,j.schedule?.es,j.schedule?.en,j.contract?.es,j.contract?.en].join(' ')).includes(word))).sort((a,b)=>(b.published||'').localeCompare(a.published||'')||a.title.es.localeCompare(b.title.es));
}

export function createValleyJobs(root,{identity}={}){
 let filter='all',group='all',query='',selected=null,page=0;
 const pageSize=8;
 const header=vjEl('header',undefined,'valley-jobs-header'),title=vjEl('h2'),lead=vjEl('p'),stamp=vjEl('p',undefined,'valley-jobs-stamp');
 title.id='valleyJobsTitle';root.setAttribute('aria-labelledby',title.id);header.append(vjEl('span','TAHOE / CAREERS','valley-kicker'),title,lead,stamp);
 const filterGroup=vjEl('div',undefined,'valley-job-tabs');filterGroup.setAttribute('role','group');
 const toolbar=vjEl('div',undefined,'valley-job-toolbar'),searchBox=vjEl('div',undefined,'valley-job-search'),search=vjEl('input'),clear=vjBtn('×','valley-job-clear',()=>{query='';search.value='';page=0;renderList();search.focus();}),companyLabel=vjEl('label',undefined,'valley-job-company'),companyText=vjEl('span'),company=vjEl('select');
 search.type='search';search.id='valleyJobSearch';search.maxLength=120;search.autocomplete='off';company.id='valleyJobCompany';companyLabel.htmlFor=company.id;companyLabel.append(companyText,company);searchBox.append(search,clear);toolbar.append(searchBox,companyLabel);
 const layout=vjEl('div',undefined,'valley-job-layout'),left=vjEl('div',undefined,'valley-job-left'),list=vjEl('div',undefined,'valley-job-list'),pager=vjEl('nav',undefined,'valley-job-pagination');
 const detail=vjEl('article',undefined,'valley-job-detail');detail.id='valleyJobDetail';detail.tabIndex=-1;
 const status=vjEl('p',undefined,'sr-only');status.setAttribute('role','status');
 const prev=vjBtn('','valley-job-page',()=>{page=Math.max(0,page-1);selected=null;renderList();}),next=vjBtn('','valley-job-page',()=>{page++;selected=null;renderList();});pager.append(prev,next);left.append(list,pager,status);layout.append(left,detail);

 const more=vjEl('section',undefined,'valley-jobs-portals');const notice=vjEl('p',undefined,'valley-jobs-notice');
 root.append(header,filterGroup,toolbar,layout,more,notice);
 function openDetail(move=false){if(move&&window.matchMedia('(max-width:760px)').matches){detail.focus({preventScroll:true});detail.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}}
 function drawDetail(){
  const job=valleyJobs.find(j=>j.id===selected);detail.replaceChildren();
  if(!job){detail.append(vjEl('h3',vj('Explora una oportunidad','Explore an opportunity')),vjEl('p',vj('Selecciona una vacante de la lista.','Select an opening from the list.')));return}
  const back=vjBtn(vj('↑ Volver a la lista','↑ Back to list'),'valley-job-back',()=>{left.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});list.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});});
  const top=vjEl('header',undefined,'valley-job-detail-head'),copy=vjEl('div');copy.append(vjEl('span',vjKind(job.kind),'valley-kicker'),vjEl('h3',localize(job.title)),vjEl('p',job.company+' · '+job.location,'valley-job-meta'));const mark=identity?.(job.mark);if(mark)top.append(mark);top.append(copy);
  const action=vjLink(vj('Ver oferta y postularme','View opening and apply')+' ↗',job.url,'valley-job-apply');const source=vjEl('p',vj('Postulación externa en ','External application on ')+job.source+'. '+vj('Confirma que siga disponible.','Confirm it is still available.'),'valley-job-meta');
  const description=vjEl('section',undefined,'valley-job-block');description.append(vjEl('h4',vj('Descripción','Description')),vjEl('p',localize(job.description)));
  const facts=vjEl('dl',undefined,'valley-job-facts');
  const data=[
   [vj('Empresa','Employer'),job.company],[vj('Ubicación','Location'),job.location],[vj('Área','Field'),job.field],[vj('Tipo y jornada','Contract and schedule'),job.contract||vjKind(job.kind)],[vj('Horario / turno','Shift / hours'),job.schedule],[vj('Horas de trabajo','Working hours'),job.hours],[vj('Modalidad','Work arrangement'),job.modality],
   [vj('Estudios requeridos','Required studies'),job.education],[vj('Experiencia','Experience'),job.experience],[vj('Idioma','Language'),job.language],[vj('Promedio / calificación mínima','Minimum academic grade / GPA'),job.gpa],[vj('Sueldo o apoyo','Salary or stipend'),job.pay],[vj('Fecha de publicación','Date posted'),vjDate(job.published)],[vj('Referencia','Reference'),job.reference]
  ];
  for(const [label,value] of data){const row=vjEl('div');row.append(vjEl('dt',label),vjEl('dd',vjValue(value)));facts.append(row);}
  const requirements=vjEl('section',undefined,'valley-job-block');requirements.append(vjEl('h4',vj('Requisitos y habilidades','Requirements and skills')),vjEl('p',vjValue(job.requirements)));if(job.benefits){requirements.append(vjEl('h4',vj('Beneficios publicados','Published benefits')),vjEl('p',localize(job.benefits)));}
  const evidence=vjEl('section',undefined,'valley-job-block');evidence.append(vjEl('h4',vj('Fuente y valoración','Source and reviews')),vjEl('p',(job.sourceType==='employer'?vj('Anuncio en el portal de la empresa.','Listing on the employer portal.'):vj('Anuncio publicado por el reclutador externo; confirma con la empresa.','Listing published by an external recruiter; confirm with the employer.'))+' '+vj('Consulta editorial: ','Editorial review: ')+vjDate(job.reviewed)+'. '+vj('Sin puntaje editorial asignado.','No editorial rating assigned.')),vjLink(vj('Consultar publicación original','Consult original listing')+' →',job.url),vjLink(vj('Consultar reseñas del centro en Google Maps','View location reviews on Google Maps')+' ↗','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(job.company+' Chihuahua Chihuahua Mexico')),vjEl('p',vj('Las reseñas son externas y pueden referirse al lugar, no a esta vacante.','External reviews may refer to the location rather than this role.'),'valley-job-meta'));
  detail.append(back,top,action,source,description,facts,requirements,evidence);
 }
 function renderList(){
  const matches=findValleyJobs(query,filter,group);const maxPage=Math.max(0,Math.ceil(matches.length/pageSize)-1);page=Math.min(page,maxPage);
  const current=matches.slice(page*pageSize,page*pageSize+pageSize);
  if(!current.some(j=>j.id===selected))selected=current[0]?.id??null;
  list.replaceChildren();
  for(const j of current){const b=vjBtn('','valley-job-row',()=>{selected=j.id;renderList();openDetail(true);});b.dataset.jobId=j.id;b.setAttribute('aria-pressed',String(j.id===selected));b.setAttribute('aria-controls',detail.id);
   const mark=identity?.(j.mark);if(mark)b.append(mark);const body=vjEl('span',undefined,'valley-job-row-copy');
   body.append(vjEl('strong',localize(j.title)),vjEl('small',j.company),vjEl('span',vjKind(j.kind)+' · '+(j.published?vjDate(j.published):vj('Revisada '+vjDate(j.reviewed),'Reviewed '+vjDate(j.reviewed))),'valley-job-row-meta'));b.append(body,vjEl('span','›','valley-job-arrow'));list.append(b);
  }
  if(!current.length)list.append(vjEl('p',vj('No encontramos ofertas con estos filtros.','No openings match these filters.'),'valley-job-empty'));
  prev.disabled=page===0;next.disabled=page>=maxPage;pager.hidden=matches.length<=pageSize;status.textContent=current.length?vj('Resultados de búsqueda disponibles','Search results available'):vj('Sin resultados','No results');
  for(const tab of filterGroup.querySelectorAll('button'))tab.setAttribute('aria-pressed',String(tab.dataset.jobFilter===filter));drawDetail();
 }
 function render(){
  title.textContent=vj('Ofertas laborales','Career opportunities');lead.textContent=vj('Conecta tu formación con la industria de Chihuahua. Explora puestos profesionales, primeras experiencias y pasantías del ecosistema aeroespacial; revisa los requisitos y postúlate directamente en la publicación original.','Connect your education with Chihuahua’s industry. Explore professional roles, early careers and internships in the aerospace ecosystem; review the requirements and apply directly through the original listing.');
  const stale=(Date.now()-Date.parse(valleyJobsReviewed+'T00:00:00Z'))>14*864e5;stamp.textContent=vj('Selección de publicaciones consultadas el ','Selection of listings reviewed on ')+vjDate(valleyJobsReviewed)+'. '+vj('No es un listado exhaustivo ni disponibilidad en tiempo real.','Not an exhaustive list or real-time availability.')+(stale?' '+vj('La revisión tiene más de dos semanas; verifica cada publicación antes de postularte.','The review is over two weeks old; check each listing before applying.'):'');
  filterGroup.setAttribute('aria-label',vj('Tipo de oportunidad','Opportunity type'));filterGroup.replaceChildren(...[['all',vj('Todas las ofertas','All opportunities')],['job',vj('Ofertas de trabajo','Jobs')],['internship',vj('Pasantías','Internships')]].map(([key,label])=>{const b=vjBtn(label,'valley-job-tab',()=>{filter=key;page=0;selected=null;renderList();});b.dataset.jobFilter=key;b.setAttribute('aria-pressed',String(filter===key));return b;}));
  search.placeholder=vj('Buscar puesto, empresa, carrera o habilidad…','Search role, company, degree or skill…');search.setAttribute('aria-label',search.placeholder);search.value=query;clear.title=vj('Limpiar búsqueda','Clear search');clear.setAttribute('aria-label',clear.title);companyText.textContent=vj('Empresa','Employer');
  company.replaceChildren(...[['all',vj('Todas las empresas','All employers')],['safran','Safran'],['gkn','GKN Aerospace'],['honeywell','Honeywell Aerospace']].map(([key,label])=>{const op=vjEl('option',label);op.value=key;return op}));company.value=group;
  pager.setAttribute('aria-label',vj('Páginas de ofertas','Opportunity pages'));prev.textContent=vj('← Anterior','← Previous');next.textContent=vj('Siguiente →','Next →');renderList();
  more.replaceChildren(vjEl('h3',vj('Portales de empleo y vinculación','Career and outreach portals')),vjEl('p',vj('Amplía la búsqueda en fuentes directas. Estos enlaces son directorios, no anuncios de vacantes locales verificadas. Filtra por Chihuahua para encontrar oportunidades recientes.','Expand your search using direct sources. These links are directories, not verified local job listings. Filter by Chihuahua for recent opportunities.')));
  const portals=vjEl('div',undefined,'valley-job-portals-list');for(const p of valleyCareerPortals){const row=vjLink('',p.url,'valley-job-portal');const copy=vjEl('span');copy.append(vjEl('strong',p.title),vjEl('small',localize(p.note)));row.append(copy,vjEl('span','↗'));portals.append(row);}more.append(portals);
  notice.textContent=vj('Tahoe Space es un directorio educativo independiente. No contrata, no recibe CV ni cobra por postulación. Las fechas, horarios y requisitos dependen de cada anuncio; no se inventan datos omitidos. Verifica el sitio original antes de compartir información personal y nunca pagues por una vacante.','Tahoe Space is an independent educational directory. It does not recruit, receive résumés or charge to apply. Dates, schedules and requirements depend on each listing; omitted data are not invented. Verify the original site before sharing personal information and never pay for a job opening.');
 }
 search.addEventListener('input',()=>{query=search.value;page=0;selected=null;renderList();});company.addEventListener('change',()=>{group=company.value;page=0;selected=null;renderList();});
 return {render,selectJob(id){const j=valleyJobs.find(x=>x.id===id);if(!j)return false;filter='all';group='all';query='';page=Math.floor(findValleyJobs().findIndex(x=>x.id===id)/pageSize);selected=id;return true},focus(){root.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});detail.focus({preventScroll:true});openDetail(true);}};
}
