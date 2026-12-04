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

  it("salva o favorito no backend antes de atualizar o coração", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const fetchApi = vi.fn().mockResolvedValue({ ok: true, status: 204 });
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

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Tirar Água dos favoritos" }),
      ).toHaveAttribute("aria-pressed", "true");
    });
    expect(fetchApi.mock.calls[0][1].method).toBe("PUT");
    expect(onClick).not.toHaveBeenCalled();
  });
});
