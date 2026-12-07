import { motion } from "framer-motion";
// Light route transition (fade only, no slide-up on every block)
export default function Page({ children, className = "" }) {
  return (
    <motion.div className={className} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
      {children}
    </motion.div>
  );
}
