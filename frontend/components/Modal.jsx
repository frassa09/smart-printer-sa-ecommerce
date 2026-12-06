import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

// Janela usada pelo login, cadastro e confirmações.
// Fecha no X, na tecla Esc ou clicando fora (issue #39: "o cadastro não fecha").
export const Modal = ({ isOpen, onClose, titulo, children, largura = "max-w-sm" }) => {
  useEffect(() => {
    if (!isOpen) return;
    const fecharNoEsc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", fecharNoEsc);
    return () => window.removeEventListener("keydown", fecharNoEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Portal no <body>: dentro do header (que tem backdrop-blur) o "fixed" ficaria preso nele
  return createPortal(
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-carvao/50 p-4 animate-fade-in"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className={`relative w-full ${largura} rounded-xl bg-papel p-7 shadow-[0_18px_50px_-12px_rgba(42,36,32,0.35)]`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 rounded-full p-2 text-texto-suave transition-colors hover:bg-pessego hover:text-tijolo"
        >
          <X size={20} />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
};
