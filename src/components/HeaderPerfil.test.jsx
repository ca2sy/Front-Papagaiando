import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import HeaderPerfil from "./HeaderPerfil";
import TutorialGuiado from "./TutorialGuiado";

describe("<HeaderPerfil />", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("mostra o tutorial no menu e fecha o menu ao abri-lo", async () => {
    const user = userEvent.setup();
    localStorage.setItem("tutorial:perfil-1:header", "concluido");

    render(
      <MemoryRouter>
        <HeaderPerfil
          perfil={{ id: "perfil-1", nome: "Perfil de teste" }}
          tutorial={
            <TutorialGuiado
              perfilId="perfil-1"
              contexto="header"
              passos={[
                {
                  alvo: "menu-perfil",
                  titulo: "Menu do perfil",
                  descricao: "Acesse as opções do perfil.",
                },
              ]}
            />
          }
        />
      </MemoryRouter>,
    );

    const tutorialButton = screen.getByRole("button", {
      name: "Abrir tutorial",
    });
    const menuButton = screen.getByRole("button", { name: "Abrir menu" });

    expect(screen.getByRole("navigation")).toContainElement(tutorialButton);

    await user.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");

    await user.click(tutorialButton);

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByRole("dialog", { name: "Menu do perfil" }),
    ).toBeInTheDocument();
  });
});
