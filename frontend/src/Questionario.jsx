
import React, { useState } from 'react';


// Em produção, todas as chamadas passam pelo proxy /api da Vercel.
// VITE_API_URL só pode apontar para o Django durante o desenvolvimento local.
const API_BASE_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_API_URL || 'http://localhost:8000')
  : '';
const API_URL = `${API_BASE_URL}/api/questionario/`;
const CSRF_URL = `${API_BASE_URL}/api/csrf/`;

const perguntas = [
  {
    campo: 'faixa_etaria',
    titulo: 'Qual é a sua faixa etária?',
    opcoes: [
      'Menos de 18 anos',
      '18 a 24 anos',
      '25 a 34 anos',
      '35 a 44 anos',
      '45 a 59 anos',
      '60 anos ou mais'
    ]
  },
  {
    campo: 'conhecimento_financeiro',
    titulo: 'Como você avalia seu conhecimento sobre educação financeira?',
    opcoes: ['Muito baixo', 'Baixo', 'Moderado', 'Alto', 'Muito alto']
  },
  {
    campo: 'ferramenta_financeira',
    titulo: 'Qual ferramenta você utiliza para controlar suas finanças pessoais?',
    opcoes: [
      'Aplicativos financeiros',
      'Planilhas',
      'Anotações ou caderno',
      'Não utilizo nenhuma ferramenta'
    ]
  },
  {
    campo: 'uso_ia',
    titulo: 'Com que frequência você utiliza ferramentas de inteligência artificial?',
    opcoes: [
      'Frequentemente',
      'Algumas vezes',
      'Já testei, mas quase não utilizo',
      'Nunca utilizei'
    ]
  },
  {
    campo: 'uso_ia_financas',
    titulo: 'Como você utiliza ou utilizaria a IA em suas finanças pessoais?',
    opcoes: [
      'Organizar gastos',
      'Planejamento financeiro',
      'Tirar dúvidas financeiras',
      'Outras atividades',
      'Nunca utilizei'
    ]
  },
  {
    campo: 'beneficios_ia',
    titulo: 'Quais benefícios você acredita que a IA pode oferecer à organização financeira?',
    opcoes: [
      'Organização de gastos',
      'Planejamento financeiro',
      'Identificação de desperdícios',
      'Auxílio na tomada de decisões',
      'Educação financeira',
      'Não vejo benefícios'
    ],
    multipla: true
  },
  {
    campo: 'confianca_ia',
    titulo: 'Qual é o seu nível de confiança nas respostas e recomendações financeiras fornecidas por IA?',
    opcoes: [
      'Nenhuma confiança',
      'Pouca confiança',
      'Confiança moderada',
      'Muita confiança',
      'Confio totalmente'
    ]
  },
  {
    campo: 'interesse_ia',
    titulo: 'Você teria interesse em utilizar uma ferramenta de IA para auxiliar sua educação financeira?',
    opcoes: ['Sim', 'Talvez', 'Não']
  }
];

const respostasIniciais = {
  faixa_etaria: '',
  conhecimento_financeiro: '',
  ferramenta_financeira: '',
  uso_ia: '',
  uso_ia_financas: '',
  beneficios_ia: [],
  confianca_ia: '',
  interesse_ia: '',
  feedback: ''
};

// Obtém o cookie CSRF disponibilizado pelo Django.
function obterCookie(nome) {
  const valor = `; ${document.cookie}`;
  const partes = valor.split(`; ${nome}=`);

  if (partes.length === 2) {
    return partes.pop().split(';').shift();
  }

  return null;
}

