import { Link } from "react-router-dom";
import { FiShoppingCart } from "react-icons/fi";
import { motion } from "framer-motion";
import { money } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";

export default function ProductCard({ p }) {
  const { user } = useAuth();
  const { add } = useCart();
  const nav = useNavigate();
  const buy = () => (user ? !user.is_staff && add(p.id) : nav("/login", { state: { from: "/products" } }));
  return (
    <motion.article className="card product" whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300 }}>
      <Link to={`/products/${p.id}`} className="thumb">
        {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" /> : <div className="thumb-empty" />}
        {p.stock === 0 && <span className="tag tag-out">Sold out</span>}
      </Link>
      <div className="product-body">
        <span className="muted small">{p.category_name || "Uncategorised"}</span>
        <Link to={`/products/${p.id}`}><h3>{p.name}</h3></Link>
        <div className="product-foot">
          <strong>{money(p.price)}</strong>
          <button className="btn btn-primary btn-sm" disabled={p.stock === 0 || user?.is_staff} onClick={buy}><FiShoppingCart /> Add</button>
        </div>
      </div>
    </motion.article>
  );
}
