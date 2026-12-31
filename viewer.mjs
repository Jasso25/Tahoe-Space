import {t} from './i18n.mjs';
// Original schematic geometry for visual education, based on public SMAP features.
// Arbitrary drawing coordinates. Camera angles affect only display, never flight/attitude models.
const NS='http://www.w3.org/2000/svg';
function tag(name,attributes={},text){const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attributes))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e;}
const rgb=(hex)=>hex.match(/\w\w/g).map(x=>parseInt(x,16));
const color=(base,amount)=>{const c=rgb(base);return 'rgb('+c.map(v=>Math.round(Math.min(255,Math.max(0,v*amount)))).join(',')+')'};
const point=(x,y,z)=>[x,y,z];
const add=(a,b)=>a.map((v,i)=>v+b[i]);
function heatColor(K){const t=Math.min(1,Math.max(0,(K-235)/70));const a=[28,80,154],b=[240,125,70];return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('');}
function box(center,dimensions,base){const [x,y,z]=dimensions.map(n=>n/2);const vertices=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]].map(i=>add(center,i));const faces=[[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,5,6,2],[3,2,6,7],[0,1,5,4]];return faces.map((f,i)=>({v:f.map(j=>vertices[j]),fill:color(base,[.54,1,.83,.65,1.24,.42][i]),stroke:'#8ba2bf',sw:.7}));}
function buildSatellite(){const faces=[],lines=[];
 const quad=(v,fill,stroke='#466b9c',sw=.5)=>faces.push({v,fill,stroke,sw});
 const line=(a,b,stroke='#9db7df',sw=1,opacity=.8)=>lines.push({a,b,stroke,sw,opacity});
 faces.push(...box([-.6,-.45,0],[1.5,1.1,1.25],'cfad59'));
 faces.push(...box([-.6,.27,-.05],[1.25,.4,1.1],'b9c7d5'));
 // Dark thermal blankets and equipment panels on the visible side. No internal layout claims.
 for(let j=0;j<4;j++)quad([[ -1.23+j*.32,-.91,.633],[-.94+j*.32,-.91,.633],[-.94+j*.32,-.13,.633],[-1.23+j*.32,-.13,.633]],j%2?'#32445c':'#4c607b','#9bb2d0',.5);
 for(const x of [-1.23,.02])line([x,-.3,-.62],[x,-.3,.62],'#d0e1f4',1.4);
 // Three illustrative rectangular solar-panel sections.
 for(let k=0;k<3;k++) {const x=-2.25+k*1.15; const panel=(u,v)=>point(x+u,-1.05-v*.62,.25+v*.74);const w=1.08,h=1.0;
  for(const [a,b,c,d] of [[0,0,w,.025],[0,h-.025,w,h],[0,.025,.025,h-.025],[w-.025,.025,w,h-.025]])quad([panel(a,b),panel(c,b),panel(c,d),panel(a,d)],'#9faec0','#a5bad6',.7);
  for(let i=0;i<9;i++)for(let j=0;j<7;j++){const cw=(w-.05)/9,ch=(h-.05)/7,u=.025+i*cw,v=.025+j*ch;quad([panel(u,v),panel(u+cw,v),panel(u+cw,v+ch),panel(u,v+ch)],(i+j)%3===0?'#244d8b':'#173c72','#6e9ad3',.43);}
 }
 // Large mesh reflector: schematic parabolic surface, not measured engineering geometry.
 const dishCenter=[.75,1.18,.12],r=2.1,N=44;
 const dish=(radius,a)=>add(dishCenter,[radius*Math.cos(a),radius*Math.sin(a)*.78,radius*.15*Math.sin(a)+radius*radius*.11]);
 for(let ring=0;ring<7;ring++)for(let i=0;i<N;i++){const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N,r0=r*ring/7,r1=r*(ring+1)/7;quad([dish(r0,a),dish(r1,a),dish(r1,b),dish(r0,b)],'rgba(91,126,168,.12)','#8ca9c8',.53);}
 for(let i=0;i<N;i++){const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N;line(dish(r,a),dish(r,b),'#d1e6ff',2.0,.95);}
 for(let i=0;i<12;i++){const a=i*Math.PI/6;line(dish(0,a),dish(r,a),'#c8ddff',1.05,.85);}
 // Support boom (visual support lines only).
 for(const q of [[-.9,.44,.20],[-.25,.44,.20],[-.9,.44,-.25]])line(q,dishCenter,'#a5b8d3',2.7,.95);
 const feed=[-.26,.69,.62];line([-.6,.39,.47],feed,'#bcc8dc',3,.95);faces.push(...box(feed,[.27,.26,.22],'b6c5d1'));
 return {faces,lines};
}
const satellite=buildSatellite();

