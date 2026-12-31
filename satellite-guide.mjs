import {localize,t} from './i18n.mjs';

// Original 2D educational illustrations; intentionally not CAD or actual spacecraft dimensions.
const guidePair=(es,en)=>({es,en});
const guideSources={
 basic:['NASA · What is a satellite?','https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-a-satellite-2/'],
 orbit:['NASA · Orbit','https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-an-orbit/'],
 esaOrbit:['ESA · Types of orbits','https://www.esa.int/es/articles/about-us/directorates/space-transportation/types-of-orbits'],
 cube:['NASA · SmallSats and CubeSats','https://www.nasa.gov/smallsat-institute/what-are-smallsats-and-cubesats/'],
 smap:['NASA/JPL · SMAP observatory','https://smap.jpl.nasa.gov/observatory/overview/'],
 hubble:['NASA · Hubble design','https://science.nasa.gov/mission/hubble/observatory/design/'],
 webb:['NASA · Webb overview','https://science.nasa.gov/mission/webb/science-overview/science-explainers/telescope-overview/'],
 starlink:['Starlink · Technology','https://starlink.com/sb/technology'],
 galileo:['ESA · Galileo','https://www.esa.int/articles/about-us/directorates/resilience-navigation-and-connectivity/navigation/galileo/what-is-galileo']
};
export const satelliteGuideModels=[
 {id:'cubesat',name:'CubeSat',category:guidePair('Plataforma compacta','Compact platform'),orbit:guidePair('Común en LEO','Common in LEO'),purpose:guidePair('Ciencia, educación y demostración tecnológica','Science, education and technology demonstration'),detail:guidePair('Una familia modular de satélites pequeños. Una unidad nominal (1U) tiene aproximadamente 10 cm por lado; el tamaño no determina la misión. GeneSat es un ejemplo de ciencia de NASA.','A modular family of small satellites. One nominal unit (1U) is roughly 10 cm on a side; size does not dictate the mission. GeneSat is a NASA science example.'),labels:[guidePair('Celdas solares','Solar cells'),guidePair('Cuerpo / instrumentos','Body / instruments')],source:guideSources.cube},
 {id:'smap',name:'SMAP',category:guidePair('Observación terrestre','Earth observation'),orbit:guidePair('LEO','LEO'),purpose:guidePair('Medición de humedad del suelo','Soil moisture measurement'),detail:guidePair('Observatorio de NASA/JPL con un gran reflector. Su radiómetro recoge información relacionada con la humedad superficial. El expediente histórico distingue la pérdida del radar de la ciencia restante.','A NASA/JPL observatory with a large reflector. Its radiometer collects information related to surface moisture. The historical dossier distinguishes radar loss from remaining science.'),labels:[guidePair('Reflector','Reflector'),guidePair('Panel solar','Solar array')],source:guideSources.smap},
 {id:'starlink',name:'Starlink',category:guidePair('Comunicaciones en constelación','Constellation communications'),orbit:guidePair('LEO','LEO'),purpose:guidePair('Conectividad a internet','Internet connectivity'),detail:guidePair('Familia de satélites comerciales compactos que operan como parte de una constelación. Los diseños evolucionan; esta silueta solo muestra la idea de una plataforma plana y energía solar.','A family of compact commercial satellites working as part of a constellation. Designs evolve; this silhouette only shows the idea of a flat platform and solar power.'),labels:[guidePair('Panel solar','Solar array'),guidePair('Plataforma plana','Flat platform')],source:guideSources.starlink},
 {id:'geo',name:guidePair('Telecomunicaciones GEO','GEO communications'),category:guidePair('Plataforma de comunicaciones','Communications platform'),orbit:guidePair('GEO','GEO'),purpose:guidePair('Cobertura regional y retransmisión','Regional coverage and relay'),detail:guidePair('Ejemplo genérico de un satélite geoestacionario: respecto a un observador terrestre parece permanecer sobre una zona del ecuador. Puede transportar servicios de comunicación, no un diseño único.','A generic geostationary satellite example: from Earth it appears to remain over a region of the equator. It can carry communications services; it is not one specific design.'),labels:[guidePair('Antena','Antenna'),guidePair('Paneles solares','Solar arrays')],source:guideSources.esaOrbit},
 {id:'galileo',name:'Galileo',category:guidePair('Navegación civil','Civil navigation'),orbit:guidePair('MEO','MEO'),purpose:guidePair('Servicios de posición y tiempo','Position and time services'),detail:guidePair('Constelación europea de navegación civil. Sus satélites distribuyen señales de tiempo que permiten a receptores compatibles estimar su ubicación. No es un modelo de navegación operativa.','Europe’s civilian navigation constellation. Its satellites broadcast time signals used by compatible receivers to estimate their location. Not an operational navigation model.'),labels:[guidePair('Plataforma','Platform'),guidePair('Servicio de tiempo','Time service')],source:guideSources.galileo},
 {id:'hubble',name:'Hubble',category:guidePair('Telescopio espacial','Space telescope'),orbit:guidePair('LEO','LEO'),purpose:guidePair('Astronomía visible, ultravioleta e infrarroja cercana','Visible, ultraviolet and near-infrared astronomy'),detail:guidePair('Su tubo óptico recoge luz y la dirige a los instrumentos científicos. Los paneles solares proporcionan energía. La silueta muestra el exterior, no la óptica interna.','Its optical tube collects light and directs it to scientific instruments. Solar arrays provide energy. The silhouette shows the exterior, not internal optics.'),labels:[guidePair('Tubo óptico','Optical tube'),guidePair('Paneles solares','Solar arrays')],source:guideSources.hubble},
 {id:'webb',name:'James Webb',category:guidePair('Observatorio infrarrojo','Infrared observatory'),orbit:guidePair('Entorno de L2','L2 region'),purpose:guidePair('Observar el universo en infrarrojo','Observe the universe in infrared'),detail:guidePair('Su espejo primario consta de 18 segmentos y su parasol tiene cinco capas. Opera cerca del punto L2 del sistema Sol-Tierra; no es un satélite en una órbita terrestre baja.','Its primary mirror has 18 segments and its sunshield has five layers. It operates near the Sun–Earth L2 point; it is not a low Earth orbit satellite.'),labels:[guidePair('Espejo segmentado','Segmented mirror'),guidePair('Parasol','Sunshield')],source:guideSources.webb}
];
export const satelliteGuideSystems=[
 {name:guidePair('Plataforma (bus)','Spacecraft bus'),desc:guidePair('Estructura y servicios comunes que sostienen y protegen al resto de la nave. No es lo mismo que la carga útil.','Structure and shared services that support and protect the spacecraft. It is not the same as the payload.')},
 {name:guidePair('Carga útil','Payload'),desc:guidePair('Realiza el objetivo de misión: un instrumento científico, un telescopio o un servicio de comunicaciones.','Performs the mission objective: a science instrument, telescope or communications service.')},
 {name:guidePair('Energía eléctrica','Electrical power'),desc:guidePair('Muchos satélites convierten luz solar en electricidad y almacenan energía en baterías para periodos sin luz.','Many satellites convert sunlight into electricity and store energy in batteries for periods without sunlight.')},
 {name:guidePair('Computadora y datos','Computer and data'),desc:guidePair('Organiza tareas y guarda mediciones del instrumento y del estado general de la nave.','Organizes tasks and stores instrument measurements and general spacecraft health data.')},
 {name:guidePair('Comunicaciones','Communications'),desc:guidePair('Intercambia información con estaciones terrestres. Las mediciones de la propia nave se conocen como telemetría.','Exchanges information with ground stations. Measurements of the spacecraft itself are called telemetry.')},
 {name:guidePair('Protección térmica','Thermal protection'),desc:guidePair('El aislamiento y los radiadores ayudan a mantener los equipos dentro de su entorno térmico previsto.','Insulation and radiators help keep equipment within its intended thermal environment.')},
 {name:guidePair('Orientación','Orientation'),desc:guidePair('Mantener una orientación adecuada ayuda a que los instrumentos observen y los paneles reciban luz. Cada misión tiene requisitos propios.','Suitable orientation helps instruments observe and solar arrays receive light. Each mission has its own requirements.')}
];
export const satelliteGuideSections=['principles','systems','models'];
const guideText=value=>typeof value==='object'?localize(value):t(value);
const guideEscape=str=>String(str).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function guideElement(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=guideText(text);if(cls)el.className=cls;return el;}
function guideLink([name,url]){const a=guideElement('a',name,'guide-source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
const G=(x,y,text,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" class="sg-label">${guideEscape(guideText(text))}</text>`;
const lineGuide=(d)=>`<path d="${d}" class="sg-leader"/>`;
const rectGuide=(x,y,w,h,cl='sg-body')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="${cl}"/>`;
function solarGuide(x,y,w,h,cols=5,rows=4){
 let out=rectGuide(x,y,w,h,'sg-solar');for(let i=1;i<cols;i++)out+=lineGuide(`M${x+w*i/cols} ${y}v${h}`);for(let j=1;j<rows;j++)out+=lineGuide(`M${x} ${y+h*j/rows}h${w}`);return out;
}
function guideSvg(markup,desc,viewBox='0 0 400 220'){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',viewBox);svg.setAttribute('role','img');svg.setAttribute('aria-label',guideText(desc));svg.setAttribute('class','sg-diagram');
 // All markup is generated from fixed original paths, fixed number coordinates and escaped authored text.
 svg.innerHTML='<rect width="100%" height="100%" class="sg-bg"/>'+markup;return svg;
}
function schematic(model){
 const [a,b]=model.labels;let drawing='';
 switch(model.id){
 case 'cubesat':drawing=rectGuide(145,55,110,110)+solarGuide(155,65,90,90,4,4)+lineGuide('M145 64 100 27 M255 64 300 27')+lineGuide('M198 65 V38 H75')+G(74,30,a,'start')+lineGuide('M255 145 H294 V173')+G(298,192,b,'end');break;
 case 'smap':drawing=rectGuide(125,111,96,71,'sg-gold')+solarGuide(46,138,78,38,6,2)+lineGuide('M221 125 262 91')+'<ellipse cx="268" cy="65" rx="75" ry="40" class="sg-dish"/><path d="M193 65H343M268 25V105M215 38 321 92M215 92 321 38" class="sg-leader"/><circle cx="268" cy="65" r="5" class="sg-gold"/>'+lineGuide('M330 42 H363 V26')+G(364,19,a,'end')+lineGuide('M80 158 V196')+G(80,212,b);break;
 case 'starlink':drawing=solarGuide(63,48,274,62,10,4)+lineGuide('M195 110V123')+rectGuide(99,124,202,44,'sg-body')+rectGuide(115,136,170,20,'sg-gold')+lineGuide('M64 77 H30 V24')+G(31,17,a,'start')+lineGuide('M300 146 H350 V192')+G(350,209,b,'end');break;
 case 'geo':drawing=solarGuide(18,83,105,60,7,4)+solarGuide(277,83,105,60,7,4)+lineGuide('M123 113H145M255 113H277')+rectGuide(145,67,110,94,'sg-gold')+'<path d="M174 71Q200 -1 226 71Q200 49 174 71Z" class="sg-dish"/>'+lineGuide('M200 43V20H295')+G(298,17,a,'end')+lineGuide('M60 143V188')+G(60,205,b);break;
 case 'galileo':drawing=solarGuide(18,86,110,52,6,4)+solarGuide(272,86,110,52,6,4)+lineGuide('M128 112H145M255 112H272')+rectGuide(145,60,110,104,'sg-gold')+'<circle cx="200" cy="112" r="26" class="sg-dish"/><path d="M200 92v21l13 8" class="sg-leader"/>'+lineGuide('M255 75 H315 V46')+G(316,35,a,'end')+lineGuide('M200 138 V188')+G(200,205,b);break;
 case 'hubble':drawing=solarGuide(28,82,110,50,7,4)+solarGuide(262,82,110,50,7,4)+lineGuide('M138 107H157M243 107H262')+rectGuide(157,35,86,147)+rectGuide(151,151,98,31)+'<ellipse cx="200" cy="35" rx="43" ry="11" class="sg-dish"/><path d="M157 64H243M157 111H243M157 147H243" class="sg-leader"/>'+lineGuide('M242 52H320V28')+G(320,19,a,'end')+lineGuide('M80 133V174')+G(80,191,b);break;
 case 'webb':{
  // Axial hexagon lattice: 18 tiles surrounding an empty central position.
  const r=17,cx=200,cy=73;
  for(let j=4;j>=0;j--){const y=137+j*7;drawing+=`<path d="M89 ${y+12} 187 ${y-8} 312 ${y+7} 210 ${y+26}Z" class="sg-shield" opacity="${.95-j*.08}"/>`;}
  for(let q=-2;q<=2;q++)for(let v=-2;v<=2;v++){if(Math.abs(q+v)>2||(!q&&!v))continue;const x=cx+Math.sqrt(3)*r*(q+v/2),y=cy+1.5*r*v;const points=Array.from({length:6},(_,j)=>`${(x+.97*r*Math.cos(Math.PI/6+j*Math.PI/3)).toFixed(1)},${(y+.97*r*Math.sin(Math.PI/6+j*Math.PI/3)).toFixed(1)}`).join(' ');drawing+=`<polygon points="${points}" class="sg-gold sg-mirror"/>`;}
  drawing+=lineGuide('M250 48 H348 V28')+G(348,20,a,'end')+lineGuide('M313 170 H355 V190')+G(355,207,b,'end');break;
 }
 }
 return guideSvg(drawing,guidePair('Esquema 2D conceptual de '+guideText(model.name),'Conceptual 2D schematic of '+guideText(model.name)));
}
function principleDiagram(){
 let s='<circle cx="200" cy="108" r="26" class="sg-earth"/><path d="M185 92q12-9 18 4l-4 12-13 1m21 3 13 1-6 15-9 4" class="sg-land"/><circle cx="200" cy="108" r="49" class="sg-orbit sg-orbit-near"/><circle cx="200" cy="108" r="76" class="sg-orbit"/><circle cx="200" cy="108" r="99" class="sg-orbit sg-orbit-far"/><circle cx="249" cy="108" r="5" class="sg-point"/><circle cx="200" cy="32" r="5" class="sg-point"/><circle cx="101" cy="108" r="5" class="sg-point"/>';
 s+=lineGuide('M249 108H290V90')+G(293,85,'LEO','start')+lineGuide('M200 32H290')+G(293,26,'MEO','start')+lineGuide('M101 108H52V88')+G(49,84,'GEO','end')+G(200,112,guidePair('Tierra','Earth'));
 return guideSvg(s,guidePair('Órbitas conceptuales alrededor de la Tierra, no a escala','Conceptual Earth orbits, not to scale'));
}
function architectureDiagram(){
 const boxes=[[20,36,165,48,guidePair('Energía','Power')],[215,36,165,48,guidePair('Carga útil','Payload')],[20,112,165,48,guidePair('Plataforma','Bus')],[215,112,165,48,guidePair('Datos y comunicación','Data & communications')]];
 let s='';for(const [x,y,w,h,title] of boxes){s+=rectGuide(x,y,w,h,'sg-block')+G(x+w/2,y+h/2+4,title);}
 s+=lineGuide('M102 84V112 M297 84V112 M185 136H215 M185 60H215')+'<circle cx="102" cy="98" r="3" class="sg-point"/><circle cx="297" cy="98" r="3" class="sg-point"/><circle cx="200" cy="136" r="3" class="sg-point"/>'+G(200,193,guidePair('Relaciones funcionales · sin conexiones físicas','Functional relationships · no physical wiring'));
 return guideSvg(s,guidePair('Relación entre energía, carga útil, plataforma y datos','Relationship between power, payload, spacecraft bus and data'));
}
function guideSourcesRow(sources){const d=guideElement('div',undefined,'sg-sources');for(const src of sources)d.append(guideLink(src));return d;}
function renderPrinciples(root){
 const d=guideElement('div',undefined,'sg-overview'),visual=guideElement('div',undefined,'sg-visual'),copy=guideElement('div',undefined,'sg-text');
 visual.append(principleDiagram(),guideElement('p',guidePair('Representación conceptual; distancias y tamaños no están a escala.','Conceptual illustration; distances and sizes are not to scale.'),'sg-caption'));
 copy.append(guideElement('h3',guidePair('Estar en órbita es caer continuamente','Being in orbit is continuously falling')),guideElement('p',guidePair('La gravedad atrae al satélite hacia la Tierra mientras su movimiento hace que continúe alrededor de ella. No necesita estar suspendido ni apoyarse en el vacío. Algunos observatorios se encuentran en otras órbitas o regiones del sistema solar.','Gravity pulls the satellite toward Earth while its motion carries it around the planet. It does not hang suspended or rest on the vacuum. Some observatories operate in other orbits or regions of the solar system.')));
 const dl=guideElement('dl',undefined,'sg-orbit-list');
 for(const [name,desc] of [['LEO',guidePair('Órbita terrestre baja: común para observación, ciencia y constelaciones de internet.','Low Earth orbit: common for observation, science and internet constellations.')],['MEO',guidePair('Órbita terrestre media: utilizada por muchos sistemas civiles de navegación.','Medium Earth orbit: used by many civilian navigation systems.')],['GEO',guidePair('Órbita geoestacionaria: permite que un satélite parezca fijo visto desde la Tierra, útil para comunicaciones.','Geostationary orbit: a satellite appears fixed as seen from Earth, useful for communications.')]])dl.append(guideElement('dt',name),guideElement('dd',desc));
 copy.append(dl,guideSourcesRow([guideSources.orbit,guideSources.esaOrbit]));d.append(visual,copy);root.append(d);
 const callout=guideElement('div',undefined,'sg-callout');callout.append(guideElement('strong',guidePair('Una misión, dos elementos','One mission, two elements')),guideElement('p',guidePair('La plataforma mantiene los servicios de la nave. La carga útil realiza el objetivo: por ejemplo, tomar imágenes, medir un fenómeno o prestar conectividad. Una misma forma física puede servir a distintas misiones.','The bus maintains spacecraft services. The payload fulfills the objective, such as imaging, measuring a phenomenon or providing connectivity. One physical form can serve different missions.')));root.append(callout);
}
function renderSystems(root){
 const d=guideElement('div',undefined,'sg-overview'),visual=guideElement('div',undefined,'sg-visual'),copy=guideElement('div',undefined,'sg-text');
 visual.append(architectureDiagram(),guideElement('p',guidePair('Mapa funcional educativo. No es un circuito ni una arquitectura de vuelo.','Educational functional map. Not a circuit or flight architecture.'),'sg-caption'));
 copy.append(guideElement('h3',guidePair('Cómo colaboran los sistemas','How systems work together')),guideElement('p',guidePair('Una medición se obtiene en la carga útil, se organiza como datos a bordo y llega a tierra mediante comunicaciones. La plataforma, la energía y la protección ambiental permiten que esos equipos funcionen. El diseño real depende de los requisitos de cada misión.','A measurement is obtained by the payload, organized as data onboard and delivered to the ground through communications. The bus, power and environmental protection enable the equipment to operate. Actual design depends on mission requirements.')),guideSourcesRow([guideSources.basic,guideSources.hubble]));
 d.append(visual,copy);root.append(d);
 const systems=guideElement('div',undefined,'sg-systems');
 satelliteGuideSystems.forEach((system,i)=>{const item=guideElement('article',undefined,'sg-system');item.append(guideElement('small',String(i+1).padStart(2,'0'),'label'),guideElement('h4',system.name),guideElement('p',system.desc));systems.append(item);});root.append(systems);
 const check=guideElement('details',undefined,'sg-check');check.append(guideElement('summary',guidePair('Pregunta de investigación: ¿un fallo de comunicaciones demuestra que la carga útil está dañada?','Research question: does a communications failure prove the payload is damaged?')),guideElement('p',guidePair('No. La ausencia de datos puede deberse a múltiples causas, y por sí sola no permite diagnosticar el estado físico de la carga útil. La evidencia adicional debe distinguirse de las hipótesis.','No. Missing data can have several causes and alone cannot diagnose the payload’s physical condition. Additional evidence must be distinguished from hypotheses.')));root.append(check);
}
function renderModels(root){
 const intro=guideElement('div',undefined,'sg-model-intro');intro.append(guideElement('h3',guidePair('Siete familias y misiones conocidas','Seven known families and missions')),guideElement('p',guidePair('Compara plataformas genéricas con observatorios y constelaciones reales. Los dibujos 2D destacan rasgos reconocibles y funciones, no dimensiones, cableado, coordenadas ni configuraciones de vuelo.','Compare generic platforms with real observatories and constellations. The 2D drawings highlight recognizable features and functions, not dimensions, wiring, coordinates or flight configurations.')));root.append(intro);
 const cards=guideElement('div',undefined,'sg-model-cards');for(const model of satelliteGuideModels){
 const card=guideElement('article',undefined,'sg-model-card');card.dataset.model=model.id;
 const header=guideElement('div',undefined,'sg-model-head');header.append(guideElement('span',model.category,'label'),guideElement('span',model.orbit,'badge'));card.append(header,guideElement('h4',model.name),schematic(model),guideElement('strong',model.purpose),guideElement('p',model.detail),guideLink(model.source));cards.append(card);
 }root.append(cards);
}
export function renderSatelliteAcademy(root,section='principles'){
 root.replaceChildren();if(section==='systems')renderSystems(root);else if(section==='models')renderModels(root);else renderPrinciples(root);
}
