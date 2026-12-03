import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import BotaoVoltar from "./BotaoVoltar";

describe("<BotaoVoltar />", () => {
  it("renderiza o texto padrão 'Voltar'", () => {
    render(<BotaoVoltar />);

    expect(screen.getByRole("button", { name: /voltar/i })).toBeInTheDocument();
  });

  it("renderiza um texto customizado", () => {
    render(<BotaoVoltar texto="Cancelar" />);

    expect(screen.getByRole("button", { name: /cancelar/i })).toBeInTheDocument();
  });

  it("chama onClick ao ser clicado", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<BotaoVoltar onClick={onClick} />);

    await user.click(screen.getByRole("button"));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("fica desabilitado quando disabled é true", () => {
    render(<BotaoVoltar disabled />);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("renderiza como link quando recebe um destino", () => {
    render(
      <MemoryRouter>
        <BotaoVoltar to="/login" texto="Voltar para o login" />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("link", { name: /voltar para o login/i }),
    ).toHaveAttribute("href", "/login");
  });
});
