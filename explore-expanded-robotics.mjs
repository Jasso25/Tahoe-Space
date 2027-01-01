import {exMake,exPair,exSlug,exSource} from './explore-expanded-core.mjs';
const robotGroups=[
['Luna','Moon','https://science.nasa.gov/moon/missions/',`Luna 5|URSS|1965|lander|failed
Luna 6|URSS|1965|lander|failed
Luna 7|URSS|1965|lander|failed
Luna 8|URSS|1965|lander|failed
Luna 9|URSS|1966|lander|First soft landing and lunar surface images|Primer alunizaje suave e imágenes de superficie lunar
Luna 13|URSS|1966|lander|successful
Surveyor 1|NASA|1966|lander|First U.S. lunar landing|Primer alunizaje de Estados Unidos
Surveyor 2|NASA|1966|lander|failed
Surveyor 3|NASA|1967|lander|Later visited by Apollo 12 astronauts|Visitado posteriormente por astronautas del Apolo 12
Surveyor 4|NASA|1967|lander|failed
Surveyor 5|NASA|1967|lander|successful
Surveyor 6|NASA|1967|lander|successful
Surveyor 7|NASA|1968|lander|successful
Luna 15|URSS|1969|sample|partial
Luna 16|URSS|1970|sample|First robotic sample return beyond Earth|Primera devolución robótica de muestras extraterrestres
Luna 17|URSS|1970|lander|Delivered Lunokhod 1 to the Moon|Llevó Lunokhod 1 a la Luna
Lunokhod 1|URSS|1970|rover|First robotic rover to explore another world's surface|Primer vehículo robótico en explorar la superficie de otro mundo
Luna 18|URSS|1971|sample|failed
Luna 20|URSS|1972|sample|successful
Lunokhod 2|URSS|1973|rover|Explored the lunar surface|Exploró la superficie lunar
Luna 23|URSS|1974|sample|partial
Luna 24|URSS|1976|sample|successful
Chang'e 3|China|2013|lander|Delivered Yutu rover to lunar surface|Llevó el explorador Yutu a la superficie lunar
Yutu|China|2013|rover|First non-Soviet rover on the Moon|Primer explorador lunar no soviético
Chang'e 4|China|2018|lander|First landing on lunar far side|Primer alunizaje en la cara oculta
Yutu 2|China|2018|rover|Exploration of lunar far side|Exploración de la cara oculta lunar
Beresheet|SpaceIL|2019|lander|failed
Chang'e 5|China|2020|sample|successful
HAKUTO-R Mission 1|ispace|2022|lander|failed
Rashid rover|UAE|2022|rover|failed
Chandrayaan-3|ISRO|2023|lander|Soft landing near lunar south pole|Alunizaje suave cerca del polo sur lunar
Luna 25|Roscosmos|2023|lander|failed
SLIM|JAXA|2023|lander|Soft landing with limited power availability|Alunizaje suave con disponibilidad de energía limitada
Peregrine Mission 1|Astrobotic|2024|lander|failed
IM-1|Intuitive Machines|2024|lander|Commercial lunar landing; limited communications|Alunizaje comercial; comunicaciones limitadas
Chang'e 6|China|2024|sample|First sample return from lunar far side|Primera devolución de muestras de la cara oculta lunar
Blue Ghost 1|Firefly Aerospace|2025|lander|successful
IM-2|Intuitive Machines|2025|lander|Landed; science activity limited|Alunizó; actividad científica limitada
Zond 3|URSS|1965|flyby|successful
Chang'e 5 Test Vehicle|China|2014|flyby|successful`],
['Venus','Venus','https://science.nasa.gov/venus/exploration/',`Venera 1|URSS|1961|flyby|failed
Mariner 1|NASA|1962|flyby|failed
Mariner 2|NASA|1962|flyby|First successful mission to another planet|Primera misión exitosa a otro planeta
Venera 2|URSS|1965|flyby|failed
Venera 4|URSS|1967|descent|successful
Mariner 5|NASA|1967|flyby|successful
Venera 5|URSS|1969|descent|successful
Venera 6|URSS|1969|descent|successful
Venera 7|URSS|1970|lander|First successful Venus landing in NASA chronology|Primer aterrizaje exitoso en Venus según cronología NASA
Venera 8|URSS|1972|descent|successful
Mariner 10|NASA|1973|flyby|First spacecraft to explore Mercury and Venus in one mission|Primera nave en explorar Mercurio y Venus en una misión
Venera 9|URSS|1975|lander|successful
Venera 10|URSS|1975|lander|successful
Pioneer Venus 2|NASA|1978|descent|successful
Venera 11|URSS|1978|lander|successful
Venera 12|URSS|1978|lander|successful
Venera 13|URSS|1981|lander|successful
Venera 14|URSS|1981|lander|successful
Vega 1|URSS|1984|descent|Exploration of Venus and later comet encounter|Exploración de Venus y posterior encuentro con un cometa
Vega 2|URSS|1984|descent|Exploration of Venus and later comet encounter|Exploración de Venus y posterior encuentro con un cometa
IKAROS|JAXA|2010|flyby|successful`],
['Marte','Mars','https://science.nasa.gov/planetary-science/programs/mars-exploration/',`Mariner 4|NASA|1964|flyby|First spacecraft to return close-up Mars images in 1965|Primera nave en devolver imágenes cercanas de Marte en 1965
Mariner 6|NASA|1969|flyby|successful
Mariner 7|NASA|1969|flyby|successful
Mariner 9|NASA|1971–1972|orbiter|First spacecraft to orbit another planet|Primera nave en orbitar otro planeta
Viking 1|NASA|1975–1982|lander|Studied Mars surface, atmosphere and possible life|Estudió superficie, atmósfera y posible vida en Marte
Viking 2|NASA|1975–1980|lander|Independent surface and orbital science mission|Misión independiente de ciencia superficial y orbital
Mars Observer|NASA|1992–1993|orbiter|failed
Mars Global Surveyor|NASA|1996–2006|orbiter|Mapped surface and investigated planet’s atmosphere and interior|Cartografió superficie y estudió atmósfera e interior
Mars Polar Lander|NASA|1999|lander|failed
Mars Odyssey|NASA|2001|orbiter|Mapped distribution of chemical elements and minerals|Cartografió distribución de elementos químicos y minerales
Spirit|NASA|2003–2010|rover|Searched for evidence of past water activity|Buscó evidencia de actividad acuosa pasada
Opportunity|NASA|2003|rover|Searched for evidence of past water activity|Buscó evidencia de actividad acuosa pasada
Phoenix|NASA|2007–2008|lander|Searched for water ice in northern Mars|Buscó hielo de agua en el norte de Marte
InSight|NASA|2018–2022|lander|Studied Mars interior and recorded seismic activity|Estudió interior de Marte y registró actividad sísmica`],
['Sistema Solar','Solar System','https://science.nasa.gov/planetary-science/programs/discovery/',`NEAR Shoemaker|NASA|1996–2001|orbiter|First spacecraft to orbit and land on an asteroid|Primera nave en orbitar y posarse en un asteroide
Stardust|NASA|1999–2011|sample|Collected dust from comet Wild 2 and returned it to Earth|Recolectó polvo del cometa Wild 2 y lo llevó a la Tierra
Genesis|NASA|2001–2004|sample|Returned solar wind samples despite damaged capsule|Devolvió muestras del viento solar pese a daños de cápsula
CONTOUR|NASA|2002|flyby|failed
MESSENGER|NASA|2004–2015|orbiter|Mapped Mercury and confirmed water ice near poles|Cartografió Mercurio y confirmó hielo de agua polar
Dawn|NASA|2007–2018|orbiter|Visited Vesta and Ceres|Visitó Vesta y Ceres
Lucy|NASA|2021|flyby|Studies asteroids associated with Jupiter’s orbit|Estudia asteroides asociados con la órbita de Júpiter
Psyche|NASA|2023|orbiter|Mission to investigate a metal-rich asteroid|Misión para investigar un asteroide rico en metales
Hayabusa2|JAXA|2014|sample|Mission to asteroid Ryugu|Misión al asteroide Ryugu`],
['Sistema Solar','Solar System','https://science.nasa.gov/mission/voyager/mission-overview/',`Voyager 1|NASA|1977|flyby|Explored outer planets and interstellar space|Exploró planetas exteriores y espacio interestelar
Voyager 2|NASA|1977|flyby|Visited all four giant planets|Visitó los cuatro planetas gigantes`],
['Cometa','Comet','https://www.esa.int/missions/about-us/directorates/science/rosetta/rosetta',`Rosetta|ESA|2004–2016|orbiter|Followed and studied comet 67P|Acompañó y estudió el cometa 67P
Philae|ESA|2014|lander|Lander deployed by Rosetta to study a comet surface|Sonda de Rosetta para estudiar superficie de cometa`]];
const robotTypes={lander:['Sonda de superficie','Surface lander','Concebida para investigar un cuerpo celeste desde su superficie.','Designed to investigate a celestial body from its surface.'],rover:['Vehículo explorador','Rover','Vehículo robótico móvil dedicado a la exploración científica de superficie.','Mobile robotic vehicle for scientific surface exploration.'],sample:['Retorno de muestras','Sample-return probe','Misión robótica orientada a recuperar materiales para investigación terrestre.','Robotic mission intended to recover material for study on Earth.'],flyby:['Sonda de sobrevuelo','Flyby probe','Nave científica concebida para observar cuerpos celestes durante un encuentro.','Scientific spacecraft designed to observe celestial bodies during an encounter.'],descent:['Sonda de descenso','Descent probe','Concebida para observar condiciones ambientales durante su campaña de exploración.','Designed to observe environmental conditions during its exploration campaign.'],orbiter:['Sonda orbital','Orbital probe','Nave científica diseñada para estudiar un cuerpo celeste mediante observaciones repetidas.','Scientific spacecraft designed to study a celestial body through repeated observations.']};
const robotStatus={successful:exPair('Misión registrada como exitosa.','Mission recorded as successful.'),failed:exPair('Objetivo principal no logrado.','Primary objective not achieved.'),partial:exPair('Resultado parcial.','Partial outcome.')};
export const roboticsExtra=robotGroups.flatMap(([targetES,targetEN,url,data])=>data.split('\n').map(row=>{const [name,agency,period,type,outcome,es]=row.split('|'),[te,tn,he,hn]=robotTypes[type],result=robotStatus[outcome]||exPair(es,outcome);return exMake('robotics','robot-'+exSlug(name),exPair(name),agency,exPair(te,tn),exPair(te+' · '+targetES+'. '+result.es,tn+' · '+targetEN+'. '+result.en),exPair(he,hn),result,exPair(period+' · hito o etapa de misión',period+' · mission milestone or phase'),[exSource('Cronología de exploración / Exploration chronology',url)],{cadence:exPair('Campaña de misión; frecuencia exacta no verificada.','Mission campaign; exact frequency not verified.')});}));
