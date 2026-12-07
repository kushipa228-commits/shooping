import { useEffect, useState } from "react";
import { FiBox, FiDollarSign, FiLayers, FiShoppingBag, FiUsers } from "react-icons/fi";
import api, { money } from "../../api";

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get("/stats/admin/").then((r) => setS(r.data)); }, []);
  if (!s) return <p className="muted">Loading…</p>;
  const cards = [[FiDollarSign, money(s.revenue), "Revenue"], [FiShoppingBag, s.orders, "Orders"], [FiBox, s.products, "Products"], [FiLayers, s.categories, "Categories"], [FiUsers, s.customers, "Customers"]];
  return (
    <>
      <h1 className="h2">Overview</h1>
      <div className="stats">{cards.map(([I, v, l]) => <div key={l} className="card stat"><I /><b>{v}</b><span>{l}</span></div>)}</div>
      <div className="two">
        <div className="card pad"><h3>Orders by status</h3>
          {s.by_status.length === 0 ? <p className="muted">No orders yet.</p> : s.by_status.map((r) => <div key={r.status} className="sum-row"><span className={`status s-${r.status}`}>{r.status}</span><b>{r.count}</b></div>)}
        </div>
        <div className="card pad"><h3>Low stock (5 or fewer)</h3>
          {s.low_stock.length === 0 ? <p className="muted">All products are well stocked.</p> : s.low_stock.map((p) => <div key={p.id} className="sum-row"><span>{p.name}</span><b className="error">{p.stock} left</b></div>)}
        </div>
      </div>
    </>
  );
}
