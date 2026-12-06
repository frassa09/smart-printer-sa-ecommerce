import { ShoppingBag, User, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { LoginModal } from "./LoginModal";
import { CadastroModal } from "./CadastroModal";
import { MinhasReservasDropdown } from "./MinhasReservasDropdown";
import { Modal } from "./Modal";
import { Logo } from "./Logo";
import { formatarMoeda } from "../src/utils/formatarMoeda";

// Lê o usuário logado do localStorage
const lerUsuarioLogado = () => {
  const storedUser = localStorage.getItem("@Restaurante:user");
  return storedUser ? JSON.parse(storedUser) : null;
};

const estiloDoLink = ({ isActive }) =>
  `rounded-full px-4 py-2 transition-colors ${
    isActive ? "bg-pessego text-tijolo" : "text-carvao hover:bg-pessego/60 hover:text-tijolo"
  }`;

export const Header = ({ qtdItens = 0, valor = 0 }) => {
  const [modalType, setModalType] = useState(null); // null, 'login', 'register' ou 'sair'
  const [user, setUser] = useState(lerUsuarioLogado);
  const isApp = window.matchMedia("(display-mode: standalone)").matches;

  useEffect(() => {
    const loadUserSession = () => setUser(lerUsuarioLogado());
    const abrirModalLogin = () => setModalType("login");
    // auth-change: disparado no login/logout | abrir-login: pedido de outra tela
    window.addEventListener("auth-change", loadUserSession);
    window.addEventListener("abrir-login", abrirModalLogin);
    return () => {
      window.removeEventListener("auth-change", loadUserSession);
      window.removeEventListener("abrir-login", abrirModalLogin);
    };
  }, []);

  // Se for PWA, não renderiza nada
  if (isApp) return null;

  const canManageMenu = user?.role === "ADMIN" || (user?.role === "EMPLOYEE" && user?.isActive === true);

  const handleLogout = () => {
    localStorage.removeItem("@Restaurante:token");
    localStorage.removeItem("@Restaurante:user");
    setModalType(null);
    window.dispatchEvent(new Event("auth-change")); // Atualiza o Header na hora
  };

  const closeModal = () => setModalType(null);

  return (
    <header className="relative z-[1000] lg:sticky lg:top-0 w-full border-b border-linha bg-papel/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-4">
        <Logo />

        <nav aria-label="Navegação principal">
          <ul className="flex flex-wrap items-center gap-1">
            <li>
              <NavLink to="/" end className={estiloDoLink}>
                Mesa e Data
              </NavLink>
            </li>
            <li>
              <NavLink to="/cardapio" end className={estiloDoLink}>
                Cardápio Antecipado
              </NavLink>
            </li>
            {/* ADMIN ou EMPLOYEE ativo gerenciam pratos e preços */}
            {canManageMenu && (
              <li>
                <NavLink to="/cardapio/admin" className={estiloDoLink}>
                  Gerenciar Cardápio
                </NavLink>
              </li>
            )}
            {/* Exclusivo para ADMIN */}
            {user?.role === "ADMIN" && (
              <li>
                <NavLink to="/employees" className={estiloDoLink}>
                  Equipe
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        {user ? (
          <div className="flex flex-wrap items-center gap-3">
            <MinhasReservasDropdown />

            {qtdItens > 0 && (
              <div className="flex items-center gap-2 rounded-full bg-pessego px-3 py-2 text-tijolo">
                <ShoppingBag size={18} />
                <code>
                  {qtdItens} {qtdItens === 1 ? "item" : "itens"} · {formatarMoeda(valor)}
                </code>
              </div>
            )}

            <div className="flex items-center gap-1 rounded-full border border-linha bg-papel py-1 pl-4 pr-1">
              <span className="max-w-40 truncate text-sm text-carvao" title={user.name}>
                {user.name}
              </span>
              <button
                onClick={() => setModalType("sair")}
                aria-label="Sair da conta"
                title="Sair da conta"
                className="rounded-full p-2 text-texto-suave transition-colors hover:bg-pessego hover:text-tijolo"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setModalType("login")}
            className="flex items-center gap-2 rounded-full bg-tijolo px-5 py-2.5 text-papel transition-colors hover:bg-tijolo-escuro"
          >
            <User size={18} />
            Entrar ou cadastrar
          </button>
        )}
      </div>

      <LoginModal
        isOpen={modalType === "login"}
        onClose={closeModal}
        onSwitchToRegister={() => setModalType("register")}
      />

      <CadastroModal
        isOpen={modalType === "register"}
        onClose={closeModal}
        onSwitchToLogin={() => setModalType("login")}
      />

      {/* Confirmação antes de sair (issue #52) */}
      <Modal isOpen={modalType === "sair"} onClose={closeModal} titulo="Sair da conta">
        <h2 className="pr-8 text-2xl text-carvao">Deseja sair da conta?</h2>
        <p className="mt-2 text-texto-suave">
          Os itens que você escolheu e ainda não confirmou serão perdidos.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={closeModal}
            className="rounded-lg border border-linha px-5 py-2.5 text-carvao transition-colors hover:bg-creme"
          >
            Não, continuar
          </button>
          <button
            onClick={handleLogout}
            className="rounded-lg bg-tijolo px-5 py-2.5 text-papel transition-colors hover:bg-tijolo-escuro"
          >
            Sim, sair
          </button>
        </div>
      </Modal>
    </header>
  );
};
