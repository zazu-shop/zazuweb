// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\components\Navbar.jsx
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import MiniCarrito from "./MiniCarrito";
import NavDropdown from "./NavDropdown";
import "./navbar.css";

const LINKS = [
  { to: "/", label: "Inicio" },
  { to: "/grimorio", label: "El Grimorio" },
  { to: "/bazar", label: "Bazar" },
  { to: "/baul", label: "El Baúl" },
  { to: "/pedido-personalizado", label: "A tu medida" },
  { to: "/bitacora/cartas", label: "Cartas" },
  { to: "/taller/planes", label: "Planes" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [conScroll, setConScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => setConScroll(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`zz-nav ${conScroll ? "zz-nav--scrolled" : ""}`}>
      <div className="container zz-nav__inner">
        <NavLink to="/" className="zz-nav__brand" onClick={() => setOpen(false)}>
          <img src="/logo/icon-white.png" alt="" className="zz-nav__mark" />
          <span>ZAZU</span>
        </NavLink>

        <button
          className="zz-nav__toggle"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Abrir menú"
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`zz-nav__links ${open ? "zz-nav__links--open" : ""}`}>
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => (isActive ? "is-active" : "")}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
          <NavDropdown onNavegar={() => setOpen(false)} />
          <MiniCarrito />
        </nav>
      </div>
    </header>
  );
}