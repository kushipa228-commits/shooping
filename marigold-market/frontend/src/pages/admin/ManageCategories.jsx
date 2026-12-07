import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import api, { parseError } from "../../api";
import Field from "../../components/Field";
import Modal from "../../components/Modal";

const blank = { name: "", description: "" };

export default function ManageCategories() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(null);   // null = closed
  const [err, setErr] = useState({});
  const load = () => api.get("/categories/").then((r) => setRows(r.data));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setErr({ name: "Enter a category name (2+ characters)." });
    try {
      form.id ? await api.put(`/categories/${form.id}/`, form) : await api.post("/categories/", form);
      toast.success(form.id ? "Category updated" : "Category added");
      setForm(null); setErr({}); load();
    } catch (x) { setErr(parseError(x).fields); }
  };
  const del = async (c) => {
    if (!confirm(`Delete "${c.name}"? Its products will become uncategorised.`)) return;
    await api.delete(`/categories/${c.id}/`); toast.success("Category deleted"); load();
  };

  return (
    <>
      <div className="section-head"><h1 className="h2">Categories</h1><button className="btn btn-primary" onClick={() => { setErr({}); setForm(blank); }}><FiPlus /> Add category</button></div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Description</th><th>Products</th><th /></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}><td><b>{c.name}</b></td><td>{c.description || "—"}</td><td>{c.product_count}</td>
                <td className="actions">
                  <button className="icon-btn" aria-label={`Edit ${c.name}`} onClick={() => { setErr({}); setForm(c); }}><FiEdit2 /></button>
                  <button className="icon-btn danger" aria-label={`Delete ${c.name}`} onClick={() => del(c)}><FiTrash2 /></button>
                </td></tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="4" className="muted">No categories yet. Add your first one.</td></tr>}
          </tbody>
        </table>
      </div>
      <Modal open={!!form} title={form?.id ? "Edit category" : "Add category"} onClose={() => setForm(null)}>
        {form && <form className="form" onSubmit={save} noValidate>
          <Field label="Name" value={form.name} error={err.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Field label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button className="btn btn-primary">Save category</button>
        </form>}
      </Modal>
    </>
  );
}
