// Build a portable HTML preview without fetch, dependencies or a local server.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const read=name=>readFile(new URL('./'+name,import.meta.url),'utf8');
const [html,css,language,missions,incidentCases,companies,archive,engine,state,viewer,app,raw]=await Promise.all(['index.html','style.css','i18n.mjs','missions.mjs','incident-cases.mjs','chihuahua-companies.mjs','archive.mjs','engine.mjs','visual-state.mjs','viewer.mjs','app.mjs','smap-p1.json'].map(read));
const dataset=JSON.parse(raw);
const strip=code=>code.replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'');
const scripts=[strip(language),strip(missions),strip(incidentCases),strip(companies),strip(archive),strip(engine),strip(state),strip(viewer),strip(app).replace(/try\{const resp=await fetch\('\.\/smap-p1\.json'\);.*?\}catch\(e\)\{console.error\(e\)\}render\(\);/s,'dataset=JSON.parse(document.getElementById("embedded-dataset").textContent);render();')].join('\n');
if(scripts.includes("fetch('./smap-p1.json')"))throw Error('Offline dataset injection failed');
const portable=html.replace('<link rel="stylesheet" href="./style.css">','<style>'+css+'</style>').replace('<script type="module" src="./app.mjs"></script>','<script type="application/json" id="embedded-dataset">'+JSON.stringify(dataset).replaceAll('<','\\u003c')+'</script><script type="module">'+scripts.replaceAll('</script','<\\/script')+'</script>');
const out=resolve(process.argv[2]||'Tahoe-Space-offline.html');await writeFile(out,portable);console.log(out);
