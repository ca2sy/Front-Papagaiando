import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiEyeOff } from "react-icons/fi";
import HeaderPerfil from "../../components/HeaderPerfil.jsx";
import CreditoArasaac from "../../components/CreditoArasaac";
import SenhaModal from "../../components/SenhaModal.jsx";
import BotaoFala from "../../components/BotaoFala.jsx";
import { API_BASE_URL, getApiError } from "../../services/api";
import { aviso } from "../../components/Aviso";
import TituloSecao from "../../components/TituloSecao";
import { lerCache, salvarCache } from "../../services/cache";
import TelaCarregando from "../../components/Carregando";
import ConfirmModal from "../../components/ConfirmModal";
import { confirmar } from "../../components/confirmar";
import { useModoEdicao } from "../../services/navegacao";
import { useAudioPlayback } from "../../hooks/useAudioPlayback";
import TutorialGuiado from "../../components/TutorialGuiado";
import BotaoVoltar from "../../components/BotaoVoltar";
import {
  carregarFavoritos,
  lerFavoritos,
  ouvirFavoritos,
  sincronizarFavoritosDasCategorias,
} from "../../services/favoritos";
import {
  BarraEdicao,
  SeloEditar,
  AcaoExcluir,
  AcaoRestaurar,
  AcaoOcultar,
} from "../../components/ModoEdicao";

const PASSOS_TUTORIAL = [
  {
    alvo: "favoritos",
    titulo: "Botões favoritos",
    descricao:
      "Os botões marcados com o coração aparecem aqui para acesso rápido. Toque em um deles para reproduzir o áudio.",
  },
  {
    alvo: "categorias",
    titulo: "Categorias",
    descricao:
      "As categorias organizam os assuntos de comunicação. Abra uma categoria para ver os botões disponíveis.",
  },
  {
    alvo: "primeira-categoria",
    titulo: "Abrir uma categoria",
    descricao:
      "Toque em uma categoria para abrir os botões dela. Para ouvir uma mensagem, basta tocar uma vez no botão; o áudio começa automaticamente.",
  },
  {
    alvo: "menu-criar-categoria",
    abrirMenu: true,
    titulo: "Criar categoria pelo menu",
    descricao:
      "O menu abriu para mostrar as ações do perfil. Escolha Criar categoria para organizar os botões por assunto.",
  },
  {
    alvo: "menu-criar-botao",
    abrirMenu: true,
    titulo: "Criar botão também por aqui",
    descricao:
      "Você não precisa abrir uma categoria primeiro: escolha Criar botão neste menu e selecione a categoria no formulário.",
  },
  {
    alvo: "menu-modo-edicao",
    abrirMenu: true,
    titulo: "Editar categorias",
    descricao:
      "Esta opção ativa o modo de edição. Depois, toque em uma categoria para alterar nome e imagem ou use as ações de excluir/restaurar.",
  },
  {
    alvo: "menu-editar-perfil",
    abrirMenu: true,
    titulo: "Editar perfil",
    descricao:
      "Altere o nome ou a imagem do perfil. A tela de edição mostra uma prévia e tem opções para salvar ou cancelar.",
  },
  {
    alvo: "menu-sair",
    abrirMenu: true,
    titulo: "Trocar de perfil",
    descricao:
      "Volta à lista de perfis para escolher outra pessoa. A opção Sair da conta fica no rodapé do menu.",
  },
];

