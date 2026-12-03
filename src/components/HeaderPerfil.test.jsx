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

  it("pede a senha antes de trocar de perfil ou sair da conta", async () => {
    const user = userEvent.setup();
    localStorage.setItem("token", "sessao-valida");

    render(
      <MemoryRouter>
        <HeaderPerfil perfil={{ id: "perfil-1", nome: "Perfil de teste" }} />
      </MemoryRouter>,
    );

    const menuButton = screen.getByRole("button", { name: "Abrir menu" });
    await user.click(menuButton);
    await user.click(screen.getByRole("button", { name: "Trocar de perfil" }));
    expect(
      screen.getByRole("dialog", { name: "Área do responsável" }),
    ).toHaveTextContent("Digite a senha da conta para trocar de perfil.");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    await user.click(menuButton);
    await user.click(screen.getByRole("button", { name: "Sair da conta" }));
    expect(
      screen.getByRole("dialog", { name: "Área do responsável" }),
    ).toHaveTextContent("Digite a senha da conta para sair.");
    expect(localStorage.getItem("token")).toBe("sessao-valida");
  });
});
