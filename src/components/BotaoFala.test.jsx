import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BotaoFala from "./BotaoFala";

describe("<BotaoFala />", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "sessao-valida");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const botao = {
    id: 1,
    nome: "Água",
    urlImagem: "https://exemplo.test/agua.png",
    urlAudio: "https://exemplo.test/agua.mp3",
  };

  it("mostra quando está carregando ou reproduzindo o áudio", () => {
    const { rerender } = render(
      <BotaoFala botao={botao} onClick={vi.fn()} carregandoAudio />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Carregando áudio...");

    rerender(<BotaoFala botao={botao} onClick={vi.fn()} reproduzindo />);

    expect(screen.getByRole("status")).toHaveTextContent("Tocando áudio");
    expect(screen.getByText("Tocando áudio")).toHaveClass("sr-only");
  });

  it("desabilita os botões enquanto outro áudio está tocando", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <BotaoFala botao={botao} onClick={onClick} audioOcupado />,
    );

    const botaoDeAudio = screen.getByRole("button", {
      name: "Reproduzir áudio de Água",
    });
    expect(botaoDeAudio).toBeDisabled();

    await user.click(botaoDeAudio);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("atualiza o coração imediatamente sem aguardar o backend", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const concluirRequisicoes = [];
    const fetchApi = vi.fn(
      () =>
        new Promise((resolve) => {
          concluirRequisicoes.push(resolve);
        }),
    );
    vi.stubGlobal("fetch", fetchApi);

    render(
      <BotaoFala
        botao={botao}
        perfilId="perfil-1"
        categoriaId="categoria-1"
        onClick={onClick}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Favoritar Água" }));

    const botaoFavorito = screen.getByRole("button", {
      name: "Tirar Água dos favoritos",
    });
    expect(botaoFavorito).toHaveAttribute("aria-pressed", "true");
    expect(botaoFavorito).not.toBeDisabled();
    expect(botaoFavorito).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(1));
    expect(fetchApi.mock.calls[0][1].method).toBe("PUT");
    expect(onClick).not.toHaveBeenCalled();

    await user.click(botaoFavorito);
    const botaoDesfavoritado = screen.getByRole("button", {
      name: "Favoritar Água",
    });
    expect(botaoDesfavoritado).toHaveAttribute("aria-pressed", "false");
    expect(botaoDesfavoritado).not.toBeDisabled();

    concluirRequisicoes[0]({ ok: true, status: 204 });
    await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(2));
    expect(fetchApi.mock.calls[1][1].method).toBe("DELETE");
    concluirRequisicoes[1]({ ok: true, status: 204 });
    await waitFor(() =>
      expect(botaoDesfavoritado).toHaveAttribute("aria-busy", "false"),
    );
  });
});
