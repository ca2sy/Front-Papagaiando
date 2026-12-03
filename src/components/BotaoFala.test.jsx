import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BotaoFala from "./BotaoFala";

describe("<BotaoFala />", () => {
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
});
