import { test } from "node:test";
import assert from "node:assert/strict";
import { D } from "../src/data/data.js";
import { createCore } from "../src/domain/core.js";
function verify(c,assert){
  const s=c.fresh();assert(c.questions.length===157,'157 questões');assert(c.topics.length===71,'71 tópicos');assert(c.metrics(s).pct===0,'Progresso inicial');s.progress[c.topics[0].id]=2;assert(c.metrics(s).done===1,'Progresso por tópico');
  const old=c.normalize({xp:40,best:{pt:80},err:[c.questions[0].prompt],streak:3,day:new Date().toDateString()});assert(old.xp===40&&old.best.pt===80&&old.errors.length>=1&&c.streak(old)===3,'Migração');
  const kv=new Map(),storage={getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,v)};assert(c.write(storage,s)&&c.read(storage).state.progress[c.topics[0].id]===2,'Persistência');assert(!c.write(null,s)&&c.read(null).state.version===2,'Fallback');
  const exam=c.makeQuiz('exam');assert(exam.items.length===60&&new Set(exam.items.map(x=>x.id)).size===60,'Simulado');for(const g of c.groups.slice(0,6))assert(exam.items.filter(x=>c.qm.get(x.id).group===g.id).length===10,'Distribuição '+g.id);
  s.quiz=c.makeQuiz('practice','pt',1);const it=s.quiz.items[0],q=c.qm.get(it.id);assert(c.answer(s,q.correct===0?1:0)&&s.errors.includes(q.id),'Registro de erro');assert(!c.answer(s,q.correct),'Evita resposta duplicada');assert(c.finish(s),'Finaliza prática');s.quiz=c.makeQuiz('errors','all',20,s.errors);assert(c.answer(s,q.correct)&&!s.errors.includes(q.id),'Revisão de erro');assert(c.metrics(s).accuracy===50,'Taxa de acerto');
  s.quiz=exam;assert(c.finish(s)&&!c.finish(s),'Finalização idempotente');s.timer={group:'pt',mode:'pomodoro',started:1000,elapsed:0,running:true};assert(c.seconds(s.timer,1600000)===1500,'Limite Pomodoro');assert(c.stop(s,1600000)&&s.sessions[0].seconds===1500,'Registro sessão');const n=c.normalize(JSON.parse(JSON.stringify(s)));assert(n.sessions.length===1&&n.attempts.length===62,'Backup roundtrip');
  let rejected=false;try{c.normalize({version:99});}catch{rejected=true;}assert(rejected,'Versão inválida rejeitada');
  assert(c.questions.every(q=>q.options.length>=2&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.options.length),'Gabaritos válidos');
  assert(c.searchTopics('constituição','dc').length===4,'Busca com sinônimos e acentos');assert(c.searchTopics('zzz inexistente').length===0,'Busca sem resultados');assert(c.searchTopics('','all','2',s.progress).length===1,'Filtro de status');assert(c.makeQuiz('hard').items.length===60,'Simulado avançado');assert(c.makeQuiz('errors','all',10,[])===null,'Caderno vazio');
}
test("Persistência, migração, progresso, questões, cronômetro e backup",()=>verify(createCore(D),(v,n)=>assert.ok(v,n)));
