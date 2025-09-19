// components/PortalModal.jsx
import { createPortal } from "react-dom";

export default function PortalModal({ children }) {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
}
