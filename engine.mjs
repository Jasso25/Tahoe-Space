export function median(values) {
  const a = values.filter(Number.isFinite).sort((x,y)=>x-y);
  if (!a.length) return null;
  const n=a.length; return n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2;
}
export function analyze(values, {baseline, threshold=4}={}) {
  const n=values.length;
  const train=baseline ?? values.slice(0,Math.max(1,Math.floor(n*.25)));
  const valid=train.filter(Number.isFinite);
  const center=median(valid);
  const mad=center===null?null:median(valid.map(v=>Math.abs(v-center)));
  const scale=mad===null?null:1.4826*mad;
  const usable=valid.length>=8&&scale>0&&Number.isFinite(scale);
  const points=values.map((v,i)=>({i,value:Number.isFinite(v)?v:null,z:usable&&Number.isFinite(v)?(v-center)/scale:null}));
  const intervals=[];
  for(const p of points) {
    if(p.z===null||Math.abs(p.z)<threshold)continue;
    const prior=intervals.at(-1);
    if(prior&&prior.end===p.i-1){prior.end=p.i;prior.peak=Math.max(prior.peak,Math.abs(p.z));}
    else intervals.push({start:p.i,end:p.i,peak:Math.abs(p.z)});
  }
  return {center,mad,scale,usable,baselineCount:valid.length,missing:points.filter(p=>p.value===null).length,points,intervals};
}
export function evaluate(points,labels,threshold=4){
  if(!Array.isArray(labels)||!labels.length)return null;
  let tp=0,fp=0,fn=0,tn=0,unknown=0;
  for(const p of points){
    if(p.z===null){unknown++;continue;}
    const truth=labels.some(a=>p.i>=a[0]&&p.i<=a[1]), hit=Math.abs(p.z)>=threshold;
    if(truth&&hit)tp++;else if(truth)fn++;else if(hit)fp++;else tn++;
  }
  return {tp,fp,fn,tn,unknown,precision:tp+fp?tp/(tp+fp):null,recall:tp+fn?tp/(tp+fn):null};
}
export function parseCsv(csv){
  const lines=csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
  if(lines.length<3)throw new Error('CSV needs a header and at least two rows.');
  if(lines.length>100001)throw new Error('CSV limit: 100,000 rows.');
  const [sample,value]=lines[0].split(',').map(s=>s.trim().toLowerCase());
  if(sample!=='sample'||value!=='value'||lines[0].split(',').length!==2)throw new Error('Expected exactly: sample,value');
  let prev=-Infinity;
  return lines.slice(1).map((line,i)=>{
    const fields=line.split(',');if(fields.length!==2)throw new Error('Invalid row '+(i+2));
    const [a,b]=fields.map(s=>s.trim()),t=Number(a);
    if(!a||!Number.isFinite(t)||t<=prev)throw new Error('Sample coordinates must be finite and strictly increasing.');
    prev=t;
    if(b===''||/^na$/i.test(b)||/^null$/i.test(b))return {sample:t,value:null};
    const v=Number(b);if(!Number.isFinite(v))throw new Error('Invalid value at row '+(i+2));
    return {sample:t,value:v};
  });
}
// Educational passive calorimeter: no active control, orbital dynamics or flight commands.
export const SIGMA=5.670374419e-8;
export function thermalLab({initialK=293.15,watts=4,area=.025,emissivity=.85,capacity=300,backgroundK=3,seconds=7200,dt=5,faultSeconds=2400,extraWatts=3}={}){
  const args=[initialK,watts,area,emissivity,capacity,backgroundK,seconds,dt,faultSeconds,extraWatts];
  if(!args.every(Number.isFinite)||initialK<1||initialK>500||watts<0||watts>20||area<.005||area>.2||emissivity<=0||emissivity>1||capacity<30||capacity>5000||backgroundK<0||backgroundK>400||seconds<=0||seconds>86400||dt<=0||dt>30||faultSeconds<0||extraWatts<0||extraWatts>20)throw new Error('Parameters outside the educational model domain.');
  const rate=(T,P)=>(P-emissivity*SIGMA*area*(T**4-backgroundK**4))/capacity;
  const step=(T,h,P)=>{const k1=rate(T,P),k2=rate(T+h*k1/2,P),k3=rate(T+h*k2/2,P),k4=rate(T+h*k3,P);return T+h*(k1+2*k2+2*k3+k4)/6;};
  let t=0,T=initialK;const data=[{sample:t,value:T}];
  while(t<seconds){let h=Math.min(dt,seconds-t);if(t<faultSeconds&&t+h>faultSeconds)h=faultSeconds-t;const P=watts+(t>=faultSeconds?extraWatts:0);
    T=step(T,h,P);t+=h;if(!Number.isFinite(T)||T<=0||T>1000)throw new Error('Numerical trajectory outside domain.');
    data.push({sample:t,value:T});
  }
  const equilibrium=P=>((P/(emissivity*SIGMA*area))+backgroundK**4)**.25;
  return {data,initialEquilibriumK:equilibrium(watts),finalEquilibriumK:equilibrium(watts+extraWatts),params:{initialK,watts,area,emissivity,capacity,backgroundK,seconds,dt,faultSeconds,extraWatts}};
}
export function rankThermalObservation(observed, normal, event) {
  const residual=model=>{let sum=0,n=0; for(let i=0;i<observed.length;i++){if(Number.isFinite(observed[i])&&Number.isFinite(model[i])){sum+=(observed[i]-model[i])**2;n++;}}return n?Math.sqrt(sum/n):null;};
  const a=residual(normal),b=residual(event);
  return {normalRMSE:a,eventRMSE:b,conclusion:a===null||b===null?'Insufficient evidence':Math.abs(a-b)<.05?'Indistinguishable under this experiment':a<b?'Normal model fits better':'Added heat model fits better'};
}

// Synthetic measurement exercise. No real satellite, sensor characteristics, or control model.
export function sensorLab({scenario='offset',magnitude=4,noise=.6,seed=2026}={}){
 if(!['offset','drift','dropout','nominal'].includes(scenario)||!Number.isFinite(magnitude)||magnitude<0||magnitude>10||!Number.isFinite(noise)||noise<0||noise>3||!Number.isInteger(seed))throw new Error('Invalid synthetic exercise parameters.');
 let x=seed>>>0;const random=()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296;};
 const count=300,start=140,end=220,reference=[],data=[],ideal=[];
 for(let i=0;i<count;i++){const normal=20+.5*Math.sin(i*.15),event=i>=start&&i<=end,delta=event?(scenario==='offset'?magnitude:scenario==='drift'?magnitude*(i-start)/(end-start):0):0;ideal.push({sample:i,value:normal});data.push({sample:i,value:event&&scenario==='dropout'?null:normal+delta+(random()*2-1)*noise});}
 for(let i=0;i<100;i++)reference.push(20+.5*Math.sin(i*.15)+(random()*2-1)*noise);
 const labels=(scenario==='offset'||scenario==='drift')&&magnitude>0?[[start,end]]:[];
 return {data,ideal,reference,labels,params:{scenario,magnitude,noise,seed,start,end,count}};
}
