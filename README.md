# IAEmpreendedora

Site educativo sobre o uso da Inteligência Artificial na gestão e organização financeira.

## Objetivo

Promover educação financeira e conscientizar a comunidade sobre o uso da Inteligência Artificial nas finanças pessoais e na tomada de decisões.

O projeto contará com conteúdo educativo, formulário de participação, indicadores apresentados em gráficos e espaço para feedback dos visitantes.

## Tecnologias

- Frontend: React
- Backend: Python e Django
- Banco de dados: PostgreSQL em produção (Render); SQLite como alternativa local

## Executar o backend

Requisitos: Python 3.11 ou superior e Git.

1. Clone o repositório e acesse a pasta do backend:

   ```bash
   git clone https://github.com/DaviKoppe/IAEmpreendedora.git
   cd IAEmpreendedora/backend
   ```

2. Crie e ative um ambiente virtual:

   ```bash
   python -m venv .venv
   ```

   Windows (PowerShell):

   ```powershell
   .venv\Scripts\Activate.ps1
   ```

   Linux/macOS:

   ```bash
   source .venv/bin/activate
   ```

3. Instale as dependências:

   ```bash
   pip install -r requirements.txt
   ```

4. (Opcional) Crie o arquivo de variáveis de ambiente a partir do exemplo,
   caso precise alterar alguma configuração local. Sem ele, o projeto usa
   os valores de desenvolvimento.

   Windows (PowerShell):

   ```powershell
   Copy-Item .env.example .env
   ```

   Linux/macOS:

   ```bash
   cp .env.example .env
   ```

5. Aplique as migrações e inicie o servidor. Sem DATABASE_URL, o ambiente
   local utiliza backend/db.sqlite3; com DATABASE_URL, utiliza PostgreSQL:

   ```bash
   python manage.py migrate
   python manage.py runserver
   ```

A API ficará disponível em http://127.0.0.1:8000.

## Testes

Na pasta `backend`, com o ambiente virtual ativado, execute:

```bash
python manage.py test
```

São 54 testes. Eles usam um banco temporário, criado e apagado a cada
execução, e não alteram o `db.sqlite3`.

| Arquivo | O que verifica |
|---|---|
| `formularios/tests.py` | rota de status, validação do questionário e CORS |
| `formularios/test_persistencia.py` | gravação das respostas, restrições de integridade, atomicidade e Django Admin |
| `formularios/test_consultas_r5.py` | consultas para o dashboard documentadas em `BANCO_DE_DADOS.md` |

## Estrutura do backend

```text
backend/
├── config/          # Configurações e rotas do projeto Django
├── formularios/     # Aplicativo do questionário: validação, modelos e gravação
├── API.md           # Contrato da API
├── BANCO_DE_DADOS.md
├── manage.py
└── requirements.txt
```

## Documentação

| Documento | Conteúdo |
|---|---|
| [`backend/API.md`](backend/API.md) | endpoints, campos, alternativas aceitas e respostas da API |
| [backend/BANCO_DE_DADOS.md](backend/BANCO_DE_DADOS.md) | configuração PostgreSQL/SQLite, modelo de dados, migrations, indicadores, deploy e backup no Render |

Em produção no Render, o Django conecta ao PostgreSQL pela variável
DATABASE_URL. Localmente, se DATABASE_URL não estiver definida, o projeto
usa SQLite em backend/db.sqlite3 (ou o caminho opcional SQLITE_DB_PATH).

## Produção no Render

O serviço web usa PostgreSQL externo ao sistema de arquivos efêmero do Render. Configure DATABASE_URL com a URL do banco PostgreSQL (preferencialmente a Internal Database URL quando os serviços estão na mesma região). O plano Free do Web Service não oferece Shell/SSH, mas pode acessar o PostgreSQL.

**Atenção:** o PostgreSQL Free do Render expira após 30 dias, tem limite de 1 GB e não oferece backups gerenciados. Faça cópias externas periódicas com pg_dump ou utilize um plano que atenda à necessidade de retenção. Consulte backend/BANCO_DE_DADOS.md antes de operar o banco.

## Executar o frontend/

Requisitos: Node.js 18 ou superior e npm.

```bash
cd frontend
npm install
npm run dev
```

O frontend React/Vite apresenta as seções Início, Sobre, Conteúdo, Questionário, Resultados e uma página dedicada aos comentários. A preferência entre tema claro e escuro é salva no navegador.

Consulte [frontend/README.md](frontend/README.md) para mais detalhes.
