import bank from '../../data/supplemental-questions.json' with { type: 'json' };
export const supplementalQuestions=bank.map(b=>({...b,questions:b.questions.map(q=>Object.assign([q.enunciado,q.alternativas,q.correta,q.explicacao],{meta:q}))}));
