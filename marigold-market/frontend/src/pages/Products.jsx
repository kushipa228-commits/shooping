import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import api from "../api";
import Page from "../components/Page";
import ProductCard from "../components/ProductCard";

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const category = params.get("category") || "";
  const [search, setSearch] = useState(params.get("search") || "");

  useEffect(() => { api.get("/categories/").then((r) => setCats(r.data)); }, []);
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api.get("/products/", { params: { category: category || undefined, search: search || undefined } })
        .then((r) => setProducts(r.data)).finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [category, search]);

  const pick = (id) => setParams(id ? { category: id } : {});

  return (
    <Page className="container section">
      <h1 className="h2">Shop</h1>
      <div className="toolbar">
        <div className="search"><FiSearch /><input placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" /></div>
        <div className="chips">
          <button className={`chip ${!category ? "on" : ""}`} onClick={() => pick("")}>All</button>
          {cats.map((c) => <button key={c.id} className={`chip ${category === String(c.id) ? "on" : ""}`} onClick={() => pick(c.id)}>{c.name}</button>)}
        </div>
      </div>
      {loading ? <p className="muted">Loading products…</p> :
        products.length === 0 ? <div className="empty"><h3>No products found</h3><p className="muted">Try a different search or category.</p></div> :
        <div className="grid">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </Page>
  );
}
