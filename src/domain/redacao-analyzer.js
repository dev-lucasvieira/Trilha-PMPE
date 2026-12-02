// Diagnóstico de sinais formais; não avalia sentido, verdade ou qualidade de argumentos.
export const MAX_ESSAY_LENGTH=12000;
export const CHECKLIST=[
 ['tese','Apresentei uma tese explícita na introdução.'],
 ['repertorio','Usei repertório sociocultural pertinente e confiável.'],
 ['fechamento','Concluí retomando a tese e, quando couber, propondo intervenção.']
];
export const DISCLAIMER='Diagnóstico automatizado de estrutura, coesão e vocabulário. Não substitui a avaliação semântica de um corretor humano.';
const norm=s=>String(s??'').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu,'');
const words=s=>String(s??'').match(/\p{L}+(?:[-’']\p{L}+)*/gu)||[];
const normalized=s=>words(norm(s));
const splitParagraphs=s=>String(s??'').trim().split(/\r?\n+/).map(p=>p.trim()).filter(Boolean);
const stop=new Set('a o as os um uma uns umas de do da dos das em no na nos nas por para com sem sob sobre entre ate apos desde ao aos e ou mas que se como quando onde qual quais quem seu sua seus suas este esta estes estas esse essa esses essas isso isto aquilo ele ela eles elas eu nos voce voces me te lhe lhes meu minha meus minhas muito mais menos nao sim tambem ser estar ter foi sao tem ha'.split(' '));
const dev=['ademais','alem disso','sob essa otica','nesse sentido','nesse contexto','em primeiro lugar','em segundo lugar','por outro lado','consequentemente','outrossim','a esse respeito','sobretudo'];
const conclusion=['portanto','dessa forma','desse modo','em suma','assim','logo','por conseguinte','em conclusao','diante disso','em sintese','conclui-se'];
const contrast=['contudo','entretanto','todavia','no entanto','por outro lado','apesar disso','embora'];
const starts=(p,terms)=>{const prefix=normalized(p).slice(0,7).join(' ');return terms.filter(t=>prefix===t||prefix.startsWith(t+' '));};
const contains=(haystack,term)=>haystack.includes(' '+normalized(term).join(' ')+' ');
const clamp=v=>Math.max(0,Math.min(2.5,Math.round(v*100)/100));
const scorePart=(id,label,score)=>({id,label,score:clamp(score),max:2.5});
const formatList=items=>items.join(', ');
export function essayStats(text){
 const paragraphs=splitParagraphs(text),tokens=paragraphs.flatMap(words);
 return {words:tokens.length,lines:paragraphs.reduce((n,p)=>n+Math.ceil(words(p).length/11),0),paragraphs:paragraphs.length};
}
export function analyzeEssay(text,theme={}){
 const value=String(text??'').slice(0,MAX_ESSAY_LENGTH),p=splitParagraphs(value),stats=essayStats(value),tokens=normalized(value);
 const alerts=[],add=(criterion,message)=>alerts.push({criterion,message});
 const counts=new Map();
 for(const token of words(value)){const key=norm(token);if(key.length<2||stop.has(key))continue;const entry=counts.get(key)||{word:token.toLocaleLowerCase('pt-BR'),count:0};entry.count++;counts.set(key,entry);}
 const repeated=[...counts.values()].filter(x=>x.count>3).sort((a,b)=>b.count-a.count||a.word.localeCompare(b.word,'pt-BR'));
 const ttr=tokens.length?new Set(tokens).size/tokens.length:0;
 const haystack=' '+tokens.join(' ')+' ';
 const keywords=(Array.isArray(theme.palavras_chave)?theme.palavras_chave:[]).filter(k=>typeof k==='string'&&normalized(k).length);
 const matched=keywords.filter(k=>contains(haystack,k));
 const roots=(Array.isArray(theme.radicais)?theme.radicais:[]).filter(r=>typeof r==='string'&&norm(r).length>=4).map(norm);
 const rootHits=[...new Set(roots.filter(r=>tokens.some(t=>t.startsWith(r))))];
 const metrics={...stats,ttr,repeated,matchedKeywords:matched,matchedRoots:rootHits};
 const labels=['Estrutura e extensão','Coesão e conectivos','Aderência temática e riqueza vocabular','Mecânica e pontuação básica'];
 const ids=['estrutura','coesao','vocabulario','mecanica'];
 if(!tokens.length)return {score:0,criteria:ids.map((id,i)=>scorePart(id,labels[i],0)),metrics,alerts:[{criterion:'estrutura',message:'Escreva uma redação para gerar o diagnóstico.'}]};
 const lines=stats.lines;
 if(lines<20)add('estrutura','Texto abaixo de 20 linhas estimadas. Desenvolva os argumentos e confira a folha real.');
 if(lines>30)add('estrutura','Texto acima de 30 linhas estimadas. Revise trechos redundantes e confira a folha real.');
 if(p.length!==4)add('estrutura','Foram identificados '+p.length+' parágrafos. Experimente introdução, dois desenvolvimentos e conclusão.');
 const lineScore=lines>=20&&lines<=30?1.25:lines<20?1.25*lines/20:1.25*Math.max(0,1-(lines-30)/20);
 const paraScore=1.25*Math.max(0,1-Math.abs(p.length-4)/4);
 const middle=p.slice(1,-1),last=p.length>1?p.at(-1):'';
 const transitions=middle.filter(x=>starts(x,[...dev,...contrast]).length).length;
 if(middle.length===0)add('coesao','Inclua parágrafos de desenvolvimento com transições claras.');
 else middle.forEach((x,i)=>{if(!starts(x,[...dev,...contrast]).length)add('coesao','Desenvolvimento '+(i+1)+': revise a transição inicial entre parágrafos.');});
 const concluding=starts(last,conclusion).length>0;
 if(!concluding)add('coesao','Faltou conectivo conclusivo no último parágrafo (ex.: portanto, dessa forma).');
 const contrastFound=contrast.filter(t=>contains(haystack,t));
 if(!contrastFound.length)add('coesao','Se houver contraposição, use um operador adequado, como contudo ou entretanto. A contraposição não é obrigatória.');
 const cohesion=1.5*Math.min(1,transitions/Math.max(2,middle.length))+ (concluding?1:0);
 // Radicais complementam correspondências exatas, sem contar o mesmo termo duas vezes.
 const unmatched=keywords.filter(k=>!matched.includes(k));
 const covered=matched.length+unmatched.filter(k=>rootHits.some(r=>normalized(k).some(t=>t.startsWith(r)))).length;
 const coverage=keywords.length?Math.min(1,covered/Math.max(1,Math.ceil(keywords.length/2))):0;
 if(coverage<1)add('vocabulario','Poucas palavras-chave ou variações do tema foram encontradas. Confira a relação do texto com a proposta.');
 if(ttr<.40)add('vocabulario','Diversidade lexical baixa para esta amostra. Revise repetições sem trocar termos técnicos necessários.');
 for(const x of repeated)add('vocabulario',"Você repetiu a palavra '"+x.word+"' "+x.count+" vezes. Avalie se a repetição é necessária.");
 const lexical=Math.min(1,ttr/.50)*1.15,repeatScore=.35*Math.max(0,1-repeated.length/5);
 const vocabulary=coverage+lexical+repeatScore;
 let long=0,lower=0,single=0,missing=0;
 // Divide por pontuação terminal seguida de espaço ou fim; preserva abreviações comuns.
 for(const paragraph of p){
  const safe=paragraph.replace(/\b(?:Sr|Sra|Dr|Dra|art|inc|ex|pág|n|etc)\./giu,m=>m.replace('.','∯'));
  const sentences=(safe.match(/[^.!?…]+(?:[.!?…]+|$)/gu)||[]).map(x=>x.trim()).filter(x=>words(x).length);
  if(sentences.length===1)single++;
  if(!/[.!?…]["'”’»)\]]*$/.test(paragraph))missing++;
  for(const sentence of sentences){if(words(sentence).length>45)long++;const first=sentence.match(/\p{L}/u)?.[0];if(first&&/\p{Ll}/u.test(first))lower++;}
 }
 const slang=['tipo assim','ta ligado','mano','véi','velho','pra','pro','tá','né','vc','pq','tbm','qdo','tô'].filter(t=>contains(haystack,t));
 if(long)add('mecanica',long+' período(s) com mais de 45 palavras. Divida as ideias em frases menores.');
 if(lower)add('mecanica',lower+' frase(s) parecem começar com letra minúscula. Confira maiúsculas iniciais.');
 if(single)add('mecanica',single+' parágrafo(s) com uma única frase. Verifique se o desenvolvimento está suficiente.');
 if(missing)add('mecanica',missing+' parágrafo(s) sem pontuação terminal aparente.');
 if(slang.length)add('mecanica','Possíveis marcas de informalidade: '+formatList(slang)+'. Revise o contexto e o registro formal.');
 const mechanics=Math.max(0,2.5-Math.min(.9,long*.45)-Math.min(.5,lower*.25)-Math.min(.5,single*.125)-Math.min(.35,missing*.175)-Math.min(.6,slang.length*.2));
 const scores=[lineScore+paraScore,cohesion,vocabulary,mechanics];
 const criteria=ids.map((id,i)=>scorePart(id,labels[i],scores[i]));
 return {score:Math.round(criteria.reduce((n,c)=>n+c.score,0)*100)/100,criteria,metrics,alerts};
}
