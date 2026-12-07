import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FiGrid, FiLogOut, FiMenu, FiShoppingBag, FiShoppingCart, FiUser, FiX } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const close = () => setOpen(false);
  const out = () => { logout(); close(); nav("/"); };

  return (
    <header className="nav">
      <div className="container nav-row">
        <Link to="/" className="brand" onClick={close}><FiShoppingBag /> Marigold Market</Link>
        <button className="icon-btn menu-btn" aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <FiX /> : <FiMenu />}</button>
        <nav className={`nav-links ${open ? "open" : ""}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <NavLink to="/products" onClick={close}>Shop</NavLink>
          {user && !user.is_staff && <NavLink to="/orders" onClick={close}>My orders</NavLink>}
          {user && <NavLink to={user.is_staff ? "/admin" : "/dashboard"} onClick={close}><FiGrid /> {user.is_staff ? "Admin" : "Dashboard"}</NavLink>}
          {user && !user.is_staff && (
            <NavLink to="/cart" onClick={close} className="cart-link"><FiShoppingCart /> Cart
              <AnimatePresence>{count > 0 && <motion.span key={count} className="badge" initial={{ scale: 0.4 }} animate={{ scale: 1 }}>{count}</motion.span>}</AnimatePresence>
            </NavLink>
          )}
          {user ? (
            <button className="btn btn-ghost" onClick={out}><FiLogOut /> Log out</button>
          ) : (
            <>
              <NavLink to="/login" onClick={close}><FiUser /> Log in</NavLink>
              <Link to="/register" className="btn btn-primary" onClick={close}>Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
