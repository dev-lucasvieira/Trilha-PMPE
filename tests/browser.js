import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const server=spawn(process.execPath,['scripts/serve.js'],{stdio:'inherit'});
let browser;
try {
 let ready=false;for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:4173')).ok){ready=true;break;}}catch{} await new Promise(r=>setTimeout(r,100));}assert.ok(ready,'Servidor disponível');
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:390,height:844},{width:1366,height:768}]){
  const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('http://127.0.0.1:4173');
  for(const [hash,title] of [['dashboard','Visão geral'],['edital','Trilha de estudo'],['questoes','Questões'],['foco','Cronômetro'],['dados','Meus dados'],['biblioteca','Biblioteca'],['conta','Minha conta']]){await page.evaluate(h=>window.location.hash=h,hash);await page.getByRole('heading',{name:title,exact:true}).waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),hash+' overflow');}
  await page.goto('http://127.0.0.1:4173/#biblioteca');assert.equal(await page.locator('.resource').count(),9);
  assert.equal(await page.getByText('Conectar conta para salvar PDF').count(),0);
  await page.locator('#library-filter').selectOption('in');assert.equal(await page.locator('.resource').count(),2);
  await page.locator('[data-pdf]').first().setInputFiles({name:'referencia.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\nTeste de biblioteca\n%%EOF')});await page.getByRole('button',{name:'Baixar PDF',exact:true}).waitFor();await page.reload();await page.getByRole('button',{name:'Baixar PDF',exact:true}).waitFor();const pdfDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Baixar PDF',exact:true}).click();assert.ok((await pdfDownload).suggestedFilename().endsWith('.pdf'));
  await page.goto('http://127.0.0.1:4173/#edital');await page.locator('[data-topic]').first().selectOption('2');await page.reload();assert.equal(await page.locator('[data-topic]').first().inputValue(),'2');
  await page.locator('#search').fill('constituição');assert.ok(await page.locator('.topic').count()>0);
  await page.goto('http://127.0.0.1:4173/#questoes');await page.getByRole('button',{name:'Começar prática'}).click();await page.locator('.option').first().click();await page.locator('.feedback').waitFor();await page.reload();await page.locator('.feedback').waitFor();
  await page.goto('http://127.0.0.1:4173/#foco');await page.getByRole('button',{name:'Iniciar',exact:true}).click();await page.waitForTimeout(1200);await page.reload();await page.getByRole('button',{name:'Salvar sessão'}).click();assert.ok(await page.locator('.recommend').count()>0);
  await page.goto('http://127.0.0.1:4173/#dados');const download=page.waitForEvent('download');await page.getByRole('button',{name:'Exportar JSON'}).click();assert.ok((await download).suggestedFilename().endsWith('.json'));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Navegação, persistência e overflow: 390 e 1366 px.');
}finally{if(browser)await browser.close();server.kill();}
