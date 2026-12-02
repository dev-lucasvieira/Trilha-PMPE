import { MAX_ESSAY_LENGTH,CHECKLIST } from './redacao-analyzer.js';
const validId=v=>typeof v==='string'&&/^[a-z0-9-]{1,80}$/.test(v);
const boundedText=v=>typeof v==='string'?v.slice(0,MAX_ESSAY_LENGTH):'';
const timestamp=v=>Number.isSafeInteger(v)&&v>0&&v<=8640000000000000;
const score=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=10;
const checklist=v=>Object.fromEntries(CHECKLIST.map(([id])=>[id,v?.[id]===true]));
export const newEssayDraft=(themeId='')=>({themeId,text:'',checklist:checklist(null),resultId:null,remainingMs:3600000,deadline:null});
export function normalizeEssays(input){
 const history=Array.isArray(input?.history)?input.history.filter(x=>x&&validId(x.id)&&validId(x.themeId)&&timestamp(x.createdAt)&&score(x.score)&&typeof x.text==='string'&&x.text.trim()&&x.text.length<=MAX_ESSAY_LENGTH).slice(-40).map(x=>({id:x.id,themeId:x.themeId,createdAt:x.createdAt,score:x.score,text:x.text,checklist:checklist(x.checklist)})):[];
 const v=input?.draft||{},draft=newEssayDraft(validId(v.themeId)?v.themeId:'');
 draft.text=boundedText(v.text);draft.checklist=checklist(v.checklist);
 if(Number.isSafeInteger(v.remainingMs)&&v.remainingMs>=0&&v.remainingMs<=3600000)draft.remainingMs=v.remainingMs;
 if(timestamp(v.deadline))draft.deadline=v.deadline;
 if(history.some(x=>x.id===v.resultId&&x.text===draft.text&&x.themeId===draft.themeId))draft.resultId=v.resultId;
 return {draft,history};
}
export function essayRemaining(draft,now=Date.now()){
 return draft.deadline===null?draft.remainingMs:Math.max(0,Math.min(3600000,draft.deadline-now));
}