export default function CategoriasPage() {
  const { perfilId } = useParams();
  const chaveCategorias = `categorias:${perfilId}`;
  const chavePerfil = `perfil:${perfilId}`;

  // Mostra na hora o que já estava salvo e atualiza em segundo plano
  const [categorias, setCategorias] = useState(
    () => lerCache(chaveCategorias) || [],
  );
  const [favoritos, setFavoritos] = useState(() => lerFavoritos(perfilId));
  const [favoritosCarregando, setFavoritosCarregando] = useState(true);
  const audioPlayback = useAudioPlayback(favoritos);
  const [loading, setLoading] = useState(() => !lerCache(chaveCategorias));
  const [perfil, setPerfil] = useState(() => lerCache(chavePerfil));
  const [showSenhaModal, setShowSenhaModal] = useState(false);
  const [acaoSelecionada, setAcaoSelecionada] = useState(null);
  const [categoriaParaExcluir, setCategoriaParaExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState("");
  const [pagina, setPagina] = useState(1);
  const [totalOcultas, setTotalOcultas] = useState(0);
  const carrosselRef = useRef(null);
  const categoriasPorPagina = 8;

  const moverCarrossel = (direcao) => {
    if (!carrosselRef.current) return;

    carrosselRef.current.scrollBy({
      left: carrosselRef.current.clientWidth * direcao,
      behavior: "smooth",
    });
  };

  const totalPaginas = Math.max(
    1,
    Math.ceil(categorias.length / categoriasPorPagina),
  );

  const paginaAtual = Math.min(pagina, totalPaginas);

  const categoriasVisiveis = categorias.slice(
    (paginaAtual - 1) * categoriasPorPagina,
    paginaAtual * categoriasPorPagina,
  );

  const navigate = useNavigate();
  const [editando, setEditando] = useModoEdicao();

  const carregarCategorias = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token || !perfilId) {
      setLoading(false);
      navigate(!token ? "/" : "/meus-perfis", { replace: true });
      return;
    }

    const headers = { Authorization: "Bearer " + token };

    try {
      // Perfil e categorias são buscados ao mesmo tempo
      const [perfilResponse, categoriasResponse, ocultasResponse] =
        await Promise.all([
          fetch(`${API_BASE_URL}/perfis/${perfilId}`, { headers }),
          fetch(`${API_BASE_URL}/categorias/perfil/${perfilId}`, { headers }),
          fetch(
            `${API_BASE_URL}/categorias/perfil/${perfilId}/ocultas`,
            { headers },
          ),
        ]);

      if (ocultasResponse.ok) {
        setTotalOcultas((await ocultasResponse.json()).length);
      }

      if (perfilResponse.ok) {
        const perfilData = await perfilResponse.json();
        setPerfil(perfilData);
        salvarCache(chavePerfil, perfilData);
      }

      if (categoriasResponse.ok) {
        const data = await categoriasResponse.json();

        const categoriasComFlag = data.map((c) => ({
          ...c,
          isPadrao: c.padrao,
        }));

        setCategorias(categoriasComFlag);
        sincronizarFavoritosDasCategorias(perfilId, categoriasComFlag);
      } else {
        const mensagem = await getApiError(
          categoriasResponse,
          "Não foi possível carregar as categorias.",
        );

        console.error("Erro ao buscar categorias:", mensagem);

        if (categoriasResponse.status === 401) {
          navigate("/", { replace: true });
        } else {
          aviso(mensagem, "erro");
        }
      }
    } catch (error) {
      // Sem conexão: continua mostrando o que estava no cache
      console.error("Erro ao carregar categorias:", error);
    } finally {
      setLoading(false);
    }
  }, [perfilId, navigate, chavePerfil]);

  // Mantém o cache igual ao que está na tela (inclui excluir/restaurar)
  useEffect(() => {
    if (!loading) salvarCache(chaveCategorias, categorias);
  }, [categorias, loading, chaveCategorias]);

  useEffect(() => {
    carregarCategorias();
  }, [carregarCategorias]);

  useEffect(() => {
    const atualizarFavoritos = () => setFavoritos(lerFavoritos(perfilId));
    atualizarFavoritos();
    return ouvirFavoritos(atualizarFavoritos);
  }, [perfilId]);

  useEffect(() => {
    let ativo = true;
    setFavoritosCarregando(true);

    if (!perfilId || !localStorage.getItem("token")) {
      setFavoritosCarregando(false);
      return () => {
        ativo = false;
      };
    }

    carregarFavoritos(perfilId, (error) => {
      if (!ativo) return;
      aviso(
        error.message || "Não foi possível sincronizar os favoritos.",
        "erro",
      );
    })
      .then((dados) => {
        if (ativo) setFavoritos(dados);
      })
      .catch((error) => {
        if (!ativo) return;
        console.error("Erro ao carregar favoritos:", error);
        aviso(
          error.message || "Não foi possível carregar os favoritos.",
          "erro",
        );
      })
      .finally(() => {
        if (ativo) setFavoritosCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [perfilId]);

  const handleMenuClick = (acao) => {
    setAcaoSelecionada(acao);
    setShowSenhaModal(true);
  };

  const handleSenhaConfirmada = () => {
    setShowSenhaModal(false);

    switch (acaoSelecionada) {
      case "modo-edicao":
        setEditando(true);
        break;

      case "editar-perfil":
        navigate(`/editar-perfil/${perfilId}`);
        break;

      case "criar-botao":
        navigate(`/criar-botao/${perfilId}`);
        break;

      case "criar-categoria":
        navigate(`/criar-categoria/${perfilId}`);
        break;

      case "sair":
        navigate("/meus-perfis");
        break;

      default:
        break;
    }
  };

  const restaurarCategoria = async (categoria) => {
    const ok = await confirmar({
      titulo: "Restaurar categoria?",
      mensagem: (
        <>
          A categoria <strong>{categoria.nome}</strong> vai voltar a ser como
          era originalmente. As alterações feitas nela serão perdidas.
        </>
      ),
      textoConfirmar: "Restaurar",
    });
    if (!ok) return;

    const token = localStorage.getItem("token");
    if (!token) return navigate("/", { replace: true });

    try {
      const response = await fetch(
        `${API_BASE_URL}/categorias/${categoria.id}/restaurar?perfilId=${encodeURIComponent(perfilId)}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      const restaurada = await response.json();

      setCategorias((anteriores) =>
        anteriores.map((item) =>
          item.id === categoria.id ? restaurada : item,
        ),
      );
    } catch (error) {
      aviso(error.message || "Erro ao restaurar categoria.", "erro");
    }
  };

  const ocultarCategoria = async (categoria) => {
    const ok = await confirmar({
      titulo: "Ocultar categoria?",
      mensagem: (
        <>
          A categoria <strong>{categoria.nome}</strong> deixará de aparecer
          neste perfil. Ela não é apagada e pode ser mostrada novamente a
          qualquer momento em "Itens ocultos".
        </>
      ),
      textoConfirmar: "Ocultar",
    });
    if (!ok) return;

    const token = localStorage.getItem("token");
    if (!token) return navigate("/", { replace: true });

    try {
      const response = await fetch(
        `${API_BASE_URL}/categorias/${categoria.id}/ocultar?perfilId=${encodeURIComponent(perfilId)}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      setCategorias((anteriores) => {
        const restantes = anteriores.filter(
          (item) => item.id !== categoria.id,
        );
        sincronizarFavoritosDasCategorias(perfilId, restantes);
        return restantes;
      });
      setTotalOcultas((anterior) => anterior + 1);
    } catch (error) {
      aviso(error.message || "Erro ao ocultar categoria.", "erro");
    }
  };

  const handleCategoriaClick = (categoria) => {
    if (editando) {
      navigate(`/perfil/${perfilId}/categoria/${categoria.id}/editar`);
    } else {
      navigate(`/perfil/${perfilId}/categoria/${categoria.id}`);
    }
  };

  const excluirCategoria = async () => {
    if (!categoriaParaExcluir || excluindo) return;

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    setExcluindo(true);
    setErroExclusao("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/categorias/${categoriaParaExcluir.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        const mensagem = await getApiError(
          response,
          "Não foi possível excluir a categoria.",
        );

        throw new Error(mensagem);
      }

      setCategorias((anteriores) => {
        const restantes = anteriores.filter(
          (categoria) => categoria.id !== categoriaParaExcluir.id,
        );
        sincronizarFavoritosDasCategorias(perfilId, restantes);
        return restantes;
      });

      setCategoriaParaExcluir(null);
    } catch (error) {
      setErroExclusao(error.message);
    } finally {
      setExcluindo(false);
    }
  };

  if (loading) {
    return <TelaCarregando texto="Carregando categorias..." tipo="categorias" />;
  }

  return (
    <div className="min-h-screen bg-[#F8F5F3]">
      <HeaderPerfil
        perfil={perfil}
        onMenuClick={handleMenuClick}
        itemEdicao="Editar categorias"
        tutorial={
          <TutorialGuiado
            perfilId={perfilId}
            contexto="categorias"
            passos={PASSOS_TUTORIAL}
          />
        }
      />

      <main className="mx-auto w-full px-3 pb-16 pt-8 font-['Poppins'] sm:px-8 sm:pt-10">
        <BotaoVoltar
          texto="Trocar perfil"
          onClick={() => navigate("/meus-perfis")}
          className="mb-5"
        />

        <h1 className="mb-7 text-3xl font-bold text-[#1F3F80] sm:text-4xl">
          Comunicação
        </h1>

        {editando && (
          <div className="mb-6 flex flex-col gap-3">
            <BarraEdicao
              texto="Toque na categoria que deseja editar."
              onConcluir={() => setEditando(false)}
            />
            <button
              type="button"
              onClick={() => navigate(`/perfil/${perfilId}/categorias/ocultas`)}
              className="inline-flex items-center gap-2 self-start rounded-xl border-2 border-[#365FB3] bg-white px-5 py-3 text-sm font-semibold text-[#365FB3] transition hover:bg-[#365FB3] hover:text-white"
            >
              <FiEyeOff size={18} aria-hidden="true" />
              Categorias ocultas
              {totalOcultas > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#1F3F80] px-1.5 text-xs font-bold text-white">
                  {totalOcultas}
                </span>
              )}
            </button>
          </div>
        )}

        {!editando && favoritos.length > 0 && (
          <section
            aria-labelledby="titulo-favoritos"
            data-tour="favoritos"
            className="mb-10 rounded-3xl bg-[#CFE5F5] p-4 sm:p-5"
          >
            <h2
              id="titulo-favoritos"
              className="mb-4 text-xl font-bold text-[#1F3F80]"
            >
              Botões favoritos
            </h2>

            <div             className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => moverCarrossel(-1)}
                aria-label="Ver favoritos anteriores"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-semibold text-[#365FB3] shadow-sm transition hover:bg-[#EAF1FF]"
              >
                ‹
              </button>

              <div
                ref={carrosselRef}
                className="flex min-w-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth"
                style={{ scrollbarWidth: "none" }}
              >
                {favoritos.map((botao) => (
                  <div
                    key={botao.id}
                    className="min-w-0 shrink-0 basis-[calc((100%-0.75rem)/2)] snap-start sm:basis-[calc((100%-1.5rem)/3)] lg:basis-[calc((100%-3rem)/5)] 2xl:basis-[calc((100%-3.75rem)/6)]"
                  >
                    <BotaoFala
                      botao={botao}
                      perfilId={perfilId}
                      onClick={audioPlayback.tocar}
                      reproduzindo={audioPlayback.reproduzindoId === botao.id}
                      carregandoAudio={audioPlayback.carregandoId === botao.id}
                      audioOcupado={audioPlayback.audioOcupado}
                      favoritosCarregando={favoritosCarregando}
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => moverCarrossel(1)}
                aria-label="Ver próximos favoritos"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-2xl font-semibold text-[#365FB3] shadow-sm transition hover:bg-[#EAF1FF]"
              >
                ›
              </button>
            </div>
          </section>
        )}

        <section aria-labelledby="titulo-categorias">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2
              id="titulo-categorias"
              data-tour="categorias"
              className="text-2xl font-bold text-[#1F3F80]"
            >
              Categorias
            </h2>

            {totalPaginas > 1 && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-[#1F3F80]">
                  Página {paginaAtual} de {totalPaginas}
                </span>

                <button
                  type="button"
                  disabled={paginaAtual === 1}
                  onClick={() => setPagina(paginaAtual - 1)}
                  className="rounded-xl border border-[#365FB3]/40 bg-white px-4 py-2 text-sm font-semibold text-[#365FB3] disabled:opacity-40"
                >
                  Anterior
                </button>

                <button
                  type="button"
                  disabled={paginaAtual === totalPaginas}
                  onClick={() => setPagina(paginaAtual + 1)}
                  className="rounded-xl bg-[#365FB3] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
                >
                  Próxima ›
                </button>
              </div>
            )}
          </div>

          {categorias.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-7">
              {categoriasVisiveis.map((categoria, index) => (
                <div key={categoria.id} className="relative">
                  <CategoriaCard
                    categoria={categoria}
                    onClick={handleCategoriaClick}
                    editando={editando}
                    dataTour={index === 0 ? "primeira-categoria" : undefined}
                  />

                  {editando && categoria.padrao && categoria.personalizado && (
                    <AcaoRestaurar
                      nome={categoria.nome}
                      onClick={() => restaurarCategoria(categoria)}
                    />
                  )}

                  {editando && !categoria.padrao && (
                    <AcaoExcluir
                      nome={categoria.nome}
                      onClick={() => {
                        setErroExclusao("");
                        setCategoriaParaExcluir(categoria);
                      }}
                    />
                  )}

                  {editando && categoria.padrao && (
                    <AcaoOcultar
                      nome={categoria.nome}
                      onClick={() => ocultarCategoria(categoria)}
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="py-12 text-center text-[#1F3F80]">
              Nenhuma categoria encontrada.
            </p>
          )}
        </section>
      </main>

      <ConfirmModal
        aberto={!!categoriaParaExcluir}
        titulo="Excluir categoria?"
        mensagem={
          <>
            A categoria <strong>{categoriaParaExcluir?.nome}</strong> será
            apagada para sempre. Essa ação não pode ser desfeita.
          </>
        }
        textoConfirmar={excluindo ? "Excluindo..." : "Sim, excluir"}
        perigo
        carregando={excluindo}
        erro={erroExclusao}
        onConfirmar={excluirCategoria}
        onCancelar={() => {
          setCategoriaParaExcluir(null);
          setErroExclusao("");
        }}
      />

      {/* Depois do ConfirmModal para ficar por cima dele */}
      <SenhaModal
        isOpen={showSenhaModal}
        onClose={() => setShowSenhaModal(false)}
        onConfirm={handleSenhaConfirmada}
        titulo="Área do responsável"
        mensagem="Para continuar, digite a senha da sua conta."
      />
    </div>
  );
}

function CategoriaCard({ categoria, onClick, editando, dataTour }) {
  return (
    <button
      type="button"
      onClick={() => onClick(categoria)}
      data-tour={dataTour}
      aria-label={
        editando ? `Editar categoria ${categoria.nome}` : categoria.nome
      }
      className="group flex w-full flex-col items-center gap-3 text-center"
    >
      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-[#365FB3]/25 bg-white p-3 transition hover:border-[#365FB3] hover:shadow-md sm:aspect-[5/3] sm:p-4">
        <img
          src={categoria.urlImagem}
          alt=""
          className="h-full w-full object-contain"
        />

        {categoria.padrao && <CreditoArasaac />}
        {editando && <SeloEditar />}
      </div>

      <span className="text-base font-semibold text-[#1F3F80]">
        {categoria.nome}
      </span>
    </button>
  );
}
