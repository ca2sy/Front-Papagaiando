import { limparCache } from "./cache";

export function iniciarSessao(usuario) {
  if (!usuario?.token) {
    throw new Error("O servidor não retornou um token de acesso.");
  }

  limparCache();
  localStorage.setItem("token", usuario.token);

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
  sessionStorage.clear();
  limparCache();
}
