# Trilha PMPE

Aplicação estática de preparação para o concurso. Módulos ES, armazenamento local e Supabase opcional, com SDK empacotado localmente.

- `npm run dev`: servidor em http://127.0.0.1:4173
- `npm run build`: validação sintática, testes unitários e geração de `dist/`
- `npm test`: regras de progresso, persistência, migração, questões e cronômetro
- `npm install` e `npx playwright install chromium`, depois `npm run test:browser`: navegação, persistência e overflow em 390 e 1366 px.

O banco anterior foi preservado; Geografia inclui exercícios autorais. Não é reprodução certificada de prova oficial. Verifique o edital e a legislação atual. A cobertura representa os tópicos cadastrados, não a totalidade do edital. XP, melhores resultados e erros antigos são migrados; não havia histórico de tentativas e tempo. Backups JSON v2 são portáveis. O cronômetro usa tempo de parede; sessões são atribuídas ao dia de encerramento. Histórico local, sem sincronização na nuvem.

## Conta e Supabase

1. Crie um projeto dedicado no Supabase e execute `supabase/migrations/20261201_study.sql` pelo SQL Editor ou CLI.
2. Em Authentication, habilite e-mail/senha, mantenha confirmação de e-mail e configure Site URL e Redirect URLs para `https://trilha-pmpe.vercel.app` (e localhost para desenvolvimento).
3. Na Vercel, defina `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` (somente `sb_publishable_`, nunca service role/secret). O build insere apenas a chave pública no cliente.
4. Instale dependências com `npm install`; execute `npm run build`, `npm run lint`, `npx playwright install chromium` e `npm run test:browser`.

Sem configuração, continua funcionando em modo local. O histórico por conta usa uma linha JSONB versionada por usuário, com RLS e sincronização otimista, sem sobrescrever silenciosamente mudanças de outro dispositivo. Antes de entrar, exporte o histórico antigo para migrar manualmente por importação. A biblioteca cataloga nove referências únicas (dez arquivos recebidos; uma duplicata). Os PDFs integrais não são republicados: cada aluno associa uma cópia autorizada ao bucket privado, com acesso restrito à própria conta. Não há revisão jurídica integral do material. A autenticação e as políticas ainda precisam de teste no projeto Supabase real.

## Biblioteca sem login

Materiais públicos autorizados: copie os PDFs para `public/materiais/<id>.pdf` usando os IDs de `references.js`. O build valida os arquivos e gera o catálogo de downloads automaticamente. A biblioteca também permite associar e baixar cópias locais via IndexedDB sem autenticação. Confirme o direito de redistribuição dos materiais de terceiros antes de publicá-los.
