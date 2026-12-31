import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const links = [
  { label: 'Home', to: '/' },
  { label: 'Predict', to: '/predict' },
  { label: 'About', to: '/about' },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Primary navigation">
        <NavLink className="brand" to="/" onClick={closeMenu}>
          <img
            className="brand-logo"
            src="/car-worth-ai-logo.png"
            alt=""
            aria-hidden="true"
          />
          <span>Car Worth <strong>AI</strong></span>
        </NavLink>

        <button
          className="menu-toggle"
          type="button"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>

        <div className={`nav-links ${isOpen ? 'is-open' : ''}`}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              to={link.to}
              onClick={closeMenu}
            >
              {link.label}
            </NavLink>
          ))}
          <NavLink className="button button-small" to="/predict" onClick={closeMenu}>
            Predict Price
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
