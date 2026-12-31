// Primary-source audiovisual references. External replays stay on their publisher's platform.
// Only verified NASA SVS visual/archival assets are eligible for an on-demand local HTML5 player.
const studyPair=(es,en)=>({es,en});
const medium=(title,publisher,kind,url,asset)=>({title,publisher,kind,url,...(asset?{asset}:{})});
const nasaAsset=(folder,filename)=>'https://assets.science.nasa.gov/content/dam/science/cds/svs/'+folder+'/'+filename;
export const officialMissionMedia={
 'starship-flight-1':[medium("Starship's First Flight Test",'SpaceX','replay','https://www.youtube.com/watch?v=-1wcilQ58hI')],
 'starship-flight-2':[medium("Starship's Second Flight Test",'SpaceX','overview','https://www.youtube.com/watch?v=C3iHAgwIYtI')],
 'starship-flight-3':[medium("Starship's Third Flight Test",'SpaceX','overview','https://www.youtube.com/watch?v=ApMrILhTulI')],
 'starship-flight-7':[medium("Starship's Seventh Flight Test",'SpaceX','incident-context','https://www.youtube.com/watch?v=Pn6e1O5bEyA')],
 'crew9-disposal':[medium("NASA's SpaceX Crew-9 Launch",'NASA','launch','https://www.youtube.com/watch?v=SKXtysRx0b4')],
 'starship-flight-12':[medium('Starship’s Twelfth Flight Test','SpaceX','replay-page','https://www.spacex.com/launches/starship-flight-12')],
 'starship-flight-13':[medium('Starship’s Thirteenth Flight Test','SpaceX','replay-page','https://www.spacex.com/launches/starship-flight-13')],
 'starship-flight-14':[medium('Starship’s Fourteenth Flight Test','SpaceX','replay-page','https://www.spacex.com/launches/starship-flight-14')],
 'starship-flight-15':[medium('Starship’s Fifteenth Flight Test','SpaceX','replay-page','https://www.spacex.com/launches/starship-flight-15/Starship')],
 'new-shepard-ns23':[medium('New Shepard Mission NS-23 Webcast','Blue Origin','replay','https://www.youtube.com/watch?v=SqAVWvOT-1c')],
 'new-glenn-ng1':[medium('Replay: New Glenn Mission NG-1 Webcast','Blue Origin','replay','https://www.youtube.com/watch?v=KXysNxbGdCg')],
 'new-glenn-ng3':[medium('Replay: New Glenn Mission NG-3 Webcast','Blue Origin','replay','https://www.youtube.com/watch?v=enQ_IXtfm9I')],
 'apollo-13':[medium('Apollo 13: Houston, We’ve Got a Problem','NASA','documentary','https://plus.nasa.gov/video/apollo-13-houston-we-ve-got-a-problem/'),medium('Apollo 13 Moon View Using LRO Data','NASA SVS','visualization','https://science.nasa.gov/svs/apollo-13-moon-view-using-lro-data/',nasaAsset('a000000/a004700/a004791','perilune_annotated_360p30.mp4'))],
 'hubble':[medium('B-roll of the STOCC during the 2021 recovery','NASA SVS','incident-context','https://science.nasa.gov/svs/nasa-returns-hubble-to-science-operations/',nasaAsset('a010000/a013800/a013884','HUBBLE_STOCC_SVS.webm')),medium('NASA Returns Hubble to Science Operations','NASA SVS','documentary','https://svs.gsfc.nasa.gov/13884/')],
 'smap':[medium('SMAP Launch and Deploy','NASA/JPL','visualization','https://science.nasa.gov/svs/smap-launch-and-deploy/',nasaAsset('a030000/a030500/a030577','SMAP_launch_deploy_scan_720p_59.97.mp4'))],
 'kepler':[medium('Kepler Mission Launch','NASA','launch','https://science.nasa.gov/resource/kepler-misson-launch/'),medium('Kepler Passes Planet-Finding Torch to TESS','NASA SVS','visualization','https://science.nasa.gov/svs/kepler-passes-planet-finding-torch-to-tess-animation/',nasaAsset('a020000/a020200/a020284','TESS-Kepler-BFF_10sec_no_logo.mp4'))],
 'webb':[medium('Webb Final Primary Mirror Installation B-roll','NASA SVS','context','https://science.nasa.gov/svs/webb-final-primary-mirror-installation-b-roll/',nasaAsset('a010000/a012100/a012150','Webb_18th_Mirror_Instalation_B-roll-part2-h264.webm'))],
 'galileo':[medium('Galileo at Jupiter','NASA/JPL','overview','https://www.jpl.nasa.gov/videos/galileo-at-jupiter/')],
 'artemis-1':[medium('Artemis I Moon Mission: Launch to Splashdown Highlights','NASA','overview','https://science.nasa.gov/resource/nasas-artemis-i-moon-mission-launch-to-splashdown-highlights/')],
 'insight-mole':[medium('Mars Report: December 20, 2018','NASA/JPL','context','https://www.jpl.nasa.gov/videos/mars-report-december-20-2018/')],
 'starliner-cft':[medium('NASA’s Boeing Crew Flight Test Undocking','NASA','incident-context','https://plus.nasa.gov/scheduled-video/nasas-boeing-crew-flight-test-undocking/')],
 'starliner-oft1':[medium('Boeing Starliner Orbital Flight Test Landing','NASA','incident-context','https://www.youtube.com/watch?v=lPzNHeX7OYM')],
 'genesis':[medium('Genesis Mission Status Report — archival footage links','NASA/JPL','incident-context','https://www.jpl.nasa.gov/news/genesis-mission-status-report-2/'),medium('Genesis and the Importance of Sample Return','NASA/JPL','overview','https://www.jpl.nasa.gov/videos/genesis-and-the-importance-of-sample-return/')],
 'mars-climate-orbiter':[medium('JPL and the Space Age: The Breaking Point','NASA/JPL','documentary','https://plus.nasa.gov/video/jpl-and-the-space-age-the-breaking-point/')],
 'mars-polar-lander':[medium('JPL and the Space Age: The Breaking Point','NASA/JPL','documentary','https://plus.nasa.gov/video/jpl-and-the-space-age-the-breaking-point/')],
 'sentinel':[medium('Sentinel-1B launch campaign — Launch','ESA','launch','https://www.esa.int/esatv/Videos/2023/03/Sentinel-1B_launch_campaign/Sentinel-1B_launch_campaign_-_Launch')],
 'ariane6-first':[medium('Ariane 6 first flight — clean feed','ESA','launch','https://www.esa.int/esatv/Videos/2024/07/Ariane_6_first_flight_-_clean_feed')],
 'ariane5-va241':[medium('SES-14 mission presentation','Arianespace','context','https://www.youtube.com/watch?v=h800YD5fJPs'),medium('Al Yah 3 mission presentation','Arianespace','context','https://www.youtube.com/watch?v=JSc12MxcGI0')]
};
const studyEvent=(date,es,en,des,den,state,source)=>({date,title:studyPair(es,en),detail:studyPair(des,den),state,source});
const flight14='https://www.spacex.com/launches/starship-flight-14';
const smapSource='https://smap.jpl.nasa.gov/news/1247/nasa-soil-moisture-radar-ends-operations-mission-science-continues/';
const starlinerReport='https://www.nasa.gov/news-release/nasa-releases-report-on-starliner-crewed-flight-test-investigation/';
const starlinerDock='https://www.nasa.gov/blogs/spacestation/2024/06/06/boeings-crew-flight-test-on-starliner-docks-to-station/';
const starlinerReturn='https://www.nasa.gov/news-release/nasa-boeing-welcome-starliner-spacecraft-to-earth-close-mission/';
const hubbleSource='https://science.nasa.gov/missions/hubble/nasa-returns-hubble-space-telescope-to-science-operations/';
const studyOverrides={
 'starship-flight-14':{events:[
  studyEvent('2026-09-28','Inicio de la prueba','Test begins','SpaceX realizó la prueba de desarrollo no tripulada.','SpaceX conducted the uncrewed development test.','normal',flight14),
  studyEvent('2026-09-28','Objetivo orbital y carga','Orbit and payload objectives','Según el operador, la prueba alcanzó la órbita por primera vez y realizó el despliegue de 26 satélites comerciales.','According to the operator, the test reached orbit for the first time and deployed 26 commercial satellites.','normal',flight14),
  studyEvent('2026-09-28','Duración de misión reducida','Mission duration reduced','El operador indicó que la duración prevista se redujo después de una anomalía. No se establece aquí una causa física.','The operator reported that planned duration was shortened after an anomaly. No physical cause is established here.','incident',flight14),
  studyEvent('2026-09-28','Retorno al agua','Water return','El operador informó un regreso al agua exitoso. Debe distinguirse del objetivo de duración que no se completó.','The operator reported a successful water return, distinct from the uncompleted duration objective.','partial',flight14)
 ],learning:studyPair('Evalúa cada objetivo por separado: alcanzar órbita y desplegar la carga son resultados informados, mientras que la duración experimental fue menor. Una prueba puede alcanzar objetivos importantes y conservar anomalías sin que su resultado permita determinar su causa.','Evaluate objectives separately: orbit and payload deployment were reported outcomes, while experimental duration was shortened. A test can meet major objectives and still contain anomalies without establishing their cause.')},
 'smap':{add:[
  studyEvent('2015-01-31','Lanzamiento del observatorio','Observatory launch','La misión comenzó para estudiar humedad superficial del suelo y condiciones de congelación.','The mission began to study surface soil moisture and freeze/thaw conditions.','normal','https://smap.jpl.nasa.gov/mission/description/'),
  studyEvent('2015-04-21','Primeros mapas globales','First global maps','JPL publicó los primeros mapas globales de humedad del suelo de la misión.','JPL published the mission’s first global soil moisture maps.','normal',smapSource),
  studyEvent('2015-08-24','Intento final sin recuperación','Final attempt without recovery','JPL informó que las opciones identificadas de recuperación no restablecieron el radar.','JPL reported that the identified recovery options did not restore the radar.','partial',smapSource),
  studyEvent('2015-09-01','Continuidad científica confirmada','Scientific continuity confirmed','JPL anunció que el radar no podía volver a suministrar datos. La resolución prevista para la humedad del suelo pasó de unos 9 km a unos 40 km con el radiómetro, manteniendo la cobertura global.','JPL announced that the radar could no longer provide data. Planned soil-moisture resolution changed from about 9 km to about 40 km using the radiometer, maintaining global coverage.','partial',smapSource),
  studyEvent('2018','Etapa científica primaria completada','Primary science phase completed','El radiómetro continuó aportando observaciones; la fase primaria concluyó y el programa pasó a operaciones extendidas.','The radiometer continued providing observations; the primary phase concluded and the program moved into extended operations.','partial','https://smap.jpl.nasa.gov/mission/description/')
 ],learning:studyPair('Distingue la pérdida de un instrumento de la pérdida del valor científico de toda la misión. La capacidad restante permitió continuar parte de los objetivos.','Distinguish loss of one instrument from loss of the mission’s scientific value. Remaining capability allowed some objectives to continue.')},
 'hubble':{add:[studyEvent('2021-07-13','Revisión formal','Formal review','NASA informó que terminó una revisión formal de las actividades relacionadas con la posible recuperación, mientras la causa seguía investigándose.','NASA reported completion of a formal review of activities related to possible recovery while the cause remained under investigation.','partial',hubbleSource),studyEvent('2021-07-14','Evaluación pública de la causa posible','Public assessment of possible cause','NASA explicó que el problema podía estar relacionado con una unidad de alimentación. Se comunicó como posibilidad, no como certeza.','NASA explained that the issue might relate to a power-control unit; that was communicated as a possibility, not certainty.','incident',hubbleSource)],learning:studyPair('La recuperación de las observaciones es verificable independientemente de la hipótesis sobre la causa. Esta distinción evita confundir evidencia de desempeño con un diagnóstico definitivo.','Recovery of observations is verifiable independently of the causal hypothesis. This avoids confusing performance evidence with a definitive diagnosis.')},
 'starliner-cft':{add:[
  studyEvent('2024-06-06','Llegada a la estación','Arrival at the station','La tripulación y la nave llegaron a la Estación Espacial Internacional.','The crew and spacecraft arrived at the International Space Station.','normal',starlinerDock),
  studyEvent('2024-09-06','Regreso sin tripulación','Uncrewed return','Starliner aterrizó sin sus dos ocupantes tras la decisión de NASA de priorizar la seguridad.','Starliner landed without its two occupants after NASA’s decision to prioritize safety.','partial',starlinerReturn),
  studyEvent('2025-03-18','Tripulación de regreso','Crew returns','Los astronautas regresaron a la Tierra a bordo de Crew-9, una misión distinta.','The astronauts returned to Earth aboard Crew-9, a different mission.','recovered',starlinerReport)
 ],learning:studyPair('Una llegada y un aterrizaje exitosos no equivalen a completar el itinerario tripulado previsto. Conviene separar los resultados del vehículo, el retorno de la tripulación y la evaluación institucional.','Successful arrival and landing do not equal completing the planned crewed itinerary. Separate spacecraft outcomes, crew return, and institutional assessment.')},
 'apollo-13':{learning:studyPair('El objetivo científico original fue cancelado, pero el retorno de los astronautas se logró. El análisis del éxito debe reconocer cuál era el objetivo inicial y cuál fue el objetivo de seguridad posteriormente adoptado.','The original science objective was canceled, but the astronauts returned. An assessment of success must distinguish the original objective from the later safety objective.')},
 'artemis-1':{learning:studyPair('Un resultado exitoso de vuelo y una anomalía observada en la inspección posterior pueden coexistir. Los hallazgos publicados no equivalen a una certificación independiente de vuelos futuros.','A successful flight outcome and a postflight inspection finding can coexist. Published findings do not amount to independent certification of future flights.')},
 'new-shepard-ns23':{learning:studyPair('El resultado de la cápsula y sus cargas debe distinguirse del resultado del vehículo de prueba. El cierre de una investigación no convierte una misión parcial en éxito completo.','Distinguish the capsule and payload outcome from that of the test vehicle. Investigation closure does not turn a partial mission into a complete success.')},
 'new-glenn-ng1':{learning:studyPair('La capacidad orbital demostrada y la recuperación incompleta son dos resultados diferentes. Una clasificación binaria oculta esa diferencia importante.','Demonstrated orbital capability and incomplete recovery are separate outcomes. A binary classification obscures that important distinction.')}
};
export function enrichMissionStudy(m){
 const extra=studyOverrides[m.id];if(!extra)return m;
 const original=m.id==='smap'?m.events.filter(e=>e.date!=='2015-08'):m.events;const events=extra.events??[...original,...(extra.add??[])].sort((a,b)=>a.date.localeCompare(b.date));
 const sources=[...m.sources];for(const ev of events)if(ev.source&&!sources.some(s=>s[1]===ev.source))sources.push([m.agency+' · '+ev.date,ev.source]);
 return {...m,events,sources,...(extra.learning?{studyLearning:extra.learning}:{})};
}
export function missionStudyBranches(m){
 if(!m)return [];
 return [
  {key:'objective',title:'Objetivos y alcance',fields:[['Objetivo inicial',m.purpose],['Tipo de misión',m.type]]},
  {key:'evidence',title:'Evidencia y resultados',fields:[['Incidente documentado',m.evidence],['Sistema o aspecto afectado',m.subsystem],['Resultado documentado',m.outcome]]},
  {key:'learning',title:'Límites y aprendizaje',fields:[['Qué no demuestra el expediente',m.limits],['Aprendizaje del caso',m.studyLearning??m.answer],['Pregunta para investigar',m.question]]}
 ];
}

// Only recognize actual YouTube video links. Never embed arbitrary hosts or untrusted markup.
export function youtubeVideoId(value){
 try{const u=new URL(String(value).trim());if(u.protocol!=='https:'||u.username||u.password||u.port)return null;const host=u.hostname.toLowerCase();let id;if(host==='youtu.be')id=u.pathname.split('/')[1];else if(['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(host)){if(u.pathname==='/watch')id=u.searchParams.get('v');else if(/^\/(embed|shorts|live)\//.test(u.pathname))id=u.pathname.split('/')[2];}return typeof id==='string'&&/^[A-Za-z0-9_-]{11}$/.test(id)?id:null;}catch{return null;}
}
export function youtubeEmbedURL(value,origin=''){const id=youtubeVideoId(value);if(!id)return null;const u=new URL('https://www.youtube-nocookie.com/embed/'+id);if(/^https?:\/\//.test(origin))u.searchParams.set('origin',origin);u.searchParams.set('playsinline','1');return u.href;}
