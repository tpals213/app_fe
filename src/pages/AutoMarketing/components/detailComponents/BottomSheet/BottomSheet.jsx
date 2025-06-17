// BottomSheet.jsx
import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const Backdrop = ({ onClick }) => (
  <motion.div
    className="fixed inset-0 bg-black bg-opacity-50 z-40"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClick}
  />
);

const BottomSheet = ({ isOpen, onClose, children, height = "h-[50%]" }) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <Backdrop onClick={onClose} />
        <motion.div
          className={`fixed bottom-0 left-0 right-0 bg-white z-50 rounded-t-2xl shadow-lg ${height}`}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.3 }}
        >
          <div className="p-6 overflow-auto h-full">{children}</div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

export default BottomSheet;
