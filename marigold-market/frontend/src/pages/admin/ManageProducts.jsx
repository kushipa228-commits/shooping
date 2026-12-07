import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import api, { money, parseError } from "../../api";
import Field from "../../components/Field";
import Modal from "../../components/Modal";

const blank = { name: "", category: "", price: "", stock: "", image_url: "", description: "" };

export default function ManageProducts() {
  const [rows, setRows] = useState([]);
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState({});
  const load = () => api.get("/products/").then((r) => setRows(r.data));
  useEffect(() => { load(); api.get("/categories/").then((r) => setCats(r.data)); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const v = {};
    if (form.name.trim().length < 2) v.name = "Enter a product name.";
    if (!(Number(form.price) > 0)) v.price = "Price must be greater than zero.";
    if (!/^\d+$/.test(String(form.stock))) v.stock = "Stock must be a whole number (0 or more).";
    if (form.image_url && !/^https?:\/\//.test(form.image_url)) v.image_url = "Image link must start with http:// or https://";
    setErr(v);
    if (Object.keys(v).length) return;
    const body = { ...form, category: form.category || null };
    try {
      form.id ? await api.put(`/products/${form.id}/`, body) : await api.post("/products/", body);
      toast.success(form.id ? "Product updated" : "Product added");
      setForm(null); load();
    } catch (x) { setErr(parseError(x).fields); }
  };
  const del = async (p) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    await api.delete(`/products/${p.id}/`); toast.success("Product deleted"); load();
  };

  return (
    <>
      <div className="section-head"><h1 className="h2">Products</h1><button className="btn btn-primary" onClick={() => { setErr({}); setForm(blank); }}><FiPlus /> Add product</button></div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="prod-cell">{p.image_url && <img src={p.image_url} alt="" />}<b>{p.name}</b></td>
                <td>{p.category_name || "—"}</td><td>{money(p.price)}</td>
                <td className={p.stock <= 5 ? "error" : ""}>{p.stock}</td>
                <td className="actions">
                  <button className="icon-btn" aria-label={`Edit ${p.name}`} onClick={() => { setErr({}); setForm({ ...p, category: p.category || "" }); }}><FiEdit2 /></button>
                  <button className="icon-btn danger" aria-label={`Delete ${p.name}`} onClick={() => del(p)}><FiTrash2 /></button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="5" className="muted">No products yet. Add your first one.</td></tr>}
          </tbody>
        </table>
      </div>
      <Modal open={!!form} title={form?.id ? "Edit product" : "Add product"} onClose={() => setForm(null)}>
        {form && <form className="form" onSubmit={save} noValidate>
          <Field label="Name" value={form.name} onChange={set("name")} error={err.name} />
          <Field as="select" label="Category" value={form.category} onChange={set("category")} error={err.category}>
            <option value="">Uncategorised</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Field>
          <div className="two">
            <Field label="Price (₹)" type="number" min="0" step="0.01" value={form.price} onChange={set("price")} error={err.price} />
            <Field label="Stock" type="number" min="0" value={form.stock} onChange={set("stock")} error={err.stock} />
          </div>
          <Field label="Image link" value={form.image_url} onChange={set("image_url")} error={err.image_url} placeholder="https://…" />
          <Field as="textarea" rows={3} label="Description" value={form.description} onChange={set("description")} />
          <button className="btn btn-primary">Save product</button>
        </form>}
      </Modal>
    </>
  );
}
