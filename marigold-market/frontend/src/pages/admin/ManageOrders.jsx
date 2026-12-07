import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
import api, { money } from "../../api";

const STATUSES = ["pending", "shipped", "delivered", "cancelled"];

export default function ManageOrders() {
  const [rows, setRows] = useState([]);
  const load = () => api.get("/orders/").then((r) => setRows(r.data));
  useEffect(() => { load(); }, []);

  const setStatus = async (o, status) => {
    await api.patch(`/orders/${o.id}/`, { status });
    toast.success(`Order #${o.id} marked ${status}`); load();
  };
  const del = async (o) => {
    if (!confirm(`Delete order #${o.id}? This cannot be undone.`)) return;
    await api.delete(`/orders/${o.id}/`); toast.success("Order deleted"); load();
  };

  return (
    <>
      <h1 className="h2">Orders</h1>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td><b>#{o.id}</b><div className="muted small">{new Date(o.created_at).toLocaleDateString("en-IN")}</div></td>
                <td>{o.full_name}<div className="muted small">{o.username} · {o.city}</div></td>
                <td className="small">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</td>
                <td>{money(o.total)}</td>
                <td><select className={`status-select s-${o.status}`} value={o.status} onChange={(e) => setStatus(o, e.target.value)} aria-label={`Status for order ${o.id}`}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
                <td className="actions"><button className="icon-btn danger" aria-label={`Delete order ${o.id}`} onClick={() => del(o)}><FiTrash2 /></button></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="6" className="muted">No orders yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
