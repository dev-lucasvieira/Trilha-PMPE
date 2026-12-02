// Persiste imediatamente no cache local e agrupa os envios de rascunho à nuvem.
export function createEssayAutosave(win,readState,save){
 let timeout=null;
 function changed(){
  const snapshot=readState();save(true);
  if(timeout!==null)win.clearTimeout(timeout);
  timeout=win.setTimeout(()=>{timeout=null;if(readState()===snapshot)save();},900);
 }
 function flush(){
  if(timeout===null)return;
  win.clearTimeout(timeout);timeout=null;save();
 }
 return {changed,flush};
}
