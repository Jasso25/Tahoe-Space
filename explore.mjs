import {getLanguage,localize} from './i18n.mjs';
import {exploreItems,exploreCategories} from './explore-data.mjs?v=0.23';
import {archiveCases,normalizeArchiveText} from './archive.mjs';
const xt=(es,en)=>getLanguage()==='en'?en:es;
const xel=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
const xbutton=(label,cls,fn)=>{const b=xel('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;};
const xlink=(label,url)=>{const a=xel('a',label+' →','explore-source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
const exploreImage=(entry,detail=false,photo=entry.photo)=>{
 const f=xel('figure',undefined,'explore-photo'+(detail?' explore-photo-detail':''));
 const img=xel('img'),file=photo.asset||entry.id+'.webp';img.alt=localize(photo.caption);img.src=(typeof exploreOfflinePhotos!=='undefined'&&exploreOfflinePhotos[file])||'./explore-photos/'+file;img.decoding='async';img.loading=detail?'eager':'lazy';img.width=960;img.height=640;
 img.addEventListener('error',()=>{img.hidden=true;f.append(xel('p',xt('La fotografía no está disponible temporalmente.','The photograph is temporarily unavailable.'),'explore-image-error'));},{once:true});
 f.append(img);
 if(detail){const caption=xel('figcaption');if(photo.label)caption.append(xel('strong',localize(photo.label),'explore-visual-label'));caption.append(xel('span',localize(photo.caption)),xlink(photo.illustration?xt('Referencia oficial de la película','Official film reference'):photo.credit,photo.source));if(photo.policy)caption.append(xlink(xt('Licencia y condiciones de uso','License and usage terms'),photo.policy));f.append(caption);}
 else f.append(xel('span',photo.illustration?xt('Ilustración IA · no fotograma','AI illustration · not a movie still'):photo.label?localize(photo.label):photo.credit,'explore-photo-credit'));
 return f;
};
export function findExploreItems(query='',category='all'){
 const words=normalizeArchiveText(query).split(/\s+/).filter(Boolean);
 return exploreItems.filter(c=>(category==='all'||category===c.category)&&words.every(word=>normalizeArchiveText([c.name.es,c.name.en,c.agency,c.tag.es,c.tag.en,exploreCategories[c.category].es,exploreCategories[c.category].en,c.summary.es,c.summary.en,c.use.es,c.use.en,c.film?.es,c.film?.en,c.period.es,c.period.en].join(' ')).includes(word)));
}
export function createExploreWorkspace(root,{openMission}={}){
 let category='all',query='',selected=null,page=0;const pageSize=18;
 const catalog=xel('div',undefined,'explore-catalog'),intro=xel('header',undefined,'explore-intro'),introCopy=xel('div'),introTitle=xel('h2'),introLead=xel('p'),count=xel('aside',undefined,'explore-count');
 introCopy.append(xel('span','TAHOE / VISUAL LIBRARY','explore-kicker'),introTitle,introLead);intro.append(introCopy,count);
 const nav=xel('nav',undefined,'explore-categories');nav.setAttribute('role','group');
 const tools=xel('div',undefined,'explore-toolbar'),searchLabel=xel('label',undefined,'explore-search'),searchText=xel('span'),search=xel('input'),clear=xbutton('×','explore-clear',()=>{query='';page=0;search.value='';renderCatalog();search.focus();}),result=xel('p',undefined,'explore-kicker explore-result');
 search.type='search';search.id='exploreSearch';search.autocomplete='off';search.maxLength=100;searchLabel.append(searchText,search,clear);result.setAttribute('role','status');result.setAttribute('aria-live','polite');tools.append(searchLabel,result);
 const grid=xel('div',undefined,'explore-grid'),empty=xel('p',undefined,'explore-empty'),explain=xel('p',undefined,'explore-explain'),pages=xel('div',undefined,'explore-page-controls'),prev=xbutton('','explore-prev',()=>{if(page>0){page--;renderCatalog();tools.scrollIntoView({block:'start',behavior:'smooth'});}}),next=xbutton('','explore-next',()=>{if((page+1)*pageSize<orderedMatches().length){page++;renderCatalog();tools.scrollIntoView({block:'start',behavior:'smooth'});}});pages.append(prev,next);catalog.append(intro,nav,tools,explain,grid,empty,pages);
 const orderedMatches=()=>findExploreItems(query,category);
 const detail=xel('article',undefined,'explore-detail');detail.id='exploreDetail';detail.tabIndex=-1;detail.hidden=true;
 const footer=xel('p',undefined,'explore-footer');root.append(catalog,detail,footer);
 function renderCatalog(){
  catalog.hidden=false;detail.hidden=true;
  introTitle.textContent=xt('Tecnología que nos lleva más lejos.','Technology that takes us further.');
  introLead.textContent=xt('Una biblioteca de tecnología, trajes, robótica y exploración espacial civil. Descubre cómo funcionan y cuándo se usan. Los iconos del cine tienen su propio espacio, separado de la tecnología real.','A library of technology, spacesuits, robotics and civilian space exploration. Discover how they work and when they are used. Cinema icons have their own space, separate from real technology.');
  count.replaceChildren(xel('strong',String(exploreItems.length)),xel('span',xt('tecnologías documentadas','documented technologies')),xel('small',xt('Fotografía real · fuentes primarias','Real photography · primary sources')));
  nav.setAttribute('aria-label',xt('Categorías de tecnología','Technology categories'));
  nav.replaceChildren(...[['all',xt('Todas','All')],...Object.entries(exploreCategories).map(([id,label])=>[id,localize(label)])].map(([id,label])=>{const b=xbutton(label,'explore-category',()=>{category=id;page=0;renderCatalog();});b.dataset.exploreCategory=id;b.setAttribute('aria-pressed',String(category===id));b.append(xel('small',String(id==='all'?exploreItems.length:exploreItems.filter(c=>c.category===id).length)));return b;}));
  searchText.textContent=xt('Buscar tecnología','Search technology');search.placeholder=xt('Ej. Hubble, cohetes, energía, robots…','E.g. Hubble, rockets, energy, robots…');search.setAttribute('aria-label',searchText.textContent);clear.setAttribute('aria-label',xt('Limpiar búsqueda','Clear search'));
  const matches=orderedMatches();page=Math.min(page,Math.max(0,Math.ceil(matches.length/pageSize)-1));result.textContent=matches.length+' '+xt('coincidencias','matches');
  explain.textContent=category==='cinema'?xt('¿Ciencia o puro cine? Las fichas identifican elementos ficticios y explican su viabilidad conceptual. Las ilustraciones IA están etiquetadas; consulta la película original.','Science or pure cinema? Profiles identify fictional elements and discuss conceptual feasibility. AI illustrations are labeled; see the original film.'):xt('Cada ficha tiene una imagen documentada. Las fotos de equipos reales, maquetas y referencias relacionadas se identifican por separado. Abre la ficha para consultar sus créditos.','Every profile contains a documented image. Photos of real equipment, models and related references are separately identified. Open a profile for credits.');
  pages.hidden=matches.length<=pageSize;prev.textContent=xt('← Anterior','← Previous');next.textContent=xt('Siguiente →','Next →');prev.disabled=page===0;next.disabled=(page+1)*pageSize>=matches.length;
  grid.replaceChildren(...matches.slice(page*pageSize,(page+1)*pageSize).map(c=>{
   const card=xbutton('',c.photo?'explore-card':'explore-card explore-text-card',()=>{selected=c.id;render();focusDetail();});card.dataset.exploreItem=c.id;
   const copy=xel('div',undefined,'explore-card-copy');copy.append(xel('span',c.category==='cinema'?localize(c.film):localize(exploreCategories[c.category])+' / '+c.agency,'explore-kicker'),xel('strong',localize(c.name)),xel('p',localize(c.summary)),xel('small',xt('Ver ficha →','View profile →'),'explore-open'));
   if(c.photo)card.append(exploreImage(c));card.append(copy);return card;
  }));empty.hidden=matches.length>0;empty.textContent=xt('No encontramos tecnologías con esa búsqueda.','No technologies match this search.');
 }
 function renderDetail(c){
  catalog.hidden=true;detail.hidden=false;detail.replaceChildren();
  const back=xbutton(xt('← Volver a Explorar','← Back to Explore'),'explore-back',()=>{const last=selected;selected=null;render();grid.querySelector('[data-explore-item="'+last+'"]')?.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'smooth'});});detail.append(back);
  const cinema=c.category==='cinema',head=xel('div',undefined,'explore-detail-head'+(c.photo?'':' no-photo')),copy=xel('div',undefined,'explore-detail-title');
  copy.append(xel('span',localize(exploreCategories[c.category])+' / '+c.agency,'explore-kicker'),xel('h2',localize(c.name)));if(cinema)copy.append(xel('p',localize(c.film),'explore-film'));copy.append(xel('p',localize(c.summary)),xel('span',localize(c.tag),'explore-tag'));
  const timeline=xel('div',undefined,'explore-timeline');timeline.append(xel('span',cinema?xt('ESTRENO · CONTEXTO CINEMATOGRÁFICO','RELEASE · CINEMATIC CONTEXT'):xt('DESARROLLO · INTERVALO O HITO DOCUMENTADO','DEVELOPMENT · DOCUMENTED INTERVAL OR MILESTONE'),'explore-kicker'),xel('strong',localize(c.period)),xel('p',localize(c.development)));copy.append(timeline);
  if(c.photo)head.append(exploreImage(c,true));head.append(copy);detail.append(head);if(c.photo?.secondary){const visual=xel('section',undefined,'explore-archive-visual');visual.append(xel('h3',xt('Referencia visual adicional','Additional visual reference')),exploreImage(c,true,c.photo.secondary));detail.append(visual);}if(!c.photo){const missing=xel('p',xt('No hay una imagen verificada incorporada.','No verified image is included.'),'explore-no-photo');missing.append(document.createTextNode(' '),xlink(cinema?xt('Referencia visual de la película','Film visual reference'):xt('Consultar fuente original','See original source'),c.visualReference||c.sources[0].url));detail.append(missing);}
  const facts=xel('div',undefined,cinema?'explore-cinema-facts':'explore-facts'),blocks=cinema?[[xt('Especificaciones en la ficción','Fictional specifications'),c.fictionSpecs],[xt('¿Podría existir en la vida real?','Could it exist in real life?'),c.feasibility]]:[
  [xt('Cómo funciona','How it works'),c.how],
  [xt('Cómo se utiliza','How it is used'),c.use],
  [xt('Cada cuánto se utiliza','How often it is used'),c.cadence]];
  for(const [label,value] of blocks){const part=xel('section',undefined,'explore-fact');part.append(xel('h3',label),xel('p',localize(value)));facts.append(part);}if(cinema)detail.append(xel('p',xt('FICCIÓN / REALIDAD · Comparación conceptual, no instrucciones de construcción.','FICTION / REALITY · Conceptual comparison, not construction instructions.'),'explore-cinema-banner'));detail.append(facts);
  const more=xel('section',undefined,'explore-evidence');more.append(xel('h3',xt('Fuentes y contexto','Sources and context')),xel('p',xt('Los intervalos de desarrollo comparan hitos verificables; no necesariamente representan tiempo de fabricación. Cuando no existe una frecuencia de uso fija o un inicio de desarrollo documentado, se indica.','Development intervals compare verifiable milestones; they do not necessarily represent fabrication time. Where use cadence or the start of development is not documented, we say so.')));const sources=xel('div',undefined,'explore-source-list');for(const s of c.sources)sources.append(xlink(s.label,s.url));if(c.photo)sources.append(xlink(c.photo.illustration?xt('Referencia oficial de la película','Official film reference'):xt('Fotografía original y crédito','Original photo and credit'),c.photo.source));more.append(sources);
  const related=c.related.map(id=>archiveCases.find(a=>a.id===id)).filter(Boolean);if(related.length){const relatedRow=xel('div',undefined,'explore-related');relatedRow.append(xel('span',xt('EXPEDIENTES RELACIONADOS','RELATED DOSSIERS'),'explore-kicker'));for(const item of related)relatedRow.append(xbutton(item.name+' →','button',()=>openMission?.(item.id)));more.append(relatedRow);}detail.append(more);
 }
 function render(){
  footer.textContent=xt('Biblioteca educativa independiente · Catálogos de OMM / WMO OSCAR/Space, NASA, JPL, ESA y otras fuentes institucionales. Las imágenes de archivo incluyen créditos y licencias. Las referencias de otros equipos se etiquetan como contexto; las ilustraciones cinematográficas IA no son fotogramas. No hay manuales operativos ni certificación. Revisión: enero de 2027.','Independent educational library · WMO OSCAR/Space, NASA, JPL, ESA and other institutional sources. Archive images include credits and licenses. References to other equipment are labeled as context; AI cinema illustrations are not movie stills. No operational manuals or certification. Reviewed January 2027.');
  const item=exploreItems.find(c=>c.id===selected);if(item)renderDetail(item);else renderCatalog();
 }
 function focusDetail(){detail.focus({preventScroll:true});detail.scrollIntoView({block:'start',behavior:'smooth'});}
 search.addEventListener('input',()=>{query=search.value;page=0;renderCatalog();});
 return {render,selectItem(id){if(!exploreItems.some(c=>c.id===id))return false;selected=id;category=exploreItems.find(c=>c.id===id).category;query='';search.value='';page=Math.max(0,Math.floor(orderedMatches().findIndex(c=>c.id===id)/pageSize));return true;},focusDetail,showCatalog(){selected=null;render();}};
}
