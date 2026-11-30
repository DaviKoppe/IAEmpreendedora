import React, { useEffect, useState } from 'react';
import Questionario from './Questionario';
import Comentarios from './Comentarios';
import {
  ArrowDown, ArrowRight, ArrowUpRight, BarChart3, BrainCircuit,
  CircleDollarSign, GraduationCap, Lightbulb, Menu, Moon,
  ShieldCheck, Sparkles, Sun, Wallet, X
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line
} from 'recharts';

// Em produção, todas as chamadas passam pelo proxy /api da Vercel.
// VITE_API_URL só pode apontar para o Django durante o desenvolvimento local.
const API_BASE_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_API_URL || 'http://localhost:8000')
  : '';

const navItems = [
  ['Início', '#inicio'],
  ['Sobre', '#sobre'],
  ['Conteúdo', '#conteudo'],
  ['Questionário', '#questionario'],
  ['Resultados', '#resultados'],
  ['Comentários', '/comentarios']
];

// Componente para gráficos de barras
function GraficoBarras({ titulo, dados, percentual = true }) {
  const campoValor = percentual ? 'percentual' : 'questionarios';

  return (
    <article className="dashboard-card">
      <h3>{titulo}</h3>

      <div className="dashboard-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={dados}
            layout="vertical"
            margin={{ top: 5, right: 25, left: 15, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
            />

            <XAxis
              type="number"
              domain={percentual ? [0, 100] : ['auto', 'auto']}
              tickFormatter={
                percentual ? (valor) => `${valor}%` : undefined
              }
            />

            <YAxis
              type="category"
              dataKey="alternativa"
              width={135}
              tick={{ fontSize: 11 }}
            />

            <Tooltip
              formatter={(valor) => [
                percentual ? `${valor}%` : valor,
                percentual ? 'Percentual' : 'Questionários'
              ]}
            />

            <Bar
              dataKey={campoValor}
              fill="#27875b"
              radius={[0, 5, 5, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

// Componente para gráficos de evolução
function GraficoEvolucao({ titulo, dados }) {
  return (
    <article className="dashboard-card">
      <h3>{titulo}</h3>

      <div className="dashboard-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={dados}
            margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="periodo"
              tick={{ fontSize: 11 }}
            />

            <YAxis
              allowDecimals={false}
            />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="quantidade"
              name="Respostas"
              stroke="#27875b"
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

function HomePage() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('ia-empreendedora-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const [menuOpen, setMenuOpen] = useState(false);

  // Estados dos dados do dashboard
  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');
  const [dashboardAtualizacao, setDashboardAtualizacao] = useState(0);

  // Controle do tema
  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem('ia-empreendedora-theme', theme);
    } catch {}
  }, [theme]);

  // Busca os indicadores no backend Django
  useEffect(() => {
    const controller = new AbortController();

    async function carregarDashboard() {
      try {
        const resposta = await fetch(
          `${API_BASE_URL}/api/dashboard/`,
          { signal: controller.signal }
        );

        if (!resposta.ok) {
          throw new Error('Não foi possível carregar os indicadores.');
        }

        const dados = await resposta.json();
        setDashboard(dados);

      } catch (erro) {
        if (erro.name !== 'AbortError') {
          setDashboardError(erro.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setDashboardLoading(false);
        }
      }
    }

    carregarDashboard();

    return () => controller.abort();
  }, [dashboardAtualizacao]);

  const toggleTheme = () => {
    setTheme(current => current === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="IA Empreendedora - início">
          <span className="brand-mark"><BrainCircuit size={23} /></span>
          <span>IA <b>Empreendedora</b></span>
        </a>

        <button
          className="mobile-menu icon-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav
          className={menuOpen ? 'navigation navigation-open' : 'navigation'}
          aria-label="Navegação principal"
        >
          {navItems.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>
              {label}
            </a>
          ))}
        </nav>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
        >
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          <span>{theme === 'light' ? 'Modo escuro' : 'Modo claro'}</span>
        </button>
      </header>

      <main>
        <section className="hero section-wrap" id="inicio">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              EDUCAÇÃO FINANCEIRA + INTELIGÊNCIA ARTIFICIAL
            </div>

            <h1>Suas finanças mais <span>inteligentes.</span></h1>

            <p className="hero-lead">
              Descubra como a inteligência artificial pode transformar a maneira
              como você organiza seu dinheiro e toma decisões no dia a dia.
            </p>

            <div className="hero-actions">
              <a className="button button-primary" href="#conteudo">
                Explore o conteúdo <ArrowRight size={17} />
              </a>
              <a className="text-link" href="#sobre">
                Conheça o projeto <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="hero-note">
              <ShieldCheck size={17} />
              Informação para escolhas mais conscientes.
            </div>
          </div>

          <div
            className="hero-art"
            aria-label="Ilustração de organização financeira com inteligência artificial"
          >
            <div className="art-glow" />
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />

            <div className="finance-card">
              <div className="finance-card-top">
                <span className="mini-icon"><Wallet size={17} /></span>
                <span className="card-label">VISÃO FINANCEIRA</span>
                <span className="status-dot" />
              </div>

              <div className="card-title">Organize. Entenda. Evolua.</div>
              <div className="chart-bars">
                <i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
              </div>

              <div className="chart-caption">
                <span>Planejamento</span>
                <span className="chart-caption-value">Passo a passo</span>
              </div>
            </div>

            <div className="floating-chip chip-ai">
              <Sparkles size={16} />
              <span>IA como aliada</span>
            </div>

            <div className="floating-chip chip-money">
              <CircleDollarSign size={17} />
              <span>Decisões conscientes</span>
            </div>

            <div className="art-caption">
              Tecnologia a favor da sua vida financeira
            </div>
          </div>

          <a href="#sobre" className="scroll-cue" aria-label="Rolar para sobre">
            <ArrowDown size={17} />
          </a>
        </section>

        <section className="intro-section section-wrap" id="sobre">
          <div className="section-kicker">01 / SOBRE O PROJETO</div>

          <div className="intro-grid">
            <div>
              <h2>Conhecimento financeiro para um <span>futuro melhor.</span></h2>
            </div>

            <div className="intro-text">
              <p>
                O IA Empreendedora é um projeto educativo que busca aproximar
                a inteligência artificial da educação financeira, mostrando
                como essas ferramentas podem apoiar a organização das finanças
                pessoais e a tomada de decisões.
              </p>

              <p>
                Nosso objetivo é incentivar o uso consciente da tecnologia,
                tornando o conhecimento mais acessível e útil para a comunidade.
              </p>
            </div>
          </div>

          <div className="values-grid">
            <article className="value-card">
              <span className="value-icon"><GraduationCap /></span>
              <h3>Aprender</h3>
              <p>Conceitos explicados de forma simples e acessível.</p>
            </article>

            <article className="value-card">
              <span className="value-icon"><ShieldCheck /></span>
              <h3>Usar com consciência</h3>
              <p>Entenda possibilidades, limites e cuidados ao usar IA.</p>
            </article>

            <article className="value-card">
              <span className="value-icon"><Lightbulb /></span>
              <h3>Decidir melhor</h3>
              <p>Transforme informação em escolhas mais conscientes.</p>
            </article>
          </div>
        </section>

        <section className="content-section" id="conteudo">
          <div className="section-wrap">
            <div className="section-kicker">02 / CONTEÚDO</div>

            <div className="section-heading-row">
              <div>
                <h2>Inteligência artificial no <span>seu dia a dia.</span></h2>
                <p>
                  Conheça formas práticas de usar a tecnologia como apoio
                  à sua organização financeira.
                </p>
              </div>

              <span className="heading-decoration">
                <BrainCircuit size={35} />
              </span>
            </div>

            <div className="topic-grid">
              <article className="topic-card topic-featured">
                <div className="topic-top">
                  <span className="topic-icon"><Wallet /></span>
                  <span className="topic-number">01</span>
                </div>
                <h3>Organização financeira</h3>
                <p>
                  Use ferramentas digitais para categorizar despesas,
                  visualizar hábitos de consumo e estruturar um orçamento.
                </p>
                <span className="topic-tag">Planejamento</span>
              </article>

              <article className="topic-card">
                <div className="topic-top">
                  <span className="topic-icon"><BarChart3 /></span>
                  <span className="topic-number">02</span>
                </div>
                <h3>Análise de gastos</h3>
                <p>
                  Aprenda a interpretar informações financeiras e identificar
                  oportunidades de melhorar seu planejamento.
                </p>
                <span className="topic-tag">Análise</span>
              </article>

              <article className="topic-card">
                <div className="topic-top">
                  <span className="topic-icon"><BrainCircuit /></span>
                  <span className="topic-number">03</span>
                </div>
                <h3>IA como assistente</h3>
                <p>
                  Descubra como fazer perguntas melhores e utilizar assistentes
                  de IA como apoio à educação financeira.
                </p>
                <span className="topic-tag">Inteligência artificial</span>
              </article>
            </div>

            <div className="notice">
              <ShieldCheck size={19} />
              <p>
                <b>Importante:</b> a IA pode apoiar seu aprendizado, mas não
                substitui análise crítica nem orientação profissional. Nunca
                compartilhe senhas ou dados bancários sensíveis.
              </p>
            </div>
          </div>
        </section>

        <Questionario
          onEnviado={() => setDashboardAtualizacao(atual => atual + 1)}
        />

        {/* DASHBOARD DE RESULTADOS */}
        <section className="results-section section-wrap" id="resultados">
          <div className="section-kicker">04 / RESULTADOS</div>

          <div className="dashboard-heading">
            <span className="panel-label">DADOS E DESCOBERTAS</span>
            <h2>O que os dados nos mostram?</h2>
            <p>
              Confira os resultados da pesquisa sobre educação financeira
              e inteligência artificial. A evolução diária inclui uma amostra
              de demonstração; os demais indicadores consideram apenas respostas reais.
            </p>
          </div>

          {dashboardLoading && (
            <div className="dashboard-message">
              Carregando indicadores...
            </div>
          )}

          {!dashboardLoading && dashboardError && (
            <div className="dashboard-message" role="alert">
              Erro ao carregar os resultados: {dashboardError}
            </div>
          )}

          {!dashboardLoading && dashboard && (
            dashboard.total_questionarios === 0 ? (
              <div className="dashboard-empty-panel">
                <BarChart3 size={38} />
                <h3>Ainda não há respostas cadastradas.</h3>
                <p>
                  Quando os participantes responderem ao questionário,
                  os indicadores e gráficos serão apresentados aqui.
                </p>
              </div>
            ) : (
              <>
                <div className="dashboard-metrics">
                  <article className="dashboard-metric">
                    <span>Total de questionários</span>
                    <strong>{dashboard.total_questionarios}</strong>
                  </article>

                  <article className="dashboard-metric">
                    <span>Feedbacks recebidos</span>
                    <strong>{dashboard.feedbacks}</strong>
                  </article>
                </div>

                <div className="dashboard-grid">
                  <GraficoBarras
                    titulo="Faixa etária"
                    dados={dashboard.faixa_etaria}
                  />

                  <GraficoBarras
                    titulo="Conhecimento financeiro"
                    dados={dashboard.conhecimento_financeiro}
                  />

                  <GraficoBarras
                    titulo="Ferramentas financeiras"
                    dados={dashboard.ferramenta_financeira}
                  />

                  <GraficoBarras
                    titulo="Frequência de uso da IA"
                    dados={dashboard.uso_ia}
                  />

                  <GraficoBarras
                    titulo="Uso da IA nas finanças"
                    dados={dashboard.uso_ia_financas}
                  />

                  <GraficoBarras
                    titulo="Confiança nas recomendações da IA"
                    dados={dashboard.confianca_ia}
                  />

                  <GraficoBarras
                    titulo="Interesse em utilizar IA"
                    dados={dashboard.interesse_ia}
                  />

                  <GraficoBarras
                    titulo="Benefícios percebidos da IA"
                    dados={dashboard.beneficios_ia}
                    percentual={false}
                  />

                  <GraficoEvolucao
                    titulo="Evolução diária das respostas"
                    dados={dashboard.evolucao_diaria}
                  />

                  <GraficoEvolucao
                    titulo="Evolução mensal das respostas"
                    dados={dashboard.evolucao_mensal}
                  />
                </div>
              </>
            )
          )}
        </section>

        <section className="closing-section section-wrap">
          <div className="closing-mark"><Sparkles size={20} /></div>
          <h2>O primeiro passo para mudar é <span>aprender.</span></h2>
          <p>
            Explore, questione e descubra novas possibilidades para cuidar
            melhor das suas finanças.
          </p>
          <a className="button button-light" href="#inicio">
            Voltar ao início <ArrowUpRight size={16} />
          </a>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#inicio">
          <span className="brand-mark"><BrainCircuit size={20} /></span>
          <span>IA <b>Empreendedora</b></span>
        </a>

        <span>Educação financeira e tecnologia para todos.</span>
        <a href="#inicio">Voltar ao topo ↑</a>
      </footer>
    </div>
  );
}

function App() {
  const caminho = window.location.pathname.replace(/\/+$/, '') || '/';
  return caminho === '/comentarios' ? <Comentarios /> : <HomePage />;
}

export default App;