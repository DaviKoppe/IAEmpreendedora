# Banco de dados

O IAEmpreendedora utiliza **PostgreSQL em produção no Render**, acessado pelo Django ORM. No desenvolvimento local, o projeto mantém SQLite como alternativa automática quando DATABASE_URL não está definida.

## Configuração por ambiente

| Ambiente | Configuração | Banco utilizado |
|---|---|---|
| Render (produção) | DATABASE_URL fornecida pelo PostgreSQL do Render | PostgreSQL |
| Desenvolvimento local | sem DATABASE_URL | backend/db.sqlite3 |
| Desenvolvimento local (opcional) | DATABASE_URL configurada | PostgreSQL indicado pela URL |

Em backend/config/settings.py, o Django lê DATABASE_URL e utiliza dj-database-url para configurar a conexão. No Render, a ausência dessa variável interrompe a inicialização para evitar que o serviço suba apontando para um banco local temporário. Fora do Render, se a variável estiver ausente, usa SQLite; SQLITE_DB_PATH pode mudar o caminho local.

No painel do Render, configure DATABASE_URL com a URL do PostgreSQL associado ao projeto. Quando o Web Service e o banco estão na mesma região, prefira a **Internal Database URL**. Não coloque URLs, senhas ou outras credenciais no Git.

## Modelo de dados

As tabelas são definidas em formularios/models.py e criadas pelas migrations em formularios/migrations/.

~~~mermaid
erDiagram
    formularios_respostaquestionario ||--|{ formularios_beneficioresposta : "possui"
    formularios_respostaquestionario {
        bigint id PK
        varchar faixa_etaria
        varchar conhecimento_financeiro
        varchar ferramenta_financeira
        varchar uso_ia
        varchar uso_ia_financas
        varchar confianca_ia
        varchar interesse_ia
        text feedback
        boolean is_test_data
        timestamptz criado_em
    }
    formularios_beneficioresposta {
        bigint id PK
        bigint resposta_id FK
        varchar beneficio
    }
~~~

- RespostaQuestionario: uma linha por questionário enviado, com escolhas, feedback opcional, data de criação e indicador is_test_data.
- BeneficioResposta: uma linha para cada benefício selecionado. A combinação (resposta_id, beneficio) é única.
- Não são armazenados nome, e-mail ou IP dos respondentes.
- criado_em é preenchido automaticamente pelo Django. O projeto usa TIME_ZONE = America/Sao_Paulo e USE_TZ = True.

### Integridade e validação

As alternativas aceitas vêm de formularios/validators.py, no dicionário OPCOES. A validação da API ocorre antes da gravação e o banco também possui restrições para impedir alternativas inválidas, benefícios repetidos e feedback acima de 1000 caracteres.

A função salvar_respostas em formularios/persistencia.py grava a resposta e seus benefícios dentro de transaction.atomic(). Se qualquer etapa falhar, a transação é revertida.

O modelo utiliza on_delete=models.CASCADE para os benefícios. Ao excluir pelo Django ORM, o Django remove os registros relacionados. Para operações diretas em SQL, respeite a chave estrangeira e remova primeiro os benefícios associados, quando necessário.

## Migrations

Toda alteração de modelo deve ser acompanhada por uma migration versionada no Git. Para gerar e validar migrations localmente:

~~~bash
python manage.py makemigrations
python manage.py migrate
python manage.py showmigrations formularios
python manage.py test
~~~

No Render Free, o Shell/SSH do Web Service não está disponível. Por isso, as migrations de produção devem ser executadas automaticamente no comando de inicialização do serviço, antes do Gunicorn. O comando esperado é:

~~~bash
python manage.py migrate --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
~~~

Confirme o Start Command configurado no painel do Render antes de alterá-lo. Não execute migrations no Build Command: o banco de produção é um serviço PostgreSQL separado, acessado por DATABASE_URL.

## Dados de demonstração

A migration 0002_amostra_evolucao_diaria cria 15 respostas sintéticas com is_test_data=True, distribuídas de 25/11/2026 a 30/11/2026. Elas existem para validar visualmente a evolução diária e a página de comentários.

- As respostas sintéticas aparecem na série do gráfico de **evolução diária**.
- Os demais indicadores do dashboard, incluindo total de questionários, distribuições, feedbacks e evolução mensal, excluem os registros de teste.
- Os comentários sintéticos são exemplos de demonstração, não depoimentos reais.
- Não apague nem altere manualmente o campo is_test_data sem revisar as consultas do dashboard.

## Consultas do dashboard

As consultas estão centralizadas em formularios/estatisticas.py e são somente de leitura.

| Indicador | Origem |
|---|---|
| Total de questionários | Contagem de RespostaQuestionario sem dados de teste |
| Faixa etária, conhecimento, ferramentas, uso de IA, confiança e interesse | Campos de escolha única |
| Benefícios percebidos | BeneficioResposta, contando questionários distintos |
| Feedbacks recebidos | Campo feedback não vazio em respostas reais |
| Evolução diária | Agrupamento por dia, incluindo a amostra sintética de demonstração |
| Evolução mensal | Agrupamento por mês, somente com respostas reais |

Percentuais de escolhas únicas usam como denominador o total de questionários reais no período. Benefícios são de múltipla escolha; por isso, seus percentuais podem somar mais de 100%. O dashboard não identifica pessoas únicas: os números representam questionários enviados.

## Render: persistência, limitações e backup

O sistema de arquivos de um Web Service Free é efêmero, mas isso **não apaga os dados armazenados no PostgreSQL**. O banco é um serviço separado. O PostgreSQL Free do Render, porém, tem limitações próprias:

- limite de armazenamento de 1 GB;
- expiração 30 dias após a criação;
- período adicional de 14 dias após a expiração para fazer upgrade antes da exclusão;
- sem backups gerenciados;
- o Render pode reiniciar o serviço e realizar manutenção.

O Web Service Free também não oferece Shell/SSH. Isso não impede o Django de conectar ao PostgreSQL pela DATABASE_URL, nem impede migrations executadas no Start Command.

### Backup a partir do computador

Para criar uma cópia fora do Render, instale as ferramentas de cliente PostgreSQL e utilize a **External Database URL** copiada do painel do banco. Não compartilhe nem versione essa URL: ela contém credenciais.

PowerShell (substitua a variável pelo valor copiado do painel; evite salvar a senha no histórico do terminal):

~~~powershell
$env:PGDATABASE_URL = "SUA_EXTERNAL_DATABASE_URL"
pg_dump --format=custom --no-owner --file="iaempreendedora-backup.dump" "$env:PGDATABASE_URL"
~~~

Guarde o arquivo em local privado e seguro. Para conferir se o arquivo existe e seu tamanho:

~~~powershell
Get-Item .\iaempreendedora-backup.dump
~~~

A restauração substitui ou mescla dados conforme as opções utilizadas e deve ser feita somente após confirmar o banco de destino e criar um backup atual. Não execute comandos de restauração em produção sem planejar a interrupção de gravações e validar o arquivo.

### Referências oficiais

- [Render: Deploy for Free](https://render.com/docs/free) — limites dos serviços Free, expiração do PostgreSQL e ausência de Shell/SSH.
- [Render: SSH and Shell Access](https://render.com/docs/ssh) — tipos de serviço compatíveis com Shell/SSH.
- [Render: PostgreSQL](https://render.com/docs/databases) — conexão e administração de bancos PostgreSQL.
