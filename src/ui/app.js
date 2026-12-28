import { D } from "../data/data.js";
import { createCore } from "../domain/core.js";
import { createLocalLibrary } from "../data/local-library.js";
import { cloudConfig } from "../cloud/cloud-config.js";
import { references } from "../data/references.js";
import { publicPDFs } from "../data/public-pdfs.js";
import { studySummaries } from "../data/study-summaries.js";
import { receivedMaterials } from "../data/received-materials.js";
import { supplementalQuestions } from "../data/supplemental-quizzes.js";
import { pdfAnswerKeys } from "../data/pdf-simulado-keys.js";
import { createEssayLab } from "./redacao.js";
for (const bank of supplementalQuestions) {
  const module = D.find(item => item.id === bank.module);
  if (module) module.q.push(...bank.questions.map(question => Object.assign([...question, false],{meta:question.meta})));
}
const previousLibraryItems = references.map(item => ({
  ...item,
  title: item.title + " · catálogo anterior",
  questions: item.kind === "Mini simulado" ? 5 : 0,
  filename: item.files?.join(", ") || ""
}));
const libraryItems = [
  ...previousLibraryItems,
  ...receivedMaterials.map(item => ({
    ...item,
    kind: item.questions ? "Mini simulado" : "Apostila complementar",
    range: item.questions ? "Questões e gabarito: páginas 3–6" : "Material complementar"
  }))
];
function mount(c,D,w,d){
  const provenance=item=>'<p class="muted">Fonte: '+esc(item.fonte||'Referência não verificada')+' · '+(item.ultima_revisao?'Revisão: '+esc(item.ultima_revisao):item.revisao_juridica_pendente?'Revisão jurídica pendente':'Revisão de conteúdo pendente')+'</p>';

  'use strict';
  const {groups,statuses,topics,questions,qm}=c,root=d.getElementById('app');
  let storage;try{storage=w.localStorage;}catch{storage=null;}
  const loaded=c.read(storage);let s=loaded.state,warning=loaded.warning,notice='',f={group:'all',status:'all',search:''},p={group:'all',limit:10},route='dashboard';
  let cloud=null,cloudView={account:null,status:cloudConfig.url?'connecting':'unconfigured',message:'',ready:false,conflict:false},fileIds=[],authMode='login',authBusy=false,accountBusy=false,accountEpoch=0,guestState=null,activeUserId=null;
  let pdfPreview={id:null,url:'',page:3,loading:false,error:''};
  const libraryStorage=createLocalLibrary(w);let localPDFs=[],libraryFilter='all';
  const cacheKey=id=>'pmpe-account-'+id;
  const accountNotice=()=>cloudView.account?(cloudView.status==='synced'?'Sincronizado':cloudView.status==='saving'?'Salvando na nuvem':cloudView.status==='conflict'?'Conflito de sincronização':cloudView.status==='error'?'Falha de sincronização':'Conta conectada'):'Modo local';
  const routes=[['dashboard','Visão geral'],['edital','Trilha de estudo'],['questoes','Questões'],['foco','Cronômetro'],['biblioteca','Biblioteca'],['resumos','Resumos'],['simulados','Simulados'],['redacao','Redação'],['pdf-quiz','Responder PDF'],['dados','Meus dados'],['conta','Minha conta']];
  const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const rich=v=>esc(v).replace(/&lt;(\/?b)&gt;/g,'<$1>').replace(/&lt;br\s*\/?&gt;/g,'<br>');
  const clean=v=>String(v).replace(/^[^\p{L}\p{N}]+/u,'');
  const name=id=>groups.find(g=>g.id===id)?.name||'Todas as matérias';
  const time=n=>[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':');
  const duration=n=>Math.floor(n/3600)+'h '+Math.floor(n/60)%60+'min';
  const save=(localOnly=false)=>{if(cloudView.account){try{const key=cacheKey(cloudView.account.id);const previous=JSON.parse(storage.getItem(key)||'null');storage.setItem(key,JSON.stringify({state:s,dirty:true,revision:cloud?.conflict?previous?.revision??null:cloud?.revision??null}));}catch{warning='Armazenamento indisponível. Exporte um backup.';}if(!localOnly)cloud?.save(s);}else if(!c.write(storage,s))warning='Armazenamento indisponível. Exporte um backup.';const e=d.getElementById('warning');if(e){e.textContent=warning;e.hidden=!warning;}};
  const theme=()=>{if(s.theme==='system')delete d.documentElement.dataset.theme;else d.documentElement.dataset.theme=s.theme;};
  const btn=(label,action,attrs='',cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
  const themeToggle=()=>{const dark=s.theme==='dark',label=dark?'Ativar tema claro':'Ativar tema escuro';return btn('<span class="theme-toggle-icon" aria-hidden="true">'+(dark?'☀':'☾')+'</span><span class="theme-toggle-text">'+(dark?'Claro':'Escuro')+'</span>','theme-toggle','aria-label="'+label+'"','theme-toggle');};
  const select=(id,opts,value,label)=>'<label for="'+id+'">'+label+'</label><select id="'+id+'">'+opts.map(([v,n])=>'<option value="'+esc(v)+'" '+(String(value)===String(v)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
  const groupOpts=[['all','Todas'],...groups.map(g=>[g.id,g.name])];
  const bar=(v,label)=>'<progress max="100" value="'+Math.max(0,Math.min(100,v))+'" aria-label="'+esc(label)+'"></progress>';
  const card=(label,value,sub)=>'<section class="metric">'+studyIcon(/Horas|Tempo/.test(label)?'foco':/Questões|Acertos|Erros|Taxa|Aproveitamento/.test(label)?'questoes':'edital',/Horas|Tempo/.test(label)?'green':'blue')+'<span>'+label+'</span><strong>'+value+'</strong><small>'+sub+'</small></section>';
  const header=(k,t,desc,action='')=>{const id=activeRoute(),m=c.metrics(s),result=k==='RESULTADO',subtitle=result||action?desc:({edital:'Organize e revise os conteúdos do edital.',questoes:'Treine por disciplina e acompanhe seu desempenho.',foco:'Registre seu tempo de estudo.',conta:'Perfil, preferências e histórico.'}[id]||desc),status=id==='edital'?m.pct+'% estudado':id==='questoes'?s.attempts.length+' respostas':id==='foco'?Math.floor(m.today/60)+' / '+s.goal+' min':cloudView.account?'Conta conectada':'Modo local';return '<header class="heading section-banner '+(result?'result-banner':'')+'">'+studyIcon(id,'gold')+'<div class="section-banner-copy"><h1>'+esc(t)+'</h1><p>'+esc(subtitle)+'</p></div><div class="section-banner-end"><span class="section-status">'+esc(status)+'</span>'+action+'</div></header>';};
  const goto=r=>{if(w.location.hash!=='#'+r)w.location.hash=r;else render();};
  const panel=(title,body)=>'<section class="panel"><h2 class="panel-title">'+studyIcon(/Backup|Sincronização/.test(title)?'dados':/Meta|sessões|Preferências/.test(title)?'foco':/Simulado|Prática|erros|Desempenho/.test(title)?'questoes':/conteúdo|tópicos/.test(title)?'edital':'conta',/Meta|sessões/.test(title)?'green':'blue')+'<span>'+title+'</span></h2>'+body+'</section>';
  const essays=createEssayLab({win:w,doc:d,readState:()=>s,save,render,notify:message=>{notice=message;},header});
  const row=(label,n,total)=>'<div class="progress-row"><div><span>'+esc(label)+'</span><strong>'+n+'/'+total+'</strong></div>'+bar(n/total*100,label)+'</div>';
  const openSubjects=new Set();
  const studyBlocks=[['Bloco I · Português e História',['pt','hp']],['Bloco II · Raciocínio e Informática',['rl','in']],['Bloco III · Direito e Direitos Humanos',['dc','dh']],['Preparação complementar',['extra']]];
  function segmented(all){const counts=[1,2,3].map(v=>all.filter(t=>s.progress[t.id]===v).length);return '<span class="segmented-progress '+(all.length&&counts[2]===all.length?'mastered':'')+'" role="img" aria-label="'+counts.map((n,i)=>statuses[i+1]+': '+n).join(', ')+'">'+counts.map((n,i)=>'<i class="segment-'+(i+1)+'" style="width:'+(all.length?n/all.length*100:0)+'%"></i>').join('')+'</span>';}
  function topicList(){
    const query=f.search.trim(),found=c.searchTopics(query,f.group,f.status,s.progress);
    return '<div class="progress-legend"><span>Estudado</span><span>Revisado</span><span>Dominado</span></div>'+studyBlocks.map(([label,ids])=>{const subjects=groups.filter(g=>ids.includes(g.id)).map(g=>{const all=topics.filter(t=>t.group===g.id),list=found.filter(t=>t.group===g.id);if(!list.length)return '';const n=all.filter(t=>s.progress[t.id]>0).length;
      return '<details class="subject-accordion" data-subject="'+g.id+'" '+(query||f.group===g.id||openSubjects.has(g.id)?'open':'')+'><summary><span class="subject-name">'+studyIcon('edital',g.id==='dc'||g.id==='dh'?'gold':'blue')+'<span><strong>'+esc(g.name)+'</strong>'+(g.id==='extra'?'':'<small class="weight-tag">10 questões no simulado</small>')+'</span></span><span class="subject-progress">'+n+'/'+all.length+segmented(all)+'</span></summary><div class="topic-list">'+list.map(t=>'<article class="topic"><div class="topic-line"><label class="sr-only" for="check-'+t.id+'">Marcar '+esc(clean(t.title))+' como estudado</label><input id="check-'+t.id+'" type="checkbox" data-check-topic="'+t.id+'" aria-label="Marcar '+esc(clean(t.title))+' como estudado" '+(s.progress[t.id]>0?'checked':'')+'><span>'+esc(clean(t.title))+'</span>'+btn('Material','topic-material','data-id="'+t.id+'"')+'</div><div class="topic-actions"><label class="sr-only" for="status-'+t.id+'">Status de '+esc(clean(t.title))+'</label><select id="status-'+t.id+'" data-topic="'+t.id+'">'+statuses.map((v,i)=>'<option value="'+i+'" '+((s.progress[t.id]||0)===i?'selected':'')+'>'+v+'</option>').join('')+'</select>'+btn('Praticar','module','data-id="'+t.module+'"')+'</div></article>').join('')+'</div></details>';}).join('');return subjects?'<section class="study-block"><h2>'+studyIcon(label.startsWith('Bloco III')?'edital':label==='Preparação complementar'?'foco':'biblioteca',label.startsWith('Bloco III')?'gold':label==='Preparação complementar'?'green':'blue')+label+'</h2><p class="block-caption">'+(label.startsWith('Bloco')?'20 questões na prova · cada matéria tem 10 questões · mínimo de 6 pontos no bloco.':'Conteúdo adicional de apoio; não integra as 60 questões objetivas de Soldado.')+'</p>'+subjects+'</section>':'';}).join('')+(!found.length?'<p class="empty">Nenhum tópico corresponde aos filtros.</p>':'');
  }

  const resumeKey=()=> 'pmpe-resume-'+(activeUserId||'local');
  function rememberTopic(id){try{storage?.setItem(resumeKey(),id);}catch{}}
  function resumeTopic(){try{return topics.find(t=>t.id===storage?.getItem(resumeKey()));}catch{return null;}}
  function readiness(m){return m.pct===100?'Edital percorrido':m.pct>=70?'Consolidação':m.pct>=25?'Em formação':'Recruta';}
  function studyIcon(id,tone='blue'){return '<span class="study-icon tone-'+tone+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+navIcons[id]+'</svg></span>';}
  function dashboard(){
    const m=c.metrics(s),next=c.recommendations(s).slice(0,3),last=resumeTopic(),target=last||next[0],streak=c.streak(s);
    const hour=new Date().getHours(),greeting=hour<12?'Bom dia':hour<18?'Boa tarde':'Boa noite';
    const displayName=cloudView.account?.user_metadata?.full_name||cloudView.account?.user_metadata?.name||'candidato';
    const examDate=new Date(2027,1,21),today=new Date(),daysLeft=Math.max(0,Math.ceil((examDate-new Date(today.getFullYear(),today.getMonth(),today.getDate()))/86400000));
    const countdown=daysLeft>0?daysLeft+' dias para a prova':daysLeft===0?'Prova prevista para hoje':'Data da prova já passou; confira novas publicações';
    const blockCards=[['Bloco I','Português + História','20 questões','mínimo 6/20'],['Bloco II','Raciocínio + Informática','20 questões','mínimo 6/20'],['Bloco III','Constitucional + Direitos Humanos','20 questões','mínimo 6/20']];
    const todayMinutes=Math.floor(m.today/60),goalPercent=Math.min(100,Math.round(m.today/(s.goal*60)*100)),minutesLeft=Math.max(0,s.goal-todayMinutes);
    return '<section class="welcome-hero candidate-hero"><div class="candidate-copy"><span class="candidate-rank">'+readiness(m)+' · EDITAL 001/2026</span><h1>'+greeting+', '+esc(String(displayName).split(' ')[0])+'.</h1><p>Um plano claro para cada etapa da preparação de Soldado da PMPE.</p><div class="exam-countdown"><strong>'+countdown+'</strong><span>21 de fevereiro de 2027 · data prevista no cronograma oficial consultado em 28/12/2026</span></div><div class="candidate-progress"><div><span>Progresso dos tópicos do edital</span><strong>'+m.pct+'%</strong></div>'+bar(m.pct,'Cobertura dos tópicos cadastrados')+'<small>'+m.done+' de '+m.count+' tópicos estudados · '+streak+' '+(streak===1?'dia consecutivo':'dias consecutivos')+'</small></div><div class="actions">'+(target?btn('Continuar de onde parei','topic-material','data-id="'+target.id+'"','hero-cta'):'<a class="hero-cta" href="#edital">Começar pela trilha</a>')+'<a class="hero-secondary" href="#questoes">Praticar questões</a><a class="hero-secondary" href="#redacao">Laboratório de Redação</a></div></div><div class="candidate-side"><img src="trilha-mark.svg" alt="" width="84" height="84"><section class="candidate-goal" aria-label="Meta diária de estudo"><div class="candidate-goal-head"><span>Meta de hoje</span><span class="candidate-goal-pct">'+goalPercent+'%</span></div><div class="candidate-goal-value"><strong>'+todayMinutes+'</strong><span> / '+s.goal+' min</span></div><progress max="100" value="'+goalPercent+'" aria-label="Progresso da meta diária"></progress><small class="'+(minutesLeft===0?'goal-achieved':'')+'">'+(minutesLeft===0?'Meta diária concluída':'Faltam '+minutesLeft+' min para completar sua meta.')+'</small></section></div></section>'
    +'<section class="exam-overview"><div class="exam-overview-head"><div><span class="eyebrow">ENTENDA A PROVA</span><h2>60 questões objetivas + redação</h2><p>Uma questão vale um ponto. Cada matéria tem o mesmo peso na prova de Soldado.</p></div><a href="https://arquivos-site.institutoaocp.org.br/publicacoes/2900b54e-fae0-462e-8a77-58784523dfa0.pdf" target="_blank" rel="noopener noreferrer">Abrir edital oficial ↗</a></div><div class="exam-block-grid">'+blockCards.map(x=>'<article class="exam-block-card"><small>'+x[0]+'</small><strong>'+x[1]+'</strong><span>'+x[2]+' · '+x[3]+'</span></article>').join('')+'</div><div class="exam-minimums"><strong>Critérios eliminatórios da objetiva e redação:</strong><span>mínimo de 6/20 em cada bloco</span><span>mínimo de 18/60 na objetiva</span><span>nenhuma das seis disciplinas pode ficar zerada</span><span>redação: mínimo de 12/40</span></div><p class="fine">Objetiva e redação: cinco horas no total, conforme o edital. O cronômetro e a correção do site são ferramentas de treino; a redação não é pontuada automaticamente.</p></section>'
    +(target?'<section class="panel mission"><div><small>'+(last?'RETOMADA':'PRÓXIMA MISSÃO')+'</small><h2>'+esc(clean(target.title))+'</h2><span class="muted">'+esc(name(target.group))+'</span></div><div class="actions">'+btn('Abrir material','topic-material','data-id="'+target.id+'"','primary')+btn('Treinar matéria','subject-sim','data-group="'+target.group+'"')+'</div></section>':'')
    +'<div class="metrics">'+card('Progresso do edital',m.pct+'%',m.done+' de '+m.count+' tópicos')+card('Questões respondidas',s.attempts.length,'')+card('Taxa de acerto',m.accuracy===null?'—':m.accuracy+'%','')+card('Tempo de estudo',duration(m.total),'')+'</div>'
    +'<section class="study-method"><div><span class="eyebrow">MÉTODO RECOMENDADO</span><h2>Estude em um ciclo simples</h2><p>Evite só reler. Alterne compreensão, recuperação ativa e questões.</p></div><div class="study-method-steps"><article><span>01</span><strong>Aprenda</strong><p>Leia o resumo e consulte a fonte oficial.</p></article><article><span>02</span><strong>Recupere</strong><p>Feche o material e explique o assunto com suas palavras.</p></article><article><span>03</span><strong>Pratique</strong><p>Responda questões sem consultar o gabarito.</p></article><article><span>04</span><strong>Revise</strong><p>Retome os erros no dia seguinte, em 7 dias e em 30 dias.</p></article></div></section>'
    +'<div class="dashboard-grid"><div>'+panel('Próximos tópicos',next.map(t=>'<div class="recommend"><div><strong>'+esc(clean(t.title))+'</strong><small>'+esc(name(t.group))+'</small></div>'+btn('Estudar','recommend','data-id="'+t.id+'"')+'</div>').join('')+(next.length?'<div class="actions"><a class="primary" href="#edital">Ver trilha completa</a></div>':'<p>Todos os tópicos do edital estão marcados como dominados.</p>'))+'</div><div>'+panel('Meta diária',bar(m.today/(s.goal*60)*100,'Meta diária')+'<p>'+duration(m.today)+' de '+s.goal+' minutos</p><a href="#foco">Iniciar sessão de foco</a>')+'</div></div>'
    +'<details class="history-details"><summary>Mais indicadores do meu estudo</summary><p>'+s.xp+' XP · '+c.streak(s)+' dias consecutivos · '+s.errors.length+' erros para revisar · Melhor simulado: '+s.sim+'/60</p>'+groups.map(g=>{const list=topics.filter(t=>t.group===g.id);return list.length?row(g.name,list.filter(t=>s.progress[t.id]>0).length,list.length):'';}).join('')+'</details>';
  }

  function syllabus(){
    return header('ORGANIZAÇÃO','Edital & Trilha','Programa verticalizado do Edital nº 001/2026, dividido nos três blocos da prova de Soldado.')
      +'<section class="syllabus-guide"><div><strong>Como seguir a trilha</strong><p>Escolha uma matéria, abra um assunto, estude o resumo, marque seu nível e finalize com questões. Use os filtros para localizar temas e revisar pendências.</p></div><a href="https://arquivos-site.institutoaocp.org.br/publicacoes/2900b54e-fae0-462e-8a77-58784523dfa0.pdf" target="_blank" rel="noopener noreferrer">Consultar o edital completo ↗</a></section>'
      +'<div class="filters"><div><label for="search">Buscar assunto</label><input id="search" type="search" placeholder="Ex.: crase, ECA, Windows..." value="'+esc(f.search)+'"></div><div>'+select('group',groupOpts,f.group,'Matéria / bloco')+'</div><div>'+select('status',[['all','Todos os níveis'],...statuses.map((x,i)=>[i,x])],f.status,'Meu nível')+'</div></div><div id="topics">'+topicList()+'</div>';
  }
  function practice(){
    const q=s.quiz;
    if(!q)return header('PRÁTICA ATIVA','Questões & Simulados',questions.length+' questões disponíveis. Os itens suplementares autorais não são questões oficiais da AOCP.')
      +'<div class="practice-grid">'+panel('Prática por matéria','<p>Escolha uma matéria para receber feedback logo após cada resposta.</p><div class="form-grid"><div>'+select('practice-group',groupOpts,p.group,'Matéria')+'</div><div>'+select('practice-limit',[[5,'5 questões'],[10,'10 questões'],[20,'20 questões'],[questions.length,'Todas disponíveis']],p.limit,'Quantidade')+'</div></div>'+btn('Começar prática','start','data-mode="practice"','primary'))
      +panel('Simulado completo','<p>60 questões, dez por matéria. Não mostra o gabarito durante a tentativa e, ao finalizar, confere os mínimos da objetiva por bloco e por disciplina.</p>'+btn('Iniciar simulado de 60','start','data-mode="exam"','primary'))
      +panel('Caderno de erros','<p>'+s.errors.length+' questões pendentes. Ao acertar uma questão novamente, ela sai do caderno.</p>'+btn('Revisar meus erros','start','data-mode="errors" '+(s.errors.length?'':'disabled')) )+'</div>'
      +'<div class="practice-guidance"><strong>Como escolher o modo certo</strong><span><b>Prática:</b> aprender com explicação imediata.</span><span><b>Simulado:</b> treinar tempo, foco e resistência sem pistas.</span><span><b>Caderno de erros:</b> transformar dificuldades em revisão direcionada.</span></div>';
    const exam=['exam','hard','subject'].includes(q.mode);
    if(q.finished){
      const n=q.items.filter(c.hit).length,fullExam=['exam','hard'].includes(q.mode)&&q.items.length===60;
      const blockStats=[['Bloco I',['pt','hp']],['Bloco II',['rl','in']],['Bloco III',['dc','dh']]].map(([label,ids])=>{const list=q.items.filter(item=>ids.includes(qm.get(item.id).group));return {label,hits:list.filter(c.hit).length,total:list.length,ok:list.length===20&&list.filter(c.hit).length>=6};});
      const subjectStats=groups.slice(0,6).map(group=>{const list=q.items.filter(item=>qm.get(item.id).group===group.id);return {name:group.name,hits:list.filter(c.hit).length,total:list.length,ok:list.length===10&&list.some(c.hit)};});
      const minimumsMet=fullExam&&n>=18&&blockStats.every(item=>item.ok)&&subjectStats.every(item=>item.ok);
      const cutoff=fullExam?panel('Conferência dos mínimos da objetiva','<p class="minimum-result '+(minimumsMet?'minimum-met':'minimum-not-met')+'"><strong>'+(minimumsMet?'Mínimos objetivos atingidos neste treino':'Um ou mais mínimos não foram atingidos neste treino')+'</strong></p><div class="minimum-result-grid">'+blockStats.map(item=>'<div><strong>'+item.label+'</strong><span>'+item.hits+'/20 pontos · '+(item.ok?'mínimo atingido':'mínimo: 6/20')+'</span></div>').join('')+subjectStats.map(item=>'<div><strong>'+esc(item.name)+'</strong><span>'+item.hits+'/10 · '+(item.ok?'não zerou':'não pode zerar')+'</span></div>').join('')+'</div><p class="fine">Mínimos do edital: pelo menos 6/20 em cada bloco, 18/60 no total e nenhum zero em matéria. A redação vale 40 pontos e exige 12 pontos; este simulado não avalia a redação.</p>'):'';
      return header('RESULTADO',n+' de '+q.items.length+' acertos',Math.round(n/q.items.length*100)+'% de aproveitamento · Tempo: '+time(Math.max(0,Math.floor(((q.ended||q.started)-q.started)/1000))),btn('Nova prática','close','','primary'))
        +'<div class="metrics exam-result">'+card('Acertos',n,'')+card('Erros',q.items.filter(it=>it.answer!==-1&&!c.hit(it)).length,'')+card('Em branco',q.items.filter(it=>it.answer===-1).length,'')+card('Aproveitamento',Math.round(n/q.items.length*100)+'%','')+'</div>'
        +cutoff
        +panel('Desempenho por matéria',groups.slice(0,6).map(g=>{const a=q.items.filter(it=>qm.get(it.id).group===g.id);return a.length?row(g.name,a.filter(c.hit).length,a.length):'';}).join(''))
        +panel('Revisão das respostas',q.items.map((it,i)=>{const x=qm.get(it.id);return '<details class="result"><summary>'+(c.hit(it)?'Correta':'Revisar')+' · Questão '+(i+1)+'</summary><p>'+esc(x.prompt)+'</p><p>Sua resposta: '+esc(x.options[it.answer]??'Em branco')+'</p><p>Gabarito: <strong>'+esc(x.options[x.correct])+'</strong></p><p>'+rich(x.explanation)+'</p></details>';}).join(''));
    }
    const it=q.items[q.index],x=qm.get(it.id),answered=it.answer!==-1,show=answered&&!exam,done=q.items.filter(i=>i.answer!==-1).length;
    return header(exam?'SIMULADO':q.mode==='errors'?'REVISÃO':'PRÁTICA',name(x.group),'Questão '+(q.index+1)+' de '+q.items.length+' · '+done+' respondidas',btn('Sair da sessão','close'))
      +bar(done/q.items.length*100,'Questões respondidas')
      +(exam?'<p class="muted exam-clock">Tempo de simulado: <strong id="exam-clock">'+time(Math.max(0,Math.floor((Date.now()-q.started)/1000)))+'</strong></p>':'')
      +'<section class="panel question"><div class="exam-meta"><strong>QUESTÃO '+String(q.index+1).padStart(2,'0')+'</strong><span>'+esc(name(x.group))+'</span><span>'+(x.origem==='autoral'?'Questão autoral · não oficial da AOCP':'Acervo de estudo · fonte indicada no item')+'</span></div><h2>'+esc(x.prompt)+'</h2>'+provenance(x)+'<div class="options">'+it.order.map((j,i)=>btn('<span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(x.options[j])+'</span>','answer','data-index="'+j+'" '+(show?'disabled':'')+' aria-pressed="'+(it.answer===j)+'"','option '+(show&&j===x.correct?'correct':show&&j===it.answer?'wrong':j===it.answer?'selected':''))).join('')+'</div>'
      +(show?'<div class="feedback '+(c.hit(it)?'feedback-correct':'feedback-wrong')+'" role="status" aria-live="polite"><strong>'+(c.hit(it)?'Resposta correta':'Resposta incorreta')+'</strong><p>'+rich(x.explanation)+'</p></div>':'')
      +'<div class="actions between">'+(exam?btn('Anterior','prev',q.index===0?'disabled':''):'<span></span>')+(q.index===q.items.length-1?btn('Finalizar','finish',!exam&&!answered?'disabled':'','primary'):btn('Próxima','next',!exam&&!answered?'disabled':'','primary'))+'</div></section>';
  }
  function focus(){const t=s.timer;return header('CONCENTRAÇÃO','Foco & Cronômetro','Registre sessões de estudo por disciplina.')+'<div class="focus-station"><section class="panel timer"><div class="station-title">'+studyIcon('foco','green')+'<h2>Estação de foco</h2></div><div class="form-grid"><div>'+select('timer-group',groupOpts.slice(1),t?.group||s.group,'Matéria')+'</div><div>'+select('timer-mode',[['pomodoro','Pomodoro (25 min)'],['free','Livre']],t?.mode||s.mode,'Modo')+'</div></div><div class="timer-dial" id="timer-dial" style="--elapsed:'+(t&&t.mode==='pomodoro'?Math.min(100,c.seconds(t)/15):0)+'%"><p class="clock" id="clock" aria-label="Tempo de estudo">'+time(t?(t.mode==='pomodoro'?1500-c.seconds(t):c.seconds(t)):s.mode==='pomodoro'?1500:0)+'</p></div><p class="muted center">'+(t?t.running?'Sessão em andamento':'Sessão pausada':'Pronto para iniciar')+'</p><div class="actions center">'+btn(t?t.running?'Pausar':'Retomar':'Iniciar missão','timer-toggle','','primary')+btn('Concluir sessão','timer-stop',t?'':'disabled')+'</div></section>'+panel('Últimas sessões',s.sessions.slice(-12).reverse().map(x=>'<div class="recommend"><div><strong>'+esc(name(x.group))+'</strong><small>'+esc(x.day)+'</small></div><strong class="session-time">'+duration(x.seconds)+'</strong></div>').join('')+(!s.sessions.length?'<p class="muted">Nenhuma sessão registrada.</p>':''))+'</div>';}
  function dataPage(){return panel('Preferências','<div class="form-grid"><div><label for="goal">Meta diária (minutos)</label><input id="goal" type="number" min="5" max="720" step="1" value="'+s.goal+'"></div><div>'+select('theme',[['system','Sistema'],['light','Claro'],['dark','Escuro']],s.theme,'Tema')+'</div></div>')+panel('Backup do histórico','<p>Exporte progresso, respostas, erros, cronômetro e sessões. Importar substitui os dados locais.</p><div class="actions">'+btn('Exportar JSON','export','','primary')+'</div><div class="upload"><label class="upload-label" for="backup">Importar backup JSON</label><input class="sr-only" id="backup" type="file" accept=".json,application/json" aria-describedby="backup-name"><span id="backup-name" aria-live="polite">Nenhum arquivo selecionado</span></div>')+panel('Sobre o conteúdo','<p>Banco original preservado e acrescido de exercícios autorais de Geografia. Não há certificação de banca nem garantia de atualização legislativa. Confira o edital e as normas oficiais vigentes.</p>');}

  function library(){
    const visible=libraryItems.filter(r=>libraryFilter==='all'||r.group===libraryFilter);
    const controls=r=>{
      const local=!cloudView.account&&localPDFs.includes(r.id),remote=cloudView.account&&cloudView.ready&&fileIds.includes(r.id+'.pdf'),published=publicPDFs.includes(r.id);
      const hasCopy=local||remote||published;
      const completed=(s.pdfAttempts||[]).filter(a=>a.id===r.id).slice(-1)[0];
      const quizButton=pdfAnswerKeys[r.id]&&hasCopy?btn('Responder no site','pdf-start','data-id="'+r.id+'"','primary'):'';
      const copyButton=local?btn('Baixar minha cópia','local-pdf','data-id="'+r.id+'"'):'';
      const publicLinks=published?'<a class="upload-label" href="materiais/'+r.id+'.pdf" target="_blank" rel="noopener noreferrer">Abrir PDF</a>':'';
      const upload='<label class="upload-label" for="pdf-'+r.id+'">'+(hasCopy?'Trocar minha cópia':'Adicionar minha cópia')+'</label><input class="sr-only" id="pdf-'+r.id+'" data-pdf="'+r.id+'" type="file" accept="application/pdf,.pdf">';
      const location=remote?'PDF privado salvo na sua conta.':local?'PDF salvo neste navegador.':published?'PDF autorizado disponível no site.':'Ainda não há uma cópia vinculada a este perfil.';
      const note=r.questions?'<small class="pdf-status">5 questões · consulte as páginas '+esc(r.questionPages||'3–4')+'; gabarito comentado nas páginas '+esc(r.answerPages||'5–6')+'. '+location+'</small>':'<small class="pdf-status">Material de consulta. '+location+'</small>';
      const last=completed?'<small class="pdf-status">Última tentativa: '+completed.score+'/5 · '+esc(completed.day)+'</small>':'';
      return quizButton+publicLinks+copyButton+upload+note+last;
    };
    return header('MATERIAIS','Biblioteca','Abra os simulados recebidos, responda no site e acompanhe suas tentativas.')
      +'<div class="library-note"><strong>Como funciona</strong><p>Os PDFs da HD Cursos indicam uso pessoal e vedam o repasse a terceiros; por isso, o site guarda apenas seu gabarito de respostas. Cada estudante adiciona sua própria cópia uma única vez. Com login e Supabase, a cópia é armazenada no bucket privado, com acesso restrito ao identificador da conta (auth.uid()). Sem login, permanece neste navegador. Anexe somente materiais que você tem direito de utilizar e não redistribua conteúdos protegidos por direitos autorais.</p></div>'
      +'<div class="library-filter">'+select('library-filter',[['all','Todas as disciplinas'],...groups.filter(g=>libraryItems.some(r=>r.group===g.id)).map(g=>[g.id,g.name])],libraryFilter,'Filtrar por matéria')+'</div>'
      +'<div class="library-grid">'+visible.map(r=>'<article class="panel resource"><div class="resource-top"><span class="document-icon" aria-hidden="true">PDF</span><span class="resource-meta">'+esc(r.kind)+' · '+r.pages+' páginas</span></div><small>'+esc(r.subject||name(r.group))+'</small><h2>'+esc(r.title)+'</h2><p>'+esc(r.scope)+'</p><p class="fine muted">'+esc(r.source)+' · '+esc(r.range||'Material complementar')+'</p>'+(r.warning?'<p class="resource-warning">'+esc(r.warning)+'</p>':'')+'<div class="resource-bottom">'+controls(r)+'</div></article>').join('')+'</div>';
  }
  function summaryPage(){
    const blockName={pt:'Bloco I',hp:'Bloco I',rl:'Bloco II',in:'Bloco II',dc:'Bloco III',dh:'Bloco III'};
    const totalTopics=studySummaries.reduce((sum,subject)=>sum+subject.topics.length,0);
    return header('MATERIAL DE REVISÃO','Resumos','61 assuntos por matéria organizados conforme o programa do edital. Leia, relembre sem olhar e pratique.')
      +'<section class="study-method summary-method"><div><span class="eyebrow">COMO APRENDER</span><h2>Transforme leitura em memória</h2><p>Use o mesmo roteiro para qualquer assunto, sem pular a etapa de recuperação ativa.</p></div><div class="study-method-steps"><article><span>1</span><strong>Entenda</strong><p>Leia a explicação com atenção.</p></article><article><span>2</span><strong>Resuma</strong><p>Explique com suas palavras, sem copiar.</p></article><article><span>3</span><strong>Teste</strong><p>Feche o resumo e tente recordar os pontos.</p></article><article><span>4</span><strong>Consolide</strong><p>Faça questões e volte aos erros.</p></article></div></section>'
      +'<div class="summary-status-line"><strong>'+totalTopics+' assuntos do programa</strong><span>Base: Edital 001/2026 · Anexo II</span><span>Revisão editorial: 28/12/2026</span></div>'
      +'<div class="summary-list">'+studySummaries.map(subject=>'<section class="panel summary-card"><div class="summary-heading"><div><p class="eyebrow">'+blockName[subject.id]+' · '+subject.topics.length+' assuntos</p><h2>'+esc(subject.title)+'</h2></div><a href="#simulados">Praticar matéria ↗</a></div><p>'+esc(subject.intro)+'</p><div class="summary-topic-list">'+subject.topics.map((topic,index)=>'<details class="summary-topic"><summary><span class="summary-topic-number">'+String(index+1).padStart(2,'0')+'</span><span class="summary-topic-title">'+esc(topic.title)+'</span><span class="summary-topic-chevron">+</span></summary><div class="summary-body"><div class="lesson"><strong>Entenda o assunto</strong><p>'+esc(topic.body)+'</p></div>'+provenance(topic)+'<div class="lesson-points"><strong>O que você precisa lembrar</strong><ul>'+topic.points.map(point=>'<li>'+esc(point)+'</li>').join('')+'</ul></div></div></details>').join('')+'</div><div class="summary-sources"><strong>Fontes para estudar e conferir</strong>'+subject.sources.map(source=>'<a href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(source.label)+' ↗</a>').join('')+'</div></section>').join('')+'</div>'
      +'<div class="legal-cutoff-note"><strong>Importante sobre legislação</strong><p>O edital indica como referência as normas em vigor na data de sua publicação, 29/09/2026. Use os resumos como guia, confira a redação oficial consolidada e acompanhe retificações e comunicados do concurso.</p></div>';
  }
  function subjectSimulations(){
    const blocks=[['Bloco I',['pt','hp'],'Português e História de Pernambuco'],['Bloco II',['rl','in'],'Raciocínio Lógico e Informática'],['Bloco III',['dc','dh'],'Direito Constitucional e Direitos Humanos']];
    return header('TREINO DIRECIONADO','Questões & Simulados','Pratique por matéria para aprender; use o simulado completo para testar os mínimos do edital.')
      +'<div class="subject-grid">'+groups.slice(0,6).map(group=>{const count=questions.filter(question=>question.group===group.id).length;return '<section class="panel subject-card">'+studyIcon('simulados',group.id==='dc'||group.id==='dh'?'gold':'blue')+'<span class="eyebrow">'+(group.id==='pt'||group.id==='hp'?'Bloco I':group.id==='rl'||group.id==='in'?'Bloco II':'Bloco III')+'</span><h2>'+esc(group.name)+'</h2><p>'+count+' questões no banco de treino. O simulado da matéria seleciona até 10.</p>'+btn('Iniciar treino','subject-sim','data-group="'+group.id+'"','primary')+'</section>';}).join('')+'</div>'
      +'<section class="exam-overview exam-overview-compact"><div class="exam-overview-head"><div><span class="eyebrow">ESTRUTURA OFICIAL</span><h2>Como a prova é dividida</h2><p>60 questões objetivas, 1 ponto por questão e redação de 40 pontos.</p></div><a href="https://www.institutoaocp.org.br/concursos/714" target="_blank" rel="noopener noreferrer">Página oficial do concurso ↗</a></div><div class="exam-block-grid">'+blocks.map(block=>'<article class="exam-block-card"><small>'+block[0]+'</small><strong>'+block[2]+'</strong><span>10 questões por matéria · 20 no bloco · mínimo 6/20</span></article>').join('')+'</div><div class="exam-minimums"><strong>Condições mínimas da objetiva</strong><span>6/20 em cada bloco</span><span>18/60 no total</span><span>nenhuma das seis matérias zerada</span><span>redação: pelo menos 12/40</span></div><p class="fine">A duração conjunta prevista para objetiva e redação é de cinco horas. O banco deste site é de treino autoral; não é um conjunto de questões oficiais da AOCP.</p></section>'
      +panel('Simulado completo — 60 questões','<p>Responda 10 questões de cada uma das seis matérias. O sistema mostra o gabarito após finalizar e confere os mínimos por bloco e por disciplina. A redação não é corrigida automaticamente.</p>'+btn('Iniciar simulado de 60 questões','start','data-mode="exam"','primary'));
  }

  async function loadPdfPreview(id){
    if(pdfPreview.id===id&&pdfPreview.url)return;
    if(pdfPreview.loading)return;
    if(pdfPreview.url&&pdfPreview.url.startsWith('blob:'))w.URL.revokeObjectURL(pdfPreview.url);
    pdfPreview={id,url:'',page:s.pdfQuiz?.finished?5:3,loading:true,error:''};
    render();
    try{
      if(publicPDFs.includes(id))pdfPreview.url='materiais/'+id+'.pdf';
      else if(cloudView.account&&cloudView.ready&&fileIds.includes(id+'.pdf'))pdfPreview.url=await cloud.openFile(id);
      else if(!cloudView.account&&localPDFs.includes(id)){
        const file=await libraryStorage.get(id);
        if(!file)throw Error('A cópia local não foi encontrada. Volte à biblioteca e adicione seu PDF.');
        pdfPreview.url=w.URL.createObjectURL(file);
      }else throw Error('Não há uma cópia deste PDF disponível para este perfil. Volte à biblioteca e adicione sua cópia pessoal.');
    }catch(err){pdfPreview.error=err.message;}
    finally{pdfPreview.loading=false;render();}
  }
  function pdfQuizPage(){
    const quiz=s.pdfQuiz;
    if(!quiz)return header('BIBLIOTECA','Nenhum simulado aberto','Escolha um PDF na biblioteca para começar.')+panel('Abrir um simulado',btn('Voltar à biblioteca','pdf-library','','primary'));
    const material=receivedMaterials.find(item=>item.id===quiz.id);
    const key=pdfAnswerKeys[quiz.id]||[];
    const letters=['A','B','C','D','E'];
    const score=quiz.finished?(quiz.score??quiz.answers.reduce((n,a,i)=>n+(a>=0&&letters[a]===key[i]?1:0),0)):null;
    const viewer=pdfPreview.url
      ?'<div class="pdf-viewer-head"><div><strong>Seu PDF original</strong><small>Questões nas páginas 3 e 4 · gabarito comentado nas páginas 5 e 6</small></div><a class="upload-label" href="'+esc(pdfPreview.url)+'#page='+(quiz.finished?pdfPreview.page:3)+'" target="_blank" rel="noopener noreferrer">Abrir em outra guia</a></div><iframe class="pdf-study-frame" title="PDF do simulado '+esc(material?.title||quiz.id)+'" src="'+esc(pdfPreview.url)+'#page='+pdfPreview.page+'&zoom=page-width"></iframe>'
      :'<div class="pdf-missing"><p>'+(pdfPreview.loading?'Abrindo sua cópia do PDF…':esc(pdfPreview.error||'O PDF ainda não foi carregado neste dispositivo.'))+'</p>'+btn('Carregar PDF','pdf-load','','primary')+' '+btn('Voltar à biblioteca','pdf-library')+'</div>';
    const answerRows=quiz.answers.map((answer,index)=>{
      const correct=key[index],userLetter=answer>=0?letters[answer]:'Em branco';
      const feedback=quiz.finished?'<small class="pdf-answer-feedback">'+(userLetter===correct?'Correta':'Revisar')+' · Sua resposta: '+userLetter+' · Gabarito: '+correct+'</small>':'';
      return '<div class="pdf-answer-row"><div class="pdf-answer-label"><strong>Questão '+String(index+1).padStart(2,'0')+'</strong><small>Consulte a página '+(index===4?4:3)+'</small></div><div class="pdf-answer-options">'+letters.map((letter,value)=>btn(letter,'pdf-answer','data-question="'+index+'" data-value="'+value+'" aria-pressed="'+(answer===value)+'" '+(quiz.finished?'disabled':'')+'','option '+(answer===value?'selected':''))).join('')+'</div>'+feedback+'</div>';
    }).join('');
    const actionArea=quiz.finished
      ?'<div class="pdf-result"><p class="eyebrow">RESULTADO DA TENTATIVA</p><strong class="pdf-score">'+score+'/5</strong><p>'+Math.round(score/5*100)+'% de aproveitamento · '+Math.max(0,Math.floor((quiz.ended-quiz.started)/1000))+' segundos</p><p>O gabarito comentado original está nas páginas 5 e 6 do PDF. O visualizador foi direcionado para a página 5.</p><div class="actions">'+btn('Ver gabarito comentado','pdf-key','','primary')+btn('Refazer simulado','pdf-retry','data-id="'+quiz.id+'"')+btn('Voltar à biblioteca','pdf-library')+'</div></div>'
      :'<div class="actions between">'+btn('Salvar e sair','pdf-library')+btn('Finalizar e corrigir','pdf-finish','','primary')+'</div>';
    return header('SIMULADO DO PDF',material?.title||'Responder simulado','Marque as alternativas enquanto consulta o seu PDF. As respostas ficam salvas no histórico desta conta.',btn('Biblioteca','pdf-library'))
      +'<div class="pdf-study-layout"><section class="panel pdf-viewer-panel">'+viewer+'</section><section class="panel pdf-answer-panel"><div class="pdf-answer-heading"><div><p class="eyebrow">FOLHA DE RESPOSTAS</p><h2>Marque de A a E</h2></div><span class="pdf-count">'+quiz.answers.filter(x=>x>=0).length+'/5</span></div><p class="muted">As questões 1 a 4 aparecem na página 3; a questão 5, na página 4. Você pode sair e continuar depois.</p>'+answerRows+actionArea+'</section></div>';
  }

  function startPdfQuiz(id){
    if(!pdfAnswerKeys[id]){notice='Este material não possui um gabarito de simulado cadastrado.';render();return;}
    const local=!cloudView.account&&localPDFs.includes(id),remote=cloudView.account&&cloudView.ready&&fileIds.includes(id+'.pdf'),published=publicPDFs.includes(id);
    if(!local&&!remote&&!published){notice='Adicione sua cópia pessoal deste PDF na biblioteca uma única vez para começar.';goto('biblioteca');return;}
    if(s.pdfQuiz&&!s.pdfQuiz.finished&&s.pdfQuiz.id!==id&&!w.confirm('Você tem uma tentativa em andamento. Deseja iniciar outro PDF? A tentativa atual continuará salva.'))return;
    if(s.pdfQuiz&&!s.pdfQuiz.finished&&s.pdfQuiz.id===id&&!w.confirm('Recomeçar este simulado? A tentativa em andamento será substituída.'))return;
    s.pdfQuiz={id,answers:[-1,-1,-1,-1,-1],started:Date.now(),finished:false,ended:null,score:null};
    pdfPreview={id:null,url:'',page:3,loading:false,error:''};
    save();goto('pdf-quiz');void loadPdfPreview(id);
  }
  function finishPdfQuiz(){
    const quiz=s.pdfQuiz;if(!quiz||quiz.finished)return;
    if(quiz.answers.some(answer=>answer<0)&&!w.confirm('Existem questões em branco. Deseja finalizar mesmo assim?'))return;
    const key=pdfAnswerKeys[quiz.id]||[],letters=['A','B','C','D','E'];
    const score=quiz.answers.reduce((total,answer,index)=>total+(answer>=0&&letters[answer]===key[index]?1:0),0);
    const ended=Date.now();quiz.finished=true;quiz.ended=ended;quiz.score=score;
    s.pdfAttempts.push({id:quiz.id,answers:quiz.answers.slice(),score,day:c.dateKey(),seconds:Math.max(0,Math.min(86400,Math.floor((ended-quiz.started)/1000)))});
    s.pdfAttempts=s.pdfAttempts.slice(-100);
    pdfPreview.page=5;save();render();
  }

  function accountPage(){
    if(cloudView.status==='unconfigured')return header('CONTA','Conta','Estude no modo local enquanto o serviço de autenticação é configurado.')+panel('Sincronização em nuvem','<p>O acesso por e-mail e a biblioteca privada serão habilitados assim que o projeto Supabase estiver configurado. Seu histórico local permanece disponível.</p><a href="#dados">Gerenciar backup</a>');
    if(cloudView.account)return header('CONTA','Conta',cloudView.account.email||'Conta autenticada')+panel('Sincronização','<p id="cloud-detail">'+esc(accountNotice())+'</p><p class="muted">'+esc(cloudView.message)+'</p><div class="actions">'+btn('Sincronizar agora','cloud-sync','', 'primary')+btn('Recarregar da nuvem','cloud-reload')+btn('Sair','signout')+'</div><p class="fine muted">O histórico desta conta é separado do modo local. Para migrar o histórico antigo, exporte o JSON no modo local e importe após entrar.</p>');
    const signup=authMode==='signup';
    return '<section class="auth-layout"><div class="auth-card"><div class="auth-identity"><img src="trilha-mark.svg" alt="" width="64" height="64"><strong>TRILHA PMPE</strong><small>CONCURSO SOLDADO · PE</small></div><h1>'+(signup?'Crie sua conta':'Entre na sua conta')+'</h1><form id="auth-form"><div><label for="email">E-mail</label><input id="email" name="email" type="email" required autocomplete="email" placeholder="voce@exemplo.com"></div><div><label for="password">Senha</label><input id="password" name="password" type="password" minlength="8" required autocomplete="'+(signup?'new-password':'current-password')+'" aria-describedby="password-help"><small id="password-help">Mínimo de 8 caracteres.</small></div><button class="primary" type="submit" '+(authBusy?'disabled':'')+'>'+(signup?'Criar conta':'Entrar')+'</button></form><div class="auth-switch"><span>'+(signup?'Já tem uma conta?':'Ainda não tem conta?')+'</span>'+btn(signup?'Entrar':'Cadastre-se','auth-mode')+'</div></div></section>';
  }
  function cloudStatus(view){
    cloudView=view;if(view.status==='synced'&&view.account&&!view.conflict){try{const key=cacheKey(view.account.id);const raw=storage?.getItem(key);if(raw){const draft=JSON.parse(raw);storage.setItem(key,JSON.stringify({...draft,dirty:JSON.stringify(draft.state)!==JSON.stringify(view.saved),revision:view.revision}));}}catch{/* Keep the local draft on failure. */}}const el=d.getElementById('cloud-label');if(el)el.textContent=accountNotice();const detail=d.getElementById('cloud-detail');if(detail)detail.textContent=accountNotice()+(view.message?' · '+view.message:'');
  }
  async function changeAccount(user,force=false){
    if(!force&&user?.id===activeUserId&&(accountBusy||cloudView.ready))return;
    activeUserId=user?.id||null;
    const token=++accountEpoch;accountBusy=true;
    if(!cloudView.account&&user)guestState=s;
    if(!user){await cloud.load(null);if(token!==accountEpoch)return;s=guestState||c.read(storage).state;guestState=null;fileIds=[];accountBusy=false;render();return;}
    let cached=null,draft=null;try{const raw=storage?.getItem(cacheKey(user.id));if(raw){draft=JSON.parse(raw);cached=c.normalize(draft.state||draft);}}catch{cached=null;draft=null;}
    s=cached||c.fresh();fileIds=[];render();
    try{
      const remote=await cloud.load(user);if(token!==accountEpoch)return;
      if(!force&&cached&&draft?.dirty){s=cached;if(draft.revision===cloud.revision||(!remote&&draft.revision===null)){cloud.save(s);}else{cloud.suspend(s);}}
      else{s=remote?c.normalize(remote):cached&&!force?cached:c.fresh();if(!remote&&cached&&!force)cloud.save(s);}
      try{storage?.setItem(cacheKey(user.id),JSON.stringify({state:s,dirty:!force&&!!draft?.dirty,revision:cloud.conflict?draft?.revision:cloud.revision}));}catch{warning='Não foi possível guardar cópia local.';}
      try{fileIds=await cloud.listFiles();}catch{fileIds=[];}
    }catch(err){if(token===accountEpoch)notice='Falha ao carregar conta: '+err.message;}
    finally{if(token===accountEpoch){accountBusy=false;render();}}
  }
  async function initCloud(){
    if(!cloudConfig.url||!cloudConfig.key)return;
    try{
      const {connectCloud}=await import('../cloud/cloud.js');cloud=await connectCloud(cloudStatus);
      if(!cloud)return;
      cloud.client.auth.onAuthStateChange((event,session)=>{if(event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='SIGNED_OUT'||event==='USER_UPDATED')w.setTimeout(()=>{void changeAccount(session?.user||null);},0);});
    }catch(err){cloudView={account:null,status:'error',message:err.message,ready:false};render();}
  }

  const navIcons={"dashboard":"<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>","edital":"<path d=\"M4 6h5l3 3h8M4 12h5l3 3h8M4 18h5\"/><circle cx=\"4\" cy=\"6\" r=\"1\"/><circle cx=\"4\" cy=\"12\" r=\"1\"/>","questoes":"<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"m7 9 2 2 4-4m-6 9h10\"/>","foco":"<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M12 9v4l3 2M9 2h6\"/>","biblioteca":"<path d=\"M3 5h4v15H3zM9 5h4v15H9zM15 6l4-1 4 14-4 1z\"/>","resumos":"<path d=\"M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h8\"/>","simulados":"<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 4V2h6v2M9 10h6M9 14h6M9 18h4\"/>","dados":"<path d=\"M4 3v17h17M8 16v-4m5 4V8m5 8V5\"/>","conta":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-2a8 8 0 0 1 16 0v2\"/>"};
  const mainNav=[['dashboard','Início','Início'],['edital','Edital & Trilha','Edital'],['questoes','Questões & Simulados','Questões'],['foco','Foco & Cronômetro','Foco'],['conta','Conta','Conta']];
  const activeRoute=()=>['biblioteca','resumos'].includes(route)?'edital':['simulados','pdf-quiz','redacao'].includes(route)?'questoes':route==='dados'?'conta':route;
  function navigation(){return mainNav.map(([id,label,short])=>'<a href="#'+id+'" '+(activeRoute()===id?'aria-current="page"':'')+' aria-label="'+esc(label)+'"><svg class="nav-symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+navIcons[id]+'</svg><span class="desktop-label">'+esc(label)+'</span><span class="mobile-label">'+short+'</span></a>').join('');}
  const tabs=(items)=>'<div class="page-tabs" role="tablist" aria-label="Seções">'+items.map(([id,label])=>'<a id="tab-'+id+'" role="tab" href="#'+id+'" aria-controls="section-panel" aria-selected="'+(route===id)+'" tabindex="'+(route===id?0:-1)+'" '+(route===id?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</div>';
  const tabPanel=body=>'<div id="section-panel" role="tabpanel" aria-labelledby="tab-'+route+'">'+body+'</div>';
  function pageContent(){
    if(['edital','biblioteca','resumos'].includes(route))return tabs([['edital','Trilha'],['biblioteca','Materiais'],['resumos','Resumos']])+tabPanel(route==='edital'?syllabus():route==='biblioteca'?library():summaryPage());
    if(['questoes','simulados','redacao'].includes(route))return tabs([['questoes','Prática'],['simulados','Simulados'],['redacao','Redação']])+tabPanel(route==='questoes'?practice():route==='simulados'?subjectSimulations():essays.page());
    if(route==='conta'||route==='dados')return '<div class="account-page"><div class="account-profile">'+accountPage()+'</div><div class="account-settings">'+dataPage()+'</div></div>';
    return route==='dashboard'?dashboard():route==='foco'?focus():pdfQuizPage();
  }
  let pendingTabFocus=false;
  root.addEventListener('keydown',e=>{const tab=e.target.closest('[role="tab"]');if(!tab)return;const items=[...tab.parentElement.querySelectorAll('[role="tab"]')],i=items.indexOf(tab);let j;if(e.key==='ArrowRight')j=(i+1)%items.length;else if(e.key==='ArrowLeft')j=(i+items.length-1)%items.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=items.length-1;else if(e.key===' '){e.preventDefault();tab.click();return;}else return;e.preventDefault();if(j!==i){pendingTabFocus=true;items[j].click();}});
  function render(){
    route=w.location.hash.slice(1);if(!routes.some(r=>r[0]===route))route='dashboard';theme();
    root.innerHTML='<header class="mobile-topbar"><a href="#dashboard"><span class="institution-brand"><strong>TRILHA PMPE</strong><small>CONCURSO SOLDADO · PE</small></span></a>'+themeToggle()+'</header><aside class="sidebar"><div class="sidebar-brand-row"><a class="brand" href="#dashboard"><span class="institution-brand"><strong>TRILHA PMPE</strong><small>CONCURSO SOLDADO · PE</small></span></a>'+themeToggle()+'</div><nav aria-label="Navegação principal">'+navigation()+'</nav><div class="sidebar-foot"><span class="status-dot" aria-hidden="true"></span><span id="cloud-label">'+esc(accountNotice())+'</span></div></aside><main id="main" tabindex="-1"><div id="warning" role="status" aria-live="polite" class="notice" '+(warning?'':'hidden')+'>'+esc(warning)+'</div><div id="notice" role="status" aria-live="polite" class="notice" '+(notice?'':'hidden')+'>'+esc(notice)+'</div>'+(accountBusy?'<section class="panel"><h1>Carregando seu histórico</h1><p>Conectando à sua conta.</p></section>':pageContent())+'<dialog id="topic-dialog" aria-labelledby="material-title"></dialog><footer class="institutional-footer"><p>Trilha PMPE é uma plataforma independente de estudo, sem vínculo oficial com a Polícia Militar de Pernambuco (PMPE), o Governo de Pernambuco ou o Instituto AOCP. Materiais pessoais anexados são de uso estritamente privado do usuário.</p></footer></main>';
    if(s.timer)for(const id of ['timer-group','timer-mode']){const el=d.getElementById(id);if(el)el.disabled=true;}
    if(route==='pdf-quiz'&&s.pdfQuiz&&pdfPreview.id!==s.pdfQuiz.id&&!pdfPreview.loading)void loadPdfPreview(s.pdfQuiz.id);
  }
  function refresh(){const el=d.getElementById('topics');if(el){for(const item of el.querySelectorAll('[data-subject]')){if(item.open)openSubjects.add(item.dataset.subject);else openSubjects.delete(item.dataset.subject);}el.innerHTML=topicList();}}
  function start(mode,module){const next=c.makeQuiz(mode,module||(mode==='errors'?'all':p.group),mode==='errors'||module?questions.length:p.limit,s.errors);if(!next){notice='Nenhuma questão disponível para este filtro.';render();return;}if(s.quiz&&!s.quiz.finished&&!w.confirm('Substituir a prática em andamento?'))return;s.quiz=next;save();goto('questoes');}
  root.addEventListener('click',async e=>{
    const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action;notice='';
    if(a==='theme-toggle'){s.theme=s.theme==='dark'?'light':'dark';save();render();return;}
    if(essays.click(a,b.dataset.id))return;
    if(a==='local-pdf'||a==='local-remove'){
      try{
        if(a==='local-remove'){await libraryStorage.remove(b.dataset.id);localPDFs=await libraryStorage.list();notice='Cópia local removida.';render();return;}
        const file=await libraryStorage.get(b.dataset.id);if(!file)throw Error('PDF não encontrado.');
        const url=w.URL.createObjectURL(file),link=d.createElement('a');link.href=url;link.download=b.dataset.id+'.pdf';link.click();w.setTimeout(()=>w.URL.revokeObjectURL(url),30000);return;
      }catch(err){notice=err.message;render();return;}
    }
    if(a==='topic-material'){const t=topics.find(x=>x.id===b.dataset.id);if(!t)return;rememberTopic(t.id);const dialog=d.getElementById('topic-dialog'),subject=studySummaries.find(x=>x.id===t.group);dialog.innerHTML='<div class="dialog-head">'+studyIcon('resumos','gold')+'<div><small>'+esc(name(t.group))+'</small><h2 id="material-title">'+esc(clean(t.title))+'</h2></div>'+btn('Fechar','close-material')+'</div><div class="material-status" aria-label="Progresso do tópico">'+[1,2,3].map(v=>btn(statuses[v],'material-status','data-id="'+t.id+'" data-value="'+v+'" aria-pressed="'+(s.progress[t.id]===v)+'"',s.progress[t.id]===v?'primary':'')).join('')+'</div><div class="lesson">'+rich(t.body)+provenance(t)+'</div>'+(subject?'<details><summary>Resumos da matéria</summary>'+subject.topics.map(x=>'<details><summary>'+esc(x.title)+'</summary><p>'+esc(x.body)+'</p>'+provenance(x)+'<ul>'+x.points.map(y=>'<li>'+esc(y)+'</li>').join('')+'</ul></details>').join('')+'</details>':'')+'<p><a href="#biblioteca">Biblioteca de materiais</a></p>';dialog.showModal();return;}
    if(a==='material-status'){const id=b.dataset.id,v=Number(b.dataset.value);if(!topics.some(t=>t.id===id)||![1,2,3].includes(v))return;s.progress[id]=v;rememberTopic(id);save();refresh();for(const item of d.querySelectorAll('#topic-dialog [data-action="material-status"]')){const selected=Number(item.dataset.value)===v;item.setAttribute('aria-pressed',String(selected));item.classList.toggle('primary',selected);}return;}
    if(a==='close-material'){d.getElementById('topic-dialog').close();return;}
    if(a==='auth-mode'){authMode=authMode==='signup'?'login':'signup';render();return;}
    if(['cloud-sync','cloud-reload','signout','pdf-open'].includes(a)){
      if(!cloud)return;try{
        if(a==='cloud-sync'){if(!cloud.ready)throw Error('Conta ainda não carregada.');cloud.save(s);const ok=await cloud.flush();if(ok){try{storage?.setItem(cacheKey(cloudView.account.id),JSON.stringify({state:s,dirty:false,revision:cloud.revision}));}catch{/* No local storage. */}}notice=ok?'Histórico sincronizado.':'Sincronização pendente. Exporte um backup.';}
        if(a==='cloud-reload'){if(!w.confirm('Substituir a cópia local pelo histórico da nuvem? Exporte um backup antes de continuar.'))return;await cloud.flush();await changeAccount(cloudView.account,true);return;}
        if(a==='signout'){const synced=await cloud.flush();if(!synced&&!w.confirm('Há alterações não sincronizadas. Exporte um backup antes de sair. Sair mesmo assim?'))return;/* Mantém o cache isolado desta conta para permitir revisão ao entrar novamente. */const {error}=await cloud.client.auth.signOut();if(error)throw error;return;}
        if(a==='pdf-open'){const url=await cloud.openFile(b.dataset.id);w.location.assign(url);return;}
      }catch(err){notice=err.message;}render();return;
    }
    if(a==='pdf-start'){startPdfQuiz(b.dataset.id);return;}
    if(a==='pdf-library'){goto('biblioteca');return;}
    if(a==='pdf-load'){if(s.pdfQuiz)void loadPdfPreview(s.pdfQuiz.id);return;}
    if(a==='pdf-answer'){
      const quiz=s.pdfQuiz,index=Number(b.dataset.question),value=Number(b.dataset.value);
      if(quiz&&!quiz.finished&&Number.isInteger(index)&&index>=0&&index<5&&Number.isInteger(value)&&value>=0&&value<5){quiz.answers[index]=value;save();render();}
      return;
    }
    if(a==='pdf-finish'){finishPdfQuiz();return;}
    if(a==='pdf-key'){pdfPreview.page=5;render();return;}
    if(a==='pdf-retry'){startPdfQuiz(b.dataset.id);return;}
    if(a==='recommend'){const t=topics.find(x=>x.id===b.dataset.id);if(t){f={group:t.group,status:'all',search:clean(t.title)};goto('edital');}return;}
    if(a==='module'){start('practice',b.dataset.id);return;}
    if(a==='subject-sim'){start('subject',b.dataset.group);return;}
    if(a==='start'){start(b.dataset.mode);return;}
    if(a==='close'){if(s.quiz&&!s.quiz.finished&&!w.confirm('Encerrar sessão? Respostas já registradas serão mantidas.'))return;s.quiz=null;}
    if(a==='answer')c.answer(s,Number(b.dataset.index));
    if(a==='prev'&&s.quiz&&s.quiz.index>0)s.quiz.index--;
    if(a==='next'&&s.quiz&&s.quiz.index<s.quiz.items.length-1)s.quiz.index++;
    if(a==='finish'){if(s.quiz&&s.quiz.items.some(x=>x.answer<0)&&!w.confirm('Há questões em branco. Finalizar assim mesmo?'))return;c.finish(s);}
    if(a==='timer-toggle'){const now=Date.now();if(!s.timer)s.timer={group:s.group,mode:s.mode,started:now,elapsed:0,running:true};else if(s.timer.running){s.timer.elapsed=c.seconds(s.timer,now);s.timer.running=false;}else{s.timer.started=now;s.timer.running=true;}}
    if(a==='timer-stop')notice=c.stop(s)?'Sessão registrada.':'Nenhum tempo decorrido para registrar.';
    if(a==='export'){const url=w.URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));const link=d.createElement('a');link.href=url;link.download='trilha-pmpe-'+c.dateKey()+'.json';link.click();w.setTimeout(()=>w.URL.revokeObjectURL(url),1000);return;}
    save();render();if(['answer','next','prev','finish'].includes(a)){const el=d.querySelector(a==='answer'?'.feedback,.question h2':'.question h2,main h1');if(el){el.setAttribute('tabindex','-1');el.focus();}}
  });
  root.addEventListener('submit',async e=>{
    if(e.target.id!=='auth-form')return;e.preventDefault();if(!cloud||authBusy){notice='Serviço de login indisponível.';render();return;}
    const form=e.target,email=form.elements.email.value.trim(),password=form.elements.password.value;authBusy=true;notice='';const submit=form.querySelector('button');if(submit)submit.disabled=true;
    try{
      const result=authMode==='signup'?await cloud.client.auth.signUp({email,password,options:{emailRedirectTo:w.location.origin+w.location.pathname+'#conta'}}):await cloud.client.auth.signInWithPassword({email,password});
      if(result.error)throw result.error;
      if(!result.data.session){notice='Verifique seu e-mail para confirmar a conta.';authMode='login';}
    }catch(err){notice='Não foi possível autenticar: '+err.message;}
    finally{authBusy=false;render();}
  });
  root.addEventListener('input',e=>{if(essays.input(e.target))return;if(e.target.id==='search'){f.search=e.target.value;refresh();}});
  root.addEventListener('change',async e=>{
    const el=e.target;notice='';
    if(essays.change(el))return;
    if(el.id==='library-filter'){libraryFilter=el.value;render();d.getElementById(el.id)?.focus();return;}
    if(el.dataset.pdf){
      const file=el.files?.[0];if(!file)return;
      try{
        if(cloudView.account){
          if(!cloudView.ready||!cloud)throw Error('Aguarde a conexão da sua conta e tente novamente.');
          await cloud.upload(el.dataset.pdf,file);
          fileIds=await cloud.listFiles();
          notice='Sua cópia pessoal foi salva no espaço privado desta conta. Você já pode responder ao simulado.';
        }else{
          await libraryStorage.put(el.dataset.pdf,file);
          localPDFs=await libraryStorage.list();
          notice='Sua cópia pessoal foi salva neste navegador. Entre na conta para acessá-la em outros dispositivos.';
        }
        if(s.pdfQuiz?.id===el.dataset.pdf&&!s.pdfQuiz.finished)pdfPreview={id:null,url:'',page:3,loading:false,error:''};
      }catch(err){notice='Não foi possível salvar o PDF: '+err.message;}
      render();return;
    }
    if(el.dataset.checkTopic){const id=el.dataset.checkTopic;rememberTopic(id);if(el.checked)s.progress[id]=s.progress[id]||1;else delete s.progress[id];save();refresh();return;}
    if(el.dataset.topic){rememberTopic(el.dataset.topic);const v=Number(el.value);if(v)s.progress[el.dataset.topic]=v;else delete s.progress[el.dataset.topic];save();refresh();d.getElementById(el.id)?.focus();return;}
    if(el.id==='group'||el.id==='status'){f[el.id]=el.value;refresh();return;}
    if(el.id==='practice-group')p.group=el.value;
    if(el.id==='practice-limit')p.limit=Number(el.value);
    if(el.id==='timer-group')s.group=el.value;
    if(el.id==='timer-mode')s.mode=el.value;
    if(el.id==='theme')s.theme=el.value;
    if(el.id==='goal'){const n=Number(el.value);if(Number.isInteger(n)&&n>=5&&n<=720)s.goal=n;else notice='Informe uma meta de 5 a 720 minutos.';}
    if(el.id==='backup'){const file=el.files?.[0];if(!file)return;d.getElementById('backup-name').textContent=file.name;try{if(file.size>20*1024*1024)throw Error('Arquivo maior que 20 MB.');const next=c.normalize(JSON.parse(await file.text()));if(!w.confirm('Substituir todo o histórico pelo backup?')){el.value='';d.getElementById('backup-name').textContent='Nenhum arquivo selecionado';return;}s=next;notice='Backup importado: '+file.name;}catch(err){notice='Não foi possível importar: '+err.message;render();return;}}
    save();render();d.getElementById(el.id)?.focus();
  });
  w.addEventListener('hashchange',()=>{essays.flush();notice='';render();if(pendingTabFocus){pendingTabFocus=false;d.querySelector('[role="tab"][aria-selected="true"]')?.focus();}else d.getElementById('main')?.focus();});
  function tick(){if(accountBusy)return;essays.tick();const examClock=d.getElementById('exam-clock');if(examClock&&s.quiz&&!s.quiz.finished)examClock.textContent=time(Math.max(0,Math.floor((Date.now()-s.quiz.started)/1000)));if(!s.timer)return;const t=s.timer,n=c.seconds(t);if(t.running&&((t.mode==='pomodoro'&&n>=1500)||n>=86400)){c.stop(s);save();notice='Sessão concluída e registrada.';render();return;}const clock=d.getElementById('clock');if(clock)clock.textContent=time(t.mode==='pomodoro'?1500-n:n);const dial=d.getElementById('timer-dial');if(dial)dial.style.setProperty('--elapsed',(t.mode==='pomodoro'?Math.min(100,n/15):0)+'%');}
  render();tick();w.setInterval(tick,1000);void initCloud();void libraryStorage.list().then(ids=>{localPDFs=ids;if(route==='pdf-quiz'&&s.pdfQuiz&&!pdfPreview.url){pdfPreview={id:null,url:'',page:s.pdfQuiz.finished?5:3,loading:false,error:''};}if(route==='biblioteca'||route==='pdf-quiz')render();}).catch(()=>{});
  return {getState:()=>s,render};
}
mount(createCore(D),D,window,document);

if('serviceWorker' in window.navigator){
 const serviceWorker=window.navigator.serviceWorker;
 serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(registration=>window.navigator.onLine?registration.update():undefined).catch(()=>{});
}