// Generic civilian educational satellite, independent of the SMAP data case.
// Shapes inspired by the user's references; not CAD or engineering dimensions.
export const anatomyParts=[
 {id:'bus',title:'Cuerpo del satélite',description:'Es la estructura principal. Protege y sostiene los equipos electrónicos y los instrumentos.',anchor:[0,-.25,.9]},
 {id:'solar',title:'Paneles solares',description:'Convierten la luz solar en electricidad para alimentar los equipos. Las celdas visibles son ilustrativas.',anchor:[2.65,.05,.18]},
 {id:'antenna',title:'Antena parabólica',description:'Permite intercambiar información con estaciones terrestres. No todas las misiones usan este diseño.',anchor:[0,1.05,1.55]},
 {id:'blanket',title:'Aislamiento térmico',description:'Las mantas multicapa reducen el intercambio de calor por radiación y ayudan a proteger los equipos.',anchor:[-.55,-.45,.88]},
 {id:'radiator',title:'Radiador',description:'Emite calor al espacio para ayudar a mantener la temperatura de los equipos. Su ubicación y tamaño dependen de la misión.',anchor:[.82,.0,0]},
 {id:'instrument',title:'Instrumentos',description:'Recogen las mediciones de la misión, por ejemplo imágenes o datos del ambiente. El bloque mostrado es una representación genérica.',anchor:[0,-.81,.94]}
];
function buildAnatomy(){
 const faces=[],lines=[];
 const addBox=(center,dims,base,part)=>faces.push(...box(center,dims,base).filter((f,i)=>part!=='bus'||i!==1).map(f=>({...f,part})));
 const quad=(v,fill,part,stroke='#829db5',sw=.5)=>faces.push({v,fill,stroke,sw,part});
 const line=(a,b,stroke='#a8bdd5',sw=1.5,part)=>lines.push({a,b,stroke,sw,opacity:.95,part});
 addBox([0,0,0],[1.65,1.65,1.65],'b5c3d1','bus');
 // Multilayer insulation drawn as irregular gold facets on two visible surfaces.
 for(let i=0;i<7;i++)for(let j=0;j<7;j++){const x=-.825+i*1.65/7,y=-.825+j*1.65/7,z=.837;const c=['#998047','#bd9a50','#d7b45e','#e9ca78','#ae8b3f'][(i*13+j*7)%5];quad([[x,y,z],[x+1.65/7,y,z],[x+1.65/7,y+1.65/7,z],[x,y+1.65/7,z]],c,'blanket','#8b7139',.32);}
 addBox([.84,0,0],[.045,1.28,1.25],'647b91','radiator');
 for(let j=0;j<12;j++)line([.868,-.59+j*.105,-.59],[.868,-.59+j*.105,.59],'#c7d5de',1,'radiator');
 // Two symmetric solar wings, detail in cell subdivisions and framing.
 for(const side of [-1,1]){
  line([side*.82,.05,.02],[side*1.36,.05,.02],'#d1dce8',5,'solar');
  for(let k=0;k<2;k++){
   const x=side*(1.35+k*1.42),P=(a,b,z=.05)=>[x+side*a,b,z];
   for(const [a,b,c,d] of [[0,-.90,1.37,-.865],[0,.865,1.37,.90],[0,-.865,.035,.865],[1.335,-.865,1.37,.865]])quad([P(a,b),P(c,b),P(c,d),P(a,d)],'#a8b9c8','solar','#e1eaf4',.8);
   // Individual tiles avoid large painter-sorted polygons occluding the cell surface.
   for(let i=0;i<8;i++)for(let j=0;j<10;j++){let a=.035+i*.1625,b=-.865+j*.173;quad([P(a,b,.055),P(a+.1625,b,.055),P(a+.1625,b+.173,.055),P(a,b+.173,.055)],['#174478','#1b528d','#25629c'][(i+2*j)%3],'solar','#7da9d9',.36);}
  }
 }
 // Parabolic antenna, concentric facets plus a support and feed. Illustrative only.
 const center=[0,.91,1.05],r=.96,N=36,D=(q,a)=>[center[0]+q*Math.cos(a),center[1]+q*Math.sin(a)*.75,center[2]+q*q*.40];
 for(let i=0;i<N;i++)for(let k=0;k<5;k++){const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N,q=k*r/5,t=(k+1)*r/5;quad([D(q,a),D(t,a),D(t,b),D(q,b)],color('c0cfdf',.9+.15*Math.cos(a-.8)),'antenna','#a5b7cb',.25);}
 for(let i=0;i<N;i++)line(D(r,i*2*Math.PI/N),D(r,(i+1)*2*Math.PI/N),'#d7e3f0',1.6,'antenna');
 for(const a of [0,Math.PI*2/3,Math.PI*4/3])line(D(r,a),[0,.91,1.85],'#a7b8c9',1.6,'antenna');
 addBox([0,.91,1.85],[.24,.24,.24],'859ab3','antenna');line([0,.3,.82],center,'#bac7da',4,'antenna');
 addBox([0,-.82,.80],[.72,.35,.38],'6b8199','instrument');addBox([0,-.82,1.03],[.43,.25,.10],'253c56','instrument');
 return {faces,lines};
}
const anatomyModel=buildAnatomy();

