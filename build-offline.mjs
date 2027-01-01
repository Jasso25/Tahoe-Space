// Build a portable HTML preview without fetch, dependencies or a local server.
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const read=name=>readFile(new URL('./'+name,import.meta.url),'utf8');
const [html,css,language,missions,incidentCases,companies,globalSpace,companyMarks,globalMarks,study,archive,academy,scienceContent,scienceUI,valleyData,valleyUI,exploreData,exploreUI,desk,engine,state,viewer,app,raw]=await Promise.all(['index.html','style.css','i18n.mjs','missions.mjs','incident-cases.mjs','chihuahua-companies.mjs','global-space.mjs','company-logos.mjs','global-logos.mjs','mission-study.mjs','archive.mjs','satellite-guide.mjs','science-lessons.mjs','science-classroom.mjs','valley-data.mjs','valley.mjs','explore-data.mjs','explore.mjs','research-desk.mjs','engine.mjs','visual-state.mjs','viewer.mjs','app.mjs','smap-p1.json'].map(read));
const dataset=JSON.parse(raw);
const strip=code=>code.replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'');
const explorePhotos=Object.fromEntries(await Promise.all((await readdir(new URL("./explore-photos/",import.meta.url))).filter(f=>f.endsWith(".webp")).map(async f=>[f,"data:image/webp;base64,"+(await readFile(new URL("./explore-photos/"+f,import.meta.url))).toString("base64")])));
const scripts=[strip(language),strip(missions),strip(incidentCases),strip(companies),strip(globalSpace),strip(companyMarks),strip(globalMarks),strip(study),strip(archive),strip(academy),strip(scienceContent),strip(scienceUI),strip(valleyData),strip(valleyUI),"const exploreOfflinePhotos="+JSON.stringify(explorePhotos)+";",strip(exploreData),strip(exploreUI),strip(desk),strip(engine),strip(state),strip(viewer),strip(app).replace(/try\{const resp=await fetch\('\.\/smap-p1\.json'\);.*?\}catch\(e\)\{console.error\(e\)\}render\(\);/s,'dataset=JSON.parse(document.getElementById("embedded-dataset").textContent);render();')].join('\n');
if(scripts.includes("fetch('./smap-p1.json')"))throw Error('Offline dataset injection failed');
const regularFont=await readFile(new URL('./fonts/D-DIN.woff2',import.meta.url));
const boldFont=await readFile(new URL('./fonts/D-DIN-Bold.woff2',import.meta.url));
const interFont=await readFile(new URL('./fonts/InterVariable.woff2',import.meta.url));
const interLicense=await read('fonts/Inter-OFL-1.1.txt');
const fontLicense=await read('fonts/OFL-1.1.txt');
const fontLog=await read('fonts/FONTLOG.txt');
const embeddedCss=css.replaceAll('./fonts/D-DIN.woff2','data:font/woff2;base64,'+regularFont.toString('base64')).replaceAll('./fonts/D-DIN-Bold.woff2','data:font/woff2;base64,'+boldFont.toString('base64')).replaceAll('./fonts/InterVariable.woff2','data:font/woff2;base64,'+interFont.toString('base64'));
const portable=html.replace(/<link rel="stylesheet" href="\.\/style\.css(?:\?[^"]*)?">/,'<style>'+embeddedCss+'</style><script type="text/plain" id="ddin-font-license">'+fontLicense.replaceAll('</script','<\\/script')+'</script><script type="text/plain" id="ddin-fontlog">'+fontLog.replaceAll('</script','<\\/script')+'</script><script type="text/plain" id="inter-font-license">'+interLicense.replaceAll('</script','<\\/script')+'</script>').replace(/<script type="module" src="\.\/app\.mjs(?:\?[^"]*)?"><\/script>/,'<script type="application/json" id="embedded-dataset">'+JSON.stringify(dataset).replaceAll('<','\\u003c')+'</script><script type="module">'+scripts.replaceAll('</script','<\\/script')+'</script>');
const out=resolve(process.argv[2]||'Tahoe-Space-offline.html');await writeFile(out,portable);console.log(out);
