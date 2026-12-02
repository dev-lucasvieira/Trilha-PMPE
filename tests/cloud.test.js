import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCloud } from '../src/cloud/cloud.js';

function fake(){
 let rows=new Map(),actor='a',forceConflict=false,forceError=false;
 return {setActor(id){actor=id;},conflict(){forceConflict=true;},error(){forceError=true;},rows,
 from(){return {select(){return {eq(_key,id){return {async maybeSingle(){return {data:id===actor?rows.get(id)||null:null,error:null};}};}};}};},
 async rpc(_name,{p_user,p_state,p_expected}){if(p_user!==actor)return {error:{message:'wrong user'}};if(forceError){forceError=false;return {error:{message:'offline'}};}if(forceConflict){forceConflict=false;return {data:-1};}const previous=rows.get(actor);if((previous?.revision||0)!==p_expected)return {data:-1};const revision=p_expected+1;rows.set(actor,{state:p_state,revision});return {data:revision};}
 };
}
test('Sincronização otimista, conflito e isolamento entre contas',async()=>{
 const client=fake(),events=[],cloud=createCloud(client,v=>events.push(v.status));
 assert.equal(await cloud.load({id:'a'}),null);
 cloud.save({version:2,progress:{x:1}});assert.equal(await cloud.flush(),true);
 assert.equal(client.rows.get('a').revision,1);
 client.conflict();cloud.save({version:2,progress:{x:2}});assert.equal(await cloud.flush(),false);assert.equal(cloud.conflict,true);
 assert.equal(client.rows.get('a').state.progress.x,1);
 assert.equal((await cloud.load({id:'a'})).progress.x,1);
 client.error();cloud.save({version:2,progress:{x:3}});assert.equal(await cloud.flush(),true);assert.equal(client.rows.get('a').state.progress.x,3);
 client.setActor('b');assert.equal(await cloud.load({id:'b'}),null);cloud.save({version:2,progress:{y:1}});assert.equal(await cloud.flush(),true);
 assert.equal(client.rows.get('a').state.progress.x,3);assert.equal(client.rows.get('b').state.progress.y,1);
 await cloud.load(null);assert.equal(cloud.account,null);assert.ok(events.includes('conflict'));
});
