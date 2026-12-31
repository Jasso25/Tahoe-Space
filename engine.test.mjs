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
