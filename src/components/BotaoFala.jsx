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

export default function BotaoFala({
  botao,
  onClick,
  perfilId,
  categoriaId,
  modoEdicao = false,
  reproduzindo = false,
  carregandoAudio = false,
  audioOcupado = false,
  dataTour,
  dataTourFavorito,
}) {
  const [favoritado, setFavoritado] = useState(() =>
    ehFavorito(perfilId, botao.id),
  );

  // Mantém o coração certo se o favorito mudar em outro lugar da tela
  useEffect(() => {
    const atualizar = () => setFavoritado(ehFavorito(perfilId, botao.id));
    atualizar();
    return ouvirFavoritos(atualizar);
  }, [perfilId, botao.id]);

  const toggleFavorito = (e) => {
    e.stopPropagation();
    setFavoritado(alternarFavorito(perfilId, botao, categoriaId));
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
        className={`relative aspect-square w-full overflow-hidden rounded-xl border-2 bg-white text-left shadow-lg transition-all duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
          reproduzindo
            ? "border-[#365FB3] ring-2 ring-[#365FB3]/30"
            : "border-transparent group-hover:border-blue-500"
        } ${
          audioOcupado && !reproduzindo
            ? "cursor-not-allowed opacity-60"
            : "hover:scale-105 hover:shadow-xl"
        }`}
      >
        <img
          src={botao.urlImagem}
          alt={botao.nome}
          className="h-full w-full object-contain p-4 sm:p-5"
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
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#1F3F80]/75 px-2 text-center font-semibold text-white"
          >
            {carregandoAudio ? (
              <span
                aria-hidden="true"
                className="h-8 w-8 animate-spin rounded-full border-4 border-white/40 border-t-white"
              />
            ) : (
              <FiVolume2
                aria-hidden="true"
                className="h-8 w-8 animate-pulse"
              />
            )}
            {carregandoAudio ? "Carregando áudio..." : "Tocando áudio"}
          </span>
        )}
      </button>

      <div className="mt-3 flex items-center justify-between w-full">
        <h3 className="font-medium text-sm text-blue-900 truncate">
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
            className="ml-2 p-1 text-pink-500 text-lg transition-transform hover:scale-110"
          >
            {favoritado ? <FaHeart /> : <FaRegHeart />}
          </button>
        )}
      </div>
    </div>
  );
}
