import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { money } from "../api";
import Page from "../components/Page";
import { useCart } from "../context/CartContext";
const getImage = (img) => {
  if (!img) return "";
  if (img.startsWith("http")) return img;
  return `http://127.0.0.1:8001${img}`;
};

export default function Cart() {
  const { items, update, remove, total } = useCart();
  if (items.length === 0)
    return <Page className="container section"><div className="empty"><h3>Your cart is empty</h3><p className="muted">Add something you like and it will show up here.</p><Link to="/products" className="btn btn-primary">Browse products</Link></div></Page>;

  return (
    <Page className="container section">
      <h1 className="h2">Your cart</h1>
      <div className="cart">
        <div className="cart-list">
          <AnimatePresence initial={false}>
            {items.map((i) => (
              <motion.div key={i.id} layout className="cart-row card" exit={{ opacity: 0, x: -40 }}>
                <img src={getImage(i.product.image_url)} alt="" />
                <div className="grow"><Link to={`/products/${i.product.id}`}><b>{i.product.name}</b></Link><div className="muted">{money(i.product.price)} each</div></div>
                <div className="qty">
                  <button onClick={() => i.quantity > 1 && update(i.id, i.quantity - 1)} aria-label="Decrease"><FiMinus /></button>
                  <span>{i.quantity}</span>
                  <button onClick={() => update(i.id, i.quantity + 1)} aria-label="Increase"><FiPlus /></button>
                </div>
                <strong className="line">{money(i.quantity * i.product.price)}</strong>
                <button className="icon-btn danger" onClick={() => remove(i.id)} aria-label={`Remove ${i.product.name}`}><FiTrash2 /></button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <aside className="card summary">
          <h3>Order summary</h3>
          <div className="sum-row"><span>Subtotal</span><span>{money(total)}</span></div>
          <div className="sum-row"><span>Delivery</span><span className="ok">Free</span></div>
          <div className="sum-row total"><span>Total</span><span>{money(total)}</span></div>
          <Link to="/checkout" className="btn btn-primary btn-lg block">Go to checkout</Link>
        </aside>
      </div>
    </Page>
  );
}
