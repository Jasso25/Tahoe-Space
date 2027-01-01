import {getLanguage,localize} from './i18n.mjs';
import {exploreItems,exploreCategories} from './explore-data.mjs';
import {archiveCases,normalizeArchiveText} from './archive.mjs';
const xt=(es,en)=>getLanguage()==='en'?en:es;
const xel=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
const xbutton=(label,cls,fn)=>{const b=xel('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;};
const xlink=(label,url)=>{const a=xel('a',label+' →','explore-source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
const exploreImage=(entry,detail=false)=>{
 const f=xel('figure',undefined,'explore-photo'+(detail?' explore-photo-detail':''));
 const img=xel('img');img.alt=localize(entry.photo.caption);img.src=(typeof exploreOfflinePhotos!=='undefined'&&exploreOfflinePhotos[entry.id+'.webp'])||'./explore-photos/'+entry.id+'.webp';img.decoding='async';img.loading=detail?'eager':'lazy';img.width=960;img.height=640;
 img.addEventListener('error',()=>{img.hidden=true;f.append(xel('p',xt('La fotografía no está disponible temporalmente.','The photograph is temporarily unavailable.'),'explore-image-error'));},{once:true});
 f.append(img);
 if(detail){const caption=xel('figcaption');caption.append(xel('span',localize(entry.photo.caption)),xlink(entry.photo.credit,entry.photo.source),xlink(xt('Condiciones de uso','Usage terms'),entry.photo.policy));f.append(caption);}
 else f.append(xel('span',entry.photo.credit,'explore-photo-credit'));
 return f;
};
export function findExploreItems(query='',category='all'){
 const words=normalizeArchiveText(query).split(/\s+/).filter(Boolean);
 return exploreItems.filter(c=>(category==='all'||category===c.category)&&words.every(word=>normalizeArchiveText([c.name.es,c.name.en,c.agency,c.tag.es,c.tag.en,exploreCategories[c.category].es,exploreCategories[c.category].en,c.summary.es,c.summary.en,c.use.es,c.use.en].join(' ')).includes(word)));
}
export function createExploreWorkspace(root,{openMission}={}){
 let category='all',query='',selected=null;
 const catalog=xel('div',undefined,'explore-catalog'),intro=xel('header',undefined,'explore-intro'),introCopy=xel('div'),introTitle=xel('h2'),introLead=xel('p'),count=xel('aside',undefined,'explore-count');
 introCopy.append(xel('span','TAHOE / VISUAL LIBRARY','explore-kicker'),introTitle,introLead);intro.append(introCopy,count);
 const nav=xel('nav',undefined,'explore-categories');nav.setAttribute('role','group');
 const tools=xel('div',undefined,'explore-toolbar'),searchLabel=xel('label',undefined,'explore-search'),searchText=xel('span'),search=xel('input'),clear=xbutton('×','explore-clear',()=>{query='';search.value='';renderCatalog();search.focus();}),result=xel('p',undefined,'explore-kicker explore-result');
 search.type='search';search.id='exploreSearch';search.autocomplete='off';search.maxLength=100;searchLabel.append(searchText,search,clear);result.setAttribute('role','status');result.setAttribute('aria-live','polite');tools.append(searchLabel,result);
 const grid=xel('div',undefined,'explore-grid'),empty=xel('p',undefined,'explore-empty');catalog.append(intro,nav,tools,grid,empty);
 const detail=xel('article',undefined,'explore-detail');detail.id='exploreDetail';detail.tabIndex=-1;detail.hidden=true;
 const footer=xel('p',undefined,'explore-footer');root.append(catalog,detail,footer);
 function renderCatalog(){
  catalog.hidden=false;detail.hidden=true;
  introTitle.textContent=xt('Tecnología que nos lleva más lejos.','Technology that takes us further.');
  introLead.textContent=xt('Una biblioteca visual para conocer las máquinas, sistemas y componentes que han transformado la exploración espacial civil. Observa fotografías reales y descubre cómo funcionan, para qué sirven y cuánto tomó desarrollarlos.','A visual library of the machines, systems and components that transformed civilian space exploration. See real photographs and discover how they work, what they are used for and how long development took.');
  count.replaceChildren(xel('strong',String(exploreItems.length)),xel('span',xt('tecnologías documentadas','documented technologies')),xel('small',xt('Fotografía real · fuentes primarias','Real photography · primary sources')));
  nav.setAttribute('aria-label',xt('Categorías de tecnología','Technology categories'));
  nav.replaceChildren(...[['all',xt('Todas','All')],...Object.entries(exploreCategories).map(([id,label])=>[id,localize(label)])].map(([id,label])=>{const b=xbutton(label,'explore-category',()=>{category=id;renderCatalog();});b.dataset.exploreCategory=id;b.setAttribute('aria-pressed',String(category===id));b.append(xel('small',String(id==='all'?exploreItems.length:exploreItems.filter(c=>c.category===id).length)));return b;}));
  searchText.textContent=xt('Buscar tecnología','Search technology');search.placeholder=xt('Ej. Hubble, cohetes, energía, robots…','E.g. Hubble, rockets, energy, robots…');search.setAttribute('aria-label',searchText.textContent);clear.setAttribute('aria-label',xt('Limpiar búsqueda','Clear search'));
  const matches=findExploreItems(query,category);result.textContent=matches.length+' / '+exploreItems.length+' '+xt('fichas','profiles');
  grid.replaceChildren(...matches.map(c=>{
   const card=xbutton('','explore-card',()=>{selected=c.id;render();focusDetail();});card.dataset.exploreItem=c.id;
   const copy=xel('div',undefined,'explore-card-copy');copy.append(xel('span',localize(exploreCategories[c.category])+' / '+c.agency,'explore-kicker'),xel('strong',localize(c.name)),xel('p',localize(c.summary)),xel('small',xt('Ver ficha →','View profile →'),'explore-open'));
   card.append(exploreImage(c),copy);return card;
  }));empty.hidden=matches.length>0;empty.textContent=xt('No encontramos tecnologías con esa búsqueda.','No technologies match this search.');
 }
 function renderDetail(c){
  catalog.hidden=true;detail.hidden=false;detail.replaceChildren();
  const back=xbutton(xt('← Volver a Explorar','← Back to Explore'),'explore-back',()=>{const last=selected;selected=null;render();grid.querySelector('[data-explore-item="'+last+'"]')?.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'smooth'});});detail.append(back);
  const head=xel('div',undefined,'explore-detail-head'),copy=xel('div',undefined,'explore-detail-title');
  copy.append(xel('span',localize(exploreCategories[c.category])+' / '+c.agency,'explore-kicker'),xel('h2',localize(c.name)),xel('p',localize(c.summary)),xel('span',localize(c.tag),'explore-tag'));
  const timeline=xel('div',undefined,'explore-timeline');timeline.append(xel('span',xt('DESARROLLO · INTERVALO DOCUMENTADO','DEVELOPMENT · DOCUMENTED INTERVAL'),'explore-kicker'),xel('strong',localize(c.period)),xel('p',localize(c.development)));copy.append(timeline);
  head.append(exploreImage(c,true),copy);detail.append(head);
  const facts=xel('div',undefined,'explore-facts'),blocks=[
  [xt('Cómo funciona','How it works'),c.how],
  [xt('Cómo se utiliza','How it is used'),c.use],
  [xt('Cada cuánto se utiliza','How often it is used'),c.cadence]];
  for(const [label,value] of blocks){const part=xel('section',undefined,'explore-fact');part.append(xel('h3',label),xel('p',localize(value)));facts.append(part);}detail.append(facts);
  const more=xel('section',undefined,'explore-evidence');more.append(xel('h3',xt('Fuentes y contexto','Sources and context')),xel('p',xt('Los intervalos de desarrollo comparan hitos verificables; no necesariamente representan tiempo de fabricación. Cuando no existe una frecuencia de uso fija o un inicio de desarrollo documentado, se indica.','Development intervals compare verifiable milestones; they do not necessarily represent fabrication time. Where use cadence or the start of development is not documented, we say so.')));const sources=xel('div',undefined,'explore-source-list');for(const s of c.sources)sources.append(xlink(s.label,s.url));sources.append(xlink(xt('Fotografía original y crédito','Original photo and credit'),c.photo.source));more.append(sources);
  const related=c.related.map(id=>archiveCases.find(a=>a.id===id)).filter(Boolean);if(related.length){const relatedRow=xel('div',undefined,'explore-related');relatedRow.append(xel('span',xt('EXPEDIENTES RELACIONADOS','RELATED DOSSIERS'),'explore-kicker'));for(const item of related)relatedRow.append(xbutton(item.name+' →','button',()=>openMission?.(item.id)));more.append(relatedRow);}detail.append(more);
 }
 function render(){
  footer.textContent=xt('Biblioteca educativa independiente · Fotografías documentales, créditos de sus titulares. Las descripciones de vehículos civiles no son manuales de operación, especificaciones ni certificaciones. Revisión: enero de 2027.','Independent educational library · Documentary photographs credited to their owners. Civil vehicle descriptions are not operating manuals, specifications or certifications. Reviewed January 2027.');
  const item=exploreItems.find(c=>c.id===selected);if(item)renderDetail(item);else renderCatalog();
 }
 function focusDetail(){detail.focus({preventScroll:true});detail.scrollIntoView({block:'start',behavior:'smooth'});}
 search.addEventListener('input',()=>{query=search.value;renderCatalog();});
 return {render,selectItem(id){if(!exploreItems.some(c=>c.id===id))return false;selected=id;category='all';query='';search.value='';return true;},focusDetail,showCatalog(){selected=null;render();}};
}
