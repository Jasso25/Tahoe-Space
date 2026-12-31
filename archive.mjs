import {missions} from './missions.mjs';
import {enrichMissionStudy} from './mission-study.mjs';
import {incidentCases} from './incident-cases.mjs';
import {chihuahuaCompanies} from './chihuahua-companies.mjs';
import {internationalCases,internationalCompanies} from './global-space.mjs';

// Existing cases remain intact; enrich their search metadata only.
const legacyMetadata={
 smap:{organization:'nasa',incidentDate:'2015-07-07',aliases:['Soil Moisture Active Passive','JPL']},
 hubble:{organization:'nasa',incidentDate:'2021-06-13',aliases:['HST','ESA']},
 kepler:{organization:'nasa',incidentDate:'2013-05',aliases:['Kepler K2','K2']},
 webb:{organization:'nasa',incidentDate:'2022-05',aliases:['JWST','James Webb Space Telescope','ESA','CSA']},
 sentinel:{organization:'esa',incidentDate:'2021-12-23',aliases:['Copernicus','Sentinel 1B']},
 intelsat:{organization:'other',incidentDate:'2024-10-19',aliases:['IS-33e','Intelsat 33e']}
};
export const archiveCases=[...missions.map(m=>({...m,...legacyMetadata[m.id],illustration:'model'})),...incidentCases,...internationalCases].map(m=>enrichMissionStudy({...m,regions:m.regions||[...new Set([m.organization==='esa'||m.agency.includes('ESA')?'europe':null,m.organization==='nasa'||m.organization==='spacex'||m.organization==='blueorigin'||m.agency.includes('NASA')?'northamerica':null].filter(Boolean))]}));
export const archiveGroups=['all','nasa','spacex','blueorigin','esa','europe','russia','asia','other','chihuahua'];
export const archiveOutcomes=['all','partial','recovered','ended','anomaly'];
export function normalizeArchiveText(value){
 return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\bspace x\b/g,'spacex').replace(/\bblueorigin\b/g,'blue origin').replace(/\bblue originil\b/g,'blue origin');
}
const flattened=value=>Array.isArray(value)?value.flatMap(flattened):value&&typeof value==='object'?Object.values(value).flatMap(flattened):[String(value??'')];
function matchesRecord(fields,query){
 const tokens=normalizeArchiveText(query).split(/\s+/).filter(Boolean);
 const hay=normalizeArchiveText(flattened(fields).join(' ')),words=hay.split(/\s+/);
 return tokens.length===0||hay.includes(tokens.join(' '))||tokens.every(term=>words.some(word=>term.length===1?word===term:word.includes(term)));
}
const regionWords={northamerica:'Norteamérica North America',europe:'Europa Europe',russia:'Rusia Russia URSS USSR',asia:'Asia'};
export function searchArchive({query='',group='all',outcome='all',directory='all',companyRegion='all'}={}){
 const matched=archiveCases.filter(m=>{
  const regional=!!m.relatedOrganizations?.length;
  if(group!=='all'&&(group==='chihuahua'?!regional:!(m.organization===group||m.organizations?.includes(group)||m.regions?.includes(group))))return false;
  if(outcome!=='all'&&m.severity!==outcome)return false;
  return matchesRecord([m.name,m.agency,m.year,m.incidentDate,m.type,m.incident,m.outcome,m.subsystem,m.aliases,m.country,m.regions?.map(r=>regionWords[r]),m.relatedOrganizations?.map(x=>x.name),regional?'Chihuahua Mexico':'' ],query);
 }).sort((a,b)=>b.incidentDate.localeCompare(a.incidentDate)||a.name.localeCompare(b.name));
 // Local directory is independent of the mission failure list; never infer local attribution.
 const local=group==='chihuahua'||directory==='chihuahua'?chihuahuaCompanies:directory==='international'?internationalCompanies:group==='all'?[...chihuahuaCompanies,...internationalCompanies]:[];
 const companies=local.filter(c=>(companyRegion==='all'||c.region===companyRegion)&&matchesRecord([c.name,c.location,c.aliases,c.programs,regionWords[c.region],c.summary],query));
 return {cases:matched,companies};
}
export const archivePageSize=15;
export function pageArchive(items,page=0,size=archivePageSize){
 const pages=Math.max(1,Math.ceil(items.length/size)),index=Math.max(0,Math.min(pages-1,Math.floor(Number.isFinite(page)?page:0)));
 return {items:items.slice(index*size,(index+1)*size),page:index,pages,total:items.length};
}
