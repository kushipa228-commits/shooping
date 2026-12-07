import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { parseError } from "../api";
import Field from "../components/Field";
import Page from "../components/Page";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ username: "", password: "" });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!f.username.trim()) v.username = "Enter your username.";
    if (!f.password) v.password = "Enter your password.";
    setErr(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      const u = await login(f.username.trim(), f.password);
      toast.success(`Welcome back, ${u.username}`);
      nav(u.is_staff ? "/admin" : state?.from || "/dashboard", { replace: true });
    } catch (x) {
      setErr({ password: x?.response?.status === 401 ? "Username or password is incorrect." : parseError(x).message });
      setBusy(false);
    }
  };

  return (
    <Page className="auth">
      <form className="card form auth-card" onSubmit={submit} noValidate>
        <h1 className="h2">Log in</h1>
        <Field label="Username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} error={err.username} autoComplete="username" />
        <Field label="Password" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={err.password} autoComplete="current-password" />
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
        <p className="muted">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </Page>
  );
}
