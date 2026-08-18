import "./Products.css";
import { useState, useEffect, useMemo } from "react";
import { getProducts } from "../services/ProductServices";
import { Link, useSearchParams } from "react-router-dom";
import {
  Heart,
  Star,
  LayoutGrid,
  List,
  PackageSearch,
  Loader2,
  X,
} from "lucide-react";

import laptopImg from "../assets/laptop.webp";
import smartphoneImg from "../assets/smartphone.webp";
import headphoneImg from "../assets/headphone.webp";
import mouseImg from "../assets/gamingmouse.webp";

const PAGE_SIZE = 8;

function Products() {
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

  const userData = localStorage.getItem("user");

  let user = null;

  try {
    if (userData && userData !== "undefined" && userData !== "null") {
      user = JSON.parse(userData);
    }
  } catch (e) {
    localStorage.removeItem("user");
    user = null;
  }
  const cartKey = user ? `cart_${user.email}` : "cart_guest";
  const wishlistKey = user ? `wishlist_${user.email}` : "wishlist_guest";

  useEffect(() => {
    loadProducts();

    const savedCart = JSON.parse(localStorage.getItem(cartKey) || "[]");
    setCartItems(savedCart);

    const savedWishlist = JSON.parse(
      localStorage.getItem(wishlistKey) || "[]"
    );
    setWishlist(savedWishlist);
  }, [cartKey, wishlistKey]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, categoryFilter, priceMin, priceMax, sortOrder]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await getProducts();
      let list = [];

      if (Array.isArray(data)) list = data;
      else if (Array.isArray(data.$values)) list = data.$values;
      else if (Array.isArray(data.data)) list = data.data;

      setProducts(list);
    } catch (err) {
      console.error(err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    const updated = [...cartItems, product];
    setCartItems(updated);
    localStorage.setItem(cartKey, JSON.stringify(updated));
    alert(product.name + " Added To Cart");
  };

  const toggleWishlist = (id) => {
    const updated = wishlist.includes(id)
      ? wishlist.filter((w) => w !== id)
      : [...wishlist, id];
    setWishlist(updated);
    localStorage.setItem(wishlistKey, JSON.stringify(updated));
  };

  const getFallbackImage = (name = "") => {
    name = name.toLowerCase();
    if (name.includes("laptop")) return laptopImg;
    if (name.includes("headphone")) return headphoneImg;
    if (name.includes("smartphone") || name.includes("phone"))
      return smartphoneImg;
    if (name.includes("mouse")) return mouseImg;
    return laptopImg;
  };

  const getCategory = (name = "") => {
    name = name.toLowerCase();
    if (name.includes("laptop")) return "Laptops";
    if (name.includes("headphone")) return "Audio";
    if (name.includes("mouse")) return "Accessories";
    if (name.includes("smartphone") || name.includes("phone"))
      return "Smartphones";
    if (name.includes("watch")) return "Smartwatches";
    return "Other";
  };

  // Deterministic pseudo rating (3.5 - 4.9) so it stays consistent per product
  const getRating = (id) => {
    const variation = (id % 15) / 10;
    return Math.min(4.9, 3.5 + variation).toFixed(1);
  };

  // Deterministic badge so it stays consistent per product
  const getBadge = (id) => {
    if (id % 7 === 0) return "New";
    if (id % 5 === 0) return "Sale";
    return null;
  };

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => getCategory(p.name)));
    return ["All", ...Array.from(set)];
  }, [products]);

  // ---- Filter pipeline: search -> category -> price -> sort ----
  const filteredProducts = useMemo(() => {
    let list = products;

    if (searchQuery) {
      list = list.filter((p) =>
        (p.name || "").toLowerCase().includes(searchQuery)
      );
    }

    if (categoryFilter !== "All") {
      list = list.filter((p) => getCategory(p.name) === categoryFilter);
    }

    if (priceMin !== "") {
      list = list.filter((p) => p.price >= Number(priceMin));
    }

    if (priceMax !== "") {
      list = list.filter((p) => p.price <= Number(priceMax));
    }

    list = [...list];
    if (sortOrder === "lowToHigh") list.sort((a, b) => a.price - b.price);
    if (sortOrder === "highToLow") list.sort((a, b) => b.price - a.price);

    return list;
  }, [products, searchQuery, categoryFilter, priceMin, priceMax, sortOrder]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const resetFilters = () => {
    setCategoryFilter("All");
    setPriceMin("");
    setPriceMax("");
    setSortOrder("");
  };

  return (
    <div className="products-container">
      <h1>Products</h1>

      {searchQuery && (
        <p className="search-info">
          Showing results for "<strong>{searchParams.get("search")}</strong>"
          — {filteredProducts.length} found
        </p>
      )}

      <h3>Cart Items : {cartItems.length}</h3>

      <div className="products-layout">
        {/* ---------- Sidebar filters ---------- */}
        <aside className="filters-sidebar">
          <div className="filters-block">
            <h4>Category</h4>
            <div className="filters-category-list">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`filter-chip${
                    categoryFilter === cat ? " filter-chip--active" : ""
                  }`}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="filters-block">
            <h4>Price Range</h4>
            <div className="price-range-inputs">
              <input
                type="number"
                placeholder="Min"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
              />
              <span>–</span>
              <input
                type="number"
                placeholder="Max"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
              />
            </div>
          </div>

          <button className="reset-filters-btn" onClick={resetFilters}>
            <X size={14} />
            Reset Filters
          </button>
        </aside>

        {/* ---------- Main content ---------- */}
        <div className="products-main">
          <div className="products-toolbar">
            <div className="sort-buttons">
              <button
                className={sortOrder === "lowToHigh" ? "active" : ""}
                onClick={() => setSortOrder("lowToHigh")}
              >
                Price: Low → High
              </button>

              <button
                className={sortOrder === "highToLow" ? "active" : ""}
                onClick={() => setSortOrder("highToLow")}
              >
                Price: High → Low
              </button>
            </div>

            <div className="view-toggle">
              <button
                className={viewMode === "grid" ? "active" : ""}
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                className={viewMode === "list" ? "active" : ""}
                onClick={() => setViewMode("list")}
                aria-label="List view"
              >
                <List size={16} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="state-message">
              <Loader2 size={32} className="spin" />
              <p>Loading products...</p>
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="state-message">
              <PackageSearch size={40} />
              <p>No products found</p>
              <button className="reset-filters-btn" onClick={resetFilters}>
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={`products-grid ${
                  viewMode === "list" ? "list-view" : ""
                }`}
              >
                {visibleProducts.map((product) => {
                  const badge = getBadge(product.id);
                  const isWishlisted = wishlist.includes(product.id);

                  return (
                    <div className="product-card" key={product.id}>
                      {badge && (
                        <span
                          className={`product-badge product-badge--${badge.toLowerCase()}`}
                        >
                          {badge}
                        </span>
                      )}

                      <button
                        className={`wishlist-btn${
                          isWishlisted ? " wishlist-btn--active" : ""
                        }`}
                        onClick={() => toggleWishlist(product.id)}
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          size={16}
                          fill={isWishlisted ? "currentColor" : "none"}
                        />
                      </button>

                      <img
                        src={product.imageUrl || getFallbackImage(product.name)}
                        alt={product.name}
                        className="product-image"
                        onError={(e) => {
                          e.target.src = getFallbackImage(product.name);
                        }}
                      />

                      <div className="product-info">
                        <h3>
                          <Link to={`/products/${product.id}`}>
                            {product.name}
                          </Link>
                        </h3>

                        <div className="product-rating">
                          <Star size={13} fill="currentColor" strokeWidth={0} />
                          <span>{getRating(product.id)}</span>
                        </div>

                        <p className="product-price">₹{product.price}</p>

                        <button onClick={() => addToCart(product)}>
                          Add To Cart
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {hasMore && (
                <div className="load-more-wrap">
                  <button
                    className="load-more-btn"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Load More
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Products;