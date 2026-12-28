import { analyzeEssay,essayStats,CHECKLIST,DISCLAIMER,MAX_ESSAY_LENGTH } from '../domain/redacao-analyzer.js';
import { newEssayDraft,essayRemaining } from '../domain/redacao-state.js';
import { createEssayAutosave } from '../cloud/redacao-autosave.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=v=>Number(v).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2});
const button=(label,action,extra='',cls='')=>'<button type="button" class="'+cls+'" data-action="essay-'+action+'" '+extra+'>'+label+'</button>';
const clock=ms=>{const n=Math.ceil(ms/1000);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};
export function createEssayLab({win,doc,readState,save,render,notify,header}){
 let themes=[],loadError='',loading=false;
 const autosave=createEssayAutosave(win,readState,save);
 const data=()=>readState().essays;
 const selected=()=>themes.find(t=>t.id===data().draft.themeId)||themes[0];
 async function load(){
  if(loading||themes.length)return;
  loading=true;loadError='';
  try{const response=await win.fetch('/data/redacao-temas.json');if(!response.ok)throw Error('HTTP '+response.status);themes=await response.json();if(!Array.isArray(themes)||!themes.length)throw Error('Banco vazio.');}
  catch{themes=[];loadError='Não foi possível carregar os temas. Tente novamente quando estiver conectado.';}
  finally{loading=false;if(win.location.hash==='#redacao')render();}
 }
 function resultPanel(entry,theme){
  const result=analyzeEssay(entry.text,theme);
  return '<section class="panel essay-result" id="essay-result" tabindex="-1"><div class="essay-score-head"><div><small>DIAGNÓSTICO ESTRUTURAL · SEM IA</small><h2>Resultado estimado</h2></div><strong class="essay-score">'+fmt(result.score)+' <small>/ 10</small></strong></div><p class="muted">'+esc(DISCLAIMER)+'</p><div class="essay-criteria">'+result.criteria.map(c=>'<div><div class="essay-criterion"><strong>'+esc(c.label)+'</strong><span>'+fmt(c.score)+' / 2,5</span></div><progress value="'+c.score+'" max="2.5" aria-label="'+esc(c.label)+'"></progress></div>').join('')+'</div><p class="fine muted">Diversidade lexical (TTR): '+fmt(result.metrics.ttr*100)+'% · Palavras-chave: '+esc(result.metrics.matchedKeywords.join(', ')||'nenhuma')+' · Radicais: '+esc(result.metrics.matchedRoots.join(', ')||'nenhum')+'</p><h3>Alertas para revisão</h3>'+(result.alerts.length?'<ul class="essay-alerts">'+result.alerts.map(a=>'<li>'+esc(a.message)+'</li>').join('')+'</ul>':'<p>Nenhum alerta pelas regras atuais. Faça a autoavaliação semântica.</p>')+'</section>';
 }
 const lessonLines=[
  {paragraph:1,role:"Contextualização",text:"A expansão dos serviços digitais facilitou a comunicação e o acesso à informação, mas também ampliou a exposição da população a golpes virtuais.",why:"A primeira frase apresenta o assunto em contexto e mostra que o tema possui dois lados. Ela evita começar com frases vagas como “Desde os primórdios da humanidade” e já aproxima o leitor do problema."},
  {paragraph:1,role:"Tese",text:"Nesse cenário, a prevenção de crimes cibernéticos depende tanto da educação digital dos cidadãos quanto da atuação coordenada das instituições públicas.",why:"Aqui está a tese: a ideia central que a redação vai defender. Ela também anuncia dois caminhos que serão desenvolvidos nos parágrafos seguintes: educação digital e ação institucional."},
  {paragraph:2,role:"Ideia principal",text:"Em primeiro lugar, a falta de orientação dificulta o reconhecimento de mensagens fraudulentas e de pedidos suspeitos de dados pessoais.",why:"O desenvolvimento começa com um argumento claro, ligado ao primeiro eixo anunciado na tese. A expressão “Em primeiro lugar” organiza a leitura, mas não precisa aparecer em toda redação."},
  {paragraph:2,role:"Explicação",text:"Sem informação, usuários podem clicar em links falsos, reutilizar senhas ou compartilhar códigos de verificação.",why:"A frase explica como o problema acontece. Exemplos concretos tornam o argumento compreensível e evitam que o parágrafo fique apenas em afirmações genéricas."},
  {paragraph:2,role:"Fechamento do argumento",text:"Por isso, a educação digital precisa ensinar hábitos simples de proteção e indicar canais seguros para buscar ajuda.",why:"A frase fecha o raciocínio e mostra a consequência prática do argumento. O parágrafo não fica solto: ele se conecta à tese e prepara o próximo eixo."},
  {paragraph:3,role:"Novo argumento",text:"Além da prevenção individual, órgãos públicos e instituições também precisam oferecer respostas claras e acessíveis.",why:"O segundo desenvolvimento apresenta uma ideia diferente, mas relacionada à tese. Evite repetir o primeiro argumento com outras palavras."},
  {paragraph:3,role:"Detalhamento",text:"Campanhas permanentes, canais de denúncia e cooperação entre serviços contribuem para orientar vítimas e reduzir a repetição de golpes.",why:"Agora o texto detalha o que as instituições podem fazer. Uma boa argumentação explica o caminho entre o problema e a solução, em vez de apenas citar uma palavra de efeito."},
  {paragraph:3,role:"Limite e responsabilidade",text:"Essas medidas devem respeitar a privacidade e o tratamento responsável das informações pessoais.",why:"Esta frase acrescenta uma condição relevante e demonstra cuidado com os direitos das pessoas. O argumento fica mais completo quando considera limites e responsabilidades."},
  {paragraph:4,role:"Retomada e proposta",text:"Portanto, o poder público, em parceria com escolas e plataformas digitais, deve promover ações contínuas de educação e prevenção.",why:"A conclusão retoma a tese e apresenta uma proposta. Repare em quem age (poder público e parceiros) e no que será feito (ações de educação e prevenção)."},
  {paragraph:4,role:"Meios e finalidade",text:"Isso pode ocorrer por meio de materiais acessíveis, oficinas e divulgação de canais oficiais de orientação, a fim de ampliar a capacidade de identificar fraudes e proteger os dados dos cidadãos.",why:"A proposta ganha concretude: mostra como será executada e qual resultado pretende alcançar. Uma conclusão não deve trazer um assunto completamente novo nem apenas repetir a introdução."}
 ];
 const lessonParagraphs=[
  {id:1,title:"Introdução",purpose:"Apresenta o tema e deixa clara a tese.",hint:"Contexto breve + problema + posição que será defendida."},
  {id:2,title:"Desenvolvimento 1",purpose:"Explica o primeiro argumento da tese.",hint:"Ideia principal + explicação + exemplo ou consequência."},
  {id:3,title:"Desenvolvimento 2",purpose:"Apresenta um segundo argumento, sem repetir o primeiro.",hint:"Novo eixo + detalhamento + ligação com o tema."},
  {id:4,title:"Conclusão",purpose:"Retoma o raciocínio e encerra com encaminhamento coerente.",hint:"Retomada + agente + ação + meio + finalidade, quando a proposta couber."}
 ];
 let essayMode="learn",lessonCursor=0;
 try{const savedTab=win.sessionStorage.getItem("pmpe-essay-tab");if(savedTab==="write"||savedTab==="learn")essayMode=savedTab;}catch{/* Session preference is optional. */}
 function lessonPage(){
  const current=lessonLines[lessonCursor],shown=lessonCursor+1,percent=shown/lessonLines.length*100;
  const paragraphs=lessonParagraphs.map(part=>{
   const partLines=lessonLines.filter(line=>line.paragraph===part.id),visible=partLines.filter(line=>lessonLines.indexOf(line)<=lessonCursor);
   return '<article class="essay-model-paragraph '+(current.paragraph===part.id?'is-current':'')+'"><div class="essay-model-paragraph-head"><strong>'+part.title+'</strong><small>'+visible.length+'/'+partLines.length+' frases</small></div><p>'+(visible.length?visible.map(line=>'<span class="'+(line===current?'essay-current-sentence':'essay-revealed-sentence')+'">'+esc(line.text)+'</span>').join(' '):'<span class="essay-pending">Este parágrafo aparecerá quando chegarmos a esta etapa.</span>')+'</p><small class="essay-model-purpose">'+part.purpose+'</small></article>';
  }).join("");
  return '<section class="essay-learning-intro"><div><span class="eyebrow">AULA PARA INICIANTES · EXEMPLO GUIADO</span><h2>Aprenda a construir uma redação, frase por frase</h2><p>Você vai acompanhar um texto dissertativo-argumentativo sendo montado. Leia cada frase, entenda sua função e observe como uma ideia prepara a próxima.</p></div><div class="essay-learning-note"><strong>Antes de começar</strong><p>O modelo usa quatro parágrafos para ensinar a estrutura. Isso é um roteiro didático, não uma fórmula obrigatória: siga sempre o comando e os critérios do edital.</p></div></section>'
   +'<section class="essay-lesson-progress"><div><span>Construção guiada</span><strong>Frase '+shown+' de '+lessonLines.length+'</strong></div><progress max="100" value="'+percent+'" aria-label="Progresso da aula"></progress></section>'
   +'<div class="essay-learning-layout"><section class="panel essay-model-card"><div class="essay-card-heading"><div><small>TEMA DE EXEMPLO</small><h3>Prevenção de crimes cibernéticos e educação digital</h3></div><span class="essay-model-badge">Texto demonstrativo</span></div><div class="essay-model-body">'+paragraphs+'</div></section>'
   +'<aside class="panel essay-explanation-card" aria-live="polite"><span class="eyebrow">O QUE ESTA FRASE FAZ</span><small class="essay-explanation-step">PARÁGRAFO '+current.paragraph+' · '+current.role.toUpperCase()+'</small><h3>'+lessonParagraphs[current.paragraph-1].title+'</h3><p class="essay-current-quote">“'+esc(current.text)+'”</p><p>'+current.why+'</p><div class="essay-teacher-tip"><strong>Observe também</strong><span>'+lessonParagraphs[current.paragraph-1].hint+'</span></div><div class="essay-lesson-actions">'+button("Frase anterior","lesson-prev",lessonCursor===0?'disabled':'')+button(lessonCursor===lessonLines.length-1?'Aula concluída':'Próxima frase',"lesson-next",lessonCursor===lessonLines.length-1?'disabled':'','primary')+'</div><button type="button" class="essay-restart-link" data-action="essay-lesson-reset">Recomeçar a aula</button></aside></div>'
   +(lessonCursor===lessonLines.length-1?'<section class="panel essay-complete-note"><strong>Você chegou ao final do exemplo.</strong><p>O texto completo está montado acima. Agora tente identificar a tese, os dois argumentos e os elementos da conclusão sem consultar as explicações.</p><button type="button" class="primary" data-action="essay-tab" data-id="write">Quero escrever minha própria redação</button></section>':'')
   +'<section class="essay-structure-guide"><h3>O que cada parte precisa entregar?</h3><div>'+lessonParagraphs.map(part=>'<article><strong>'+part.title+'</strong><p>'+part.purpose+'</p><small>'+part.hint+'</small></article>').join('')+'</div></section>'
   +'<p class="fine essay-model-disclaimer">Este é um exemplo autoral de aprendizagem. Não é uma redação oficial nem um texto para decorar. Em uma prova, desenvolva argumentos próprios, respeite o tema e não invente dados, leis ou citações.</p>';
 }
 function essayTabs(){
  return '<div class="essay-mode-tabs" role="tablist" aria-label="Aprender ou praticar redação">'
   +button("Aprender a escrever","tab",'id="essay-tab-learn" data-id="learn" role="tab" aria-controls="essay-mode-panel" aria-selected="'+(essayMode==="learn")+'" tabindex="'+(essayMode==="learn"?0:-1)+'"',essayMode==="learn"?'primary':'')
   +button("Praticar redação","tab",'id="essay-tab-write" data-id="write" role="tab" aria-controls="essay-mode-panel" aria-selected="'+(essayMode==="write")+'" tabindex="'+(essayMode==="write"?0:-1)+'"',essayMode==="write"?'primary':'')
   +'</div>';
 }
 function editorPage(){
  if(!themes.length)return '<section class="panel"><p>'+esc(loadError||'Carregando temas de treino…')+'</p>'+(loadError?button('Tentar novamente','reload'):'')+'</section>';
  const {draft,history}=data(),theme=selected(),stats=essayStats(draft.text),entry=history.find(x=>x.id===draft.resultId&&x.text===draft.text&&x.themeId===theme.id);
  return '<div class="essay-disclaimer"><strong>DIAGNÓSTICO, NÃO NOTA DE BANCA</strong><p>'+esc(DISCLAIMER)+'</p><small>Linhas estimadas por 11 palavras, com arredondamento por parágrafo. Critérios de treino, não oficiais.</small></div>'
   +'<div class="essay-layout"><section class="panel essay-theme"><h2>Proposta de redação</h2><label for="essay-theme">Tema de treino</label><select id="essay-theme">'+themes.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===theme.id?'selected':'')+'>'+esc(t.titulo)+'</option>').join('')+'</select><p class="essay-axis">'+esc(theme.eixo_tematico)+'</p><h3>Textos motivadores</h3>'+theme.textos_motivadores.map((t,i)=>'<div class="essay-motivator"><small>TEXTO '+(i+1)+'</small><p>'+esc(t)+'</p></div>').join('')+'<p class="fine muted">'+esc(theme.fonte)+' · Revisão pendente.</p><details><summary>Palavras-chave de referência</summary><p>'+esc(theme.palavras_chave.join(' · '))+'</p></details></section>'
   +'<section class="panel essay-editor"><div class="essay-editor-head"><h2>Seu texto</h2><div class="essay-timer"><span id="essay-clock" role="timer" aria-label="Tempo restante">'+clock(essayRemaining(draft))+'</span>'+button(draft.deadline?'Pausar':draft.remainingMs===3600000?'Iniciar 60 min':'Retomar','timer',essayRemaining(draft)===0?'disabled':'')+button('Reiniciar','reset-timer')+'</div></div><label for="essay-text">Redação (separe os parágrafos com Enter)</label><textarea id="essay-text" maxlength="'+MAX_ESSAY_LENGTH+'" rows="16" placeholder="Comece sua introdução…">'+esc(draft.text)+'</textarea><div class="essay-counts" aria-live="polite"><span><strong id="essay-words">'+stats.words+'</strong> palavras</span><span><strong id="essay-lines">'+stats.lines+'</strong> linhas estimadas</span><span><strong id="essay-paragraphs">'+stats.paragraphs+'</strong> parágrafos</span></div><p class="fine muted" id="essay-save-status">Rascunho salvo no navegador. Com conta, sincronizado quando conectado.</p><fieldset class="essay-checklist"><legend>Autoavaliação (não altera a nota)</legend>'+CHECKLIST.map(([id,label])=>'<label><input type="checkbox" data-essay-check="'+id+'" '+(draft.checklist[id]?'checked':'')+'><span>'+esc(label)+'</span></label>').join('')+'</fieldset><div class="actions">'+button('Diagnosticar e salvar','diagnose','id="essay-diagnose" '+(!stats.words?'disabled':''),'primary')+button('Novo rascunho','new')+'</div></section></div>'
   +(entry?resultPanel(entry,theme):'')+'<section class="panel essay-history"><h2>Histórico de redações</h2><p class="muted">Até 40 registros por perfil, incluídos no backup e na sincronização existente.</p>'+(history.length?'<div class="essay-history-list">'+history.slice().reverse().map(x=>'<article><div><strong>'+esc(themes.find(t=>t.id===x.themeId)?.titulo||x.themeId)+'</strong><small>'+esc(new Date(x.createdAt).toLocaleString('pt-BR'))+' · '+essayStats(x.text).words+' palavras</small></div><span class="essay-history-score">'+fmt(x.score)+'/10</span>'+button('Reabrir','open','data-id="'+esc(x.id)+'"')+'</article>').join('')+'</div>':'<p class="muted">Nenhuma redação diagnosticada ainda.</p>')+'</section>';
 }
 function page(){
  if(!themes.length&&!loading&&!loadError)void load();
  return header('REDAÇÃO','Laboratório de Redação','Aprenda a estruturar seu texto ou avance para a prática com diagnóstico.')+essayTabs()+'<div id="essay-mode-panel" role="tabpanel" aria-labelledby="essay-tab-'+essayMode+'">'+(essayMode==="learn"?lessonPage():editorPage())+'</div>';
 }
 function updateCounters(){
  const stats=essayStats(data().draft.text);
  for(const [id,n] of [['essay-words',stats.words],['essay-lines',stats.lines],['essay-paragraphs',stats.paragraphs]]){const el=doc.getElementById(id);if(el)el.textContent=n;}
  const button=doc.getElementById('essay-diagnose');if(button)button.disabled=!stats.words;
  // Results must not appear current after the text changes.
  const result=doc.getElementById('essay-result');if(result)result.hidden=true;
 }
 function input(el){if(el.id!=='essay-text')return false;const draft=data().draft;draft.themeId=selected()?.id||draft.themeId;draft.text=el.value.slice(0,MAX_ESSAY_LENGTH);draft.resultId=null;autosave.changed();updateCounters();return true;}
 function change(el){
  const draft=data().draft;
  if(el.id==='essay-theme'){if(!themes.some(t=>t.id===el.value))return true;draft.themeId=el.value;draft.resultId=null;save();render();doc.getElementById('essay-theme')?.focus();return true;}
  if(el.dataset.essayCheck&&CHECKLIST.some(([id])=>id===el.dataset.essayCheck)){draft.checklist[el.dataset.essayCheck]=el.checked;draft.themeId=selected()?.id||draft.themeId;save();return true;}
  return false;
 }
 function click(action,id){
  if(!action.startsWith('essay-'))return false;
  const state=data(),draft=state.draft,theme=selected();
  if(action==='essay-tab'){essayMode=id==='write'?'write':'learn';try{win.sessionStorage.setItem('pmpe-essay-tab',essayMode);}catch{/* Keep the current view even if session storage is unavailable. */}render();return true;}
  if(action==='essay-lesson-next'){lessonCursor=Math.min(lessonLines.length-1,lessonCursor+1);render();return true;}
  if(action==='essay-lesson-prev'){lessonCursor=Math.max(0,lessonCursor-1);render();return true;}
  if(action==='essay-lesson-reset'){lessonCursor=0;essayMode='learn';try{win.sessionStorage.setItem('pmpe-essay-tab','learn');}catch{/* Session preference is optional. */}render();return true;}
  if(action==='essay-reload'){void load();return true;}
  if(!theme)return true;
  if(action==='essay-timer'){const remaining=essayRemaining(draft);if(draft.deadline){draft.remainingMs=remaining;draft.deadline=null;}else if(remaining>0)draft.deadline=Date.now()+remaining;}
  if(action==='essay-reset-timer'){draft.remainingMs=3600000;draft.deadline=null;}
  if(action==='essay-new'){if(draft.text.trim()&&!win.confirm('Descartar o rascunho atual? O histórico salvo será mantido.'))return true;state.draft=newEssayDraft(theme.id);}
  if(action==='essay-open'){const entry=state.history.find(x=>x.id===id);if(!entry)return true;if(draft.text.trim()&&!draft.resultId&&!win.confirm('Substituir o rascunho atual pela redação salva?'))return true;state.draft={...newEssayDraft(entry.themeId),text:entry.text,checklist:{...entry.checklist},resultId:entry.id};}
  if(action==='essay-diagnose'){
   const result=analyzeEssay(draft.text,theme);if(!result.metrics.words)return true;
   draft.themeId=theme.id;
   const previous=state.history.find(x=>x.text===draft.text&&x.themeId===theme.id&&JSON.stringify(x.checklist)===JSON.stringify(draft.checklist));
   const entry=previous||{id:win.crypto.randomUUID(),themeId:theme.id,text:draft.text,createdAt:Date.now(),score:result.score,checklist:{...draft.checklist}};
   if(!previous)state.history=[...state.history,entry].slice(-40);
   draft.resultId=entry.id;notify('Diagnóstico salvo no histórico.');
  }
  autosave.flush();save();render();if(action==='essay-diagnose'||action==='essay-open')doc.getElementById('essay-result')?.focus();return true;
 }
 function tick(){
  const el=doc.getElementById('essay-clock');if(!el)return;
  const draft=data().draft,remaining=essayRemaining(draft);el.textContent=clock(remaining);
  if(draft.deadline&&remaining===0){draft.deadline=null;draft.remainingMs=0;save();notify('Tempo de redação encerrado. Seu texto foi preservado.');render();}
 }
 return {page,input,change,click,tick,flush:autosave.flush};
}
