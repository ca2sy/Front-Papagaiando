import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TutorialGuiado from "./TutorialGuiado";
import { API_BASE_URL } from "../services/api";

const passos = [
  {
    alvo: "menu-perfil",
    titulo: "Menu do perfil",
    descricao: "Acesse as opções do perfil.",
  },
];

function respostaPrimeiraVez(primeiraVez) {
  return {
    ok: true,
    json: async () => ({ primeiraVez }),
  };
}

describe("<TutorialGuiado />", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("token", "sessao-valida");
    document.body.innerHTML = '<div data-tour="menu-perfil"></div>';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("abre apenas quando o backend sinaliza a primeira entrada", async () => {
    const user = userEvent.setup();
    const fetchApi = vi
      .fn()
      .mockResolvedValueOnce(respostaPrimeiraVez(true))
      .mockResolvedValueOnce(respostaPrimeiraVez(false));
    vi.stubGlobal("fetch", fetchApi);
    const props = { perfilId: "perfil-1", contexto: "categorias", passos };
    const { unmount } = render(<TutorialGuiado {...props} />);

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Menu do perfil")).toBeInTheDocument();
    expect(fetchApi).toHaveBeenCalledWith(
      `${API_BASE_URL}/perfis/perfil-1/tutoriais/categorias/entrada`,
      expect.objectContaining({
        method: "POST",
        headers: { Authorization: "Bearer sessao-valida" },
      }),
    );

    await user.click(screen.getByRole("button", { name: "Pular tutorial" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    expect(localStorage.getItem("tutorial:entrada:perfil-1:categorias")).toBe(
      "primeira-vez",
    );
    unmount();
    render(<TutorialGuiado {...props} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(fetchApi).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Abrir tutorial" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("não abre automaticamente quando o backend já registrou a entrada", async () => {
    const fetchApi = vi.fn().mockResolvedValue(respostaPrimeiraVez(false));
    vi.stubGlobal("fetch", fetchApi);
    const props = {
      perfilId: "perfil-2",
      contexto: "botoes",
      passos,
    };
    const { unmount } = render(
      <TutorialGuiado
        {...props}
      />,
    );

    await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(fetchApi).toHaveBeenCalledWith(
      `${API_BASE_URL}/perfis/perfil-2/tutoriais/botoes/entrada`,
      expect.any(Object),
    );
    expect(localStorage.getItem("tutorial:entrada:perfil-2:botoes")).toBe(
      "ja-visitado",
    );
    unmount();
    const sameProfile = render(<TutorialGuiado {...props} />);
    expect(fetchApi).toHaveBeenCalledTimes(1);
    sameProfile.unmount();

    render(
      <TutorialGuiado
        perfilId="perfil-3"
        contexto="botoes"
        passos={passos}
      />,
    );

    await waitFor(() => expect(fetchApi).toHaveBeenCalledTimes(2));
    expect(fetchApi).toHaveBeenLastCalledWith(
      `${API_BASE_URL}/perfis/perfil-3/tutoriais/botoes/entrada`,
      expect.any(Object),
    );
  });

  it("só inicia ao clicar no botão no modo manual", async () => {
    const user = userEvent.setup();
    const fetchApi = vi.fn();
    vi.stubGlobal("fetch", fetchApi);
    render(
      <TutorialGuiado
        perfilId="perfil-5"
        contexto="criar-categoria"
        passos={passos}
        modoManual
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const botao = screen.getByRole("button", { name: "Iniciar tutorial" });
    expect(botao).toHaveClass("fixed");
    expect(botao).toHaveClass("top-20");

    await user.click(botao);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Menu do perfil")).toBeInTheDocument();
    expect(fetchApi).not.toHaveBeenCalled();
  });

  it("abre o menu antes de destacar uma opção", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(respostaPrimeiraVez(true)),
    );
    document.body.innerHTML = "";
    const menu = document.createElement("button");
    menu.dataset.tour = "menu-perfil";
    menu.setAttribute("aria-expanded", "false");
    menu.addEventListener("click", () => {
      menu.setAttribute(
        "aria-expanded",
        menu.getAttribute("aria-expanded") === "true" ? "false" : "true",
      );
    });
    document.body.append(menu);

    const passoMenu = [
      {
        alvo: "menu-editar-perfil",
        abrirMenu: true,
        titulo: "Editar perfil",
        descricao: "Edite o nome e a imagem.",
      },
    ];
    const opcaoMenu = document.createElement("button");
    opcaoMenu.dataset.tour = "menu-editar-perfil";
    document.body.append(opcaoMenu);

    render(
      <TutorialGuiado
        perfilId="perfil-3"
        contexto="categorias"
        passos={passoMenu}
      />,
    );

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(menu).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("button", { name: "Pular tutorial" }));
    expect(menu).toHaveAttribute("aria-expanded", "false");
  });
});