function lab(k){const base=heatColor(k??265);const faces=box([0,0,0],[2.15,1.65,1.4],base.slice(1));const lines=[];for(const x of [-1.08,-.54,0,.54,1.08])lines.push({a:[x,-.82,.705],b:[x,.82,.705],stroke:'#e4edf7',sw:.5,opacity:.4});for(const y of [-.82,-.41,0,.41,.82])lines.push({a:[-1.08,y,.705],b:[1.08,y,.705],stroke:'#e4edf7',sw:.5,opacity:.4});return{faces,lines};}

// Civilian observatory silhouettes. Arbitrary display coordinates, no engineering dimensions.
function missionMesh(id){
 if(id==='smap')return satellite;
 if(id==='intelsat')return anatomyModel;
 const faces=[],lines=[],q=(v,fill,stroke='#8ca4bd',sw=.55)=>faces.push({v,fill,stroke,sw});
 const l=(a,b,stroke='#b8c7d7',sw=1.5)=>lines.push({a,b,stroke,sw,opacity:.9});
 const b=(center,dims,base)=>faces.push(...box(center,dims,base));
 function tube(y0,y1,r0,r1,base,N=32){
  const ring=(r,y,a)=>[r*Math.cos(a),y,r*Math.sin(a)];
  for(let j=0;j<N;j++){const a=2*Math.PI*j/N,c=2*Math.PI*(j+1)/N;
   q([ring(r0,y0,a),ring(r0,y0,c),ring(r1,y1,c),ring(r1,y1,a)],color(base,.75+.3*Math.cos(a-.9)),'#6b8198',.43);}
 }
 function cap(y,r,fill){for(let j=0;j<32;j++){const a=2*Math.PI*j/32,c=2*Math.PI*(j+1)/32;q([[0,y,0],[r*Math.cos(a),y,r*Math.sin(a)],[r*Math.cos(c),y,r*Math.sin(c)]],fill,fill,.1);}}
 function cells(x0,x1,y0,y1,z,cols,rows){for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=x0+(x1-x0)*i/cols,X=x0+(x1-x0)*(i+1)/cols,y=y0+(y1-y0)*j/rows,Y=y0+(y1-y0)*(j+1)/rows;q([[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],['#1e4d86','#245b96','#15386b'][(i+j*3)%3],'#89add2',.45);}}
 if(id==='hubble'){
  tube(-1.45,1.48,.76,.76,'c2cdd7');tube(-1.62,-1.25,.88,.88,'a5b6c7');cap(-1.62,.88,'#8398ad');
  tube(1.43,1.65,.76,.76,'b7c7d3');cap(1.66,.72,'#132337');
  for(const y of [-1.17,-.74,.12,.92])tube(y,y+.065,.78,.78,'7b8fa5');
  for(const side of [-1,1]){const a=side*.75,c=side*1.03,d=side*3.18;l([a,-.05,0],[c,-.05,0],'#c6d2e3',5);cells(c,d,-.84,.74,.05,14,8);l([c,-.84,.05],[d,-.84,.05]);l([c,.74,.05],[d,.74,.05]);}
  b([.55,-1.38,.64],[.34,.3,.23],'8ea4bc');l([-.55,.75,.45],[-1.12,1.42,.55],'#aabed3',3);
  const dish=[-1.13,1.42,.55];for(let i=0;i<20;i++){let a=i*Math.PI/10,c=(i+1)*Math.PI/10;q([dish,[dish[0]+.32*Math.cos(a),dish[1]+.22*Math.sin(a),dish[2]+.08],[dish[0]+.32*Math.cos(c),dish[1]+.22*Math.sin(c),dish[2]+.08]],'#a8b9c9','#788da4',.3);}
 }else if(id==='kepler'){
  tube(-1.4,1.15,.87,.80,'b4a47f');tube(1.15,1.55,.80,.72,'bfcbd8');cap(1.56,.68,'#172539');
  tube(-1.57,-1.3,.92,.94,'afbdcd');cap(-1.57,.9,'#657b94');
  cells(-1.58,1.58,-1.33,.85,-.88,22,14);
  for(const x of [-1.58,1.58])l([x,-1.33,-.88],[x,.85,-.88],'#b1c4da',2);
  b([0,-1.39,.92],[.59,.46,.21],'8799b1');
 }else if(id==='webb'){
  for(let k=0;k<5;k++){const a=1-k*.045,y=-1.4+k*.105;const vertices=[[-3.0*a,y,0],[-1.6*a,y,1.65*a],[1.65*a,y,1.27*a],[3.0*a,y,-.40*a],[1.62*a,y,-1.45*a],[-1.5*a,y,-1.50*a]];
   for(let j=0;j<vertices.length;j++)q([[0,y+.02,0],vertices[j],vertices[(j+1)%vertices.length]],['#a899b4','#c6adbc','#d2c6d8','#8b9db7','#e0d6dc'][k],'#9badc0',.5);}
  b([0,-1.6,0],[.9,.32,.9],'a9a27b');b([0,-.58,-.18],[.68,.7,.46],'8d9bb1');
  // 18 gold hexagons, center opening. Optical shape/dimensions are schematic.
  const r=.445;for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){if(Math.abs(u+v)>2||(!u&&!v))continue;const x=Math.sqrt(3)*r*(u+v/2),y=.55+1.5*r*v;const V=Array.from({length:6},(_,j)=>[x+.965*r*Math.cos(Math.PI/6+j*Math.PI/3),y+.965*r*Math.sin(Math.PI/6+j*Math.PI/3),.44]);
   q(V,['#d5b056','#e7c46c','#ae9144','#f1d17d'][(u*u+v*v+u*v+5)%4],'#8b7136',1);}
  for(const a of [[-1.2,-.7,.44],[1.2,-.7,.44],[0,1.4,.44]])l(a,[0,.55,1.7],'#bec8d4',2);b([0,.55,1.7],[.28,.20,.16],'9eaab8');cells(-.55,.6,-1.72,-1.55,1.2,8,2);
 }else{
  b([0,.1,0],[1.15,1.6,1.1],'b9a56c');
  for(const side of [-1,1]){l([side*.6,.05,0],[side*.95,.05,0],'#c2d3e4',4);cells(side*.95,side*2.88,-.45,.44,0,12,6);}
  // Symbolic science-instrument panel; no operational radar geometry.
  b([0,-.75,.65],[1.45,.24,.2],'9eaebc');b([0,.67,.62],[.51,.43,.15],'8297b0');
 }
 return {faces,lines};
}
const civilModels=Object.fromEntries(['smap','hubble','kepler','webb','sentinel','intelsat'].map(id=>[id,missionMesh(id)]));

