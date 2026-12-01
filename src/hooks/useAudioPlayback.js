import { useCallback, useEffect, useRef, useState } from "react";
import { aviso } from "../components/Aviso";

export function useAudioPlayback(botoes) {
  const audiosRef = useRef(new Map());
  const reproducaoRef = useRef(null);
  const [reproduzindoId, setReproduzindoId] = useState(null);
  const [carregandoId, setCarregandoId] = useState(null);

  const finalizarReproducao = useCallback((reproducao, atualizarEstado = true) => {
    if (reproducaoRef.current !== reproducao) return false;

    reproducaoRef.current = null;
    reproducao.audio.removeEventListener("ended", reproducao.aoFinalizar);
    reproducao.audio.removeEventListener("error", reproducao.aoErro);
    reproducao.audio.removeEventListener("waiting", reproducao.aoAguardar);
    reproducao.audio.removeEventListener("playing", reproducao.aoReproduzir);

    if (atualizarEstado) {
      setReproduzindoId(null);
      setCarregandoId(null);
    }

    return true;
  }, []);

  const prepararAudio = useCallback((botao) => {
    if (!botao.urlAudio) return null;

    const existente = audiosRef.current.get(botao.id);
    if (existente?.url === botao.urlAudio) return existente.audio;

    if (existente) {
      if (reproducaoRef.current?.audio === existente.audio) {
        finalizarReproducao(reproducaoRef.current);
      }

      existente.audio.pause();
      existente.audio.removeAttribute("src");
      existente.audio.load();
    }

    const audio = new Audio(botao.urlAudio);
    audio.preload = "auto";
    audiosRef.current.set(botao.id, { url: botao.urlAudio, audio });
    audio.load();
    return audio;
  }, [finalizarReproducao]);

  useEffect(() => {
    const idsAtuais = new Set();

    botoes.forEach((botao) => {
      if (!botao.urlAudio) return;
      idsAtuais.add(botao.id);
      prepararAudio(botao);
    });

    for (const [id, registro] of audiosRef.current) {
      if (idsAtuais.has(id)) continue;

      if (reproducaoRef.current?.id === id) {
        finalizarReproducao(reproducaoRef.current);
      }

      registro.audio.pause();
      registro.audio.removeAttribute("src");
      registro.audio.load();
      audiosRef.current.delete(id);
    }
  }, [botoes, finalizarReproducao, prepararAudio]);

  useEffect(() => () => {
    if (reproducaoRef.current) {
      finalizarReproducao(reproducaoRef.current, false);
    }

    for (const { audio } of audiosRef.current.values()) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }

    audiosRef.current.clear();
  }, [finalizarReproducao]);

  const tocar = useCallback(async (botao) => {
    if (!botao.urlAudio || reproducaoRef.current) return;

    const audio = prepararAudio(botao);
    if (!audio) return;

    const reproducao = { id: botao.id, audio };
    const finalizar = () => finalizarReproducao(reproducao);
    const reportarErro = (erro) => {
      if (!finalizar()) return;

      console.error("Erro ao reproduzir áudio:", erro);
      if (erro?.name !== "AbortError") {
        aviso("Não foi possível reproduzir o áudio.", "erro");
      }
    };

    reproducao.aoFinalizar = finalizar;
    reproducao.aoErro = () =>
      reportarErro(audio.error || new Error("Falha ao carregar o áudio."));
    reproducao.aoAguardar = () => {
      if (reproducaoRef.current === reproducao) {
        setCarregandoId(botao.id);
      }
    };
    reproducao.aoReproduzir = () => {
      if (reproducaoRef.current === reproducao) {
        setCarregandoId(null);
      }
    };

    reproducaoRef.current = reproducao;
    setReproduzindoId(botao.id);
    setCarregandoId(botao.id);
    audio.addEventListener("ended", reproducao.aoFinalizar);
    audio.addEventListener("error", reproducao.aoErro);
    audio.addEventListener("waiting", reproducao.aoAguardar);
    audio.addEventListener("playing", reproducao.aoReproduzir);

    try {
      if (audio.currentTime > 0) audio.currentTime = 0;
      await audio.play();
      if (reproducaoRef.current === reproducao) {
        setCarregandoId(null);
      }
    } catch (erro) {
      reportarErro(erro);
    }
  }, [finalizarReproducao, prepararAudio]);

  return {
    tocar,
    reproduzindoId,
    carregandoId,
    audioOcupado: reproduzindoId !== null,
  };
}
