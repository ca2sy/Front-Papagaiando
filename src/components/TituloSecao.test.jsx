import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import TituloSecao from "./TituloSecao";

describe("<TituloSecao />", () => {
  it("renderiza o título como h2 por padrão", () => {
    render(<TituloSecao titulo="Categorias" />);

    const titulo = screen.getByRole("heading", { level: 2, name: "Categorias" });
    expect(titulo).toBeInTheDocument();
  });

  it("não renderiza subtítulo quando ele não é informado", () => {
    render(<TituloSecao titulo="Categorias" />);

    expect(screen.queryByText(/./, { selector: "p" })).not.toBeInTheDocument();
  });

  it("renderiza o subtítulo quando informado", () => {
    render(<TituloSecao titulo="Categorias" subtitulo="Organize seus botões" />);

    expect(screen.getByText("Organize seus botões")).toBeInTheDocument();
  });

  it("usa a tag informada em 'como'", () => {
    render(<TituloSecao titulo="Minha Conta" como="h1" />);

    expect(screen.getByRole("heading", { level: 1, name: "Minha Conta" })).toBeInTheDocument();
  });
});
