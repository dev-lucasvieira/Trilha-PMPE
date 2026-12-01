import { mkdir,copyFile } from 'node:fs/promises';
const files=['index.html','app.js','core.js','data.js','styles.css','favicon.svg'];
await mkdir('dist',{recursive:true});
for(const file of files)await copyFile(file,'dist/'+file);
console.log('Site estático gerado em dist.');
