import { NavLink, Outlet } from "react-router-dom";
import { FiBox, FiGrid, FiLayers, FiTruck } from "react-icons/fi";
import Page from "./Page";

export default function AdminLayout() {
  const link = ({ isActive }) => (isActive ? "active" : "");
  return (
    <Page className="container admin">
      <aside className="admin-side">
        <NavLink to="/admin" end className={link}><FiGrid /> Overview</NavLink>
        <NavLink to="/admin/products" className={link}><FiBox /> Products</NavLink>
        <NavLink to="/admin/categories" className={link}><FiLayers /> Categories</NavLink>
        <NavLink to="/admin/orders" className={link}><FiTruck /> Orders</NavLink>
        <a href="http://127.0.0.1:8000/admin/" target="_blank" rel="noreferrer">Django admin panel</a>
      </aside>
      <section className="admin-main"><Outlet /></section>
    </Page>
  );
}
