import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const curl=promisify(execFile);
const get=async url=>(await curl('curl.exe',['-fLsS','--max-time','45',url],{maxBuffer:4*1024*1024})).stdout;
const endpoint='https://datasets-server.huggingface.co/rows?dataset=appleparan%2Ftelemanom&config=P-1';
async function slice(split,start,count){
 const chunks=await Promise.all(Array.from({length:Math.ceil(count/100)},(_,i)=>{const offset=start+i*100;return get(endpoint+'&split='+split+'&offset='+offset+'&length='+Math.min(100,count-i*100)).then(JSON.parse);}));
 const rows=chunks.flatMap(x=>x.rows).map(x=>({sample:x.row.timestep,value:x.row.value}));
 if(rows.length!==count||rows.some((x,i)=>x.sample!==start+i||!Number.isFinite(x.value)))throw Error('Dataset sample incomplete or invalid');
 return rows;
}
const [training,points,labelsText,license]=await Promise.all([
 slice('train',0,300),slice('test',1800,800),
 get('https://raw.githubusercontent.com/khundman/telemanom/master/labeled_anomalies.csv'),
 get('https://raw.githubusercontent.com/khundman/telemanom/master/LICENSE.txt')]);
const row=labelsText.split(/\r?\n/).find(x=>x.startsWith('P-1,SMAP,'));
const match=row?.match(/"([^"]+)"/);if(!match)throw Error('Missing labels');
const labels=JSON.parse(match[1]).filter(([a,b])=>a<=2599&&b>=1800).map(([a,b])=>[Math.max(a,1800),Math.min(b,2599)]);
const data={mission:'NASA SMAP',channel:'P-1',unit:'normalized (dimensionless)',source:'NASA JPL Telemanom, mirrored by appleparan/telemanom',sourceURL:'https://github.com/khundman/telemanom',mirrorURL:'https://huggingface.co/datasets/appleparan/telemanom',labelURL:'https://github.com/khundman/telemanom/blob/master/labeled_anomalies.csv',selectedWindow:[1800,2599],trainingWindow:[0,299],retrievedAt:new Date().toISOString(),training:training.map(x=>x.value),points,labels,warning:'Anonymized sampling times, normalized values; reference labels indicate anomalies, not physical root causes. Window selected around first labeled anomaly; not an independent benchmark.'};
const payload=JSON.stringify(data);
await writeFile(new URL('./smap-p1.json',import.meta.url),payload+'\n');
await writeFile(new URL('./TELEMANOM-LICENSE.txt',import.meta.url),license);
console.log('Retrieved',points.length,'test samples and',training.length,'training samples. Labels:',labels,'SHA256:',createHash('sha256').update(payload+'\n').digest('hex'));
