import { createContext, useCallback, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { parseError } from "../api";
import { useAuth } from "./AuthContext";

const CartCtx = createContext(null);
export const useCart = () => useContext(CartCtx);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  const refresh = useCallback(async () => {
    if (!user || user.is_staff) return setItems([]);
    try { setItems((await api.get("/cart/")).data); } catch { setItems([]); }
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const add = async (product_id, quantity = 1) => {
    try {
      await api.post("/cart/", { product_id, quantity });
      await refresh();
      toast.success("Added to cart");
      return true;
    } catch (e) { toast.error(parseError(e).message); return false; }
  };
  const update = async (id, quantity) => {
    try { await api.patch(`/cart/${id}/`, { quantity }); await refresh(); }
    catch (e) { toast.error(parseError(e).message); }
  };
  const remove = async (id) => { await api.delete(`/cart/${id}/`); await refresh(); toast.success("Removed from cart"); };

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const total = items.reduce((s, i) => s + i.quantity * Number(i.product.price), 0);
  return <CartCtx.Provider value={{ items, add, update, remove, refresh, count, total }}>{children}</CartCtx.Provider>;
}
