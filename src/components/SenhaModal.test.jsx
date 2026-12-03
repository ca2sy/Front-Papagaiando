import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import SenhaModal from "./SenhaModal";

const resposta = (dados) => ({
  ok: true,
  json: async () => dados,
});

describe("<SenhaModal />", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "sessao-valida");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("não pede senha quando a preferência sincronizada está desativada", async () => {
    localStorage.setItem("senhaResponsavelObrigatoria", "false");
    const onConfirm = vi.fn();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(
      <SenhaModal
        isOpen
        onClose={vi.fn()}
        onConfirm={onConfirm}
        titulo="Confirme sua senha"
        mensagem="Digite sua senha atual."
      />,
    );

    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("carrega do servidor a preferência de uma sessão já existente", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      resposta({ senhaResponsavelObrigatoria: false }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const onConfirm = vi.fn();

    render(
      <SenhaModal
        isOpen
        onClose={vi.fn()}
        onConfirm={onConfirm}
        titulo="Confirme sua senha"
        mensagem="Digite sua senha atual."
      />,
    );

    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/usuarios/me"),
      expect.objectContaining({
        headers: { Authorization: "Bearer sessao-valida" },
      }),
    );
    expect(localStorage.getItem("senhaResponsavelObrigatoria")).toBe("false");
  });
});
