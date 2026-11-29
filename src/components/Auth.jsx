import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useStore } from "../lib/store";

export default function Auth() {
  const { login, signup } = useStore();
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [showPass, setShowPass] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await signup(email, password);
        setNotice("Conta criada! Se o Supabase pedir confirmação de email, verifique sua caixa de entrada.");
        setMode("login");
      }
    } catch (err) {
      setError(err.message || "Erro ao autenticar");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-card p-6">
        <h1 className="mb-1 text-center text-xl font-bold text-ink">LifeQuest</h1>
        <p className="mb-6 text-center text-sm text-soft">
          {mode === "login" ? "Entre para acessar seus dados" : "Crie sua conta"}
        </p>

        <form onSubmit={submit} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-lg border border-line bg-app px-3 py-2.5 text-sm text-ink outline-none focus:border-soft"
          />
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha (mín. 6 caracteres)"
              className="w-full rounded-lg border border-line bg-app px-3 py-2.5 pr-10 text-sm text-ink outline-none focus:border-soft"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              title={showPass ? "Esconder senha" : "Mostrar senha"}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-soft hover:text-ink"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
          {notice && <p className="text-xs text-sage-400">{notice}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-accent py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <button
          onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setNotice(""); }}
          className="mt-4 w-full text-center text-xs text-soft hover:text-ink"
        >
          {mode === "login" ? "Não tem conta? Criar uma" : "Já tem conta? Entrar"}
        </button>

        <p className="mt-6 text-center text-[10px] leading-relaxed text-soft/60">
          Seus dados ficam privados — cada conta só acessa o próprio diário, hábitos e planos.
        </p>
      </div>
    </div>
  );
}
