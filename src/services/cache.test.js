import { beforeEach, describe, expect, it } from "vitest";
import { lerCache, limparCache, salvarCache } from "./cache";

describe("cache (localStorage)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("retorna null quando a chave não existe", () => {
    expect(lerCache("inexistente")).toBeNull();
  });

  it("salva e lê dados em JSON", () => {
    salvarCache("perfis", [{ id: 1, nome: "Ana" }]);

    expect(lerCache("perfis")).toEqual([{ id: 1, nome: "Ana" }]);
  });

  it("usa o prefixo cache: para não colidir com outras chaves do localStorage", () => {
    salvarCache("perfis", { ok: true });

    expect(localStorage.getItem("cache:perfis")).toBe('{"ok":true}');
  });

  it("limparCache remove só as chaves com o prefixo cache:", () => {
    salvarCache("perfis", { ok: true });
    localStorage.setItem("outraCoisa", "nao deve ser removida");

    limparCache();

    expect(lerCache("perfis")).toBeNull();
    expect(localStorage.getItem("outraCoisa")).toBe("nao deve ser removida");
  });

  it("lerCache não quebra quando o valor salvo não é um JSON válido", () => {
    localStorage.setItem("cache:corrompido", "{invalido");

    expect(lerCache("corrompido")).toBeNull();
  });
});
