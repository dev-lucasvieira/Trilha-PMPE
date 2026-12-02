import { mkdir,copyFile,writeFile,readFile,rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { references } from '../src/data/references.js';
const files=["src/domain/redacao-analyzer.js","src/domain/redacao-state.js","src/cloud/redacao-autosave.js","src/ui/redacao.js",'index.html','404.html','src/ui/app.js','src/domain/core.js','src/data/data.js','src/styles/styles.css','favicon.svg','src/cloud/cloud.js','src/data/references.js','src/data/local-library.js','trilha-mark.svg','src/data/study-summaries.js','src/data/received-materials.js','src/data/supplemental-quizzes.js','src/data/pdf-simulado-keys.js'];
await rm('dist',{recursive:true,force:true});
await mkdir('dist/vendor',{recursive:true});
await mkdir('dist/materiais',{recursive:true});
await mkdir('dist/data',{recursive:true});await mkdir('dist/icons',{recursive:true});
for(const file of [...files,...["manifest.webmanifest","icons/icon-192.svg","icons/icon-512.svg","data/questions.json","data/supplemental-questions.json","data/summaries.json","data/redacao-temas.json"]]){await mkdir('dist/'+file.split('/').slice(0,-1).join('/'),{recursive:true});await copyFile(file,'dist/'+file);}
const publicPDFs=[];
for(const {id} of references){
 const filename='public/materiais/'+id+'.pdf';
 let bytes;
 try{bytes=await readFile(filename);}catch(err){if(err.code==='ENOENT')continue;throw err;}
 if(bytes.length>20*1024*1024||bytes.subarray(0,5).toString()!=='%PDF-')throw Error('PDF inválido: '+filename);
 await copyFile(filename,'dist/materiais/'+id+'.pdf');publicPDFs.push(id);
}
await writeFile('dist/src/data/public-pdfs.js','export const publicPDFs = '+JSON.stringify(publicPDFs)+';\n');
// Public client credentials only. RLS controls access; never use a service-role key.
const production=process.argv.includes('--production')||process.env.VERCEL_ENV==='production';
const envUrl=process.env.SUPABASE_URL||'',envKey=process.env.SUPABASE_PUBLISHABLE_KEY||'';
const fallback=production&&!envUrl&&!envKey;
const url=fallback?"https://ggnhrhrkcpztwoubpbmx.supabase.co":envUrl,key=fallback?"sb_publishable_8MN2scR4zsJn0sP9Zq847w_mYsedsL6":envKey;
if(Boolean(url)!==Boolean(key))throw Error('Configure SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY juntos.');
if(url&&(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)||!key.startsWith('sb_publishable_')))throw Error('Use a URL HTTPS do Supabase e somente a chave pública sb_publishable_.');
await writeFile('dist/src/cloud/cloud-config.js','export const cloudConfig = '+JSON.stringify({url,key})+';\n');
await build({stdin:{contents:"export { createClient } from '@supabase/supabase-js';",resolveDir:process.cwd()},bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,outfile:'dist/vendor/supabase.js'});
const hash=createHash('sha256');for(const file of ["src/domain/redacao-analyzer.js","src/domain/redacao-state.js","src/cloud/redacao-autosave.js","src/ui/redacao.js","data/redacao-temas.json", "index.html","404.html","src/ui/app.js","src/domain/core.js","src/data/data.js","src/styles/styles.css","favicon.svg","src/cloud/cloud.js","src/data/references.js","src/data/local-library.js","trilha-mark.svg","src/data/study-summaries.js","src/data/received-materials.js","src/data/supplemental-quizzes.js","src/data/pdf-simulado-keys.js","src/cloud/cloud-config.js","src/data/public-pdfs.js","vendor/supabase.js","manifest.webmanifest","icons/icon-192.svg","icons/icon-512.svg","data/questions.json","data/supplemental-questions.json","data/summaries.json"])hash.update(await readFile('dist/'+file));const worker=await readFile('sw.js','utf8');hash.update(worker);await writeFile('dist/sw.js',worker.replace('__BUILD_HASH__',hash.digest('hex').slice(0,20)));
console.log('Site estático gerado em dist.');
