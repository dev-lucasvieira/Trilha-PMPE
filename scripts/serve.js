import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const files={'/':'index.html','/index.html':'index.html','/app.js':'app.js','/core.js':'core.js','/data.js':'data.js','/styles.css':'styles.css','/favicon.svg':'favicon.svg'};
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml'};
createServer(async(req,res)=>{const path=files[new URL(req.url,'http://localhost').pathname];if(!path){res.writeHead(404);res.end();return;}try{const body=await readFile(new URL('../'+path,import.meta.url));res.writeHead(200,{'Content-Type':types[path.split('.').pop()]});res.end(body);}catch{res.writeHead(500);res.end();}}).listen(4173,'127.0.0.1');
