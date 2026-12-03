import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL, getApiError } from "../../services/api";
import { aviso } from "../../components/Aviso";
import { Spinner } from "../../components/Carregando";
import BotaoVoltar from "../../components/BotaoVoltar";
import {
  classeRotulo,
  classeCampo,
  classeBotaoPrincipal,
} from "../../components/TelaAcesso";

export default function RedefinirSenha() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const navigate = useNavigate();

  const [validando, setValidando] = useState(true);
  const [tokenValido, setTokenValido] = useState(false);
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!token) {
      setValidando(false);
      return;
    }

    let cancelado = false;

    fetch(
      `${API_BASE_URL}/usuarios/validar-token-recuperacao?token=${encodeURIComponent(token)}`,
    )
      .then((response) => (response.ok ? response.json() : { valido: false }))
      .then((data) => {
        if (!cancelado) setTokenValido(data.valido === true);
      })
      .catch(() => {
        if (!cancelado) setTokenValido(false);
      })
      .finally(() => {
        if (!cancelado) setValidando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;

    if (novaSenha !== confirmarSenha) {
      aviso("As senhas não são iguais.", "erro");
      return;
    }

    setEnviando(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/usuarios/redefinir-senha`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, novaSenha }),
        },
      );

      if (!response.ok) {
        const mensagem = await getApiError(
          response,
          "Não foi possível redefinir a senha.",
        );
        aviso(mensagem, "erro");
        return;
      }

      aviso("Senha redefinida com sucesso!", "sucesso");
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Erro na requisição:", err);
      aviso("Erro de conexão com o servidor", "erro");
    } finally {
      setEnviando(false);
    }
  };

  if (validando) {
    return (
      <div className="flex items-center gap-3 text-[#1f3f80]">
        <Spinner tamanho={24} />
        <span>Verificando link...</span>
      </div>
    );
  }

  if (!token || !tokenValido) {
    return (
      <>
        <h1 className="text-2xl font-semibold text-[#1f3f80]">
          Link expirado ou já usado
        </h1>
        <p className="mb-6 text-[#1f3f80]/70">
          Esse link de redefinição de senha não vale mais. Ele dura 1 hora e
          só pode ser usado uma vez — peça um novo se ainda precisar trocar
          sua senha.
        </p>

        <BotaoVoltar
          to="/esqueci-senha"
          texto="Pedir novo link"
          replace
        />
      </>
    );
  }

  return (
    <>
      <div className="mb-5">
        <BotaoVoltar to="/" texto="Voltar para o login" replace />
      </div>
      <h1 className="text-2xl font-semibold text-[#1f3f80]">
        Escolha uma nova senha
      </h1>
      <p className="mb-6 text-[#1f3f80]/70">
        Crie uma nova senha para acessar sua conta.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="nova-senha" className={classeRotulo}>
            Nova senha
          </label>
          <input
            id="nova-senha"
            type="password"
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            autoComplete="new-password"
            className={classeCampo}
            placeholder="Mínimo 8 caracteres"
            minLength={8}
            required
          />
        </div>

        <div>
          <label htmlFor="confirmar-senha" className={classeRotulo}>
            Confirmar nova senha
          </label>
          <input
            id="confirmar-senha"
            type="password"
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            autoComplete="new-password"
            className={classeCampo}
            placeholder="Repita a senha"
            minLength={8}
            required
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className={`${classeBotaoPrincipal} mt-2`}
        >
          {enviando && <Spinner tamanho={20} />}
          <span>{enviando ? "Salvando..." : "Redefinir senha"}</span>
        </button>
      </form>
    </>
  );
}
