export function createLocalLibrary(win){
 let dbPromise=null;
 function db(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
   if(!win.indexedDB){reject(Error('Armazenamento indisponível.'));return;}
   const request=win.indexedDB.open('trilha-pmpe-library',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('pdfs');
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
  }).catch(e=>{dbPromise=null;throw e;});
  return dbPromise;
 }
 async function operation(mode,action){
  const connection=await db();
  return new Promise((resolve,reject)=>{
   const tx=connection.transaction('pdfs',mode),request=action(tx.objectStore('pdfs'));
   tx.oncomplete=()=>resolve(request.result);
   tx.onerror=()=>reject(tx.error||request.error);
   tx.onabort=()=>reject(tx.error||Error('Operação interrompida.'));
  });
 }
 async function put(id,file){
  if(!file||!file.size||file.size>20*1024*1024||!file.name.toLowerCase().endsWith('.pdf'))throw Error('Selecione um PDF de até 20 MB.');
  if(String.fromCharCode(...new Uint8Array(await file.slice(0,5).arrayBuffer()))!=='%PDF-')throw Error('Arquivo não é um PDF válido.');
  await operation('readwrite',store=>store.put(file,id));
 }
 return {put,list:()=>operation('readonly',store=>store.getAllKeys()),get:id=>operation('readonly',store=>store.get(id)),remove:id=>operation('readwrite',store=>store.delete(id))};
}
