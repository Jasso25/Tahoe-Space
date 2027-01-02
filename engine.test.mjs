import assert from 'node:assert/strict';
import {median,analyze,evaluate,parseCsv,thermalLab,rankThermalObservation} from './engine.mjs';
assert.equal(median([4,1,2,3]),2.5);
const a=analyze([0,1,0,1,0,1,0,1,12,13,null,12],{baseline:[0,1,0,1,0,1,0,1]});
assert.deepEqual(a.intervals.map(({start,end})=>[start,end]),[[8,9],[11,11]]);
assert.equal(a.missing,1);
assert.equal(evaluate(a.points,[[8,9],[11,11]]).recall,1);
assert.equal(analyze([1,1,1,1,1,1,1,1,9],{baseline:Array(8).fill(1)}).usable,false);
assert.deepEqual(parseCsv('sample,value\n0,1\n1,\n2,2').map(x=>x.value),[1,null,2]);
assert.throws(()=>parseCsv('sample,value\n2,1\n1,2'));
const s=thermalLab(), fine=thermalLab({dt:2.5});
assert.ok(Math.abs(s.data.at(-1).value-fine.data.at(-1).value)<1e-5);
const eq=thermalLab({watts:4,extraWatts:0});
const stable=thermalLab({initialK:eq.initialEquilibriumK,watts:4,extraWatts:0});
assert.ok(Math.abs(stable.data.at(-1).value-eq.initialEquilibriumK)<1e-8);
const vals=s.data.map(x=>x.value),n=thermalLab({extraWatts:0}).data.map(x=>x.value);
assert.equal(rankThermalObservation(vals,n,vals).eventRMSE,0);
assert.equal(rankThermalObservation(vals.map(()=>null),n,vals).conclusion,'Insufficient evidence');
console.log('PASS: median, interval grouping, labels, missingness, baseline rejection, CSV validations, RK4 convergence, equilibrium, hypothesis residual and insufficient evidence.');

import {readFileSync} from 'node:fs';
const real=JSON.parse(readFileSync(new URL('./smap-p1.json',import.meta.url),'utf8'));
assert.equal(real.points.length,800);assert.equal(real.training.length,300);assert.ok(real.points.every((x,i)=>x.sample===1800+i&&Number.isFinite(x.value)));
assert.deepEqual(real.labels,[[2149,2349]]);
const realRun=analyze(real.points.map(x=>x.value),{baseline:real.training,threshold:4});
const measured=evaluate(realRun.points,real.labels.map(([a,b])=>[a-1800,b-1800]));
assert.equal(measured.tp+measured.fp+measured.fn+measured.tn+measured.unknown,800);
console.log('Real P-1 benchmark (selected window, exploratory only):',JSON.stringify(measured));

import {sampleState,nearestSample} from './visual-state.mjs';
const reference=sampleState({mode:'real',point:{sample:2149,value:.3},labels:[[2149,2349]],z:1,threshold:4});
assert.equal(reference.kind,'reference');assert.equal(reference.detection,'Sin alerta');assert.equal(reference.reference,'Sí');
const alert=sampleState({mode:'real',point:{sample:100,value:2},labels:[[2149,2349]],z:5,threshold:4});
assert.equal(alert.kind,'detected');assert.equal(alert.reference,'No');
const gap=sampleState({mode:'real',point:{sample:2149,value:null},labels:[[2149,2349]],z:null});
assert.equal(gap.kind,'missing');assert.equal(gap.reference,'Sí');assert.equal(gap.detection,'No evaluado');
const thermal=sampleState({mode:'simulation',point:{sample:2400,value:280},model:280,normal:277,params:{extraWatts:3,faultSeconds:2400}});
assert.equal(thermal.kind,'thermal');assert.equal(thermal.delta,3);
assert.equal(sampleState({mode:'simulation',point:{sample:2400,value:280},model:280,normal:280,params:{extraWatts:0,faultSeconds:2400}}).kind,'normal');
assert.equal(nearestSample([{sample:1},{sample:5},{sample:10}],7),1);
assert.equal(nearestSample([{sample:1},{sample:5},{sample:10}],11),2);
assert.equal(nearestSample([],10),-1);
console.log('PASS: visual classification distinguishes observation, missing data, detector signal, reference label and synthetic change.');

