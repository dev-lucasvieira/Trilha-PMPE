import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const server=spawn(process.execPath,['scripts/serve.js'],{stdio:'inherit'});
let browser;
try {
 let ready=false;for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:4173')).ok){ready=true;break;}}catch{} await new Promise(r=>setTimeout(r,100));}assert.ok(ready,'Servidor disponível');
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:360,height:800},{width:390,height:844},{width:960,height:900},{width:1366,height:768}]){
  const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('http://127.0.0.1:4173');
  await page.waitForTimeout(250);
  assert.ok(await page.locator('.welcome-hero').count()>0,'Painel não renderizou. Erros: '+errors.join(' | ')+' Conteúdo: '+(await page.locator('body').innerText()).slice(0,1200));
  for(const [hash,title] of [['dashboard',null],['edital','Edital & Trilha'],['questoes','Questões & Simulados'],['foco','Foco & Cronômetro'],['biblioteca','Biblioteca'],['resumos','Resumos'],['simulados','Questões & Simulados'],['conta',null]]){await page.evaluate(h=>window.location.hash=h,hash);if(title)await page.getByRole('heading',{name:title,exact:true}).waitFor();else await page.locator(hash==='dashboard'?'.welcome-hero':'.account-page').waitFor();assert.equal(await page.getByRole('navigation',{name:'Navegação principal'}).getByRole('link').count(),5);assert.equal(await page.locator('.sidebar nav [aria-current="page"]').count(),1);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),hash+' overflow');}
  await page.goto('http://127.0.0.1:4173/#questoes');await page.getByRole('tab',{name:'Prática'}).focus();await page.keyboard.press('ArrowRight');await page.getByRole('tab',{name:'Simulados',selected:true}).waitFor();await page.getByRole('tab',{name:'Simulados'}).focus();await page.keyboard.press('ArrowLeft');await page.getByRole('tab',{name:'Prática',selected:true}).waitFor();assert.equal(await page.locator('.practice-grid > .panel').count(),3);await page.goto('http://127.0.0.1:4173/#conta');await page.locator('.account-page').waitFor();assert.equal(await page.getByLabel('Importar backup JSON').count(),1);if(await page.locator('#auth-form').count()){await page.getByLabel('E-mail').fill('teste@example.com');await page.getByLabel('Senha',{exact:true}).fill('teste1234');assert.equal(await page.getByRole('button',{name:'Entrar',exact:true}).count(),1);}await page.goto('http://127.0.0.1:4173/#biblioteca');assert.equal(await page.locator('.resource').count(),17);
  assert.equal(await page.getByText('Conectar conta para salvar PDF').count(),0);
  await page.locator('#library-filter').selectOption('in');assert.equal(await page.locator('.resource').count(),4);
  await page.locator('[data-pdf]').first().setInputFiles({name:'referencia.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\nTeste de biblioteca\n%%EOF')});await page.getByRole('button',{name:'Baixar minha cópia',exact:true}).waitFor();await page.reload();await page.getByRole('button',{name:'Baixar minha cópia',exact:true}).waitFor();const pdfDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Baixar minha cópia',exact:true}).click();assert.ok((await pdfDownload).suggestedFilename().endsWith('.pdf'));
  await page.goto('http://127.0.0.1:4173/#biblioteca');
  await page.locator('#library-filter').selectOption('in');
  const validPdf=Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<<>>/Contents 4 0 R>>endobj\n4 0 obj<</Length 0>>stream\n\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF');
  await page.locator('[data-pdf="in-windows-13"]').setInputFiles({name:'informatica13.pdf',mimeType:'application/pdf',buffer:validPdf});
  await page.getByRole('button',{name:'Responder no site',exact:true}).waitFor();
  await page.getByRole('button',{name:'Responder no site',exact:true}).click();
  await page.locator('.pdf-answer-row').first().waitFor();
  for(const [question,value] of [[0,2],[1,1],[2,0],[3,3],[4,4]])await page.locator('.pdf-answer-options button[data-question="'+question+'"][data-value="'+value+'"]').click();
  await page.getByRole('button',{name:'Finalizar e corrigir'}).click();
  await page.locator('.pdf-score').waitFor();
  await page.reload();
  await page.locator('.pdf-score').waitFor();
  await page.goto('http://127.0.0.1:4173/#edital');await page.locator('.subject-accordion').first().locator('summary').click();await page.locator('[data-topic]').first().selectOption('2');await page.reload();assert.equal(await page.locator('[data-topic]').first().inputValue(),'2');
  await page.locator('#search').fill('constituição');assert.ok(await page.locator('.topic').count()>0);
  await page.goto('http://127.0.0.1:4173/#questoes');await page.getByRole('button',{name:'Começar prática'}).click();await page.locator('.option').first().click();await page.locator('.feedback').waitFor();await page.reload();await page.locator('.feedback').waitFor();
  await page.goto('http://127.0.0.1:4173/#foco');await page.getByRole('button',{name:'Iniciar missão',exact:true}).click();await page.waitForTimeout(1200);await page.reload();await page.getByRole('button',{name:'Concluir sessão'}).click();assert.ok(await page.locator('.recommend').count()>0);
  await page.goto('http://127.0.0.1:4173/#dados');const download=page.waitForEvent('download');await page.getByRole('button',{name:'Exportar JSON'}).click();assert.ok((await download).suggestedFilename().endsWith('.json'));
  await page.evaluate(()=>window.navigator.serviceWorker.ready.then(()=>true));await page.waitForFunction(()=>Boolean(window.navigator.serviceWorker.controller));
  assert.ok(await page.evaluate(async()=>{const response=await fetch('/data/questions.json');return response.ok&&Array.isArray(await response.json());}));
  await page.context().setOffline(true);await page.goto('http://127.0.0.1:4173/#resumos');await page.reload();await page.getByRole('heading',{name:'Resumos',exact:true}).waitFor();await page.goto('http://127.0.0.1:4173/#questoes');await page.locator('.question .feedback').waitFor();await page.reload();await page.locator('.question .feedback').waitFor();await page.context().setOffline(false);
  assert.deepEqual(errors,[]);assert.ok(await page.locator('.institutional-footer').innerText().then(x=>x.includes('sem vínculo oficial')));const missing=await page.goto('http://127.0.0.1:4173/endereco-inexistente');assert.equal(missing.status(),404);await page.getByRole('heading',{name:'Página não encontrada'}).waitFor();await page.close();
 }
 console.log('Navegação, persistência e overflow: 360, 390, 960 e 1366 px.');
}finally{if(browser)await browser.close();server.kill();}