function Questionario({ onEnviado }) {
  const [respostas, setRespostas] = useState(respostasIniciais);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);

  const perguntasRespondidas = perguntas.filter((pergunta) => {
    const resposta = respostas[pergunta.campo];
    return Array.isArray(resposta) ? resposta.length > 0 : resposta !== '';
  }).length;

  const progresso = (perguntasRespondidas / perguntas.length) * 100;

  function selecionarResposta(campo, valor, multipla = false) {
    setRespostas((atual) => {
      if (!multipla) {
        return { ...atual, [campo]: valor };
      }

      let selecionadas = atual[campo];

      if (valor === 'Não vejo benefícios') {
        selecionadas = selecionadas.includes(valor) ? [] : [valor];
      } else {
        selecionadas = selecionadas.filter(
          (item) => item !== 'Não vejo benefícios'
        );

        selecionadas = selecionadas.includes(valor)
          ? selecionadas.filter((item) => item !== valor)
          : [...selecionadas, valor];
      }

      return { ...atual, [campo]: selecionadas };
    });

    setErro('');
  }

  async function enviarQuestionario(evento) {
    evento.preventDefault();
    setErro('');
    setSucesso(false);

    const pendentes = perguntas.filter((pergunta) => {
      const resposta = respostas[pergunta.campo];
      return Array.isArray(resposta) ? resposta.length === 0 : !resposta;
    });

    if (pendentes.length > 0) {
      setErro('Responda todas as perguntas obrigatórias antes de enviar.');

      document.getElementById(pendentes[0].campo)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });

      return;
    }

    setEnviando(true);

    try {
      // Primeiro, solicita ao Django a criação do cookie CSRF.
      const respostaCSRF = await fetch(CSRF_URL, {
        method: 'GET',
        credentials: 'include'
      });

      if (!respostaCSRF.ok) {
        throw new Error('Não foi possível obter a proteção CSRF do servidor.');
      }

      // Recupera o token enviado pelo Django na resposta.
      const dadosCSRF = await respostaCSRF.json();
      const csrfToken = dadosCSRF.csrfToken;

        if (!csrfToken) {
        throw new Error(
            'Não foi possível obter o token de segurança CSRF.'
        );
        }

      // Envia as respostas com o token CSRF.
      const resposta = await fetch(API_URL, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken
        },
        body: JSON.stringify(respostas)
      });

      const textoResposta = await resposta.text();

      let dados;

      try {
        dados = JSON.parse(textoResposta);
      } catch {
        throw new Error(
          `O servidor retornou HTML em vez de JSON. Status HTTP: ${resposta.status}. Verifique a rota do Django.`
        );
      }

      if (!resposta.ok) {
        const mensagemErros = dados.erros
          ? Object.values(dados.erros).join(' ')
          : dados.mensagem;

        throw new Error(
          mensagemErros || 'Não foi possível enviar suas respostas.'
        );
      }

      setRespostas({ ...respostasIniciais });
      setSucesso(true);

      if (onEnviado) {
        onEnviado();
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (erroEnvio) {
      setErro(
        erroEnvio.message === 'Failed to fetch'
          ? 'Não foi possível conectar ao servidor. Verifique se o Django está em execução.'
          : erroEnvio.message
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="survey-section section-wrap" id="questionario">
      <div className="section-kicker">03 / PARTICIPE</div>

      <div className="survey-panel">
        <div className="survey-copy">
          <span className="panel-label">SUA PARTICIPAÇÃO É IMPORTANTE</span>

          <h2>Queremos conhecer sua experiência.</h2>

          <p>
            Responda ao questionário e compartilhe suas percepções
            sobre educação financeira e inteligência artificial.
          </p>
        </div>

        <div className="questionnaire-progress">
          <div className="progress-info">
            <span>PROGRESSO DO QUESTIONÁRIO</span>
            <strong>{perguntasRespondidas} de {perguntas.length}</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progresso}%` }}
            />
          </div>
        </div>

        <form className="questionnaire-form" onSubmit={enviarQuestionario}>
          {perguntas.map((pergunta, indice) => (
            <div
              className="question-card"
              key={pergunta.campo}
              id={pergunta.campo}
            >
              <div className="question-heading">
                <span>PERGUNTA {String(indice + 1).padStart(2, '0')}</span>
                <h3>{pergunta.titulo}</h3>
                <small>
                  {pergunta.multipla
                    ? 'Você pode selecionar várias opções.'
                    : 'Selecione apenas uma opção.'}
                </small>
              </div>

              <div className="question-options">
                {pergunta.opcoes.map((opcao) => {
                  const selecionada = pergunta.multipla
                    ? respostas[pergunta.campo].includes(opcao)
                    : respostas[pergunta.campo] === opcao;

                  return (
                    <button
                      type="button"
                      key={opcao}
                      className={`question-option ${selecionada ? 'selected' : ''}`}
                      aria-pressed={selecionada}
                      onClick={() =>
                        selecionarResposta(
                          pergunta.campo,
                          opcao,
                          pergunta.multipla
                        )
                      }
                    >
                      <span className="option-indicator">
                        {selecionada ? '✓' : ''}
                      </span>
                      {opcao}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="question-card">
            <div className="question-heading">
              <span>OPCIONAL</span>
              <h3>Gostaria de compartilhar alguma opinião ou sugestão?</h3>
              <small>Seu comentário pode ajudar a melhorar o projeto.</small>
            </div>

            <textarea
              className="question-feedback"
              value={respostas.feedback}
              onChange={(evento) =>
                setRespostas((atual) => ({
                  ...atual,
                  feedback: evento.target.value
                }))
              }
              placeholder="Escreva seu comentário aqui..."
              maxLength={1000}
              rows={5}
            />

            <small className="character-count">
              {respostas.feedback.length}/1000 caracteres
            </small>
            <small className="feedback-public-notice">
              Seu comentário poderá ser exibido publicamente na página Comentários. Não inclua dados pessoais.
            </small>
          </div>

          {erro && (
            <div className="question-message error" role="alert">
              {erro}
            </div>
          )}

          {sucesso && (
            <div className="question-message success" role="status">
              Suas respostas foram enviadas com sucesso! Obrigado por participar.
            </div>
          )}

          <button
            type="submit"
            className="question-submit"
            disabled={enviando}
          >
            {enviando ? 'Enviando respostas...' : 'Enviar minhas respostas'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Questionario;
