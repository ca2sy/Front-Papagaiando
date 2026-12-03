import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiLogOut, FiTrash2, FiUser, FiShield } from "react-icons/fi";
import { API_BASE_URL, getApiError } from "../../services/api";
import { aviso } from "../../components/Aviso";
import TelaCarregando, { Spinner } from "../../components/Carregando";
import BotaoVoltar from "../../components/BotaoVoltar";
import { useVoltar } from "../../services/navegacao";
import SenhaModal from "../../components/SenhaModal";
import { confirmar } from "../../components/confirmar";
import {
  sairDaConta,
  salvarPreferenciaSenhaResponsavel,
} from "../../services/auth";
import papagaiandoImg from "../../assets/papagaiando.jpg";

function cabecalhos() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };
}

export default function MinhaConta() {
  const navigate = useNavigate();
  const voltar = useVoltar("/meus-perfis");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [senhaResponsavelObrigatoria, setSenhaResponsavelObrigatoria] =
    useState(true);
  const [preferenciaDisponivel, setPreferenciaDisponivel] = useState(false);
  const [salvandoPreferencia, setSalvandoPreferencia] = useState(false);
  const [erro, setErro] = useState("");
  const [erroPreferencia, setErroPreferencia] = useState("");
  // Ação protegida que está esperando a senha atual.
  const [acaoPendente, setAcaoPendente] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/", { replace: true });
      return;
    }

    fetch(`${API_BASE_URL}/usuarios/me`, { headers: cabecalhos() })
      .then(async (res) => {
        if (res.status === 401) {
          sairDaConta();
          navigate("/", { replace: true });
          return null;
        }
        if (!res.ok) throw new Error(await getApiError(res));
        return res.json();
      })
      .then((dados) => {
        if (!dados) return;
        setNome(dados.nome ?? "");
        setEmail(dados.email ?? "");
        if (typeof dados.senhaResponsavelObrigatoria === "boolean") {
          setSenhaResponsavelObrigatoria(
            dados.senhaResponsavelObrigatoria,
          );
          salvarPreferenciaSenhaResponsavel(
            dados.senhaResponsavelObrigatoria,
          );
          setPreferenciaDisponivel(true);
        } else {
          setSenhaResponsavelObrigatoria(true);
          salvarPreferenciaSenhaResponsavel(true);
          setErroPreferencia(
            "A API não retornou a preferência de senha. A proteção permanece ativada.",
          );
        }
      })
      .catch((err) => {
        setErro(err.message);
        setErroPreferencia(
          "Não foi possível carregar a preferência de senha. A proteção permanece ativada.",
        );
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const sair = () => {
    setAcaoPendente("sair");
  };

  const encerrarSessao = () => {
    sairDaConta();
    navigate("/", { replace: true });
  };

  const pedirSenhaParaSalvar = (e) => {
    e.preventDefault();
    setErro("");

    if (senha && senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setAcaoPendente("salvar");
  };

  const salvar = async () => {
    setSalvando(true);
    setErro("");

    try {
      const dados = { nome: nome.trim(), email: email.trim() };
      if (senha) dados.senha = senha;

      const res = await fetch(`${API_BASE_URL}/usuarios/me`, {
        method: "PUT",
        headers: cabecalhos(),
        body: JSON.stringify(dados),
      });

      if (!res.ok) throw new Error(await getApiError(res));

      setSenha("");
      setConfirmarSenha("");
      aviso("Conta atualizada com sucesso!", "sucesso");
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  };

  const salvarPreferencia = async (obrigatoria) => {
    setSalvandoPreferencia(true);
    setErroPreferencia("");

    try {
      const res = await fetch(`${API_BASE_URL}/usuarios/me`, {
        method: "PUT",
        headers: cabecalhos(),
        body: JSON.stringify({
          senhaResponsavelObrigatoria: obrigatoria,
        }),
      });

      if (!res.ok) throw new Error(await getApiError(res));

      const dados = await res.json();
      if (dados.senhaResponsavelObrigatoria !== obrigatoria) {
        throw new Error(
          "A API não confirmou a alteração da preferência de senha.",
        );
      }

      setSenhaResponsavelObrigatoria(obrigatoria);
      salvarPreferenciaSenhaResponsavel(obrigatoria);
      aviso(
        obrigatoria
          ? "A solicitação de senha do responsável foi ativada."
          : "A solicitação de senha do responsável foi desativada.",
        "sucesso",
      );
    } catch (err) {
      setErroPreferencia(err.message);
    } finally {
      setSalvandoPreferencia(false);
    }
  };

  const alterarPreferenciaSenha = (obrigatoria) => {
    if (!preferenciaDisponivel || salvandoPreferencia) return;
    setErroPreferencia("");

    if (senhaResponsavelObrigatoria && !obrigatoria) {
      setAcaoPendente("desativar-protecao");
      return;
    }

    if (!senhaResponsavelObrigatoria && obrigatoria) {
      salvarPreferencia(true);
    }
  };

  const pedirConfirmacaoExclusao = async () => {
    const ok = await confirmar({
      titulo: "Excluir sua conta?",
      mensagem:
        "Sua conta, todos os perfis, categorias e botões serão apagados para sempre. Essa ação não pode ser desfeita.",
      textoConfirmar: "Sim, excluir conta",
      perigo: true,
    });
    if (ok) setAcaoPendente("excluir");
  };

  const excluir = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/usuarios/me`, {
        method: "DELETE",
        headers: cabecalhos(),
      });

      if (!res.ok) throw new Error(await getApiError(res));

      encerrarSessao();
    } catch (err) {
      setErro(err.message);
    }
  };

  const aoConfirmarSenha = () => {
    const acao = acaoPendente;
    setAcaoPendente(null);
    if (acao === "salvar") salvar();
    if (acao === "excluir") excluir();
    if (acao === "sair") encerrarSessao();
    if (acao === "desativar-protecao") salvarPreferencia(false);
  };

  if (loading) {
    return <TelaCarregando texto="Carregando conta..." tipo="formulario" />;
  }

  return (
    <div className="min-h-screen bg-[#F8F5F3]">
      <header className="bg-[#365FB3] text-white">
        <div className="mx-auto flex items-center justify-between px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <img
              src={papagaiandoImg}
              alt=""
              className="h-11 w-11 rounded-xl object-cover"
            />
            <span className="text-xl font-bold">Papagaiando</span>
          </div>
          <span className="text-sm font-medium">Área do responsável</span>
        </div>
      </header>

      <main className="mx-auto w-full px-5 pb-12 pt-8 sm:px-8 sm:pt-10">
        <BotaoVoltar onClick={voltar} className="mb-5" />

        <h1 className="mb-2 text-3xl font-bold text-[#1F3F80] sm:text-4xl">
          Minha conta
        </h1>

        <p className="mb-8 text-[#617A98]">
          Gerencie suas informações pessoais e a segurança da sua conta.
        </p>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
          <form
            onSubmit={pedirSenhaParaSalvar}
            className="flex flex-col rounded-3xl bg-white p-6 sm:p-8"
          >
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#CFE5F5] text-[#365FB3]">
                <FiUser size={22} aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[#1F3F80]">
                Dados pessoais
              </h2>
            </div>

            <div>
              <label
                htmlFor="nome-conta"
                className="mb-2 block font-semibold text-[#1F3F80]"
              >
                Nome
              </label>
              <input
                id="nome-conta"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                disabled={salvando}
                autoComplete="name"
                required
                className="w-full rounded-xl border border-[#A8BED6] bg-white px-4 py-3 text-[#1F3F80] outline-none focus:border-[#365FB3] focus:ring-2 focus:ring-[#365FB3]/20"
              />
            </div>

            <div className="mt-6">
              <label
                htmlFor="email-conta"
                className="mb-2 block font-semibold text-[#1F3F80]"
              >
                E-mail
              </label>
              <input
                id="email-conta"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={salvando}
                autoComplete="email"
                required
                className="w-full rounded-xl border border-[#A8BED6] bg-white px-4 py-3 text-[#1F3F80] outline-none focus:border-[#365FB3] focus:ring-2 focus:ring-[#365FB3]/20"
              />
            </div>

            <div className="mt-7 border-t border-[#E2E8F0] pt-6">
              <h3 className="mb-2 text-lg font-bold text-[#1F3F80]">
                Alterar senha
              </h3>
              <p className="mb-5 text-sm text-[#617A98]">
                Deixe em branco caso não queira alterar sua senha.
              </p>

              <label
                htmlFor="nova-senha"
                className="mb-2 block font-semibold text-[#1F3F80]"
              >
                Nova senha (opcional)
              </label>
              <input
                id="nova-senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                disabled={salvando}
                minLength={8}
                autoComplete="new-password"
                placeholder="Mínimo de 8 caracteres"
                className="w-full rounded-xl border border-[#A8BED6] bg-white px-4 py-3 text-[#1F3F80] outline-none focus:border-[#365FB3] focus:ring-2 focus:ring-[#365FB3]/20"
              />

              {senha && (
                <div className="mt-5">
                  <label
                    htmlFor="confirmar-senha"
                    className="mb-2 block font-semibold text-[#1F3F80]"
                  >
                    Confirmar nova senha
                  </label>
                  <input
                    id="confirmar-senha"
                    type="password"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    disabled={salvando}
                    minLength={8}
                    autoComplete="new-password"
                    required
                    className="w-full rounded-xl border border-[#A8BED6] bg-white px-4 py-3 text-[#1F3F80] outline-none focus:border-[#365FB3] focus:ring-2 focus:ring-[#365FB3]/20"
                  />
                </div>
              )}
            </div>

            {erro && (
              <p
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {erro}
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={salvando}
                className="flex min-w-[190px] items-center justify-center gap-2 rounded-xl bg-[#365FB3] px-6 py-3 font-semibold text-white transition hover:bg-[#1F3F80] disabled:opacity-60"
              >
                {salvando && <Spinner tamanho={18} />}
                {salvando ? "Salvando..." : "Salvar alterações"}
              </button>

              <button
                type="button"
                onClick={voltar}
                disabled={salvando}
                className="rounded-xl border border-[#A8BED6] bg-white px-6 py-3 font-semibold text-[#365FB3] transition hover:bg-[#F8F5F3] disabled:opacity-60"
              >
                Cancelar
              </button>
            </div>
          </form>

          <aside className="h-fit rounded-3xl bg-[#CFE5F5] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-3">
              <FiShield size={24} className="text-[#365FB3]" />
              <h2 className="text-xl font-bold text-[#1F3F80]">
                Segurança e conta
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#1F3F80]">
              Escolha como deseja proteger as ações importantes da sua conta.
            </p>

            <div className="my-6 border-t border-[#A8BED6]" />

            <section className="rounded-2xl border border-[#A8BED6] bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FF] text-[#365FB3]">
                  <FiShield size={22} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-[#1F3F80]">
                      Proteção por senha
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        senhaResponsavelObrigatoria
                          ? "bg-[#E7F5EC] text-[#247A43]"
                          : "bg-[#FFF3D6] text-[#855A00]"
                      }`}
                    >
                      {senhaResponsavelObrigatoria ? "Ativada" : "Desativada"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#617A98]">
                    {senhaResponsavelObrigatoria
                      ? "Sua senha é solicitada antes de ações sensíveis."
                      : "Ações sensíveis podem ser feitas sem pedir sua senha."}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-[#F5F8FC] p-3">
                <span className="font-semibold text-[#1F3F80]">
                  Pedir senha do responsável
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={senhaResponsavelObrigatoria}
                  aria-label="Pedir senha do responsável"
                  onClick={() =>
                    alterarPreferenciaSenha(!senhaResponsavelObrigatoria)
                  }
                  disabled={
                    !preferenciaDisponivel || salvandoPreferencia
                  }
                  className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-4 focus:ring-[#365FB3]/25 disabled:cursor-not-allowed disabled:opacity-50 ${
                    senhaResponsavelObrigatoria
                      ? "bg-[#365FB3]"
                      : "bg-[#94A3B8]"
                  }`}
                >
                  <span
                    className={`absolute left-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                      senhaResponsavelObrigatoria
                        ? "translate-x-6"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#617A98]">
                {senhaResponsavelObrigatoria
                  ? "Para desativar esta proteção, confirme sua senha uma última vez."
                  : "Você pode reativar esta proteção a qualquer momento."}
              </p>

              {erroPreferencia && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
                >
                  {erroPreferencia}
                </p>
              )}
              {salvandoPreferencia && (
                <p className="mt-3 flex items-center gap-2 text-sm text-[#365FB3]">
                  <Spinner tamanho={16} />
                  Salvando preferência...
                </p>
              )}
            </section>

            <div className="my-6 border-t border-[#A8BED6]" />

            <section>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#617A98]">
                Ações da conta
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={sair}
                  className="group flex min-h-[128px] w-full flex-col items-start justify-between rounded-2xl border border-[#BCD0E2] bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#365FB3] hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#365FB3]/20 sm:p-4"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0FF] text-[#365FB3] transition group-hover:bg-[#DCE8FF]">
                    <FiLogOut size={20} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold leading-tight text-[#1F3F80] sm:text-base">
                      Sair da conta
                    </span>
                    <span className="mt-1 block text-xs text-[#617A98]">
                      Encerrar sessão
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={pedirConfirmacaoExclusao}
                  className="group flex min-h-[128px] w-full flex-col items-start justify-between rounded-2xl border border-red-200 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-red-400 hover:bg-red-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200 sm:p-4"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 transition group-hover:bg-red-100">
                    <FiTrash2 size={20} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold leading-tight text-red-700 sm:text-base">
                      Excluir conta
                    </span>
                    <span className="mt-1 block text-xs leading-snug text-red-600">
                      Apagar conta e perfis
                    </span>
                  </span>
                </button>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <SenhaModal
        isOpen={!!acaoPendente}
        titulo="Confirme sua senha"
        mensagem={
          acaoPendente === "excluir"
            ? "Digite sua senha atual para excluir a conta."
            : acaoPendente === "sair"
              ? "Digite sua senha atual para sair da conta."
              : acaoPendente === "desativar-protecao"
                ? "Digite sua senha atual para desativar os pedidos de senha."
              : "Digite sua senha atual para salvar as alterações."
        }
        onClose={() => setAcaoPendente(null)}
        onConfirm={aoConfirmarSenha}
      />
    </div>
  );
}
