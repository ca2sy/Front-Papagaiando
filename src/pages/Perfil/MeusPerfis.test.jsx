import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import MeusPerfis from "./MeusPerfis";

describe("<MeusPerfis />", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "sessao-valida");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [{ id: "perfil-1", nome: "Ana" }],
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("pede a senha antes de gerenciar ou editar perfis", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MeusPerfis />
      </MemoryRouter>,
    );

    await user.click(
      await screen.findByRole("button", { name: "Gerenciar perfis" }),
    );
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Digite a senha da conta para continuar.",
    );
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    await user.click(screen.getByRole("button", { name: "Editar perfil" }));
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Digite a senha da conta para continuar.",
    );
  });

  it("pede a senha antes de sair da conta", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MeusPerfis />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "Sair da conta" }));

    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Digite a senha da conta para continuar.",
    );
    expect(localStorage.getItem("token")).toBe("sessao-valida");
  });
});
