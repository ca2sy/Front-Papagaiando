import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import TelaCarregando from "./Carregando";

describe("<TelaCarregando />", () => {
  it.each(["perfis", "categorias", "botoes", "formulario"])(
    "exibe o estado acessível para o tipo %s",
    (tipo) => {
      render(<TelaCarregando texto="Carregando conteúdo..." tipo={tipo} />);

      expect(
        screen.getByRole("status", { name: "Carregando conteúdo..." }),
      ).toBeInTheDocument();
      expect(screen.getByRole("status").firstElementChild).toHaveAttribute(
        "aria-hidden",
        "true",
      );
    },
  );
});
