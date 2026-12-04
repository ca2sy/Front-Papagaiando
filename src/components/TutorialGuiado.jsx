import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiHelpCircle } from "react-icons/fi";
import { API_BASE_URL, getApiError } from "../services/api";
import { aviso } from "./Aviso";

function lerSinalLocal(chave) {
  try {
    return localStorage.getItem(chave);
  } catch (error) {
    console.error("Erro ao consultar o cache do tutorial:", error);
    aviso("Não foi possível consultar o estado salvo do tutorial.", "erro");
    return null;
  }
}

function salvarSinalLocal(chave, primeiraVez) {
  try {
    localStorage.setItem(chave, primeiraVez ? "primeira-vez" : "ja-visitado");
  } catch (error) {
    console.error("Erro ao salvar o cache do tutorial:", error);
    aviso(
      "Não foi possível salvar o estado do tutorial neste dispositivo.",
      "erro",
    );
  }
}

function posicionarBalao(foco, largura, altura) {
  const margem = 16;
  const espaco = 16;
  const larguraTela = window.innerWidth;
  const alturaTela = window.innerHeight;
  const centroY = foco.top + foco.height / 2;
  const esquerdaDireita = foco.left + foco.width + espaco;
  const esquerdaEsquerda = foco.left - espaco - largura;

  if (esquerdaDireita + largura <= larguraTela - margem) {
    return {
      left: esquerdaDireita,
      top: Math.max(
        margem,
        Math.min(alturaTela - altura - margem, centroY - altura / 2),
      ),
    };
  }

  if (esquerdaEsquerda >= margem) {
    return {
      left: esquerdaEsquerda,
      top: Math.max(
        margem,
        Math.min(alturaTela - altura - margem, centroY - altura / 2),
      ),
    };
  }

  const left = Math.max(
    margem,
    Math.min(larguraTela - largura - margem, foco.left + foco.width / 2 - largura / 2),
  );
  const abaixo = foco.top + foco.height + espaco;
  const acima = foco.top - espaco - altura;

  return {
    left,
    top:
      abaixo + altura <= alturaTela - margem
        ? abaixo
        : acima >= margem
          ? acima
          : Math.max(margem, Math.min(alturaTela - altura - margem, abaixo)),
  };
}

