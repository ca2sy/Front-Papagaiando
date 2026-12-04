import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { waitFor } from "@testing-library/react";
import {
  alternarFavorito,
  carregarFavoritos,
  invalidarCacheFavoritos,
  lerFavoritos,
} from "./favoritos";
import { API_BASE_URL } from "./api";

const botao = {
  id: "botao-1",
  nome: "Água",
  urlImagem: "https://exemplo.test/agua.png",
  urlAudio: "https://exemplo.test/agua.mp3",
  categoriaId: "categoria-1",
};

function resposta(dados, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => dados,
  };
}

describe("favoritos", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "sessao-valida");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("usa o cache local sem consultar novamente depois da sincronização", async () => {
    const fetchApi = vi.fn().mockResolvedValue(resposta([botao]));
    vi.stubGlobal("fetch", fetchApi);

    expect(await carregarFavoritos("perfil-1")).toEqual([botao]);
    expect(fetchApi).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("favoritos:perfil-1")).toBe(
      JSON.stringify([botao]),
    );

    expect(await carregarFavoritos("perfil-1")).toEqual([botao]);
    expect(fetchApi).toHaveBeenCalledTimes(1);
  });

  it("consulta o backend novamente depois que um item oculto é restaurado", async () => {
    localStorage.setItem("favoritos:perfil-1", JSON.stringify([]));
    localStorage.setItem("favoritos:migrados:perfil-1", "sim");
    const fetchApi = vi.fn().mockResolvedValue(resposta([botao]));
    vi.stubGlobal("fetch", fetchApi);

    invalidarCacheFavoritos("perfil-1");

    expect(await carregarFavoritos("perfil-1")).toEqual([]);
    await waitFor(() => expect(lerFavoritos("perfil-1")).toEqual([botao]));
    expect(fetchApi).toHaveBeenCalledTimes(1);
  });

  it("migra favoritos antigos locais para o backend na primeira sincronização", async () => {
    localStorage.setItem("favoritos:perfil-1", JSON.stringify([botao]));
    let concluirConsulta;
    const fetchApi = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            concluirConsulta = resolve;
          }),
      )
      .mockResolvedValueOnce(resposta(undefined, 204))
      .mockResolvedValueOnce(resposta([botao]));
    vi.stubGlobal("fetch", fetchApi);

    expect(await carregarFavoritos("perfil-1")).toEqual([botao]);
    await waitFor(() => expect(concluirConsulta).toBeTypeOf("function"));
    concluirConsulta(resposta([]));
    await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(3));
    await waitFor(() =>
      expect(localStorage.getItem("favoritos:migrados:perfil-1")).toBe("sim"),
    );
    expect(fetchApi.mock.calls[1][1].method).toBe("PUT");
  });

  it("atualiza o cache imediatamente e sincroniza as alterações com o backend", async () => {
    localStorage.setItem("favoritos:migrados:perfil-1", "sim");
    const respostas = [];
    const fetchApi = vi.fn(
      () =>
        new Promise((resolve) => {
          respostas.push(resolve);
        }),
    );
    vi.stubGlobal("fetch", fetchApi);

    const favoritando = alternarFavorito("perfil-1", botao);
    expect(lerFavoritos("perfil-1")).toEqual([botao]);
    await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(1));
    expect(fetchApi.mock.calls[0][1].method).toBe("PUT");
    respostas[0](resposta(undefined, 204));
    expect(await favoritando).toBe(true);

    const removendo = alternarFavorito("perfil-1", botao);
    expect(lerFavoritos("perfil-1")).toEqual([]);
    await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(2));
    expect(fetchApi.mock.calls[1][1].method).toBe("DELETE");
    respostas[1](resposta(undefined, 204));
    expect(await removendo).toBe(false);
    expect(fetchApi).toHaveBeenCalledWith(
      `${API_BASE_URL}/perfis/perfil-1/favoritos/botao-1`,
      expect.any(Object),
    );
  });

  it("preserva o cache se o backend rejeitar a alteração", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(resposta({}, 500))
        .mockResolvedValueOnce(resposta([])),
    );

    await expect(alternarFavorito("perfil-1", botao)).rejects.toThrow();
    expect(lerFavoritos("perfil-1")).toEqual([]);
  });
});
