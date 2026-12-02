import { normalizeEssays } from './redacao-state.js';
export function createCore(D){
  'use strict';
  const groups=[['pt','Língua Portuguesa',['pt']],['rl','Raciocínio Lógico',['rl']],['in','Informática',['in']],['dc','Direito Constitucional',['dc']],['dh','Direitos Humanos e Legislação Extravagante',['dh']],['hp','História e Geografia de Pernambuco',['hp','co','nh','rv','rp','geo']],['extra','Redação e etapas do concurso',['rd','dp']]].map(([id,name,modules])=>({id,name,modules}));
  const statuses=['Pendente','Estudado','Revisado','Dominado'];
  const group=id=>groups.find(g=>g.modules.includes(id)).id;
  const topics=D.flatMap(m=>m.c.map((c,i)=>({id:m.id+':'+i,module:m.id,title:c[0],body:c[1],group:group(m.id),...c.meta})));
  const questions=D.flatMap(m=>m.q.map((q,i)=>({id:m.id+':'+i,module:m.id,group:group(m.id),prompt:q[0],options:q[1],correct:q[2],explanation:q[3],advanced:!!q[4],...q.meta})));
  const qm=new Map(questions.map(q=>[q.id,q])),tm=new Set(topics.map(t=>t.id)),gm=new Set(groups.map(g=>g.id));
  const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
  const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const day=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
  const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const fresh=()=>({version:2,progress:{},attempts:[],sessions:[],errors:[],xp:0,best:{},sim:0,goal:60,theme:'system',timer:null,group:'pt',mode:'pomodoro',quiz:null,pdfQuiz:null,pdfAttempts:[],essays:normalizeEssays(null),legacyStreak:0,legacyDay:''});
  function normalize(v){
    if(!obj(v))throw Error('Formato inválido.');
    if(v.version!==undefined&&v.version!==2)throw Error('Versão incompatível.');
    const s=fresh(),legacy=v.version===undefined;
    if(!legacy&&(!obj(v.progress)||!Array.isArray(v.attempts)||!Array.isArray(v.sessions)||!Array.isArray(v.errors)))throw Error('Backup incompleto.');
    if(legacy&&!obj(v.best)&&!int(v.xp,0,Number.MAX_SAFE_INTEGER))throw Error('Backup antigo inválido.');
    if(obj(v.progress))for(const [k,x] of Object.entries(v.progress))if(tm.has(k)&&int(x,1,3))s.progress[k]=x;
    if(Array.isArray(v.attempts))s.attempts=v.attempts.filter(a=>obj(a)&&qm.has(a.id)&&typeof a.correct==='boolean'&&day(a.day)).map(a=>({id:a.id,correct:a.correct,day:a.day}));
    if(Array.isArray(v.sessions))s.sessions=v.sessions.filter(a=>obj(a)&&gm.has(a.group)&&day(a.day)&&int(a.seconds,1,86400)).map(a=>({group:a.group,day:a.day,seconds:a.seconds}));
    const errors=legacy?v.err:v.errors;
    if(Array.isArray(errors))s.errors=[...new Set(errors.flatMap(e=>legacy?questions.filter(q=>q.prompt===e).map(q=>q.id):qm.has(e)?[e]:[]))];
    if(int(v.xp,0,Number.MAX_SAFE_INTEGER))s.xp=v.xp;
    if(obj(v.best))for(const m of D)if(int(v.best[m.id],0,100))s.best[m.id]=v.best[m.id];
    if(int(v.sim,0,60))s.sim=v.sim;
    if(int(v.goal,5,720))s.goal=v.goal;
    if(['system','light','dark'].includes(v.theme))s.theme=v.theme;
    if(gm.has(v.group))s.group=v.group;
    if(['pomodoro','free'].includes(v.mode))s.mode=v.mode;
    if(legacy&&int(v.streak,0,36500)&&typeof v.day==='string'){const d=new Date(v.day);if(!Number.isNaN(d.valueOf())){s.legacyStreak=v.streak;s.legacyDay=dateKey(d);}}
    if(!legacy&&int(v.legacyStreak,0,36500)&&day(v.legacyDay)){s.legacyStreak=v.legacyStreak;s.legacyDay=v.legacyDay;}
    if(obj(v.timer)&&gm.has(v.timer.group)&&['pomodoro','free'].includes(v.timer.mode)&&int(v.timer.started,1,Date.now())&&int(v.timer.elapsed,0,86400)&&typeof v.timer.running==='boolean')s.timer={group:v.timer.group,mode:v.timer.mode,started:v.timer.started,elapsed:v.timer.elapsed,running:v.timer.running};
    if(obj(v.quiz)&&Array.isArray(v.quiz.items)&&v.quiz.items.length&&v.quiz.items.length<=questions.length&&['practice','exam','errors','hard','subject'].includes(v.quiz.mode)&&int(v.quiz.index,0,v.quiz.items.length-1)&&v.quiz.items.every(it=>obj(it)&&qm.has(it.id)&&Array.isArray(it.order)&&it.order.length===qm.get(it.id).options.length&&new Set(it.order).size===it.order.length&&it.order.every(i=>int(i,0,it.order.length-1))&&int(it.answer,-1,it.order.length-1))&&new Set(v.quiz.items.map(x=>x.id)).size===v.quiz.items.length)
      s.quiz={mode:v.quiz.mode,index:v.quiz.index,items:v.quiz.items.map(it=>({id:it.id,order:it.order.slice(),answer:it.answer})),finished:v.quiz.finished===true,ended:int(v.quiz.ended,1,Date.now())?v.quiz.ended:null,started:int(v.quiz.started,1,Date.now())?v.quiz.started:Date.now()};
    const validPdfId=id=>typeof id==='string'&&/^[a-z0-9-]{1,80}$/.test(id);
    const validPdfAnswers=a=>Array.isArray(a)&&a.length===5&&a.every(x=>int(x,-1,4));
    if(Array.isArray(v.pdfAttempts))s.pdfAttempts=v.pdfAttempts.filter(a=>obj(a)&&validPdfId(a.id)&&validPdfAnswers(a.answers)&&int(a.score,0,5)&&day(a.day)&&int(a.seconds,0,86400)).slice(-100).map(a=>({id:a.id,answers:a.answers.slice(),score:a.score,day:a.day,seconds:a.seconds}));
    if(obj(v.pdfQuiz)&&validPdfId(v.pdfQuiz.id)&&validPdfAnswers(v.pdfQuiz.answers)&&int(v.pdfQuiz.started,1,Date.now())&&typeof v.pdfQuiz.finished==='boolean'){
      const ended=int(v.pdfQuiz.ended,1,Date.now())?v.pdfQuiz.ended:null;
      const score=v.pdfQuiz.finished&&int(v.pdfQuiz.score,0,5)?v.pdfQuiz.score:null;
      s.pdfQuiz={id:v.pdfQuiz.id,answers:v.pdfQuiz.answers.slice(),started:v.pdfQuiz.started,finished:v.pdfQuiz.finished&&!!ended,ended,score};
    }
    s.essays=normalizeEssays(v.essays);
    return s;
  }
  function read(storage){try{const raw=storage.getItem('pmpe-v2');if(raw)return {state:normalize(JSON.parse(raw)),warning:''};const legacy=storage.getItem('pmpe');return {state:legacy?normalize(JSON.parse(legacy)):fresh(),warning:''};}catch{return {state:fresh(),warning:'Não foi possível ler o histórico local. Exporte um backup para preservar novos dados.'};}}
  function write(storage,s){try{storage.setItem('pmpe-v2',JSON.stringify(s));return true;}catch{return false;}}
  function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
  function makeQuiz(mode,group='all',limit=10,errors=[]){
    let pool=questions.filter(q=>group==='all'||q.group===group||q.module===group);
    if(mode==='errors')pool=pool.filter(q=>errors.includes(q.id));
    if(mode==='exam'||mode==='hard')pool=groups.slice(0,6).flatMap(g=>{const p=shuffle(questions.filter(q=>q.group===g.id));return (mode==='hard'?[...p.filter(q=>q.advanced),...p.filter(q=>!q.advanced)]:p).slice(0,10);});
    else pool=shuffle(pool).slice(0,mode==='subject'?Math.min(limit,10):limit);
    return pool.length?{mode,index:0,items:pool.map(q=>({id:q.id,order:shuffle(q.options.map((_,i)=>i)),answer:-1})),finished:false,started:Date.now(),ended:null}:null;
  }
  const hit=it=>it.answer===qm.get(it.id).correct;
  function record(s,it,points){const correct=hit(it);s.attempts.push({id:it.id,correct,day:dateKey()});if(correct){s.xp=Math.min(Number.MAX_SAFE_INTEGER,s.xp+points);s.errors=s.errors.filter(x=>x!==it.id);}else if(!s.errors.includes(it.id))s.errors.push(it.id);}
  function answer(s,i){const q=s.quiz;if(!q||q.finished)return false;const it=q.items[q.index];if(!int(i,0,it.order.length-1))return false;const exam=q.mode==='exam'||q.mode==='hard'||q.mode==='subject';if(!exam&&it.answer!==-1)return false;it.answer=i;if(!exam)record(s,it,10);return true;}
  function finish(s){const q=s.quiz;if(!q||q.finished)return false;const exam=q.mode==='exam'||q.mode==='hard'||q.mode==='subject';if(exam){q.items.forEach(it=>record(s,it,2));s.sim=Math.max(s.sim,q.items.filter(hit).length);}else{if(q.items.some(it=>it.answer<0))return false;for(const m of D){const a=q.items.filter(it=>qm.get(it.id).module===m.id);if(a.length&&a.length===m.q.length)s.best[m.id]=Math.max(s.best[m.id]||0,Math.round(a.filter(hit).length/a.length*100));}}q.finished=true;q.ended=Date.now();return true;}
  function seconds(t,now=Date.now()){return t?Math.max(0,Math.min(t.mode==='pomodoro'?1500:86400,t.elapsed+(t.running?Math.floor((now-t.started)/1000):0))):0;}
  function stop(s,now=Date.now()){if(!s.timer)return false;const n=seconds(s.timer,now);if(n>0)s.sessions.push({group:s.timer.group,day:dateKey(new Date(now)),seconds:n});s.timer=null;return n>0;}
  function metrics(s,key=dateKey()){const core=topics.filter(t=>t.group!=='extra'),done=core.filter(t=>s.progress[t.id]>0).length,total=s.sessions.reduce((n,x)=>n+x.seconds,0),today=s.sessions.filter(x=>x.day===key).reduce((n,x)=>n+x.seconds,0),correct=s.attempts.filter(a=>a.correct).length;return {done,count:core.length,pct:Math.round(done/core.length*100),total,today,correct,accuracy:s.attempts.length?Math.round(correct/s.attempts.length*100):null};}
  const normalizeSearch=v=>String(v).toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu,'');
  const aliases={pt:'português gramática interpretação de texto',rl:'lógica matemática',in:'computação tecnologia',dc:'constituição federal CF 88 direito constitucional',dh:'direitos humanos legislação extravagante leis especiais',hp:'história geografia pernambuco',extra:'redação TAF etapas concurso'};
  function searchTopics(query,group='all',status='all',progress={}){
    const tokens=normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
    return topics.filter(t=>{
      if(group!=='all'&&group!==t.group)return false;
      if(status!=='all'&&Number(status)!==(progress[t.id]||0))return false;
      const text=normalizeSearch([t.title,t.body,groups.find(g=>g.id===t.group).name,aliases[t.group]].join(' '));
      return tokens.every(token=>text.includes(token));
    });
  }
  const recommendations=s=>topics.filter(t=>t.group!=='extra'&&(s.progress[t.id]||0)<3).sort((a,b)=>(s.progress[a.id]||0)-(s.progress[b.id]||0)).slice(0,4);
  function streak(s,now=new Date()){const ds=new Set([...s.attempts,...s.sessions].map(x=>x.day));const d=new Date(now);let n=0;if(!ds.has(dateKey(d))&&dateKey(d)!==s.legacyDay)d.setDate(d.getDate()-1);while(ds.has(dateKey(d))){n++;if(dateKey(d)===s.legacyDay)return n+Math.max(0,s.legacyStreak-1);d.setDate(d.getDate()-1);}return n+(dateKey(d)===s.legacyDay?s.legacyStreak:0);}
  return {groups,statuses,topics,questions,qm,tm,gm,fresh,normalize,read,write,makeQuiz,answer,finish,hit,seconds,stop,metrics,recommendations,dateKey,streak,searchTopics};
}
