# Segurança e Infraestrutura no Netlify

## Avaliação de segurança

A aplicação manteve a fronteira de confiança no servidor. O navegador autentica com `@netlify/identity`, mas nenhuma operação de banco confia em um `userId` enviado pelo cliente. Cada Netlify Function recupera e valida a sessão com `getUser()` e aplica o identificador autenticado em todas as consultas. As operações de leitura, alteração, exclusão e upload também verificam simultaneamente o identificador da obra e o proprietário.

O JWT deve permanecer sob responsabilidade do Netlify Identity, usando a sessão same-origin e sem copiar tokens para `localStorage`, parâmetros de URL ou estado persistente da interface. Em produção, recomenda-se manter confirmação de e-mail habilitada, usar cadastro por convite quando o sistema for restrito a equipes internas, aplicar política de senha adequada e encerrar a sessão ao receber `401`. Autorização por função ou perfil deve ser derivada dos metadados confiáveis da identidade e novamente validada na Function, nunca apenas escondendo botões no React.

O banco já possui isolamento obrigatório na camada de aplicação por `user_id`. Essa é a defesa efetivamente aplicada neste projeto. Row Level Security pode acrescentar uma segunda barreira, mas exige cuidado porque a conexão do Netlify Database não recebe automaticamente o JWT do usuário. Uma implantação segura de RLS deve: habilitar RLS em `obras`; criar política baseada em `current_setting('app.current_user_id', true)`; abrir uma transação em toda Function; executar `set_config` com o ID obtido de `getUser()`; e executar todas as consultas dentro dessa mesma transação. Ativar uma policy sem esse contexto transacional pode bloquear a aplicação ou, se configurada incorretamente, dar falsa sensação de isolamento. Por isso, a evolução para RLS deve ser feita em uma nova migration, com testes de dois usuários e sem alterar a migration já aplicada.

As fotos dos laudos foram armazenadas em Netlify Blobs com chave composta por usuário, obra e foto. O download passa por uma Function autenticada, portanto o endereço não funciona como URL pública. O endpoint limita formato a JPG, PNG ou WebP, limita tamanho a 8 MB, valida propriedade da obra antes de ler ou gravar e retorna `X-Content-Type-Options: nosniff`.

O `netlify.toml` passou a enviar CSP, bloqueio de iframes, política de referência, política de permissões, `nosniff`, cache imutável para assets versionados e `no-store` para APIs. A CSP ainda permite estilos inline porque a base atual usa estilos React inline; retirar `'unsafe-inline'` deve ser uma meta de hardening após mover esses estilos para classes ou adotar nonces.

Como próximas camadas, recomenda-se configurar regras de tráfego/rate limiting para login, criação de obras e upload; registrar eventos de alteração relevantes; limitar o tamanho máximo do JSON da obra; validar payloads com um schema compartilhado; e aplicar retenção/exclusão de Blobs quando uma foto ou obra for removida.

## Infraestrutura e performance

A listagem de obras continuou usando colunas dedicadas e pequenas, evitando carregar o JSONB completo no seletor. O detalhe da obra permaneceu em uma única leitura, adequado ao modelo atual de workspace. O autosave usa debounce de 800 ms para reduzir gravações, enquanto a verificação bloqueante de materiais usa gravação imediata porque representa uma decisão operacional que não pode ficar apenas no estado local.

As Functions foram mantidas pequenas, com bundling por `esbuild`, imports diretos e consultas parametrizadas pelo Drizzle. O upload binário foi separado do JSONB e enviado para Blobs, evitando crescimento excessivo da linha e serialização de imagens em Base64. Assets gerados pelo Vite receberam cache longo e imutável; respostas autenticadas de API receberam `no-store`.

Quando o volume crescer, recomenda-se separar o `PUT` integral em endpoints menores para cronograma, documentos e cálculos; adicionar controle de concorrência com versão ou `updated_at`; paginar históricos; comprimir imagens no cliente antes do envio; criar índices somente a partir de consultas reais; e monitorar duração, erros e cold starts das Functions. Conexões e transações devem continuar curtas, sem chamadas externas abertas durante uma transação de banco.

## Estrutura adotada

```text
src/
  components/
    Dashboard.tsx
    MaterialVerificationModal.tsx
    TechnicalDocumentationTab.tsx
    Workspace.tsx
  lib/
    netlifyClient.ts
  types.ts
netlify/
  functions/
    obras.mts
    document-photos.mts
db/
  schema.ts
netlify.toml
```

`Dashboard.tsx` concentra indicadores, empreitas ativas e análise do caminho crítico. `MaterialVerificationModal.tsx` implementa a decisão bloqueante. `TechnicalDocumentationTab.tsx` reúne laudo, memorial, fotos e calculadora. `obras.mts` mantém os dados estruturados no JSONB retrocompatível, enquanto `document-photos.mts` protege os arquivos no Netlify Blobs.

## Regras operacionais

O desenvolvimento local deve continuar sendo executado com `netlify dev --port 8889`, pois Vite isolado não emula Identity, Functions, Database e Blobs. Alterações futuras no schema relacional devem gerar uma nova migration em `netlify/database/migrations`; a migration `20260719021303_create_obras_table` não deve ser alterada. Segredos devem permanecer nas variáveis do Netlify e jamais ser expostos por variáveis `VITE_*` ou enviados ao navegador.
