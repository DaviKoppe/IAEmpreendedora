import React from 'react';
import {
  BrainCircuit, Wallet, BarChart3, MessageCircle,
  Megaphone, Package, ShieldCheck, Lightbulb
} from 'lucide-react';

const topicos = [
  {
    icone: Wallet,
    titulo: 'Organização financeira',
    texto: 'Utilize a IA para organizar receitas, despesas e planejar o orçamento do seu negócio.',
    exemplo: 'Crie uma tabela mensal para controlar as despesas da minha loja.',
    categoria: 'Finanças'
  },
  {
    icone: BarChart3,
    titulo: 'Análise de vendas',
    texto: 'Identifique os produtos mais vendidos e encontre oportunidades para melhorar seus resultados.',
    exemplo: 'Como posso analisar as vendas mensais do meu negócio?',
    categoria: 'Gestão'
  },
  {
    icone: Megaphone,
    titulo: 'Marketing digital',
    texto: 'Crie publicações, legendas e ideias de divulgação para atrair novos clientes.',
    exemplo: 'Crie uma legenda para divulgar uma promoção de salgados.',
    categoria: 'Divulgação'
  },
  {
    icone: MessageCircle,
    titulo: 'Atendimento ao cliente',
    texto: 'Prepare respostas para dúvidas frequentes e melhore a comunicação com seus clientes.',
    exemplo: 'Crie uma mensagem educada para informar meus horários de atendimento.',
    categoria: 'Atendimento'
  },
  {
    icone: Package,
    titulo: 'Controle de estoque',
    texto: 'Organize seus produtos e planeje a reposição de mercadorias.',
    exemplo: 'Monte um modelo de planilha para controlar meu estoque.',
    categoria: 'Organização'
  },
  {
    icone: Lightbulb,
    titulo: 'Planejamento do negócio',
    texto: 'Encontre novas ideias, organize tarefas e estabeleça metas para seu empreendimento.',
    exemplo: 'Sugira estratégias de baixo custo para aumentar minhas vendas.',
    categoria: 'Planejamento'
  }
];

const ferramentas = [
  {
    nome: 'ChatGPT',
    descricao: 'Auxilia na criação de textos, planejamento e organização de informações.',
    link: 'https://chatgpt.com'
  },
  {
    nome: 'Gemini',
    descricao: 'Ajuda na pesquisa, geração de ideias e análise de informações.',
    link: 'https://gemini.google.com'
  },
  {
    nome: 'Canva',
    descricao: 'Permite criar materiais de divulgação e artes para redes sociais.',
    link: 'https://www.canva.com'
  }
];

export default function Conteudo() {
  return (
    <section className="content-section" id="conteudo">
      <div className="section-wrap">
        <div className="section-kicker">
          02 / CONTEÚDO
        </div>

        <div className="section-heading-row">
          <div>
            <h2>
              Inteligência artificial no
              <span> seu negócio.</span>
            </h2>
            <p>
              Aprenda a utilizar a tecnologia para
              melhorar a gestão do seu empreendimento.
            </p>
          </div>
          <span className="heading-decoration">
            <BrainCircuit size={35} />
          </span>
        </div>

        <article className="topic-card">
          <h3>O que é inteligência artificial?</h3>
          <p>
            A inteligência artificial é uma tecnologia
            capaz de analisar informações, gerar
            conteúdos e auxiliar na realização de tarefas.
            Ela pode ajudar microempreendedores a
            economizar tempo e organizar melhor
            suas atividades.
          </p>
        </article>

        <br />

        <h2>Como utilizar a IA na prática?</h2>
        <br />

        <div className="topic-grid">
          {topicos.map((item, index) => (
            <article className="topic-card" key={item.titulo}>
              <div className="topic-top">
                <span className="topic-icon">
                  <item.icone />
                </span>
                <span className="topic-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              <h3>{item.titulo}</h3>
              <p>{item.texto}</p>

              <p>
                <strong>Exemplo de pergunta:</strong>
                <br />
                {item.exemplo}
              </p>

              <span className="topic-tag">
                {item.categoria}
              </span>
            </article>
          ))}
        </div>

        <br />
        <h2>Ferramentas recomendadas</h2>
        <br />

        <div className="topic-grid">
          {ferramentas.map((item) => (
            <article className="topic-card" key={item.nome}>
              <span className="topic-icon">
                <BrainCircuit />
              </span>
              <h3>{item.nome}</h3>
              <p>{item.descricao}</p>
              <a
                className="text-link"
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                Conhecer ferramenta
              </a>
            </article>
          ))}
        </div>

        <br />
        <h2>Como começar?</h2>
        <br />

        <article className="topic-card">
          <p>1. Identifique uma necessidade do seu negócio.</p>
          <p>2. Escolha uma ferramenta de inteligência artificial.</p>
          <p>3. Faça perguntas claras e específicas.</p>
          <p>4. Confira as informações recebidas.</p>
          <p>5. Adapte as sugestões à realidade do seu negócio.</p>
        </article>

        <br />

        <article className="topic-card">
          <span className="topic-icon">
            <ShieldCheck />
          </span>
          <h3>Cuidados ao utilizar inteligência artificial</h3>
          <p>
            Não compartilhe senhas, dados bancários ou
            informações pessoais de clientes.
          </p>
          <p>
            Confira sempre as respostas, pois a IA
            também pode cometer erros.
          </p>
          <p>
            Utilize a tecnologia como apoio, sem
            substituir sua própria avaliação ou
            orientação profissional.
          </p>
        </article>
      </div>
    </section>
  );
}
