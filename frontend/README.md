# Frontend — IA Empreendedora

Interface em React + Vite para o projeto IA Empreendedora.

## Requisitos
- Node.js 18 ou superior
- npm

## Executar localmente

~~~bash
cd frontend
npm install
npm run dev
~~~

Para gerar a versão de produção:

~~~bash
npm run build
npm run preview
~~~

## Estrutura atual

- **Início:** apresentação do projeto.
- **Sobre:** objetivo e proposta educativa.
- **Conteúdo:** usos da IA na organização e educação financeira.
- **Questionário:** formulário conectado à API Django.
- **Resultados:** indicadores e gráficos consumidos da API.
- **Comentários:** página com feedbacks enviados pelo formulário e exemplos de demonstração.

O seletor de tema claro/escuro salva a preferência no navegador. Em produção, as chamadas usam o proxy /api da Vercel; em desenvolvimento, podem usar VITE_API_URL para apontar ao Django local.

## Integração com a API

A API Django está na pasta backend/. O contrato dos endpoints e dos campos está documentado em backend/API.md. O dashboard consome os indicadores calculados em backend/formularios/estatisticas.py, descritos em backend/BANCO_DE_DADOS.md.

O endpoint público de envio do questionário é anônimo e não utiliza sessão ou autenticação; a view de envio está explicitamente isenta de CSRF. Não remova essa configuração sem implementar e testar um fluxo de token CSRF no frontend.
