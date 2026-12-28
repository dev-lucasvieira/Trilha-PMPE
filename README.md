# Trilha PMPE

[![Validar Trilha PMPE](https://github.com/dev-lucasvieira/Trilha-PMPE/actions/workflows/validar.yml/badge.svg)](https://github.com/dev-lucasvieira/Trilha-PMPE/actions/workflows/validar.yml)

**Organize sua preparação para Soldado da PMPE, pratique questões e acompanhe seu progresso mesmo sem conexão após a primeira visita.**

Plataforma independente de apoio à preparação para o concurso de Soldado da Polícia Militar de Pernambuco. O projeto usa módulos ES, banco local, Supabase opcional e interface responsiva.

## Executar

- `npm install`
- `npm run dev`: inicia a aplicação local em `http://127.0.0.1:4173`
- `npm run build`: verifica sintaxe, executa testes e gera `dist/`
- `npm test`: executa os testes unitários
- `npm run lint`: executa o ESLint
- `npx playwright install chromium` e `npm run test:browser`: testes de navegação em 390 e 1366 px

## Identidade visual

A identidade visual própria usa azul-marinho (disciplina e confiança), verde (crescimento) e dourado (conquistas). O símbolo representa uma trilha dentro de um escudo abstrato, sem reproduzir o brasão oficial da PMPE. O lema visual é **Estude · Revise · Avance**.

## Concurso de Soldado — referência do edital 2026

A trilha foi verticalizada pelo **Edital de Abertura nº 001/2026**, com base no programa do Anexo II para Soldado. A prova prevista no cronograma consultado é **21/02/2027**, sujeita a comunicados e retificações da organizadora. A objetiva possui 60 questões, 10 por cada uma das seis matérias, e a redação vale 40 pontos. Os mínimos eliminatórios incluem 30% em cada bloco objetivo, pelo menos 18/60 no total, nenhum zero nas matérias e 12/40 na redação. Consulte a publicação oficial: [edital em PDF](https://arquivos-site.institutoaocp.org.br/publicacoes/2900b54e-fae0-462e-8a77-58784523dfa0.pdf) · [área do concurso no AOCP](https://www.institutoaocp.org.br/concursos/714).

**Data-base jurídica:** o edital determina a aplicação da legislação em vigor na data de sua publicação (29/09/2026), sem prejuízo de retificações e comunicados. Resumos não substituem o texto consolidado da lei.

## Áreas do site

- **Visão geral:** progresso, tempo de estudo, acertos, erros e metas.
- **Trilha de estudo:** tópicos e acompanhamento por disciplina.
- **Questões:** prática, simulado completo e caderno de erros.
- **Simulados:** tentativas separadas por cada uma das seis matérias principais e um simulado geral.
- **Resumos:** conteúdo expandido e estruturado nos 61 tópicos do programa do edital, com explicações, pontos de atenção e fontes oficiais. A trilha principal separa os três blocos; Geografia permanece como complemento.
- **Biblioteca:** catálogo anterior preservado e oito materiais únicos recebidos nesta etapa (um dos nove uploads era duplicado). Os sete mini simulados abrem em um leitor do PDF pessoal acompanhado de folha de respostas A–E, correção pelo gabarito e histórico de tentativas; a apostila fica como consulta.
- **Redação:** aula guiada frase por frase para aprender introdução, tese, desenvolvimentos e conclusão; editor de treino, diagnóstico estrutural e histórico de textos.
- **Cronômetro e dados:** sessões, preferências, exportação e importação de backup.

As questões suplementares são autorais e alinhadas ao Anexo II; são identificadas no sistema como treino, não são questões oficiais da AOCP e não reproduzem integralmente as questões comerciais dos PDFs. Os nove uploads incluíram dois arquivos de Informática 13 com SHA-256 idêntico, por isso o catálogo mantém uma única entrada.

## Materiais PDF e direitos de distribuição

Os PDFs de terceiros não são versionados nem publicados no repositório automaticamente. Os rodapés dos materiais HD Cursos informam uso pessoal e vedam repasse a terceiros e distribuição em grupos. Cada estudante deve anexar sua própria cópia na Biblioteca. Sem login, o arquivo fica no IndexedDB do navegador. Com Supabase configurado e conta autenticada, é enviado para o bucket privado `study-pdfs`, dentro da pasta exclusiva do usuário. O site armazena somente as letras de resposta e os gabaritos objetivos; o enunciado e o comentário permanecem no PDF pessoal, evitando republicar material protegido.

Para disponibilizar um PDF publicamente, o mantenedor deve confirmar os direitos de distribuição e adicioná-lo intencionalmente em `public/materiais/<id>.pdf`; o processo de build valida e copia apenas os arquivos autorizados.

## Conta, cache e sincronização

1. Crie um projeto Supabase dedicado e execute `supabase/migrations/20261201_study.sql`.
2. Habilite autenticação por e-mail e senha e configure Site URL / Redirect URLs para o domínio da aplicação e localhost.
3. Na Vercel, defina `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` (somente a chave pública `sb_publishable_`, nunca service role/secret).
4. Faça `npm run build` e publique a pasta `dist/`.

O progresso, as respostas dos PDFs e as tentativas de cada usuário têm uma cópia local isolada por ID de conta e sincronização via Supabase com controle de revisão para evitar sobrescrever alterações de outro dispositivo. O cache local de cada conta é mantido ao sair, para que o usuário possa voltar a revisar seu histórico ao entrar novamente. Faça backups JSON antes de operações de importação ou recuperação de conflito.

## Conteúdo e atualização

A trilha e os resumos são apoio ao estudo, não uma reprodução certificada do edital nem orientação jurídica. A apostila complementar recebida contém referências desatualizadas, entre elas a Lei nº 4.898/1965 (revogada pela Lei nº 13.869/2019) e o Estatuto dos Policiais Militares de Goiás; o site apresenta aviso para conferir a legislação vigente e utilizar o Estatuto de Pernambuco (Lei nº 6.783/1974).

Confira sempre o edital, suas retificações, comunicados e legislação consolidada diretamente nos canais oficiais, em especial no [Instituto AOCP](https://www.institutoaocp.org.br/) e na [Polícia Militar de Pernambuco](https://www.pm.pe.gov.br/estatutos/).

O projeto é independente e não possui vínculo institucional com a PMPE, o Governo de Pernambuco ou o Instituto AOCP.

## Licença e segurança

O código original do software é disponibilizado sob a licença MIT (LICENSE), sujeito aos direitos dos respectivos autores. A licença não concede direitos sobre PDFs, questões, marcas, símbolos ou outros conteúdos de terceiros; estes permanecem sujeitos às respectivas licenças e autorizações. Consulte SECURITY.md para reportar vulnerabilidades.

### Auditoria de configuração

A migration 20261201_study.sql habilita RLS em study_states, usa user_id como chave primária (já indexada), restringe leitura, inserção e atualização a auth.uid() e utiliza RPC SECURITY INVOKER com validação de identidade. O bucket study-pdfs é privado, com políticas de leitura, inserção, atualização e exclusão limitadas à pasta do usuário. A configuração de build rejeita chaves que não começam com sb_publishable_. Esta revisão é estática; confirme as políticas efetivas e o isolamento entre duas contas de teste no projeto Supabase antes de considerar a auditoria de produção concluída. A CSP permite estilos inline necessários ao cronômetro e às barras de progresso e frames blob necessários ao leitor de PDF.

## Arquitetura e contribuição de conteúdo

- src/ui/app.js: interface; src/domain/core.js: domínio e persistência; src/cloud/cloud.js: Supabase; src/styles/styles.css e design-dna.json: identidade visual.
- data/: questões, questões suplementares e resumos em JSON; módulos JS adaptam os dados ao formato histórico.
- scripts/: build e servidor local; sw.js e manifest.webmanifest: instalação e cache offline.

Para contribuir, acrescente questões ao final do módulo sem alterar IDs ou ordem existentes. Campos: id, enunciado, alternativas, correta (índice a partir de zero), explicacao, fonte, ultima_revisao (AAAA-MM ou null), revisao_pendente e revisao_juridica_pendente. Não invente referências ou datas. Execute npm install, npm run lint, npm run build e npm run test:browser.

O cache offline inclui somente arquivos públicos da aplicação. PDFs privados e respostas da API não são armazenados pelo Service Worker. A primeira visita exige conexão; sincronização e autenticação remotas dependem da rede. A instalação depende do suporte do navegador.
