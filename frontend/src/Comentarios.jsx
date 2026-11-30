import React, { useEffect, useState } from 'react';
import { BrainCircuit, MessageSquareQuote, Moon, Sun } from 'lucide-react';

// Em produção, todas as chamadas passam pelo proxy /api da Vercel.
// VITE_API_URL só pode apontar para o Django durante o desenvolvimento local.
const API_BASE_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_API_URL || 'http://localhost:8000')
  : '';

export default function Comentarios() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('ia-empreendedora-theme') || 'light';
    } catch {
      return 'light';
    }
  });
  const [comentarios, setComentarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('ia-empreendedora-theme', theme); } catch {}
  }, [theme]);

  useEffect(() => {
    const controller = new AbortController();
    async function carregarComentarios() {
      try {
        const resposta = await fetch(`${API_BASE_URL}/api/comentarios/`, {
          signal: controller.signal,
          cache: 'no-store'
        });
        if (!resposta.ok) throw new Error('Não foi possível carregar os comentários.');
        const dados = await resposta.json();
        setComentarios(Array.isArray(dados.comentarios) ? dados.comentarios : []);
      } catch (erroBusca) {
        if (erroBusca.name !== 'AbortError') setErro(erroBusca.message);
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }
    carregarComentarios();
    return () => controller.abort();
  }, []);

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="IA Empreendedora - início">
          <span className="brand-mark"><BrainCircuit size={23} /></span>
          <span>IA <b>Empreendedora</b></span>
        </a>
        <nav className="navigation comments-navigation" aria-label="Navegação principal">
          <a href="/">Início</a>
          <a href="/#resultados">Resultados</a>
        </nav>
        <button
          className="theme-toggle"
          onClick={() => setTheme(atual => atual === 'light' ? 'dark' : 'light')}
          aria-label={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
        >
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          <span>{theme === 'light' ? 'Modo escuro' : 'Modo claro'}</span>
        </button>
      </header>

      <main className="comments-section section-wrap">
        <div className="section-kicker">05 / PARTICIPAÇÃO</div>
        <div className="comments-heading">
          <span className="comments-heading-icon"><MessageSquareQuote size={24} /></span>
          <h1>O que vocês <span>acharam?</span></h1>
          <p>Exemplos de comentários para demonstrar a página e testar sua apresentação.</p>
        </div>

        {carregando && <div className="dashboard-message">Carregando comentários...</div>}
        {!carregando && erro && <div className="dashboard-message" role="alert">{erro}</div>}
        {!carregando && !erro && comentarios.length === 0 && (
          <div className="dashboard-empty-panel">
            <MessageSquareQuote size={36} />
            <h3>Ainda não há comentários.</h3>
            <p>Quando alguém compartilhar uma opinião no questionário, ela aparecerá aqui.</p>
          </div>
        )}
        {!carregando && !erro && comentarios.length > 0 && (
          <div className="comments-list">
            {comentarios.map((comentario, indice) => (
              <article className="comment-card" key={indice}>
                <span className="comment-mark">“</span>
                <blockquote>“<em>{comentario}</em>”</blockquote>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="/">
          <span className="brand-mark"><BrainCircuit size={20} /></span>
          <span>IA <b>Empreendedora</b></span>
        </a>
        <span>Educação financeira e tecnologia para todos.</span>
        <a href="/">Voltar ao início ↑</a>
      </footer>
    </div>
  );
}
