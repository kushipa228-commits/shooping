import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { money } from "../api";
import Page from "../components/Page";

export default function MyOrders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { api.get("/orders/").then((r) => setOrders(r.data)); }, []);
  if (!orders) return <Page className="container section"><p className="muted">Loading orders…</p></Page>;
  return (
    <Page className="container section">
      <h1 className="h2">My orders</h1>
      {orders.length === 0 ? <div className="empty"><h3>No orders yet</h3><Link to="/products" className="btn btn-primary">Start shopping</Link></div> :
        <div className="stack">
          {orders.map((o) => (
            <div key={o.id} className="card order">
              <div className="order-head">
                <div><b>Order #{o.id}</b><div className="muted small">{new Date(o.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</div></div>
                <span className={`status s-${o.status}`}>{o.status}</span>
                <strong>{money(o.total)}</strong>
              </div>
              <ul>{o.items.map((i) => <li key={i.id}><span>{i.name} × {i.quantity}</span><span>{money(i.price * i.quantity)}</span></li>)}</ul>
              <p className="muted small">Ships to {o.full_name}, {o.address}, {o.city} {o.pincode}</p>
            </div>
          ))}
        </div>}
    </Page>
  );
}
