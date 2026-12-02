# Política de segurança

A versão mantida é a branch main.

Reporte vulnerabilidades de forma privada pela aba Security do repositório, usando Report a vulnerability quando disponível. Caso não esteja habilitado, solicite um canal privado aos mantenedores sem publicar detalhes técnicos em issues públicas.

Inclua versão ou commit, descrição, impacto e passos mínimos de reprodução com dados fictícios. Não envie credenciais, tokens, PDFs pessoais ou dados de outros usuários. Não explore contas alheias nem divulgue a falha antes de uma correção coordenada.

## Configuração

O frontend aceita somente chave pública sb_publishable_ do Supabase. Nunca publique chaves secretas ou service_role. O isolamento depende das políticas RLS efetivamente aplicadas ao projeto, não apenas do código cliente. URLs assinadas de PDFs são temporárias e devem permanecer privadas.
