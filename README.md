# Matos Ribeiro — Gestão de Obras

Aplicação web para gestão físico-financeira de obras. O sistema organiza serviços, empreitas, cronograma CPM, BDI, materiais, levantamentos quantitativos e relatórios em um único espaço de trabalho responsivo.

## Tecnologias

- React 19, TypeScript e Vite
- Tailwind CSS e CSS próprio para a interface
- Recharts para visualizações financeiras e operacionais
- Netlify Identity para cadastro e autenticação
- Netlify Functions para a API protegida
- Netlify Database com Postgres e Drizzle ORM para persistência

## Executar localmente

1. Instale as dependências com `npm install`.
2. Inicie o ambiente integrado com `npm run dev`.
3. Acesse `http://localhost:8889`.

O uso de `netlify dev` é necessário para disponibilizar Identity, Functions e Database no desenvolvimento local. Em novos ambientes, conecte o diretório a um projeto Netlify antes de testar cadastro e persistência.

## Estrutura principal

- `src/`: interface, regras de cálculo e cliente da API.
- `netlify/functions/`: endpoints protegidos das obras.
- `db/`: schema e cliente Drizzle.
- `netlify/database/migrations/`: migrações aplicadas automaticamente no deploy.

## Deploy

O projeto está configurado para gerar o frontend em `dist` e publicar as funções em `netlify/functions`. As migrações do banco são aplicadas automaticamente pela Netlify durante o deploy.
