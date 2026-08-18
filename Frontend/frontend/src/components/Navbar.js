import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import "../styles/Navbar.css";
import logo from "../assets/logo.svg";

function Navbar() {
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");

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
    <nav className="navbar">
      <h2 className="logo">
        <img src={logo} alt="ShopSphere logo" className="logo-icon" />
        Shop<span>Sphere</span>
      </h2>

      <div className="nav-links">
        <NavLink to="/" end className={linkClass}>
          Home
        </NavLink>

        <NavLink to="/products" className={linkClass}>
          Products
        </NavLink>

        {user && (
          <>
            <NavLink to="/cart" className={linkClass}>
              Cart
            </NavLink>
            <NavLink to="/myorders" className={linkClass}>
              My Orders
            </NavLink>
          </>
        )}

        {user?.role === "Admin" && (
          <NavLink to="/admin" className={linkClass}>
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
          <NavLink to="/login" className={linkClass}>
            Login
          </NavLink>
        )}
      </div>
    </nav>
  );
}

export default Navbar;