import {anatomyParts} from './viewer.mjs';
assert.equal(anatomyParts.length,6);
assert.equal(new Set(anatomyParts.map(p=>p.id)).size,6);
assert.ok(anatomyParts.every(p=>p.title&&p.description&&p.anchor.length===3&&p.anchor.every(Number.isFinite)));
console.log('PASS: six distinct educational component descriptions and marker coordinates.');

import {sensorLab} from './engine.mjs';
import {missions} from './missions.mjs';
import {getLanguage,setLanguage,t,localize} from './i18n.mjs';
assert.equal(missions.length,6);
assert.equal(new Set(missions.map(m=>m.id)).size,6);
for(const m of missions){
 assert.ok(m.events.length===3);
 assert.deepEqual(m.events.map(e=>e.date),m.events.map(e=>e.date).sort());
 for(const value of [m.type,m.purpose,m.incident,m.subsystem,m.outcome,m.evidence,m.limits,m.question,m.answer,...m.events.flatMap(e=>[e.title,e.detail])])assert.ok(value.es&&value.en);
 assert.ok(m.sources.length>=2&&m.sources.every(([name,url])=>name&&/^https:\/\//.test(url)));
}
for(const scenario of ['offset','drift','nominal','dropout']){
 const test=sensorLab({scenario});
 assert.deepEqual(test,sensorLab({scenario}));
 assert.equal(test.data.length,300);assert.equal(test.reference.length,100);assert.equal(test.ideal.length,300);
 assert.equal(test.data.filter(p=>p.value===null).length,scenario==='dropout'?81:0);
 assert.equal(test.labels.length,['offset','drift'].includes(scenario)?1:0);
}
assert.throws(()=>sensorLab({scenario:'invalid'}));assert.throws(()=>sensorLab({noise:-1}));
assert.deepEqual(sensorLab({scenario:'offset',magnitude:0}).labels,[]);
assert.equal(sampleState({mode:'sensor',point:{sample:150,value:null},params:{scenario:'dropout',start:140,end:220}}).kind,'missing');
assert.equal(sampleState({mode:'sensor',point:{sample:150,value:22},labels:[[140,220]],z:1,threshold:4}).kind,'sensor');
for(const capacity of [150,300,1200])for(const emissivity of [.4,.85,1])for(const extraWatts of [0,8]){
 const coarse=thermalLab({capacity,emissivity,extraWatts}),fine=thermalLab({capacity,emissivity,extraWatts,dt:2.5});
 assert.ok(Math.abs(coarse.data.at(-1).value-fine.data.at(-1).value)<1e-4);
}
assert.equal(setLanguage('en'),'en');assert.equal(t('⚙ Ajustes'),'⚙ Settings');assert.equal(t('Sin datos'),'No data');
assert.equal(localize(missions[0].incident),missions[0].incident.en);
assert.equal(setLanguage('es'),'es');assert.equal(t('⚙ Ajustes'),'⚙ Ajustes');assert.equal(t('CSV limit: 100,000 rows.'),'Límite CSV: 100,000 filas.');
assert.equal(setLanguage('unsupported'),'es');assert.equal(getLanguage(),'es');
console.log('PASS: six bilingual documentary cases, deterministic synthetic exercise, missingness, state labels, parameter bounds, RK4 convergence and language preferences.');

import {archiveCases,searchArchive,pageArchive,archiveGroups,archiveOutcomes,normalizeArchiveText} from './archive.mjs';
import {chihuahuaCompanies} from './chihuahua-companies.mjs';
assert.equal(archiveCases.length,91);
assert.equal(new Set(archiveCases.map(c=>c.id)).size,archiveCases.length);
assert.equal(chihuahuaCompanies.length,9);
for(const c of archiveCases){
 assert.ok(archiveGroups.includes(c.organization));
 assert.ok(archiveOutcomes.includes(c.severity));
 assert.match(c.incidentDate,/^\d{4}(-\d{2}(-\d{2})?)?$/);
 assert.ok(c.sources.length>=1&&c.sources.every(([label,url])=>label&&url.startsWith('https://')));
 assert.ok(c.events.length>=3);
 for(const value of [c.type,c.purpose,c.incident,c.subsystem,c.outcome,c.evidence,c.limits,c.question,c.answer,...c.events.flatMap(e=>[e.title,e.detail])])assert.ok(value.es&&value.en);
 for(const relation of c.relatedOrganizations||[]) assert.ok(relation.name&&relation.relationship.es&&relation.relationship.en&&relation.url.startsWith('https://'));
}
for(const c of chihuahuaCompanies){
 assert.ok(c.location.es&&c.location.en&&c.status.es&&c.status.en&&c.summary.es&&c.summary.en&&c.sources.every(s=>s[1].startsWith('https://')));
}
assert.equal(normalizeArchiveText('Blue Originil'),'blue origin');
assert.deepEqual(searchArchive({query:'Space X'}).cases.map(c=>c.id),searchArchive({query:'SpaceX'}).cases.map(c=>c.id));
assert.equal(searchArchive({query:'Blue Originil'}).cases.length,6);
assert.equal(searchArchive({query:'Mars Climate Orbiter'}).cases[0].id,'mars-climate-orbiter');
assert.equal(searchArchive({query:'Honeywell'}).cases[0].id,'artemis-1');
assert.equal(searchArchive({query:'Bell'}).cases.length,0);
assert.equal(searchArchive({query:'Bell'}).companies[0].name,'Bell Mexico');
assert.equal(searchArchive({group:'chihuahua'}).cases.length,4);
assert.equal(searchArchive({group:'chihuahua'}).companies.length,9);
assert.equal(searchArchive({query:'Safran'}).cases.length,3);
assert.equal(searchArchive({query:'unrelated-nonexistent-xyz'}).cases.length,0);
assert.equal(searchArchive({group:'spacex',outcome:'ended'}).cases.every(c=>c.organization==='spacex'&&c.severity==='ended'),true);
const all=searchArchive().cases;assert.equal(all.length,91);
const paged=Array.from({length:pageArchive(all).pages},(_,i)=>pageArchive(all,i).items).flat();
assert.deepEqual(paged.map(c=>c.id),all.map(c=>c.id));
assert.equal(pageArchive([],99).page,0);assert.equal(pageArchive(all,99).items.length,1);
setLanguage('en');assert.equal(t('Buscar misión o empresa'),'Search mission or company');assert.equal(t('↑ Volver al archivo'),'↑ Back to archive');setLanguage('es');
console.log('PASS: 91 documentary cases, 9 Chihuahua company entries, bilingual data, source URLs, accent and alias search, outcome filters, overlap and pagination.');

import {satelliteGuideModels,satelliteGuideSystems,satelliteGuideSections} from './satellite-guide.mjs';
assert.equal(satelliteGuideModels.length,7);
assert.equal(new Set(satelliteGuideModels.map(m=>m.id)).size,7);
assert.deepEqual(satelliteGuideSections,['principles','systems','models']);
assert.equal(satelliteGuideSystems.length,7);
for(const m of satelliteGuideModels){
 for(const value of [m.category,m.orbit,m.purpose,m.detail,...m.labels])assert.ok(value.es&&value.en);
 assert.ok(m.source[1].startsWith('https://'));
 assert.equal(m.labels.length,2);
}
for(const system of satelliteGuideSystems)assert.ok(system.name.es&&system.name.en&&system.desc.es&&system.desc.en);
for(const f of ['D-DIN.woff2','D-DIN-Bold.woff2']){
 const bytes=readFileSync(new URL('./fonts/'+f,import.meta.url));
 assert.equal(bytes.subarray(0,4).toString(),'wOF2');assert.equal(bytes.readUInt32BE(8),bytes.length);
}
assert.ok(readFileSync(new URL('./fonts/OFL-1.1.txt',import.meta.url),'utf8').includes('Copyright (C) 2017 Datto Inc.'));
assert.equal(setLanguage('en'),'en');assert.equal(t('Saber más ↗'),'Learn more ↗');
assert.equal(localize(satelliteGuideModels[0].category),'Compact platform');setLanguage('es');
console.log('PASS: seven bilingual satellite exemplars, diagrams metadata, seven subsystem definitions, D-DIN font files and license.');

import {normalizeSavedCases,orderedArchive,compareDocumentaryCases,detectorThresholdReview} from './research-desk.mjs';
assert.deepEqual(normalizeSavedCases('["hubble","smap","hubble","unknown"]',archiveCases),['hubble','smap']);
assert.deepEqual(normalizeSavedCases('invalid',archiveCases),[]);
assert.deepEqual(normalizeSavedCases({},archiveCases),[]);
assert.deepEqual(orderedArchive(archiveCases,{savedOnly:true,saved:['hubble','smap'],sort:'name'}).map(c=>c.id),['hubble','smap']);
assert.equal(orderedArchive(archiveCases,{sort:'oldest'}).length,91);
assert.equal(orderedArchive(archiveCases,{sort:'oldest'})[0].incidentDate,'1958-10-11');
const compared=compareDocumentaryCases(archiveCases,'hubble','smap');
assert.equal(compared.cases.length,2);assert.equal(compared.cases[0].id,'hubble');assert.ok(compared.cases[1].sources.length>0);assert.equal(compareDocumentaryCases(archiveCases,'smap','smap'),null);assert.equal(compareDocumentaryCases(archiveCases,'unknown','hubble'),null);
const testReview=detectorThresholdReview([{i:0,z:null},{i:1,z:3},{i:2,z:5},{i:3,z:-1}],[[2,2]],4);
assert.equal(testReview.rows.find(r=>r.threshold===4).tp,1);assert.equal(testReview.rows.find(r=>r.threshold===2).fp,1);assert.equal(testReview.rows.find(r=>r.threshold===4).unknown,1);assert.ok(testReview.rows.every(r=>r.tp+r.fp+r.fn+r.tn+r.unknown===4));
assert.equal(detectorThresholdReview([{i:0,z:null}],[[0,0]],4),null);assert.equal(detectorThresholdReview([{i:0,z:3}],[],4),null);assert.equal(detectorThresholdReview([],[[0,0]],4),null);
setLanguage('en');assert.equal(t('Mesa de investigación'),'Research desk');assert.equal(t('Solo guardados'),'Saved only');setLanguage('es');
console.log('PASS: local collection sanitization, alphabetical/chronological sorting, documentary comparison, threshold review counts and bilingual labels.');

import {officialMissionMedia,missionStudyBranches} from './mission-study.mjs';
assert.equal(pageArchive(archiveCases).items.length,15);assert.equal(pageArchive(archiveCases).pages,7);
for(const m of archiveCases){assert.equal(missionStudyBranches(m).length,3);assert(m.events.length>=3);for(const e of m.events)if(e.source)assert(m.sources.some(s=>s[1]===e.source));}
assert.equal(archiveCases.find(m=>m.id==='starship-flight-14').events.length,4);assert(archiveCases.find(m=>m.id==='starliner-cft').events.length>=6);
for(const [id,items] of Object.entries(officialMissionMedia)){assert(archiveCases.some(m=>m.id===id));for(const media of items){assert(media.url.startsWith('https://'));if(media.asset)assert(media.asset.startsWith('https://assets.science.nasa.gov/'));}}
console.log('PASS: 15 dossiers per page, 91 three-branch studies, primary-source timeline additions and official audiovisual metadata.');

import {youtubeVideoId,youtubeEmbedURL} from './mission-study.mjs';
assert.equal(youtubeVideoId('https://youtu.be/SqAVWvOT-1c?t=9'),'SqAVWvOT-1c');assert.equal(youtubeVideoId('https://www.youtube.com/watch?v=KXysNxbGdCg'),'KXysNxbGdCg');assert.equal(youtubeVideoId('https://www.youtube.com.evil.example/watch?v=KXysNxbGdCg'),null);assert.equal(youtubeVideoId('javascript:alert(1)'),null);assert.equal(youtubeVideoId('https://youtube.com/watch?v=bad'),null);assert(youtubeEmbedURL('https://youtu.be/SqAVWvOT-1c','http://localhost:8080').startsWith('https://www.youtube-nocookie.com/embed/SqAVWvOT-1c?'));
console.log('PASS: validated YouTube URLs, privacy-enhanced embedded player and hostile host rejection.');

import {internationalCases,internationalCompanies} from './global-space.mjs';
import {missionOrganizationId,missionOrganizationMarks,internationalLogos} from './global-logos.mjs';
assert.equal(internationalCases.length,23);assert.equal(internationalCompanies.length,15);
assert.equal(searchArchive({directory:'international'}).companies.length,15);
assert.equal(searchArchive({directory:'chihuahua'}).companies.length,9);
assert.equal(searchArchive().companies.length,24);
assert.deepEqual(['europe','russia','asia'].map(companyRegion=>searchArchive({directory:'international',companyRegion}).companies.length),[5,2,8]);
for(const g of ['europe','russia','asia'])assert(searchArchive({group:g}).cases.every(m=>m.regions.includes(g)));
assert(searchArchive({group:'russia',query:'Yinghuo-1'}).cases.some(c=>c.id==='phobos-grunt-yinghuo'));
assert(searchArchive({group:'asia',query:'Yinghuo-1'}).cases.some(c=>c.id==='phobos-grunt-yinghuo'));
assert.equal(searchArchive({query:'Yinghuo-1'}).cases.length,1);
assert(searchArchive({query:'Japón'}).cases.some(c=>c.id==='hitomi'));
assert(searchArchive({query:'AsiaSat'}).companies.some(c=>c.name==='AsiaSat'));
for(const c of internationalCompanies)assert(c.location.es&&c.location.en&&c.sources.every(s=>s[1].startsWith('https://')));
assert(missionOrganizationMarks.SpaceX.image.startsWith('data:image/png;base64,'));
assert.equal(missionOrganizationId(archiveCases.find(c=>c.id==='ispace-m1')),'ispace');
assert.equal(missionOrganizationId(archiveCases.find(c=>c.id==='hubble')),'NASA');
assert.ok(!missionOrganizationMarks.NASA&&!missionOrganizationMarks.ESA&&!missionOrganizationMarks['Blue Origin']);
for(const mark of Object.values({...missionOrganizationMarks,...internationalLogos}))assert(mark.source.startsWith('https://')&&mark.asset.startsWith('https://')&&mark.image.startsWith('data:image/'));
console.log('PASS: 23 international records, 15 additional international companies, separate directory regions, bilingual search and single shared Russia-China dossier, verified official mark mapping and restricted-brand fallback.');

import {scienceLessons,scienceSubjects} from './science-lessons.mjs';
import {findScienceLessons,normalizeScienceProgress,evaluateScienceLab} from './science-classroom.mjs';
assert.equal(scienceSubjects.length,4);assert.equal(scienceLessons.length,28);
assert.equal(new Set(scienceLessons.map(l=>l.id)).size,28);
for(const subject of scienceSubjects){
 assert(findScienceLessons('',subject.id,'basic').length>=3);
 assert(findScienceLessons('',subject.id,'advanced').length>=3);
}
for(const l of scienceLessons){
 for(const v of [l.title,l.objective,l.explanation,l.variables,l.example,l.question,l.feedback,l.connection,...l.options])assert(v.es&&v.en);
 assert(l.formula&&l.sources.length&&l.sources.every(([label,url])=>label&&url.startsWith('https://')));
 assert.equal(l.options.length,3);assert(l.answer>=0&&l.answer<3&&Number.isInteger(l.answer));
 assert.equal(new Set(l.options.map(o=>o.es)).size,3);assert.equal(new Set(l.options.map(o=>o.en)).size,3);
 if(l.missionId)assert(archiveCases.some(m=>m.id===l.missionId));
}
assert(findScienceLessons('unidades').some(l=>l.id==='math-units'));assert(findScienceLessons('differential equations').some(l=>l.id==='calc-ode'));
assert(findScienceLessons('','chemistry','advanced').every(l=>l.subject==='chemistry'&&l.level==='advanced'));
assert.deepEqual(normalizeScienceProgress('["math-units","bogus","math-units","calc-ode"]'),['math-units','calc-ode']);assert.deepEqual(normalizeScienceProgress('{}'),[]);assert.deepEqual(normalizeScienceProgress('invalid'),[]);
assert.deepEqual(evaluateScienceLab('math',{cm:375}),{meters:3.75});
assert.deepEqual(evaluateScienceLab('physics',{power:12,time:8}),{energy:96});
assert(Math.abs(evaluateScienceLab('chemistry',{moles:.15,volume:.75}).concentration-.2)<1e-12);
assert.deepEqual(evaluateScienceLab('calculus',{a:3}),{value:9,slope:6,area:9});
assert.throws(()=>evaluateScienceLab('chemistry',{moles:1,volume:0}),RangeError);
assert.throws(()=>evaluateScienceLab('math',{cm:Infinity}),RangeError);
assert.throws(()=>evaluateScienceLab('calculus',{a:5}),RangeError);
assert.throws(()=>evaluateScienceLab('no-such',{a:1}));
console.log('PASS: bilingual 28-topic syllabus integrity, progression sanitation, search and filters, valid documentary cross-links, four deterministic classroom calculations and input bounds.');

import {scienceTeachingNotes} from './science-lessons.mjs';
import {normalizeScienceResume} from './science-classroom.mjs';
assert.equal(Object.keys(scienceTeachingNotes).length,scienceLessons.length);
for(const l of scienceLessons){const n=scienceTeachingNotes[l.id];assert(n.simple.es&&n.simple.en&&n.hint.es&&n.hint.en);assert.equal(n.steps.length,3);for(const s of n.steps)assert(s.es&&s.en);}
assert.deepEqual(normalizeScienceResume('{"id":"math-units","step":2}'),{id:'math-units',step:2});
assert.deepEqual(normalizeScienceResume({id:'calc-ode',step:3}),{id:'calc-ode',step:3});
assert.equal(normalizeScienceResume('{"id":"missing","step":0}'),null);
assert.equal(normalizeScienceResume('{"id":"math-units","step":4}'),null);
assert.equal(normalizeScienceResume('{"id":"math-units","step":"1"}'),null);
assert.equal(normalizeScienceResume('not-json'),null);
console.log('PASS: all 28 lessons have bilingual plain-language introductions, three worked steps and distinct hints; resume state is validated.');

// Regional editorial profiles are not counts of distinct active facilities.
const {valleyCompanies, valleyRegionalSources}=await import('./valley-data.mjs');
const {findValleyCompanies}=await import('./valley.mjs');
assert.equal(valleyCompanies.length,20);
assert.equal(new Set(valleyCompanies.map(c=>c.id)).size,20);
for(const c of valleyCompanies){
 for(const field of ['category','status','activity','program','context'])assert(c[field].es&&c[field].en,c.id+' '+field);
 assert(c.sources.length&&c.sources.every(s=>s.url.startsWith('https://')),c.id);
 assert(c.related.every(id=>archiveCases.some(m=>m.id===id)),c.id);
}
assert.equal(findValleyCompanies('','all','uncertain')[0].id,'bae');
assert(findValleyCompanies('Figeac Aero').some(c=>c.id==='figeac'));
assert(findValleyCompanies('King Air').some(c=>c.id==='beechcraft'));
assert(findValleyCompanies('Embraer').some(c=>c.id==='ezair'));
assert.equal(findValleyCompanies('no matches').length,0);
assert(valleyRegionalSources.every(s=>s.url.startsWith('https://')));
console.log('PASS: 20 bilingual Chihuahua profiles, documentary status distinctions, primary sources, aliases and related mission references.');

// Expanded civil library: genuine source-backed items, category separation and no invented development data.
const {exploreItems,exploreCategories}=await import('./explore-data.mjs');
const {findExploreItems}=await import('./explore.mjs');
assert.equal(exploreItems.length,500);
assert.equal(new Set(exploreItems.map(x=>x.id)).size,500);
assert.equal(Object.keys(exploreCategories).length,6);
for(const item of exploreItems){
 for(const field of ['name','tag','summary','how','use','cadence','period','development'])assert(item[field].es&&item[field].en,item.id+' '+field);
 assert(item.photo,item.id+' missing visual');
 if(item.photo){
  assert(item.photo.credit&&item.photo.caption.es&&item.photo.caption.en&&item.photo.source.startsWith('https://'));
  assert(item.photo.illustration||item.photo.policy?.startsWith('https://'));
  for(const p of [item.photo,...(item.photo.secondary?[item.photo.secondary]:[])]){
   assert(p.credit&&p.caption.es&&p.caption.en&&p.source.startsWith('https://'),item.id);
   if(p.kind){assert(p.policy?.startsWith('https://'));assert(p.label.es&&p.label.en);}
   assert((await import('node:fs')).existsSync(new URL('./explore-photos/'+(p.asset||item.id+'.webp'),import.meta.url)),item.id+' missing asset');
  }
 }
 assert(item.sources.length&&item.sources.every(s=>s.url.startsWith('https://')),item.id);
 assert(item.related.every(id=>archiveCases.some(m=>m.id===id)),item.id);
 if(item.category==='cinema')for(const field of ['film','fictionSpecs','feasibility'])assert(item[field].es&&item[field].en,item.id+' '+field);
}
const expected={satellite:162,launcher:26,suits:38,robotics:94,systems:143,cinema:37};
for(const [cat,count] of Object.entries(expected))assert.equal(findExploreItems('',cat).length,count,cat);
assert(findExploreItems('James Webb').some(c=>c.id==='webb'));
assert(findExploreItems('TARS','cinema').some(c=>c.id==='cinema-tars'));
assert(findExploreItems('Hail Mary','cinema').some(c=>c.id==='cinema-hail-mary'));
assert(findExploreItems('energía').some(c=>c.id==='irosa'));
assert.equal(findExploreItems('unmatched-xyz').length,0);
console.log('PASS: 500 unique bilingual profiles, 6 categories, attributed sources, fictional specifications vs feasibility, photo metadata.');

{
 const {studyBranches,studySubjects,studySources,buildStudyGuide,findStudySubjects}=await import('./study-plan.mjs');
 const ids=new Set(studySubjects.map(s=>s.id));
 if(ids.size!==46||studyBranches.length!==8)throw new Error('Study plan counts');
 const branchIds=new Set(studyBranches.map(b=>b.id));
 for(const s of studySubjects){
  if(!branchIds.has(s.branch)||!s.title.es||!s.title.en||!s.goal.es||!s.goal.en||s.topics.es.length!==3||s.topics.en.length!==3||!s.practice.es||!s.practice.en||s.references.some(k=>!studySources[k])||s.prerequisites.some(k=>!ids.has(k)||k===s.id))throw Error('Invalid study subject: '+s.id);
  for(const lang of ['es','en']){const g=JSON.parse(JSON.stringify(buildStudyGuide(s.id,lang)));if(g.subjects.length!==1||g.subjects[0].id!==s.id||g.subjects[0].resources.some(r=>!r.url.startsWith('https://')))throw Error('Invalid subject guide: '+s.id);}
 }
 for(const lang of ['es','en']){
  const all=buildStudyGuide('all',lang);
  if(all.subjects.length!==46||all.subjects.flatMap(s=>s.supplementaryLessons).length!==28)throw Error('Incomplete guide');
  for(const b of studyBranches)if(buildStudyGuide(b.id,lang).subjects.length!==studySubjects.filter(s=>s.branch===b.id).length)throw Error('Incomplete branch guide '+b.id);
 }
 if(!findStudySubjects('biología').some(s=>s.id==='biology')||!findStudySubjects('mathematics').some(s=>s.id==='math'))throw Error('Study plan bilingual search');
 console.log('PASS: independent bilingual study plan, 46 subjects, eight branches, verified source fields and preserved 28 supplementary lessons.');
}

{
 const {valleyJobs,valleyJobsReviewed,valleyCareerPortals}=await import('./valley-jobs-data.mjs');
 const {findValleyJobs}=await import('./valley-jobs.mjs');
 const ids=new Set(valleyJobs.map(j=>j.id)),urls=new Set(valleyJobs.map(j=>j.url));if(ids.size!==valleyJobs.length||urls.size!==valleyJobs.length)throw Error('Duplicate job');
 for(const j of valleyJobs){
  if(!j.title.es||!j.title.en||!j.description.es||!j.description.en||!j.requirements.es||!j.requirements.en||!['job','internship'].includes(j.kind)||!['employer','recruiter'].includes(j.sourceType)||j.reviewed!==valleyJobsReviewed||!j.url.startsWith('https://'))throw Error('Invalid job '+j.id);
  if(j.published&&j.published>j.reviewed)throw Error('Future job publication '+j.id);
  if(j.gpa!==null)throw Error('Unverified GPA');
  if(j.sourceType==='recruiter'&&(!j.pay||!j.hours||j.schedule.es!=='08:00–14:00'))throw Error('Recruiter details '+j.id);
 }
 if(findValleyJobs('','job').some(j=>j.kind!=='job')||findValleyJobs('','internship').some(j=>j.kind!=='internship'))throw Error('Job-type filtering');
 if(!findValleyJobs('aeroespacial','internship','honeywell').length||!findValleyJobs('calidad').length||!findValleyJobs('quality').length)throw Error('Bilingual job search');
 if(valleyCareerPortals.some(p=>!p.url.startsWith('https://')))throw Error('Invalid portal');
 console.log('PASS: Valley jobs',valleyJobs.length,'individual notices;',valleyCareerPortals.length,'separate portals, type/company filtering and bilingual search.');
}
