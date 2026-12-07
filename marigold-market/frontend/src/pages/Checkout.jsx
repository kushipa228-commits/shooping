import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api, { money, parseError } from "../api";
import Field from "../components/Field";
import Page from "../components/Page";
import { useCart } from "../context/CartContext";

const validate = (f) => {
  const e = {};
  if (f.full_name.trim().length < 3) e.full_name = "Enter your full name.";
  if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = "Enter a valid 10-digit mobile number.";
  if (f.address.trim().length < 10) e.address = "Enter your full address (at least 10 characters).";
  if (f.city.trim().length < 2) e.city = "Enter your city.";
  if (!/^\d{6}$/.test(f.pincode)) e.pincode = "PIN code must be 6 digits.";
  return e;
};

export default function Checkout() {
  const { items, total, refresh } = useCart();
  const nav = useNavigate();
  const [f, setF] = useState({ full_name: "", phone: "", address: "", city: "", pincode: "" });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (items.length === 0 && !busy) return <Navigate to="/cart" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(f);
    setErr(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      await api.post("/orders/", f);
      await refresh();
      toast.success("Order placed!");
      nav("/orders");
    } catch (x) {
      const p = parseError(x);
      setErr(p.fields);
      toast.error(p.message);
      setBusy(false);
    }
  };

  return (
    <Page className="container section">
      <h1 className="h2">Checkout</h1>
      <div className="cart">
        <form className="card form" onSubmit={submit} noValidate>
          <h3>Delivery details</h3>
          <Field label="Full name" value={f.full_name} onChange={set("full_name")} error={err.full_name} autoComplete="name" />
          <Field label="Mobile number" value={f.phone} onChange={set("phone")} error={err.phone} inputMode="numeric" maxLength={10} autoComplete="tel" />
          <Field as="textarea" rows={3} label="Address" value={f.address} onChange={set("address")} error={err.address} />
          <div className="two">
            <Field label="City" value={f.city} onChange={set("city")} error={err.city} />
            <Field label="PIN code" value={f.pincode} onChange={set("pincode")} error={err.pincode} inputMode="numeric" maxLength={6} />
          </div>
          <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? "Placing order…" : `Place order · ${money(total)}`}</button>
          <p className="muted small">Payment is collected on delivery.</p>
        </form>
        <aside className="card summary">
          <h3>Your items</h3>
          {items.map((i) => <div key={i.id} className="sum-row"><span>{i.product.name} × {i.quantity}</span><span>{money(i.quantity * i.product.price)}</span></div>)}
          <div className="sum-row total"><span>Total</span><span>{money(total)}</span></div>
        </aside>
      </div>
    </Page>
  );
}
