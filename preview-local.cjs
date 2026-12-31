// Serve the portable HTML on loopback so embedded players have a real browser origin.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const filename=path.join(__dirname,'Tahoe-Space-v0.12.html');
let html;
try{html=fs.readFileSync(filename);}catch{console.error('Falta Tahoe-Space-v0.12.html en esta carpeta.');process.exit(1);}
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(req.method!=='GET'||!['/','/index.html'].includes(pathname)){res.writeHead(404).end('Not found');return;}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control':'no-store'});res.end(html);
});
server.listen(0,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port+'/';
 console.log('Tahoe Space 0.12 · '+url+'\nConserva esta ventana abierta mientras usas Tahoe.');
 if(process.argv.includes('--no-open'))return;
 const [cmd,args]=process.platform==='win32'?['cmd.exe',['/d','/c','start','',url]]:process.platform==='darwin'?['open',[url]]:['xdg-open',[url]];
 const child=spawn(cmd,args,{stdio:'ignore',windowsHide:true});child.on('error',()=>console.log('Abre la dirección de arriba en tu navegador.'));
});
process.on('SIGINT',()=>server.close(()=>process.exit(0)));
