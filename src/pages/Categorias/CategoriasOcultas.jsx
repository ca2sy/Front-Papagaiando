import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API_BASE_URL, getApiError } from "../../services/api";
import { aviso } from "../../components/Aviso";
import TelaCarregando, { Spinner } from "../../components/Carregando";
import BotaoVoltar from "../../components/BotaoVoltar";
import papagaiandoImg from "../../assets/papagaiando.jpg";
import { FiEye } from "react-icons/fi";
import { invalidarCacheFavoritos } from "../../services/favoritos";

export default function CategoriasOcultas() {
  const { perfilId } = useParams();
  const navigate = useNavigate();

  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exibindoId, setExibindoId] = useState(null);

  const voltar = () => navigate(`/perfil/${perfilId}/categorias`);

  const carregar = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/categorias/perfil/${perfilId}/ocultas`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (!response.ok) {
        throw new Error(
          await getApiError(
            response,
            "Não foi possível carregar as categorias ocultas.",
          ),
        );
      }

      setCategorias(await response.json());
    } catch (error) {
      aviso(error.message, "erro");
    } finally {
      setLoading(false);
    }
  }, [perfilId, navigate]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const exibirCategoria = async (categoria) => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/", { replace: true });

    setExibindoId(categoria.id);

    try {
      const response = await fetch(
        `${API_BASE_URL}/categorias/${categoria.id}/exibir?perfilId=${encodeURIComponent(perfilId)}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        throw new Error(
          await getApiError(response, "Não foi possível mostrar a categoria."),
        );
      }

      invalidarCacheFavoritos(perfilId);
      setCategorias((anteriores) =>
        anteriores.filter((item) => item.id !== categoria.id),
      );
    } catch (error) {
      aviso(error.message, "erro");
    } finally {
      setExibindoId(null);
    }
  };

  if (loading) {
    return (
      <TelaCarregando
        texto="Carregando categorias ocultas..."
        tipo="categorias"
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5F3]">
      <header className="bg-[#365FB3] text-white">
        <div className="mx-auto flex items-center gap-3 px-5 py-3 sm:px-8">
          <img
            src={papagaiandoImg}
            alt=""
            className="h-11 w-11 rounded-xl object-cover"
          />
          <span className="text-xl font-bold">Papagaiando</span>
        </div>
      </header>

      <main className="mx-auto w-full px-5 pb-12 pt-8 sm:px-8 sm:pt-10">
        <BotaoVoltar texto="Categorias" onClick={voltar} className="mb-5" />

        <h1 className="mb-2 text-3xl font-bold text-[#1F3F80] sm:text-4xl">
          Categorias ocultas
        </h1>

        <p className="mb-8 text-base text-[#617A98]">
          Essas categorias padrão foram removidas apenas deste perfil. Toque
          em "Mostrar" para que voltem a aparecer.
        </p>

        {categorias.length > 0 ? (
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
            {categorias.map((categoria) => (
              <li
                key={categoria.id}
                className="flex flex-col items-center gap-3 text-center"
              >
                <div className="flex aspect-[5/3] w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-[#365FB3]/25 bg-white p-4 opacity-60">
                  <img
                    src={categoria.urlImagem}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </div>

                <span className="text-sm font-semibold text-[#1F3F80] sm:text-base">
                  {categoria.nome}
                </span>

                <button
                  type="button"
                  onClick={() => exibirCategoria(categoria)}
                  disabled={exibindoId === categoria.id}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#365FB3] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1F3F80] disabled:opacity-60"
                >
                  {exibindoId === categoria.id ? (
                    <Spinner tamanho={16} />
                  ) : (
                    <FiEye size={16} aria-hidden="true" />
                  )}
                  Mostrar
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-12 text-center text-[#1F3F80]">
            Nenhuma categoria oculta neste perfil.
          </p>
        )}
      </main>
    </div>
  );
}
