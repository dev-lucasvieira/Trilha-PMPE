import bank from '../../data/questions.json' with { type: 'json' };
export const D=bank.map(m=>({...m,c:m.c.map(t=>Object.assign([t.titulo,t.conteudo],{meta:t})),q:m.q.map(q=>Object.assign([q.enunciado,q.alternativas,q.correta,q.explicacao,...('avancada' in q?[q.avancada]:[])],{meta:q}))}));
