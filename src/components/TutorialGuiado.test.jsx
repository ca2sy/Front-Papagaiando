import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TutorialGuiado from "./TutorialGuiado";

const passos = [
  {
    alvo: "menu-perfil",
    titulo: "Menu do perfil",
    descricao: "Acesse as opções do perfil.",
  },
];

describe("<TutorialGuiado />", () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = '<div data-tour="menu-perfil"></div>';
  });

  it("abre na primeira visita, memoriza a conclusão e permite rever", async () => {
    const user = userEvent.setup();
    const props = { perfilId: "perfil-1", contexto: "categorias", passos };
    const { rerender } = render(<TutorialGuiado {...props} />);

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Menu do perfil")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Pular tutorial" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(<TutorialGuiado {...props} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Abrir tutorial" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("mostra o guia novamente para outro perfil", async () => {
    localStorage.setItem("tutorial:perfil-1:categorias", "concluido");
    const { rerender } = render(
      <TutorialGuiado
        perfilId="perfil-1"
        contexto="categorias"
        passos={passos}
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <TutorialGuiado
        perfilId="perfil-2"
        contexto="categorias"
        passos={passos}
      />,
    );

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("reabre automaticamente quando a versão do tutorial muda", async () => {
    localStorage.setItem("tutorial:perfil-4:botoes", "concluido");
    const passosNovos = [
      {
        alvo: "favorito",
        titulo: "Favoritar um botão",
        descricao: "Toque no coração para salvar.",
      },
    ];
    const favorito = document.createElement("button");
    favorito.dataset.tour = "favorito";
    document.body.append(favorito);

    render(
      <TutorialGuiado
        perfilId="perfil-4"
        contexto="botoes"
        versao={2}
        passos={passosNovos}
      />,
    );

    expect(await screen.findByText("Favoritar um botão")).toBeInTheDocument();
  });

  it("só inicia ao clicar no botão no modo manual", async () => {
    const user = userEvent.setup();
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
  });

  it("abre o menu antes de destacar uma opção", async () => {
    const user = userEvent.setup();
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