const palette={normal:'#75b6ff',reference:'#ffc477',detected:'#ff8e98',missing:'#a9b4c9',thermal:'#ffc18f',incident:'#ff8e98',partial:'#ffc477',recovered:'#7de2ba',ended:'#a9b4c9',sensor:'#d7a6ff'};
export function createViewer(svg){let yaw=-.46,pitch=.26,mode='real',state={kind:'normal'},value=null,drag=null,selectedPart='bus',missionId='smap',documentary=false;
 const projection=([x,y,z],zoom=1)=>{const xx=x*Math.cos(yaw)+z*Math.sin(yaw),zz=-x*Math.sin(yaw)+z*Math.cos(yaw),yy=y*Math.cos(pitch)-zz*Math.sin(pitch),depth=y*Math.sin(pitch)+zz*Math.cos(pitch);const perspective=1+depth*.032;const scale=(mode==='simulation'||mode==='sensor'?104:mode==='anatomy'?77:mode==='missions'?73:67)*zoom;return[340+xx*scale*perspective,226-yy*scale*perspective,depth];};
 const pathPoints=v=>v.map(p=>p.slice(0,2).map(n=>n.toFixed(1)).join(',')).join(' ');
 function draw(){svg.replaceChildren();const accent=palette[state.kind]||palette.normal;
  const defs=tag('defs');const glow=tag('radialGradient',{id:'sceneGlow'});glow.append(tag('stop',{offset:'0%', 'stop-color':accent,'stop-opacity':.15}),tag('stop',{offset:'100%','stop-color':accent,'stop-opacity':0}));defs.append(glow);svg.append(defs);
  svg.append(tag('ellipse',{cx:340,cy:224,rx:245,ry:155,fill:'url(#sceneGlow)'}));
  svg.append(tag('ellipse',{cx:340,cy:233,rx:250,ry:148,fill:'none',stroke:'#49678b','stroke-dasharray':'3 7','stroke-width':.9,opacity:.5}),tag('ellipse',{cx:340,cy:233,rx:218,ry:123,fill:'none',stroke:'#3f6390','stroke-width':.6,opacity:.38}));
  // A status ring surrounds the whole schematic, deliberately not localized to equipment.
  const ring=tag('g',{opacity:state.kind==='normal'?.35:.95});ring.append(tag('ellipse',{cx:340,cy:233,rx:257,ry:155,fill:'none',stroke:accent,'stroke-width':1.8,'stroke-dasharray':'47 18 6 18'}));svg.append(ring);
  if(mode==='import'||mode==='sensor'){svg.append(tag('path',{d:'M94 223 L146 223 L173 188 L197 257 L234 156 L257 288 L283 223 L331 223 L344 203 L365 238 L385 223 L586 223',stroke:accent,fill:'none','stroke-width':2.6,'stroke-linejoin':'round'}));svg.append(tag('text',{x:340,y:308,fill:'#aebed5','font-size':15,'text-anchor':'middle'},t(mode==='sensor'?'Señal educativa sintética':'Archivo local · sin geometría de vehículo')));return;}
  if(mode==='missions'&&documentary){
    const archive=tag('g',{stroke:'#9ebee3','stroke-width':2,fill:'none','stroke-linejoin':'round'});
    archive.append(tag('rect',{x:248,y:106,width:184,height:218,rx:16,fill:'#0e1f32'}),tag('path',{d:'M276 151 H404 M276 184 H404 M276 217 H377 M276 250 H359'}),tag('circle',{cx:413,cy:294,r:40,fill:'#112941',stroke:accent}),tag('path',{d:'M396 294 L409 307 L433 280',stroke:accent,'stroke-width':4}));
    svg.append(archive,tag('text',{x:340,y:360,'text-anchor':'middle','font-size':12,fill:accent},t('ESTADO DOCUMENTADO · NO TELEMETRÍA')));
    return;
 }
 const mesh=mode==='real'?satellite:mode==='anatomy'?anatomyModel:mode==='missions'?(civilModels[missionId]||satellite):lab(value);
  const g=tag('g');const parts=[...mesh.faces.map(f=>({kind:'face',f,xyz:f.v.map(p=>projection(p)),depth:f.v.map(p=>projection(p)[2]).reduce((a,b)=>a+b,0)/f.v.length})),...mesh.lines.map(f=>{const xyz=[projection(f.a),projection(f.b)];return {kind:'line',f,xyz,depth:(xyz[0][2]+xyz[1][2])/2};})].sort((a,b)=>a.depth-b.depth);
  for(const part of parts){const f=part.f;if(part.kind==='face')g.append(tag('polygon',{points:pathPoints(part.xyz),fill:f.fill,stroke:mode==='anatomy'&&f.part===selectedPart?'#a7d6ff':f.stroke,'stroke-width':mode==='anatomy'&&f.part===selectedPart?Math.max(f.sw||.6,.9):f.sw||.6,'stroke-linejoin':'round'}));else g.append(tag('line',{x1:part.xyz[0][0],y1:part.xyz[0][1],x2:part.xyz[1][0],y2:part.xyz[1][1],stroke:f.stroke,'stroke-width':f.sw,opacity:f.opacity,'stroke-linecap':'round'}));}svg.append(g);
  if(mode==='anatomy'){const part=anatomyParts.find(x=>x.id===selectedPart);if(part){const [x,y]=projection(part.anchor);svg.append(tag('circle',{cx:x,cy:y,r:12,stroke:'#b5ddff','stroke-width':2,fill:'#1a4c78',opacity:.96}),tag('circle',{cx:x,cy:y,r:4,fill:'#f0f8ff'}));const tx=Math.max(115,Math.min(565,x));svg.append(tag('line',{x1:x,y1:y-12,x2:tx,y2:y-36,stroke:'#b5ddff','stroke-width':1.2}),tag('rect',{x:tx-100,y:y-59,width:200,height:23,rx:5,fill:'#0b1727',stroke:'#5b91c2'}),tag('text',{x:tx,y:y-43,'text-anchor':'middle',fill:'#d9eeff','font-size':11},t(part.title)));}return;}
  if(mode==='missions'){svg.append(tag('text',{x:340,y:380,'text-anchor':'middle',fill:accent,'font-size':12},t('ESTADO DOCUMENTADO · NO TELEMETRÍA')));return;}
  if(state.kind!=='normal'){svg.append(tag('rect',{x:206,y:365,width:268,height:27,rx:5,fill:'#060d19',stroke:accent,opacity:.9}));svg.append(tag('text',{x:340,y:383,fill:accent,'text-anchor':'middle','font-size':11,'font-family':'system-ui'},t(mode==='real'?'EVENTO DE DATOS · UBICACIÓN NO CONOCIDA':state.kind==='missing'?'MEDICIÓN OCULTA · MODELO ILUSTRADO':'CAMBIO TÉRMICO · MODELO SINTÉTICO')));}
 }
 function rotate(d){yaw+=d;draw();}
 function reset(){yaw=-.46;pitch=.26;draw();}
 svg.addEventListener('pointerdown',e=>{if(mode==='import'||mode==='sensor'||(mode==='missions'&&documentary))return;drag={x:e.clientX,y:e.clientY};svg.setPointerCapture(e.pointerId);});
 svg.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.008;pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.clientY-drag.y)*.008));drag={x:e.clientX,y:e.clientY};draw();});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(event,()=>{drag=null;});
 return{draw,rotate,reset,selectPart(id){if(anatomyParts.some(p=>p.id===id)){selectedPart=id;draw();}},update(next){mode=next.mode;state=next.state;value=next.model;missionId=next.missionId||'smap';documentary=!!next.documentary;draw();}};
}
