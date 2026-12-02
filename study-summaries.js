export const studySummaries = [
  {
    id: "pt",
    title: "Língua Portuguesa",
    intro: "Resumo inicial de revisão. Use o edital vigente para conferir a lista completa de tópicos exigidos.",
    topics: [
      { title: "Interpretação e compreensão de textos", body: "Identifique o tema, a ideia central, a finalidade comunicativa e o ponto de vista do autor. Diferencie informação explícita de inferência: inferir é concluir a partir de pistas do texto, sem acrescentar fatos que ele não permite.", points: ["Observe título, conectivos, pronomes e palavras que retomam ideias anteriores.", "Em itens de certo/errado, compare a afirmação com o texto; uma palavra absoluta pode alterar o sentido.", "Não confunda opinião do autor com informação apresentada como dado."] },
      { title: "Coesão, coerência e sentido", body: "Coesão é a ligação linguística entre partes do texto; coerência é a construção de sentido global. Conjunções e locuções conjuntivas indicam relações como causa, consequência, oposição, condição, concessão e conclusão.", points: ["Mas/porém: oposição; portanto/logo: conclusão; porque: causa ou explicação, conforme o contexto.", "A referência pronominal e a substituição lexical evitam repetição e mantêm a continuidade temática.", "A troca de um conectivo pode mudar a relação lógica entre as orações."] },
      { title: "Revisão gramatical", body: "Estude o emprego de classes de palavras, tempos e modos verbais, concordância, regência, crase, pontuação e colocação pronominal sempre observando o efeito no contexto.", points: ["Analise a estrutura da oração antes de marcar concordância ou regência.", "A crase depende da combinação da preposição a com o artigo a ou pronomes iniciados por a.", "A pontuação organiza a sintaxe; não separe sujeito e verbo por vírgula."] }
    ],
    sources: [{ label: "Página oficial do concurso — Instituto AOCP", url: "https://www.institutoaocp.org.br/concursos/status/inscricoes-abertas" }]
  },
  {
    id: "hp",
    title: "História de Pernambuco",
    intro: "Linha do tempo de revisão sobre movimentos e disputas políticas pernambucanas. Amplie cada tópico com o conteúdo integral do edital.",
    topics: [
      { title: "Domínio holandês e Insurreição Pernambucana", body: "A ocupação neerlandesa de Pernambuco começou em 1630, no contexto da União Ibérica e das disputas pelo comércio açucareiro. O governo de Maurício de Nassau ocorreu a partir de 1637. A Insurreição Pernambucana, iniciada em 1645, levou à expulsão dos holandeses em 1654.", points: ["1630: invasão e início do domínio holandês em Pernambuco.", "1637–1644: governo de Maurício de Nassau.", "1645–1654: Insurreição Pernambucana e expulsão holandesa.", "Associe o contexto econômico do açúcar às disputas entre a Companhia das Índias Ocidentais e os grupos locais."] },
      { title: "Revolução Pernambucana de 1817", body: "O movimento começou em 6 de março de 1817 e instalou um governo provisório republicano. Entre suas motivações estavam a insatisfação com a tributação, o centralismo da Corte e a circulação de ideias liberais e republicanas. Foi derrotado em maio de 1817.", points: ["Data de início: 6 de março de 1817.", "Ideias associadas: república, autonomia, constitucionalismo e liberdade de imprensa e religião.", "A experiência republicana foi curta, mas tornou-se referência para movimentos posteriores."] },
      { title: "Confederação do Equador (1824)", body: "A Confederação do Equador foi um movimento republicano e federalista que teve Pernambuco como epicentro e se opôs à centralização do poder imperial após a Constituição outorgada por D. Pedro I em 25 de março de 1824. O movimento ocorreu entre julho e setembro de 1824 e alcançou províncias vizinhas.", points: ["Contexto: dissolução da Constituinte e concentração de poder no imperador.", "Lideranças e imprensa: destaque para Frei Caneca e o Typhis Pernambucano.", "O movimento foi reprimido em 1824; estude causas, participantes, propostas e consequências."] }
    ],
    sources: [
      { label: "Arquivo Nacional — Revolução de 1817 e movimentos constitucionais", url: "https://www.gov.br/arquivonacional/pt-br/sites_eventos/sites-tematicos-1/brasil-oitocentista/especial-bicentenario-da-independencia/constitucionalismos-revoltas-e-festas-no-recife-entre-a-revolucao-de-1817-e-o-reconhecimento-da-independencia" },
      { label: "Biblioteca Nacional — exposição Pernambuco 1817", url: "https://bndigital.bn.gov.br/exposicoes/pernambuco-1817-a-revolucao/apresentacao-revolucao-pernambuco/" },
      { label: "Secretaria de Educação de Pernambuco — Confederação do Equador", url: "https://portal.educacao.pe.gov.br/wp-content/uploads/2024/08/Confederacao-do-Equador.pdf" }
    ]
  },
  {
    id: "rl",
    title: "Raciocínio Lógico",
    intro: "Resumo alinhado aos assuntos trabalhados no mini simulado recebido: conjuntos, diagramas, inclusão-exclusão e probabilidade.",
    topics: [
      { title: "União e interseção de conjuntos", body: "A união A ∪ B reúne os elementos que pertencem a pelo menos um dos conjuntos. A interseção A ∩ B reúne os elementos comuns aos dois. Em problemas com dois conjuntos: n(A ∪ B) = n(A) + n(B) − n(A ∩ B).", points: ["Apenas A = n(A) − n(A ∩ B).", "Apenas B = n(B) − n(A ∩ B).", "Nenhum = total − n(A ∪ B).", "Quando os dados dos pares incluem a interseção tripla, use inclusão-exclusão: n(A ∪ B ∪ C) = soma dos conjuntos − soma das interseções de pares + interseção tripla."] },
      { title: "Diagramas lógicos", body: "Represente cada região do diagrama com uma variável. Separe elementos exclusivos, elementos compartilhados por dois conjuntos e elementos comuns a todos. Traduza cada informação do enunciado em uma equação.", points: ["Leia com atenção expressões como apenas, exatamente dois, pelo menos um e nenhum.", "A soma dos totais dos conjuntos conta repetidamente os elementos que pertencem a mais de um conjunto.", "Em problemas de três conjuntos, faça a região central primeiro e depois complete as demais regiões."] },
      { title: "Probabilidade", body: "Quando todos os resultados do espaço amostral são igualmente prováveis, P(A) = casos favoráveis / casos possíveis. O espaço amostral precisa corresponder exatamente ao universo indicado no enunciado.", points: ["Se o sorteio ocorre apenas entre quem participou de ao menos uma operação, não use o total de pessoas da companhia como denominador.", "Converta porcentagens em quantidades apenas ao final, quando isso reduzir erros de arredondamento.", "Verifique se o evento pede exatamente um, pelo menos um ou ambos."] }
    ],
    sources: [{ label: "Material de estudo recebido — Mini simulado de Raciocínio Lógico 15", url: "#biblioteca" }]
  },
  {
    id: "in",
    title: "Informática",
    intro: "Revisão baseada nos dois mini simulados de Informática recebidos, com foco em Windows 11, comandos e atalhos.",
    topics: [
      { title: "Windows 11 — atalhos e interface", body: "Alguns atalhos frequentes nos simulados: Win + V abre o histórico da área de transferência (quando habilitado); Win + E abre o Explorador de Arquivos; Win + L bloqueia a sessão; Win + seta para a esquerda ajusta a janela à metade esquerda da tela; Win + R abre Executar.", points: ["Win + V: histórico da área de transferência.", "Win + E: Explorador de Arquivos.", "Win + L: bloqueio da sessão, sem encerrar os programas.", "Win + seta esquerda/direita: encaixe lateral da janela."] },
      { title: "Prompt de Comando e arquivos", body: "O comando ipconfig exibe informações básicas da configuração de rede; ipconfig /all apresenta informações detalhadas, incluindo o endereço físico (MAC). md cria diretório; cd altera o diretório atual; copy copia arquivo; move move arquivo.", points: ["ipconfig /all: informações detalhadas dos adaptadores de rede.", "md NomeDaPasta: cria uma pasta.", "cd NomeDaPasta: entra em uma pasta; cd.. retorna ao diretório pai.", "copy origem destino: cria cópia; move origem destino: desloca o arquivo.", "tasklist lista processos em execução."] },
      { title: "Energia e manutenção", body: "Suspender mantém a sessão na memória RAM e permite retorno rápido, consumindo energia. Hibernar salva a sessão no armazenamento e reduz o consumo a praticamente zero. Reiniciar encerra a sessão do sistema e inicia o Windows novamente.", points: ["Suspender: retorno rápido, depende de energia para manter a RAM.", "Hibernar: grava a sessão no disco e desliga o equipamento.", "Reiniciar não equivale a hibernar.", "O Painel de Controle pode abrir pelo comando control; a desinstalação de programas fica em Programas e Recursos, dentro da visualização por categoria."] }
    ],
    sources: [{ label: "Suporte oficial do Windows", url: "https://support.microsoft.com/pt-br/windows" }, { label: "Material de estudo recebido — mini simulados de Informática 13 e 14", url: "#biblioteca" }]
  },
  {
    id: "dc",
    title: "Direito Constitucional",
    intro: "Resumo dos temas que aparecem nos dois mini simulados recebidos: atribuições presidenciais, CNJ, Conselho da República, magistratura e defesa do Estado.",
    topics: [
      { title: "Atribuições do Presidente e delegação", body: "O art. 84 da Constituição reúne competências privativas do Presidente da República. O parágrafo único permite delegar apenas as atribuições nele indicadas, observados os limites do ato de delegação, a Ministros de Estado, ao Procurador-Geral da República ou ao Advogado-Geral da União.", points: ["Entre as atribuições delegáveis estão as dos incisos VI, XII e XXV, primeira parte.", "Conceder indulto e comutar penas é atribuição delegável.", "Veto a projeto de lei e edição de medidas provisórias não estão entre as atribuições delegáveis."] },
      { title: "Responsabilidade do Presidente", body: "Nos crimes comuns, a Câmara dos Deputados autoriza a instauração do processo por dois terços de seus membros, e o julgamento compete ao STF. O art. 86 também prevê hipóteses de suspensão do exercício das funções e regra específica sobre prisão antes de sentença condenatória.", points: ["Separe crime comum (STF) de crime de responsabilidade (Senado Federal).", "A autorização da Câmara exige dois terços.", "Não confunda o prazo de suspensão do exercício das funções com o prazo de conclusão do julgamento."] },
      { title: "Conselho da República e CNJ", body: "O Conselho da República é órgão superior de consulta do Presidente e inclui seis cidadãos brasileiros natos, com mais de 35 anos: dois nomeados pelo Presidente, dois eleitos pelo Senado e dois eleitos pela Câmara, para mandato de três anos, vedada a recondução. O CNJ integra o Poder Judiciário e possui composição constitucional própria.", points: ["Conselho da República: art. 89, VII; mandato de três anos, sem recondução para os seis cidadãos.", "CNJ: órgão do Poder Judiciário; composição de 15 membros e sede na Capital Federal.", "Não confunda Conselho da República com Conselho de Defesa Nacional."] },
      { title: "Defesa do Estado e serviço militar", body: "O estado de defesa e o estado de sítio têm pressupostos, limites temporais e controles constitucionais próprios. O art. 143 disciplina o serviço militar obrigatório e prevê isenção, em tempo de paz, para mulheres e eclesiásticos, sem afastar outros encargos legais.", points: ["Estude requisitos, autorização e controle político do estado de sítio.", "Mulheres e eclesiásticos ficam isentos do serviço militar obrigatório em tempo de paz, sujeitos a outros encargos que a lei atribuir.", "Atenção às diferenças entre estado de defesa e estado de sítio."] }
    ],
    sources: [{ label: "Constituição Federal — texto no Planalto", url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm" }]
  },
  {
    id: "dh",
    title: "Direitos Humanos e Legislação Extravagante",
    intro: "Resumo inicial baseado nos simulados recebidos e em textos legais oficiais. A legislação deve ser conferida em sua redação vigente.",
    topics: [
      { title: "Lei nº 7.716/1989 — crimes de racismo", body: "A lei define crimes resultantes de discriminação ou preconceito de raça, cor, etnia, religião ou procedência nacional. A Lei nº 14.532/2023 incluiu o art. 2º-A, que trata da injúria racial, e promoveu outras alterações.", points: ["Art. 1º: âmbito de proteção da lei.", "Art. 2º-A: injuriar alguém em razão de raça, cor, etnia ou procedência nacional.", "Art. 20: praticar, induzir ou incitar discriminação ou preconceito nos termos legais.", "Leia a versão compilada: o texto antigo pode não refletir as alterações posteriores."] },
      { title: "Lei nº 9.605/1998 — crimes ambientais", body: "A lei prevê sanções penais e administrativas derivadas de condutas lesivas ao meio ambiente. A pessoa jurídica pode ser responsabilizada quando a infração decorrer de decisão de seu representante legal ou contratual, ou de órgão colegiado, no interesse ou benefício da entidade.", points: ["A responsabilidade da pessoa jurídica não exclui a das pessoas físicas autoras, coautoras ou partícipes.", "A personalidade jurídica pode ser desconsiderada quando for obstáculo ao ressarcimento de prejuízos ambientais.", "A aplicação da pena considera gravidade, antecedentes ambientais e situação econômica, nos termos da lei."] },
      { title: "Estatuto dos Militares de Pernambuco — Lei nº 6.783/1974", body: "O Estatuto regula situação, obrigações, deveres, direitos e prerrogativas dos militares estaduais. A lei estabelece a hierarquia e a disciplina como bases institucionais da Polícia Militar; autoridade e responsabilidade crescem com o grau hierárquico.", points: ["O ingresso é facultado aos brasileiros, sem distinção de raça ou crença religiosa, observadas as condições legais e regulamentares.", "Na ativa e na inatividade existem situações jurídicas distintas; diferencie reserva remunerada e reforma.", "A hierarquia se organiza por postos e graduações; disciplina envolve observância das leis, regulamentos e ordens legítimas."] },
      { title: "Alerta de atualização — abuso de autoridade", body: "A apostila recebida ainda menciona a Lei nº 4.898/1965. Essa norma foi revogada pela Lei nº 13.869/2019, que atualmente dispõe sobre os crimes de abuso de autoridade. Não estude a Lei nº 4.898/1965 como legislação vigente.", points: ["Use a Lei nº 13.869/2019 e suas alterações.", "A Lei nº 13.869/2019 exige finalidade específica nos termos do art. 1º, § 1º.", "A apostila também contém um Estatuto dos Policiais Militares do Estado de Goiás, que não deve ser confundido com o Estatuto de Pernambuco."] }
    ],
    sources: [
      { label: "Lei nº 7.716/1989 — texto compilado", url: "https://www.planalto.gov.br/ccivil_03/leis/l7716compilado.htm" },
      { label: "Lei nº 9.605/1998 — crimes ambientais", url: "https://www.planalto.gov.br/ccivil_03/leis/l9605.htm" },
      { label: "Lei nº 13.869/2019 — abuso de autoridade", url: "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/lei/l13869.htm" },
      { label: "Lei nº 6.783/1974 — texto atualizado na ALEPE", url: "https://legis.alepe.pe.gov.br/texto.aspx?id=1032&tipo=TEXTOATUALIZADO" }
    ]
  }
];
