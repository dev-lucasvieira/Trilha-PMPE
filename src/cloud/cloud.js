import { cloudConfig } from './cloud-config.js';
export function createCloud(client,notify){
 let account=null,revision=null,ready=false,epoch=0,queued=null,pending=null,conflict=false;
 const fail=e=>e instanceof Error?e:new Error(e?.message||'Não foi possível conectar ao Supabase.');
 const report=(status,message='',saved=null)=>notify({account,status,message,ready,conflict,revision,saved});
 async function load(user){
  const token=++epoch;account=user;revision=null;ready=false;queued=null;conflict=false;
  if(!user){report('guest');return null;}
  report('loading');
  try{
   const {data,error}=await client.from('study_states').select('state,revision').eq('user_id',user.id).maybeSingle();
   if(error)throw error;if(token!==epoch)return null;
   revision=data?.revision??0;ready=true;report('ready');return data?.state??null;
  }catch(e){if(token===epoch)report('error',fail(e).message);throw fail(e);}
 }
 async function drain(){
  if(pending||!ready||conflict||!account||queued===null)return pending;
  const token=epoch;
  pending=(async()=>{
   while(queued!==null&&token===epoch&&ready&&!conflict){
    const payload=queued;queued=null;const id=account.id,expected=revision;
    report('saving');
    try{
     const {data,error}=await client.rpc('save_study_state',{p_user:id,p_state:payload,p_expected:expected});
     if(token!==epoch||account?.id!==id)return;
     if(error)throw error;
     if(data===null||data===-1){conflict=true;queued=queued??payload;report('conflict','O histórico foi alterado em outro dispositivo. Exporte os dados locais antes de recarregar a versão da nuvem.');return;}
     revision=data;report('synced','',payload);
    }catch(e){if(token===epoch){queued=queued??payload;report('error','Falha ao salvar: '+fail(e).message);}return;}
   }
  })();
  try{await pending;}finally{pending=null;if(token!==epoch&&queued!==null)void drain();}
 }
 function suspend(state){queued=JSON.parse(JSON.stringify(state));conflict=true;report('conflict','Existem alterações locais não sincronizadas e uma versão diferente na nuvem. Exporte a cópia local antes de recarregar.');}
 function save(state){if(!account||!ready)return;queued=JSON.parse(JSON.stringify(state));void drain();}
 async function flush(){if(pending)await pending;if(queued!==null&&!conflict)await drain();return queued===null&&!conflict;}
 async function listFiles(){if(!account)throw Error('Entre na sua conta.');const {data,error}=await client.storage.from('study-pdfs').list(account.id,{limit:100,sortBy:{column:'name',order:'asc'}});if(error)throw fail(error);return data.filter(x=>x.name.endsWith('.pdf')).map(x=>x.name);}
 async function upload(id,file){if(!account)throw Error('Entre na sua conta.');if(file.size>20*1024*1024||file.size===0||!file.name.toLowerCase().endsWith('.pdf'))throw Error('Selecione um PDF de até 20 MB.');const sig=new Uint8Array(await file.slice(0,5).arrayBuffer());if(String.fromCharCode(...sig)!=='%PDF-')throw Error('Arquivo não é um PDF válido.');const {error}=await client.storage.from('study-pdfs').upload(account.id+'/'+id+'.pdf',file,{contentType:'application/pdf',upsert:true});if(error)throw fail(error);}
 async function openFile(id){if(!account)throw Error('Entre na sua conta.');const {data,error}=await client.storage.from('study-pdfs').createSignedUrl(account.id+'/'+id+'.pdf',1800);if(error)throw fail(error);return data.signedUrl;}
 return {load,save,suspend,flush,listFiles,upload,openFile,client,get revision(){return revision;},get account(){return account;},get ready(){return ready;},get conflict(){return conflict;}};
}
export async function connectCloud(notify){if(!cloudConfig.url||!cloudConfig.key)return null;const {createClient}=await import('../../vendor/supabase.js');return createCloud(createClient(cloudConfig.url,cloudConfig.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}),notify);}
