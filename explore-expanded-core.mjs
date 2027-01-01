export const exPair=(es,en=es)=>({es,en});
export const exSource=(label,url)=>({label,url});
export const exSlug=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const exUnknownDev=exPair('Inicio y duración de desarrollo no documentados en la fuente consultada.','Development start and duration not documented in the source consulted.');
const exUnknownCadence=exPair('Frecuencia variable según la misión; la fuente no establece una periodicidad fija.','Frequency varies by mission; the source does not establish a fixed cadence.');
export const exMake=(category,id,name,agency,tag,summary,how,use,period,sources,extra={})=>({id,name,category,agency,tag,summary,how,use,cadence:exUnknownCadence,period,development:exUnknownDev,sources,photo:null,related:[],...extra});
