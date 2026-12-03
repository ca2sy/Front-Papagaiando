import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL, getApiError } from "../../services/api";
import { aviso } from "../../components/Aviso";
import { Spinner } from "../../components/Carregando";
import { iniciarSessao } from "../../services/auth";
import BotaoVoltar from "../../components/BotaoVoltar";
import CampoSenha from "../../components/CampoSenha";
import {
  classeRotulo,
  classeCampo,
  classeBotaoPrincipal,
} from "../../components/TelaAcesso";

export default function Cadastro() {
  const [form, setForm] = useState({
    nome: "",
    sobrenome: "",
    email: "",
    senha: "",
  });

  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.senha.length < 8) {
      aviso("A senha deve ter pelo menos 8 caracteres.", "erro");
      return;
    }

    const payload = {
      nome: `${form.nome.trim()} ${form.sobrenome.trim()}`,
      email: form.email.trim(),
      senha: form.senha,
    };

    if (enviando) return;
    setEnviando(true);
    let cadastroRealizado = false;

    try {
      const response = await fetch(`${API_BASE_URL}/usuarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const mensagem = await getApiError(
          response,
          "Não foi possível realizar o cadastro.",
        );
        aviso("Erro ao cadastrar: " + mensagem, "erro");
        return;
      }

      cadastroRealizado = true;

      const respostaLogin = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: payload.email,
          senha: payload.senha,
        }),
      });

      if (!respostaLogin.ok) {
        const mensagem = await getApiError(
          respostaLogin,
          "Não foi possível iniciar a sessão automaticamente.",
        );
        aviso(
          `Conta criada, mas não foi possível entrar automaticamente. ${mensagem}`,
          "erro",
        );
        navigate("/", {
          replace: true,
          state: { email: payload.email },
        });
        return;
      }

      const usuario = await respostaLogin.json();
      iniciarSessao(usuario);
      aviso(`Bem-vindo, ${usuario.nome}!`, "sucesso");
      navigate("/meus-perfis", { replace: true });
    } catch (error) {
      console.error("Erro no cadastro ou login automático:", error);

      if (cadastroRealizado) {
        aviso(
          "Conta criada, mas não foi possível entrar automaticamente. Faça login com seus dados.",
          "erro",
        );
        navigate("/", {
          replace: true,
          state: { email: payload.email },
        });
      } else {
        aviso("Não foi possível realizar o cadastro. Tente novamente.", "erro");
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-semibold text-[#1f3f80]">Criar conta</h1>
      <p className="mb-6 text-[#1f3f80]/70">
        Leva menos de um minuto para começar.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cad-nome" className={classeRotulo}>
              Nome
            </label>
            <input
              id="cad-nome"
              type="text"
              name="nome"
              value={form.nome}
              onChange={handleChange}
              autoComplete="given-name"
              className={classeCampo}
              placeholder="Seu nome"
              required
            />
          </div>

          <div>
            <label htmlFor="cad-sobrenome" className={classeRotulo}>
              Sobrenome
            </label>
            <input
              id="cad-sobrenome"
              type="text"
              name="sobrenome"
              value={form.sobrenome}
              onChange={handleChange}
              autoComplete="family-name"
              className={classeCampo}
              placeholder="Seu sobrenome"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="cad-email" className={classeRotulo}>
            E-mail
          </label>
          <input
            id="cad-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            className={classeCampo}
            placeholder="exemplo@email.com"
            required
          />
        </div>

        <div>
          <CampoSenha
            id="cad-senha"
            label="Senha"
            name="senha"
            value={form.senha}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={8}
            ariaDescribedby="cad-senha-dica"
            placeholder="Crie uma senha"
          />
          <p id="cad-senha-dica" className="mt-1 text-xs text-[#1f3f80]/60">
            Mínimo de 8 caracteres
          </p>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className={`${classeBotaoPrincipal} mt-2`}
        >
          {enviando && <Spinner tamanho={18} />}
          <span>{enviando ? "Cadastrando..." : "Cadastrar"}</span>
        </button>
      </form>

      <div className="mt-6 flex flex-col items-center gap-3 text-center text-[#1f3f80]/80">
        <p>Já tem uma conta?</p>
        <BotaoVoltar to="/" texto="Faça login" replace />
      </div>
    </>
  );
}
