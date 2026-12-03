import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import MeusPerfis from "./MeusPerfis";

function CaminhoAtual() {
  const location = useLocation();
  return <span data-testid="caminho-atual">{location.pathname}</span>;
}

describe("<MeusPerfis />", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "sessao-valida");
    vi.stubGlobal(
      "fetch",
      vi.fn((url) => {
        const urlTexto = String(url);
        const dados = urlTexto.includes("/auth/verificar-senha")
          ? { valido: true }
          : urlTexto.includes("/usuarios/me")
            ? { senhaResponsavelObrigatoria: true }
            : [{ id: "perfil-1", nome: "Ana" }];
        return Promise.resolve({ ok: true, json: async () => dados });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("mostra o lápis apenas ao gerenciar e permite voltar à seleção", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MeusPerfis />
        <CaminhoAtual />
      </MemoryRouter>,
    );

    await screen.findByRole("button", {
      name: "Entrar no perfil Ana",
    });
    expect(
      screen.queryByRole("button", { name: "Editar perfil Ana" }),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Abrir opções de gerenciamento" }),
    );
    expect(screen.getByRole("menu")).toHaveTextContent("Gerenciar perfis");
    expect(screen.getByRole("menu")).toHaveTextContent("Gerenciar conta");
    await user.click(screen.getByRole("menuitem", { name: "Gerenciar perfis" }));
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Digite a senha da conta para continuar.",
    );
    await user.type(screen.getByLabelText("Senha"), "senha-responsavel");
    await user.click(screen.getByRole("button", { name: "Continuar" }));

    expect(
      await screen.findByRole("button", { name: "Voltar" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Entrar no perfil Ana" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Editar perfil Ana" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("caminho-atual")).toHaveTextContent(
      "/editar-perfil/perfil-1",
    );

    await user.click(screen.getByRole("button", { name: "Excluir perfil Ana" }));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Excluir perfil?");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    await user.click(screen.getByRole("button", { name: "Voltar" }));

    expect(
      screen.getByRole("button", { name: "Entrar no perfil Ana" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Editar perfil Ana" }),
    ).not.toBeInTheDocument();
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