export default function TutorialGuiado({
  perfilId,
  contexto,
  passos,
  modoManual = false,
}) {
  const cacheKey = perfilId
    ? `tutorial:entrada:${encodeURIComponent(perfilId)}:${encodeURIComponent(contexto)}`
    : null;
  const [aberto, setAberto] = useState(false);
  const [passosAtuais, setPassosAtuais] = useState([]);
  const [indice, setIndice] = useState(0);
  const [foco, setFoco] = useState(null);
  const [posicaoBalao, setPosicaoBalao] = useState(null);
  const balaoRef = useRef(null);
  const menuAbertoPeloTutorialRef = useRef(false);

  const abrir = useCallback(() => {
    const disponiveis = passos.filter((passo) =>
      document.querySelector(`[data-tour="${passo.alvo}"]`),
    );
    setPassosAtuais(disponiveis);
    setIndice(0);
    setAberto(disponiveis.length > 0);
  }, [passos]);

  const fecharMenuDoTutorial = useCallback(() => {
    if (!menuAbertoPeloTutorialRef.current) return;

    const botaoMenu = document.querySelector('[data-tour="menu-perfil"]');
    if (botaoMenu?.getAttribute("aria-expanded") === "true") {
      botaoMenu.click();
    }

    menuAbertoPeloTutorialRef.current = false;
  }, []);

  useEffect(() => {
    if (modoManual || !perfilId || !cacheKey) return undefined;

    const sinalLocal = lerSinalLocal(cacheKey);
    if (sinalLocal === "primeira-vez" || sinalLocal === "ja-visitado") {
      return undefined;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      aviso("Não foi possível verificar se este tutorial já foi exibido.", "erro");
      return undefined;
    }

    let cancelado = false;
    const verificarPrimeiraEntrada = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/perfis/${encodeURIComponent(perfilId)}/tutoriais/${encodeURIComponent(contexto)}/entrada`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error(
            await getApiError(
              response,
              "Não foi possível verificar se este tutorial já foi exibido.",
            ),
          );
        }

        const resultado = await response.json();
        if (typeof resultado?.primeiraVez !== "boolean") {
          throw new Error("Resposta inválida ao verificar o tutorial.");
        }

        salvarSinalLocal(cacheKey, resultado.primeiraVez);

        if (!cancelado && resultado.primeiraVez) abrir();
      } catch (error) {
        if (cancelado) return;
        console.error("Erro ao verificar a primeira entrada do tutorial:", error);
        aviso(
          error.message ||
            "Não foi possível verificar se este tutorial já foi exibido.",
          "erro",
        );
      }
    };

    verificarPrimeiraEntrada();
    return () => {
      cancelado = true;
    };
  }, [abrir, cacheKey, contexto, modoManual, perfilId]);

  useEffect(() => {
    if (!aberto) {
      fecharMenuDoTutorial();
      setFoco(null);
      setPosicaoBalao(null);
      return undefined;
    }

    const passo = passosAtuais[indice];
    if (!passo) return undefined;

    if (passo.abrirMenu) {
      const botaoMenu = document.querySelector('[data-tour="menu-perfil"]');
      if (botaoMenu?.getAttribute("aria-expanded") !== "true") {
        botaoMenu?.click();
        menuAbertoPeloTutorialRef.current = true;
      }
    } else {
      fecharMenuDoTutorial();
    }

    const alvo = document.querySelector(`[data-tour="${passo.alvo}"]`);
    if (!alvo) {
      setFoco(null);
      return undefined;
    }

    alvo.scrollIntoView?.({ behavior: "smooth", block: "center" });

    const atualizarFoco = () => {
      const retangulo = alvo.getBoundingClientRect();
      const margemFoco = 8;
      const novoFoco = {
        left: retangulo.left - margemFoco,
        top: retangulo.top - margemFoco,
        width: retangulo.width + margemFoco * 2,
        height: retangulo.height + margemFoco * 2,
      };
      setFoco(novoFoco);

      const balao = balaoRef.current;
      if (balao) {
        setPosicaoBalao(
          posicionarBalao(
            novoFoco,
            balao.getBoundingClientRect().width,
            balao.getBoundingClientRect().height,
          ),
        );
      }
    };

    const painel = alvo.closest("aside");
    const aoTerminarTransicao = (evento) => {
      if (evento.target === painel) atualizarFoco();
    };
    painel?.addEventListener("transitionend", aoTerminarTransicao);

    const frame = requestAnimationFrame(atualizarFoco);
    const timer = window.setTimeout(atualizarFoco, 250);
    window.addEventListener("resize", atualizarFoco);
    window.addEventListener("scroll", atualizarFoco, true);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      painel?.removeEventListener("transitionend", aoTerminarTransicao);
      window.removeEventListener("resize", atualizarFoco);
      window.removeEventListener("scroll", atualizarFoco, true);
    };
  }, [aberto, fecharMenuDoTutorial, indice, passosAtuais]);

  const concluir = () => {
    fecharMenuDoTutorial();
    setAberto(false);
  };

  const avancar = () => {
    if (indice === passosAtuais.length - 1) {
      concluir();
      return;
    }

    setIndice((atual) => atual + 1);
  };

  const passo = passosAtuais[indice];

  return (
    <>
      <button
        type="button"
        data-tour="tutorial"
        onClick={abrir}
        aria-label={modoManual ? "Iniciar tutorial" : "Abrir tutorial"}
        title={modoManual ? "Iniciar tutorial" : "Rever tutorial"}
        className={
          modoManual
            ? "fixed right-4 top-20 z-[70] flex h-12 w-12 items-center justify-center rounded-full bg-[#365FB3] text-white shadow-lg transition hover:bg-[#1F3F80] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#365FB3] sm:right-6"
            : "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-semibold text-[#004687] transition hover:bg-[#b3daff]/50"
        }
      >
        <FiHelpCircle size={modoManual ? 24 : 20} aria-hidden="true" />
        <span className={modoManual ? "sr-only" : ""}>Tutorial</span>
      </button>

      {aberto && passo && (
        createPortal(
          <>
          {foco && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed z-[80] rounded-2xl border-2 border-[#365FB3]"
              style={{
                left: foco.left,
                top: foco.top,
                width: foco.width,
                height: foco.height,
                boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.72)",
              }}
            />
          )}
          <section
            ref={balaoRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tutorial-titulo"
            style={{
              left: posicaoBalao?.left ?? 16,
              top: posicaoBalao?.top ?? 16,
            }}
            className="fixed z-[82] flex max-h-[min(calc(100dvh-2rem),32rem)] w-[min(calc(100vw-2rem),28rem)] flex-col rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="mb-3 flex shrink-0 items-start justify-between gap-4">
              <p className="text-sm font-semibold text-[#365FB3]">
                Passo {indice + 1} de {passosAtuais.length}
              </p>
              <button
                type="button"
                onClick={concluir}
                aria-label="Fechar tutorial"
                className="rounded-full px-2 text-xl leading-none text-[#617A98] hover:bg-[#F0F4F8]"
              >
                ×
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <h2
                id="tutorial-titulo"
                className="mb-2 text-xl font-bold text-[#1F3F80]"
              >
                {passo.titulo}
              </h2>
              <p className="text-sm leading-relaxed text-[#526B85]">
                {passo.descricao}
              </p>
            </div>

            <div className="mt-5 flex shrink-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={concluir}
                className="order-2 text-sm font-semibold text-[#617A98] hover:underline sm:order-1"
              >
                Pular tutorial
              </button>
              <div className="order-1 flex gap-2 sm:order-2">
                {indice > 0 && (
                  <button
                    type="button"
                    onClick={() => setIndice((atual) => atual - 1)}
                    className="flex-1 rounded-xl border border-[#A8BED6] px-4 py-2 text-sm font-semibold text-[#365FB3] sm:flex-none"
                  >
                    Anterior
                  </button>
                )}
                <button
                  type="button"
                  onClick={avancar}
                  className="flex-1 rounded-xl bg-[#365FB3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1F3F80] sm:flex-none"
                >
                  {indice === passosAtuais.length - 1
                    ? "Concluir"
                    : "Próximo"}
                </button>
              </div>
            </div>
          </section>
          </>,
          document.body,
        )
      )}
    </>
  );
}
