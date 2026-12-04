import { API_BASE_URL, getApiError } from "./api";

const EVENTO = "favoritosAtualizados";
const chave = (perfilId) => `favoritos:${perfilId}`;
const chaveMigracao = (perfilId) => `favoritos:migrados:${perfilId}`;
const mesmoId = (a, b) => String(a) === String(b);
const filasPorPerfil = new Map();
const versoesPorFavorito = new Map();

function enfileirar(perfilId, operacao) {
  const id = String(perfilId);
  const anterior = filasPorPerfil.get(id) || Promise.resolve();
  const atual = anterior.catch(() => {}).then(operacao);
  filasPorPerfil.set(id, atual);

  return atual.finally(() => {
    if (filasPorPerfil.get(id) === atual) filasPorPerfil.delete(id);
  });
}

function chaveVersaoFavorito(perfilId, botaoId) {
  return JSON.stringify([String(perfilId), String(botaoId)]);
}

function ehUltimaAlteracao(chaveVersao, versao) {
  return versoesPorFavorito.get(chaveVersao) === versao;
}

function obterToken() {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Sua sessão expirou. Entre novamente.");
  return token;
}

function urlFavoritos(perfilId) {
  return `${API_BASE_URL}/perfis/${encodeURIComponent(perfilId)}/favoritos`;
}

