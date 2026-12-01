# Trilha PMPE

Aplicação estática de preparação para o concurso. Sem dependências de execução, com módulos ES e armazenamento local.

- `npm run dev`: servidor em http://127.0.0.1:4173
- `npm run build`: validação sintática, testes unitários e geração de `dist/`
- `npm test`: regras de progresso, persistência, migração, questões e cronômetro
- `npm install --no-save --package-lock=false playwright@1.51.1` e `npx playwright install chromium`, depois `npm run test:browser`: navegação, persistência e overflow em 390 e 1366 px.

O banco anterior foi preservado; Geografia inclui exercícios autorais. Não é reprodução certificada de prova oficial. Verifique o edital e a legislação atual. A cobertura representa os tópicos cadastrados, não a totalidade do edital. XP, melhores resultados e erros antigos são migrados; não havia histórico de tentativas e tempo. Backups JSON v2 são portáveis. O cronômetro usa tempo de parede; sessões são atribuídas ao dia de encerramento. Histórico local, sem sincronização na nuvem.
