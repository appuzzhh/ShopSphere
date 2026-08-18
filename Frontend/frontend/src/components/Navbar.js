import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Search, Menu, X } from "lucide-react";
import "../styles/Navbar.css";
import logo from "../assets/logo.svg";

function Navbar() {
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  let user = null;

  try {
    const userData = localStorage.getItem("user");

    if (userData && userData !== "undefined" && userData !== "null") {
      user = JSON.parse(userData);
    }
  } catch (err) {
    console.error("Invalid user data:", err);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    navigate("/");
    window.location.reload();
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/products?search=${encodeURIComponent(query.trim())}`);
      setShowSearch(false);
      setQuery("");
    }
  };

  const linkClass = ({ isActive }) => (isActive ? "active" : "");

  return (
    <nav className={`navbar${mobileMenuOpen ? " nav-open" : ""}`}>
      <div className="navbar__row">
        <h2 className="logo">
          <img src={logo} alt="ShopSphere logo" className="logo-icon" />
          Shop<span>Sphere</span>
        </h2>

        <button
          type="button"
          className="nav-toggle"
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`nav-panel${mobileMenuOpen ? " open" : ""}`}>
        <div className="nav-links">
          <NavLink to="/" end className={linkClass} onClick={() => setMobileMenuOpen(false)}>
            Home
          </NavLink>

          <NavLink to="/products" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
            Products
          </NavLink>

          {user && (
            <>
              <NavLink to="/cart" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                Cart
              </NavLink>
              <NavLink to="/myorders" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
                My Orders
              </NavLink>
            </>
          )}

          {user?.role === "Admin" && (
            <NavLink to="/admin" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
              Admin
            </NavLink>
          )}
        </div>

        <form
          className={`nav-search${showSearch ? " nav-search--open" : ""}`}
          onSubmit={handleSearchSubmit}
        >
          {showSearch && (
            <input
              type="text"
              className="nav-search__input"
              placeholder="Search products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              onBlur={() => !query && setShowSearch(false)}
            />
          )}
          <button
            type={showSearch ? "submit" : "button"}
            className="nav-search__btn"
            aria-label="Search"
            onClick={() => !showSearch && setShowSearch(true)}
          >
            <Search size={18} />
          </button>
        </form>

        <div className="user-section">
          {user ? (
            <>
              <span className="welcome">Welcome, {user.name}</span>

              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <NavLink to="/login" className={linkClass} onClick={() => setMobileMenuOpen(false)}>
              Login
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;