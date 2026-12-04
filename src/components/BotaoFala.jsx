import { useEffect, useState } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { SeloEditar } from "./ModoEdicao";
import CreditoArasaac from "./CreditoArasaac";
import {
  alternarFavorito,
  ehFavorito,
  ouvirFavoritos,
} from "../services/favoritos";
import { FiVolume2 } from "react-icons/fi";
import { aviso } from "./Aviso";

export default function BotaoFala({
  botao,
  onClick,
  perfilId,
  categoriaId,
  modoEdicao = false,
  reproduzindo = false,
  carregandoAudio = false,
  audioOcupado = false,
  favoritosCarregando = false,
  dataTour,
  dataTourFavorito,
}) {
  const [favoritado, setFavoritado] = useState(() =>
    ehFavorito(perfilId, botao.id),
  );
  const [salvandoFavorito, setSalvandoFavorito] = useState(false);

  // Mantém o coração certo se o favorito mudar em outro lugar da tela
  useEffect(() => {
    const atualizar = () => setFavoritado(ehFavorito(perfilId, botao.id));
    atualizar();
    return ouvirFavoritos(atualizar);
  }, [perfilId, botao.id]);

  const toggleFavorito = async (e) => {
    e.stopPropagation();
    if (salvandoFavorito || favoritosCarregando) return;

    setSalvandoFavorito(true);
    try {
      const ficouFavoritado = await alternarFavorito(
        perfilId,
        botao,
        categoriaId,
      );
      setFavoritado(ficouFavoritado);
    } catch (error) {
      console.error("Erro ao atualizar favorito:", error);
      aviso(error.message || "Não foi possível atualizar o favorito.", "erro");
    } finally {
      setSalvandoFavorito(false);
    }
  };

  return (
    <div className="group flex flex-col items-center">
      <button
        type="button"
        onClick={() => onClick(botao)}
        disabled={audioOcupado}
        data-tour={dataTour}
        aria-label={
          modoEdicao
            ? `Editar botão ${botao.nome}`
            : botao.urlAudio
              ? `Reproduzir áudio de ${botao.nome}`
              : `Botão ${botao.nome}, sem áudio`
        }
        aria-busy={carregandoAudio}
        className={`relative aspect-square w-full overflow-hidden rounded-xl border-2 bg-white text-left shadow-md transition-colors duration-200 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#365FB3] ${
          reproduzindo
            ? "border-[#365FB3]"
            : "border-transparent [@media(hover:hover)]:hover:border-blue-500"
        } ${
          audioOcupado && !reproduzindo
            ? "cursor-not-allowed opacity-60"
            : "active:scale-[0.99] [@media(hover:hover)]:hover:shadow-lg"
        }`}
      >
        <img
          src={botao.urlImagem}
          alt={botao.nome}
          className="h-full w-full object-contain p-3 sm:p-5"
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/200?text=📻";
          }}
        />
        {botao.padrao && <CreditoArasaac />}
        {modoEdicao && <SeloEditar />}
        {(carregandoAudio || reproduzindo) && (
          <span
            role="status"
            aria-live="polite"
            className="absolute inset-0 flex items-center justify-center bg-[#1F3F80]/75 px-2 text-center font-semibold text-white"
          >
            {carregandoAudio ? (
              <span
                aria-hidden="true"
                className="h-8 w-8 animate-spin rounded-full border-4 border-white/40 border-t-white"
              />
            ) : (
              <FiVolume2
                aria-hidden="true"
                className="h-10 w-10 animate-pulse"
              />
            )}
            <span className="sr-only">
              {carregandoAudio ? "Carregando áudio..." : "Tocando áudio"}
            </span>
          </span>
        )}
      </button>

      <div className="mt-3 flex items-center justify-between w-full">
        <h3 className="min-w-0 truncate font-medium text-base text-blue-900 sm:text-sm">
          {botao.nome}
        </h3>

        {!modoEdicao && (
          <button
            type="button"
            onClick={toggleFavorito}
            data-tour={dataTourFavorito}
            aria-label={
              favoritado
                ? `Tirar ${botao.nome} dos favoritos`
                : `Favoritar ${botao.nome}`
            }
            aria-pressed={favoritado}
            aria-busy={salvandoFavorito || favoritosCarregando}
            disabled={salvandoFavorito || favoritosCarregando}
            className="ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-pink-500 text-lg transition-transform hover:scale-110"
          >
            {favoritado ? <FaHeart /> : <FaRegHeart />}
          </button>
        )}
      </div>
    </div>
  );
}
