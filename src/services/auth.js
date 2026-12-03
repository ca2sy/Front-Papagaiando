import { limparCache } from "./cache";

const CHAVE_PREFERENCIA_SENHA = "senhaResponsavelObrigatoria";

export function obterPreferenciaSenhaResponsavel() {
  const valor = localStorage.getItem(CHAVE_PREFERENCIA_SENHA);
  if (valor === "true") return true;
  if (valor === "false") return false;
  return null;
}

export function salvarPreferenciaSenhaResponsavel(obrigatoria) {
  if (typeof obrigatoria !== "boolean") {
    throw new TypeError("A preferência de senha deve ser booleana.");
  }
  localStorage.setItem(CHAVE_PREFERENCIA_SENHA, String(obrigatoria));
}

export function iniciarSessao(usuario) {
  if (!usuario?.token) {
    throw new Error("O servidor não retornou um token de acesso.");
  }

  limparCache();
  localStorage.setItem("token", usuario.token);
  salvarPreferenciaSenhaResponsavel(
    usuario.senhaResponsavelObrigatoria !== false,
  );

  if (usuario.userId == null) {
    localStorage.removeItem("userId");
  } else {
    localStorage.setItem("userId", String(usuario.userId));
  }
}

// Remove a sessão do usuário (token, cache e dados temporários).
export function sairDaConta() {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  localStorage.removeItem(CHAVE_PREFERENCIA_SENHA);
  sessionStorage.clear();
  limparCache();
}
