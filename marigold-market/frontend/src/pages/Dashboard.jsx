import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiClock, FiShoppingCart, FiTrendingUp } from "react-icons/fi";
import api, { money } from "../api";
import Page from "../components/Page";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [s, setS] = useState(null);
  useEffect(() => { api.get("/stats/me/").then((r) => setS(r.data)); }, []);
  return (
    <Page className="container section">
      <h1 className="h2">Hello, {user.username}</h1>
      {!s ? <p className="muted">Loading…</p> : (
        <>
          <div className="stats">
            <div className="card stat"><FiClock /><b>{s.orders}</b><span>Orders placed</span></div>
            <div className="card stat"><FiTrendingUp /><b>{money(s.spent)}</b><span>Total spent</span></div>
            <div className="card stat"><FiShoppingCart /><b>{s.cart_items}</b><span>Items in cart</span></div>
          </div>
          <div className="section-head"><h2>Recent orders</h2><Link to="/orders">View all</Link></div>
          {s.recent.length === 0 ? <div className="empty"><p className="muted">You haven't ordered anything yet.</p><Link to="/products" className="btn btn-primary">Browse products</Link></div> :
            <div className="stack">{s.recent.map((o) => (
              <div key={o.id} className="card order-head pad"><b>Order #{o.id}</b><span className={`status s-${o.status}`}>{o.status}</span><strong>{money(o.total)}</strong></div>
            ))}</div>}
        </>
      )}
    </Page>
  );
}
