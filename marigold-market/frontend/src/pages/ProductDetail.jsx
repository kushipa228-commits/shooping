import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiMinus, FiPlus, FiShoppingCart } from "react-icons/fi";
import api, { money } from "../api";
import Page from "../components/Page";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function ProductDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  const [missing, setMissing] = useState(false);
  const { user } = useAuth();
  const { add } = useCart();
  const nav = useNavigate();

  useEffect(() => { api.get(`/products/${id}/`).then((r) => setP(r.data)).catch(() => setMissing(true)); }, [id]);
  if (missing) return <Page className="container section"><div className="empty"><h3>Product not found</h3><Link to="/products">Back to shop</Link></div></Page>;
  if (!p) return <Page className="container section"><p className="muted">Loading…</p></Page>;

  const buy = async () => {
    if (!user) return nav("/login", { state: { from: `/products/${id}` } });
    if (await add(p.id, qty)) nav("/cart");
  };

  return (
    <Page className="container section">
      <Link to="/products" className="back"><FiArrowLeft /> All products</Link>
      <div className="detail">
        <div className="detail-img">{p.image_url && <img src={p.image_url} alt={p.name} />}</div>
        <div>
          <span className="muted">{p.category_name || "Uncategorised"}</span>
          <h1 className="h2">{p.name}</h1>
          <p className="price">{money(p.price)}</p>
          <p className="lead-sm">{p.description || "No description yet."}</p>
          <p className={p.stock > 0 ? "ok" : "error"}>{p.stock > 0 ? `${p.stock} in stock` : "Sold out"}</p>
          {p.stock > 0 && !user?.is_staff && (
            <div className="row">
              <div className="qty">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><FiMinus /></button>
                <span>{qty}</span>
                <button onClick={() => setQty(Math.min(p.stock, qty + 1))} aria-label="Increase"><FiPlus /></button>
              </div>
              <button className="btn btn-primary btn-lg" onClick={buy}><FiShoppingCart /> Add to cart</button>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
