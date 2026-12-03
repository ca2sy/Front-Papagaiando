import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import Cadastro from "./Cadastro";

function CaminhoAtual() {
  const location = useLocation();
  return <span data-testid="caminho-atual">{location.pathname}</span>;
}

describe("<Cadastro />", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("cria a conta e inicia a sessão sem voltar à tela de login", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          token: "sessao-valida",
          userId: 42,
          nome: "Ana Silva",
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/cadastro"]}>
        <Cadastro />
        <CaminhoAtual />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText("Nome"), "Ana");
    await user.type(screen.getByLabelText("Sobrenome"), "Silva");
    await user.type(screen.getByLabelText("E-mail"), "ana@example.com");
    await user.type(screen.getByLabelText("Senha"), "senha1234");
    await user.click(screen.getByRole("button", { name: "Cadastrar" }));

    await waitFor(() => {
      expect(screen.getByTestId("caminho-atual")).toHaveTextContent(
        "/meus-perfis",
      );
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toContain("/auth/login");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      email: "ana@example.com",
      senha: "senha1234",
    });
    expect(localStorage.getItem("token")).toBe("sessao-valida");
    expect(localStorage.getItem("userId")).toBe("42");
  });
});
