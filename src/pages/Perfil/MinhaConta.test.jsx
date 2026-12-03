import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import MinhaConta from "./MinhaConta";

const resposta = (dados) => ({
  ok: true,
  json: async () => dados,
});

describe("<MinhaConta /> preferência de senha", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "sessao-valida");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("pede a senha uma vez ao desativar e salva a preferência na conta", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn((url, options = {}) => {
      if (options.method === "POST") {
        return Promise.resolve(resposta({ valido: true }));
      }

      if (options.method === "PUT") {
        return Promise.resolve(
          resposta({ senhaResponsavelObrigatoria: false }),
        );
      }

      return Promise.resolve(
        resposta({
          id: "usuario-1",
          nome: "Ana",
          email: "ana@example.com",
          senhaResponsavelObrigatoria: true,
        }),
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <MinhaConta />
      </MemoryRouter>,
    );

    const preferencia = await screen.findByRole("switch", {
      name: "Pedir senha do responsável",
    });
    expect(preferencia).toHaveAttribute("aria-checked", "true");

    await user.click(preferencia);
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "desativar os pedidos de senha",
    );

    await user.type(screen.getByLabelText("Senha"), "senha-responsavel");
    await user.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() =>
      expect(preferencia).toHaveAttribute("aria-checked", "false"),
    );
    expect(localStorage.getItem("senhaResponsavelObrigatoria")).toBe("false");
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/usuarios/me"),
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({ senhaResponsavelObrigatoria: false }),
      }),
    );
  });

  it("reativa a proteção sem pedir senha", async () => {
    const user = userEvent.setup();
    localStorage.setItem("senhaResponsavelObrigatoria", "false");
    const fetchMock = vi.fn((url, options = {}) => {
      if (options.method === "PUT") {
        return Promise.resolve(
          resposta({ senhaResponsavelObrigatoria: true }),
        );
      }

      return Promise.resolve(
        resposta({
          id: "usuario-1",
          nome: "Ana",
          email: "ana@example.com",
          senhaResponsavelObrigatoria: false,
        }),
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <MinhaConta />
      </MemoryRouter>,
    );

    const preferencia = await screen.findByRole("switch", {
      name: "Pedir senha do responsável",
    });
    expect(preferencia).toHaveAttribute("aria-checked", "false");

    await user.click(preferencia);

    await waitFor(() =>
      expect(preferencia).toHaveAttribute("aria-checked", "true"),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem("senhaResponsavelObrigatoria")).toBe("true");
  });
});
