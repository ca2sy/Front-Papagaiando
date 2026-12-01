import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useAudioPlayback } from "./useAudioPlayback";

class FakeAudio extends EventTarget {
  static instancias = [];

  constructor(url) {
    super();
    this.src = url;
    this.currentTime = 0;
    this.load = vi.fn();
    this.pause = vi.fn();
    this.removeAttribute = vi.fn();
    this.play = vi.fn(() => Promise.resolve());
    FakeAudio.instancias.push(this);
  }
}

describe("useAudioPlayback", () => {
  afterEach(() => {
    FakeAudio.instancias = [];
    vi.unstubAllGlobals();
  });

  it("pré-carrega os áudios dos botões", () => {
    vi.stubGlobal("Audio", FakeAudio);
    const botao = { id: 1, urlAudio: "https://exemplo.test/audio.mp3" };

    renderHook(() => useAudioPlayback([botao]));

    expect(FakeAudio.instancias).toHaveLength(1);
    expect(FakeAudio.instancias[0].preload).toBe("auto");
    expect(FakeAudio.instancias[0].load).toHaveBeenCalledOnce();
  });

  it("ignora toques repetidos durante a reprodução e libera ao terminar", async () => {
    vi.stubGlobal("Audio", FakeAudio);
    const botao = { id: 1, urlAudio: "https://exemplo.test/audio.mp3" };
    const { result } = renderHook(() => useAudioPlayback([botao]));
    const audio = FakeAudio.instancias[0];

    await act(async () => {
      const primeiraReproducao = result.current.tocar(botao);
      result.current.tocar(botao);
      await primeiraReproducao;
    });

    expect(audio.play).toHaveBeenCalledOnce();
    expect(result.current.reproduzindoId).toBe(botao.id);

    act(() => {
      audio.dispatchEvent(new Event("ended"));
    });

    expect(result.current.reproduzindoId).toBeNull();

    await act(async () => {
      await result.current.tocar(botao);
    });

    expect(audio.play).toHaveBeenCalledTimes(2);
  });
});
