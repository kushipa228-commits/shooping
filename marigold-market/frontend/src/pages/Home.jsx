import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight, FiLock, FiRefreshCw, FiTruck } from "react-icons/fi";
import api, { money } from "../api";
import Page from "../components/Page";
import ProductCard from "../components/ProductCard";

const perks = [
  [FiTruck, "Delivery tracked to your door", "Follow every order from pending to delivered."],
  [FiRefreshCw, "Stock you can trust", "Quantities update live, so what you see is what's left."],
  [FiLock, "Secure accounts", "Token-based sign-in and validated checkout forms."],
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  useEffect(() => {
    api.get("/products/").then((r) => setProducts(r.data));
    api.get("/categories/").then((r) => setCats(r.data));
  }, []);
  const stack = products.slice(0, 3);

  return (
    <Page>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>Everyday things,<br />picked with care.</h1>
            <p className="lead">Browse electronics, fashion and home essentials. Add to your cart, check out in a minute and track the order.</p>
            <div className="row">
              <Link to="/products" className="btn btn-primary btn-lg">Start shopping <FiArrowRight /></Link>
              <Link to="/register" className="btn btn-ghost btn-lg">Create account</Link>
            </div>
          </div>
          {/* The one orchestrated moment: product cards fan out on load */}
          <div className="fan" aria-hidden="true">
            {stack.map((p, i) => (
              <motion.div key={p.id} className="fan-card"
                initial={{ rotate: 0, x: 0, y: 40, opacity: 0 }}
                animate={{ rotate: (i - 1) * 9, x: (i - 1) * 78, y: Math.abs(i - 1) * 18, opacity: 1 }}
                transition={{ delay: 0.15 + i * 0.12, type: "spring", stiffness: 120, damping: 14 }}>
                <img src={p.image_url} alt="" />
                <div><b>{p.name}</b><span>{money(p.price)}</span></div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head"><h2>Shop by category</h2><Link to="/products">See all products</Link></div>
        <div className="chips">
          {cats.map((c) => <Link key={c.id} to={`/products?category=${c.id}`} className="chip">{c.name} <span>{c.product_count}</span></Link>)}
        </div>
      </section>

      <section className="container section">
        <div className="section-head"><h2>New arrivals</h2></div>
        <div className="grid">{products.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="container section perks">
        {perks.map(([Icon, t, d]) => (
          <div key={t} className="perk"><Icon /><h3>{t}</h3><p className="muted">{d}</p></div>
        ))}
      </section>
    </Page>
  );
}
