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
 function page(){
  if(!themes.length){if(!loading&&!loadError)void load();return header('REDAÇÃO','Laboratório de Redação','Diagnóstico estrutural sem IA.')+'<section class="panel"><p>'+esc(loadError||'Carregando temas de treino…')+'</p>'+(loadError?button('Tentar novamente','reload'):'')+'</section>';}
  const {draft,history}=data(),theme=selected(),stats=essayStats(draft.text),entry=history.find(x=>x.id===draft.resultId&&x.text===draft.text&&x.themeId===theme.id);
  return header('REDAÇÃO','Laboratório de Redação','Treino dissertativo-argumentativo · diagnóstico estrutural sem IA.')+
   '<div class="essay-disclaimer"><strong>DIAGNÓSTICO, NÃO NOTA DE BANCA</strong><p>'+esc(DISCLAIMER)+'</p><small>Linhas estimadas por 11 palavras, com arredondamento por parágrafo. Critérios de treino, não oficiais.</small></div>'+
   '<div class="essay-layout"><section class="panel essay-theme"><h2>Proposta de redação</h2><label for="essay-theme">Tema de treino</label><select id="essay-theme">'+themes.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===theme.id?'selected':'')+'>'+esc(t.titulo)+'</option>').join('')+'</select><p class="essay-axis">'+esc(theme.eixo_tematico)+'</p><h3>Textos motivadores</h3>'+theme.textos_motivadores.map((t,i)=>'<div class="essay-motivator"><small>TEXTO '+(i+1)+'</small><p>'+esc(t)+'</p></div>').join('')+'<p class="fine muted">'+esc(theme.fonte)+' · Revisão pendente.</p><details><summary>Palavras-chave de referência</summary><p>'+esc(theme.palavras_chave.join(' · '))+'</p></details></section>'+
   '<section class="panel essay-editor"><div class="essay-editor-head"><h2>Seu texto</h2><div class="essay-timer"><span id="essay-clock" role="timer" aria-label="Tempo restante">'+clock(essayRemaining(draft))+'</span>'+button(draft.deadline?'Pausar':draft.remainingMs===3600000?'Iniciar 60 min':'Retomar','timer',essayRemaining(draft)===0?'disabled':'')+button('Reiniciar','reset-timer')+'</div></div><label for="essay-text">Redação (separe os parágrafos com Enter)</label><textarea id="essay-text" maxlength="'+MAX_ESSAY_LENGTH+'" rows="16" placeholder="Comece sua introdução…">'+esc(draft.text)+'</textarea><div class="essay-counts" aria-live="polite"><span><strong id="essay-words">'+stats.words+'</strong> palavras</span><span><strong id="essay-lines">'+stats.lines+'</strong> linhas estimadas</span><span><strong id="essay-paragraphs">'+stats.paragraphs+'</strong> parágrafos</span></div><p class="fine muted" id="essay-save-status">Rascunho salvo no navegador. Com conta, sincronizado quando conectado.</p><fieldset class="essay-checklist"><legend>Autoavaliação (não altera a nota)</legend>'+CHECKLIST.map(([id,label])=>'<label><input type="checkbox" data-essay-check="'+id+'" '+(draft.checklist[id]?'checked':'')+'><span>'+esc(label)+'</span></label>').join('')+'</fieldset><div class="actions">'+button('Diagnosticar e salvar','diagnose','id="essay-diagnose" '+(!stats.words?'disabled':''),'primary')+button('Novo rascunho','new')+'</div></section></div>'+
   (entry?resultPanel(entry,theme):'')+'<section class="panel essay-history"><h2>Histórico de redações</h2><p class="muted">Até 40 registros por perfil, incluídos no backup e na sincronização existente.</p>'+(history.length?'<div class="essay-history-list">'+history.slice().reverse().map(x=>'<article><div><strong>'+esc(themes.find(t=>t.id===x.themeId)?.titulo||x.themeId)+'</strong><small>'+esc(new Date(x.createdAt).toLocaleString('pt-BR'))+' · '+essayStats(x.text).words+' palavras</small></div><span class="essay-history-score">'+fmt(x.score)+'/10</span>'+button('Reabrir','open','data-id="'+esc(x.id)+'"')+'</article>').join('')+'</div>':'<p class="muted">Nenhuma redação diagnosticada ainda.</p>')+'</section>';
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