async function buscarNoServidor(perfilId, token) {
  const response = await fetch(urlFavoritos(perfilId), {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error(
      await getApiError(response, "Não foi possível carregar os favoritos."),
    );
  }

  const favoritos = await response.json();
  if (!Array.isArray(favoritos)) {
    throw new Error("A resposta do servidor para os favoritos é inválida.");
  }

  return favoritos;
}

async function enviarFavorito(perfilId, botaoId, token, method) {
  const response = await fetch(
    `${urlFavoritos(perfilId)}/${encodeURIComponent(botaoId)}`,
    {
      method,
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!response.ok) {
    const error = new Error(
      await getApiError(response, "Não foi possível atualizar o favorito."),
    );
    error.status = response.status;
    throw error;
  }
}

export function lerFavoritos(perfilId) {
  return lerCacheFavoritos(perfilId) || [];
}

function lerCacheFavoritos(perfilId) {
  try {
    const valor = localStorage.getItem(chave(perfilId));
    if (valor === null) return null;

    const salvos = JSON.parse(valor);
    return Array.isArray(salvos) ? salvos : null;
  } catch {
    return null;
  }
}

function salvarFavoritos(perfilId, lista) {
  try {
    localStorage.setItem(chave(perfilId), JSON.stringify(lista));
  } catch {
    // localStorage cheio ou bloqueado
  }
  window.dispatchEvent(new Event(EVENTO));
}

// Só grava (e avisa as telas) se algo mudou de verdade
function salvarSeMudou(perfilId, antes, depois) {
  if (JSON.stringify(antes) !== JSON.stringify(depois)) {
    salvarFavoritos(perfilId, depois);
  }
}

function sincronizarComServidor(perfilId) {
  return enfileirar(perfilId, async () => {
    const cache = lerCacheFavoritos(perfilId);
    if (
      cache !== null &&
      localStorage.getItem(chaveMigracao(perfilId)) === "sim"
    ) {
      return cache;
    }

    const token = obterToken();
    let favoritos = await buscarNoServidor(perfilId, token);
    const locais = lerCacheFavoritos(perfilId);

    if (localStorage.getItem(chaveMigracao(perfilId)) !== "sim") {
      const idsDoServidor = new Set(favoritos.map((item) => String(item.id)));
      const favoritosLocais = locais || [];
      let importou = false;

      for (const botao of favoritosLocais) {
        if (idsDoServidor.has(String(botao.id))) continue;

        try {
          await enviarFavorito(perfilId, botao.id, token, "PUT");
          idsDoServidor.add(String(botao.id));
          importou = true;
        } catch (error) {
          if (error.status !== 404) throw error;
          console.warn(
            `Favorito local ignorado porque o botão ${botao.id} não existe mais.`,
          );
        }
      }

      if (importou) favoritos = await buscarNoServidor(perfilId, token);
      localStorage.setItem(chaveMigracao(perfilId), "sim");
    }

    salvarFavoritos(perfilId, favoritos);
    return favoritos;
  });
}

export function carregarFavoritos(perfilId, aoFalharSincronizacao) {
  if (!perfilId) {
    return Promise.reject(new Error("Não foi possível identificar o perfil."));
  }

  const locais = lerCacheFavoritos(perfilId);
  const migrados = localStorage.getItem(chaveMigracao(perfilId)) === "sim";

  if (locais !== null) {
    if (!migrados) {
      sincronizarComServidor(perfilId).catch((error) => {
        console.error("Erro ao sincronizar favoritos:", error);
        aoFalharSincronizacao?.(error);
      });
    }

    return Promise.resolve(locais);
  }

  return sincronizarComServidor(perfilId);
}

export function ouvirFavoritos(callback) {
  window.addEventListener(EVENTO, callback);
  return () => window.removeEventListener(EVENTO, callback);
}

export function ehFavorito(perfilId, botaoId) {
  return lerFavoritos(perfilId).some((f) => mesmoId(f.id, botaoId));
}

export function invalidarCacheFavoritos(perfilId) {
  try {
    localStorage.removeItem(chaveMigracao(perfilId));
  } catch (error) {
    console.error("Erro ao invalidar o cache de favoritos:", error);
  }
}

// Atualiza o cache imediatamente e sincroniza a alteração com o servidor.
export function alternarFavorito(perfilId, botao, categoriaId) {
  if (!perfilId) {
    return Promise.reject(new Error("Não foi possível identificar o perfil."));
  }

  const lista = lerFavoritos(perfilId);
  const botaoAnterior = lista.find((item) => mesmoId(item.id, botao.id));
  const ficouFavoritado = !botaoAnterior;
  const listaAtualizada = ficouFavoritado
    ? [
        ...lista,
        { ...botao, categoriaId: botao.categoriaId ?? categoriaId ?? null },
      ]
    : lista.filter((item) => !mesmoId(item.id, botao.id));
  const chaveVersao = chaveVersaoFavorito(perfilId, botao.id);
  const versao = (versoesPorFavorito.get(chaveVersao) || 0) + 1;
  const metodo = ficouFavoritado ? "PUT" : "DELETE";

  versoesPorFavorito.set(chaveVersao, versao);
  salvarFavoritos(perfilId, listaAtualizada);

  return enfileirar(perfilId, async () => {
    const token = obterToken();
    await enviarFavorito(perfilId, botao.id, token, metodo);
    return ficouFavoritado;
  })
    .catch(async (error) => {
      if (!ehUltimaAlteracao(chaveVersao, versao)) return ficouFavoritado;

      try {
        const favoritosNoServidor = await buscarNoServidor(
          perfilId,
          obterToken(),
        );
        if (!ehUltimaAlteracao(chaveVersao, versao)) return ficouFavoritado;

        salvarFavoritos(perfilId, favoritosNoServidor);
        const estadoNoServidor = favoritosNoServidor.some((item) =>
          mesmoId(item.id, botao.id),
        );
        if (estadoNoServidor === ficouFavoritado) return ficouFavoritado;
      } catch (erroSincronizacao) {
        console.error(
          "Erro ao reconciliar favoritos após falha na atualização:",
          erroSincronizacao,
        );

        if (ehUltimaAlteracao(chaveVersao, versao)) {
          const atuais = lerFavoritos(perfilId).filter(
            (item) => !mesmoId(item.id, botao.id),
          );
          if (botaoAnterior) atuais.push(botaoAnterior);
          salvarFavoritos(perfilId, atuais);
        }
      }

      throw error;
    })
    .finally(() => {
      if (ehUltimaAlteracao(chaveVersao, versao)) {
        versoesPorFavorito.delete(chaveVersao);
      }
    });
}

// Botão editado: atualiza nome/imagem/áudio do favorito
export function atualizarFavorito(perfilId, botaoId, dados) {
  const antes = lerFavoritos(perfilId);
  const depois = antes.map((f) => (mesmoId(f.id, botaoId) ? { ...f, ...dados } : f));
  salvarSeMudou(perfilId, antes, depois);
}

// Botão excluído
export function removerFavorito(perfilId, botaoId) {
  const antes = lerFavoritos(perfilId);
  salvarSeMudou(perfilId, antes, antes.filter((f) => !mesmoId(f.id, botaoId)));
}

// Ao carregar os botões de uma categoria: atualiza os favoritos dela com os
// dados do servidor e tira os que não existem mais.
export function sincronizarFavoritosDaCategoria(perfilId, categoriaId, botoes) {
  const antes = lerFavoritos(perfilId);
  const porId = new Map(botoes.map((b) => [String(b.id), b]));

  const depois = antes
    .map((f) => {
      const atual = porId.get(String(f.id));
      if (atual) return { ...f, ...atual, categoriaId: atual.categoriaId ?? categoriaId };
      return f;
    })
    .filter((f) => porId.has(String(f.id)) || !mesmoId(f.categoriaId, categoriaId));

  salvarSeMudou(perfilId, antes, depois);
}

// Ao carregar as categorias: tira favoritos de categorias que foram excluídas.
export function sincronizarFavoritosDasCategorias(perfilId, categorias) {
  const ids = new Set(categorias.map((c) => String(c.id)));
  const antes = lerFavoritos(perfilId);
  const depois = antes.filter((f) => f.categoriaId == null || ids.has(String(f.categoriaId)));
  salvarSeMudou(perfilId, antes, depois);
}

// Perfil excluído: apaga todos os favoritos dele
export function apagarFavoritosDoPerfil(perfilId) {
  try {
    localStorage.removeItem(chave(perfilId));
    localStorage.removeItem(chaveMigracao(perfilId));
  } catch {
    // ignora
  }
}
