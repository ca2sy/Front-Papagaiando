import { useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL, getApiError } from "../../services/api";
import { aviso } from "../../components/Aviso";
import { Spinner } from "../../components/Carregando";
import {
  classeRotulo,
  classeCampo,
  classeBotaoPrincipal,
  classeLink,
} from "../../components/TelaAcesso";

export default function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);

    try {
      const response = await fetch(`${API_BASE_URL}/usuarios/esqueci-senha`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const mensagem = await getApiError(
          response,
          "Não foi possível enviar o email.",
        );
        aviso(mensagem, "erro");
        return;
      }

      setEnviado(true);
    } catch (err) {
      console.error("Erro na requisição:", err);
      aviso("Erro de conexão com o servidor", "erro");
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <>
        <h1 className="text-2xl font-semibold text-[#1f3f80]">
          Verifique seu email
        </h1>
        <p className="mb-6 text-[#1f3f80]/70">
          Se <strong>{email}</strong> estiver cadastrado, você vai receber um
          link para redefinir sua senha. Ele vale por 1 hora.
        </p>

        <Link to="/" replace className={classeLink}>
          ‹ Voltar para o login
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-semibold text-[#1f3f80]">
        Esqueceu a senha?
      </h1>
      <p className="mb-6 text-[#1f3f80]/70">
        Informe seu email e enviaremos um link para você escolher uma nova
        senha.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="esqueci-email" className={classeRotulo}>
            E-mail
          </label>
          <input
            id="esqueci-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className={classeCampo}
            placeholder="exemplo@email.com"
            required
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className={`${classeBotaoPrincipal} mt-2`}
        >
          {enviando && <Spinner tamanho={20} />}
          <span>{enviando ? "Enviando..." : "Enviar link"}</span>
        </button>
      </form>

      <p className="mt-6 text-center text-[#1f3f80]/80">
        <Link to="/" replace className={classeLink}>
          ‹ Voltar para o login
        </Link>
      </p>
    </>
  );
}
