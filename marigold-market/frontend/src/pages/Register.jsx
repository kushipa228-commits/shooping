import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { parseError } from "../api";
import Field from "../components/Field";
import Page from "../components/Page";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ username: "", email: "", password: "", confirm: "" });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!/^[A-Za-z0-9_]{3,30}$/.test(f.username)) v.username = "Use 3–30 letters, numbers or underscores.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) v.email = "Enter a valid email address.";
    if (f.password.length < 8) v.password = "Password must be at least 8 characters.";
    else if (/^\d+$/.test(f.password)) v.password = "Password can't be only numbers.";
    if (f.confirm !== f.password) v.confirm = "Passwords don't match.";
    setErr(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      await register({ username: f.username, email: f.email, password: f.password });
      toast.success("Account created. Log in to continue.");
      nav("/login");
    } catch (x) {
      const p = parseError(x);
      setErr(p.fields);
      toast.error(p.message);
      setBusy(false);
    }
  };

  return (
    <Page className="auth">
      <form className="card form auth-card" onSubmit={submit} noValidate>
        <h1 className="h2">Create your account</h1>
        <Field label="Username" value={f.username} onChange={set("username")} error={err.username} autoComplete="username" />
        <Field label="Email" type="email" value={f.email} onChange={set("email")} error={err.email} autoComplete="email" />
        <Field label="Password" type="password" value={f.password} onChange={set("password")} error={err.password} autoComplete="new-password" />
        <Field label="Confirm password" type="password" value={f.confirm} onChange={set("confirm")} error={err.confirm} autoComplete="new-password" />
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
        <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </Page>
  );
}
