import "./Cart.css";
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../services/ProductServices";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Bookmark,
  Tag,
  Calendar,
  Sparkles,
  X,
} from "lucide-react";

import laptopImg from "../assets/laptop.webp";
import smartphoneImg from "../assets/smartphone.webp";
import headphoneImg from "../assets/headphone.webp";
import mouseImg from "../assets/gamingmouse.webp";

const COUPONS = {
  SAVE10: { type: "percent", value: 10, label: "10% off" },
  FLAT100: { type: "flat", value: 100, label: "₹100 off" },
};

const TAX_RATE = 0.05; // 5% GST

function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");

  let user = null;

  try {
    const userData = localStorage.getItem("user");

    if (userData && userData !== "undefined" && userData !== "null") {
      user = JSON.parse(userData);
    }
  } catch (err) {
    console.error("Invalid user:", err);
    localStorage.removeItem("user");
  }

  const cartKey = user ? `cart_${user.email}` : "cart_guest";
  const savedKey = user ? `saved_${user.email}` : "saved_guest";

  useEffect(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem(cartKey)) || [];
      setCartItems(Array.isArray(savedCart) ? savedCart : []);
    } catch {
      setCartItems([]);
    }

    try {
      const savedLater = JSON.parse(localStorage.getItem(savedKey)) || [];
      setSavedItems(Array.isArray(savedLater) ? savedLater : []);
    } catch {
      setSavedItems([]);
    }
  }, [cartKey, savedKey]);

  useEffect(() => {
    const loadRecommended = async () => {
      try {
        const data = await getProducts();
        let list = [];

        if (Array.isArray(data)) list = data;
        else if (Array.isArray(data.$values)) list = data.$values;
        else if (Array.isArray(data.data)) list = data.data;

        const cartIds = new Set(cartItems.map((i) => i.id));
        setRecommended(list.filter((p) => !cartIds.has(p.id)).slice(0, 4));
      } catch (err) {
        console.error(err);
        setRecommended([]);
      }
    };
    loadRecommended();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartItems.length]);

  const saveCart = (updated) => {
    setCartItems(updated);
    localStorage.setItem(cartKey, JSON.stringify(updated));
  };

  const saveSavedItems = (updated) => {
    setSavedItems(updated);
    localStorage.setItem(savedKey, JSON.stringify(updated));
  };

  // Group flat cart array into { product, quantity } per unique id
  const groupedItems = useMemo(() => {
    const map = new Map();

    cartItems.forEach((item) => {
      if (map.has(item.id)) {
        map.get(item.id).quantity += 1;
      } else {
        map.set(item.id, { product: item, quantity: 1 });
      }
    });

    return Array.from(map.values());
  }, [cartItems]);

  const totalItems = cartItems.length;
  const subtotal = cartItems.reduce(
    (total, item) => total + (item.price || 0),
    0
  );

  const discount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === "percent") {
      return Math.round((subtotal * appliedCoupon.value) / 100);
    }
    return Math.min(appliedCoupon.value, subtotal);
  }, [appliedCoupon, subtotal]);

  const taxableAmount = subtotal - discount;
  const tax = Math.round(taxableAmount * TAX_RATE);
  const total = taxableAmount + tax;

  const deliveryEstimate = useMemo(() => {
    const fmt = (d) =>
      d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const start = new Date();
    start.setDate(start.getDate() + 4);
    const end = new Date();
    end.setDate(end.getDate() + 7);
    return `${fmt(start)} – ${fmt(end)}`;
  }, []);

  const increaseQty = (product) => saveCart([...cartItems, product]);

  const decreaseQty = (id) => {
    const index = cartItems.findIndex((item) => item.id === id);
    if (index === -1) return;
    const updated = [...cartItems];
    updated.splice(index, 1);
    saveCart(updated);
  };

  const removeItem = (id) => {
    saveCart(cartItems.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    if (window.confirm("Remove all items from your cart?")) {
      saveCart([]);
      setAppliedCoupon(null);
    }
  };

  const moveToSaved = (product) => {
    saveCart(cartItems.filter((item) => item.id !== product.id));
    if (!savedItems.some((item) => item.id === product.id)) {
      saveSavedItems([...savedItems, product]);
    }
  };

  const moveToCart = (product) => {
    saveSavedItems(savedItems.filter((item) => item.id !== product.id));
    saveCart([...cartItems, product]);
  };

  const removeSaved = (id) => {
    saveSavedItems(savedItems.filter((item) => item.id !== id));
  };

  const addRecommended = (product) => {
    saveCart([...cartItems, product]);
    alert(product.name + " Added To Cart");
  };

  const applyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    const found = COUPONS[code];
    if (found) {
      setAppliedCoupon({ code, ...found });
      setCouponError("");
    } else {
      setAppliedCoupon(null);
      setCouponError("Invalid coupon code");
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  };

  const getImage = (productName) => {
    const name = productName?.toLowerCase() || "";
    if (name.includes("laptop")) return laptopImg;
    if (name.includes("headphone")) return headphoneImg;
    if (name.includes("smartphone") || name.includes("phone"))
      return smartphoneImg;
    if (name.includes("mouse")) return mouseImg;
    return laptopImg;
  };

  if (cartItems.length === 0 && savedItems.length === 0) {
    return (
      <div className="cart-container">
        <div className="cart-empty">
          <span className="cart-empty__icon">
            <ShoppingBag size={40} />
          </span>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything to your cart yet.</p>
          <Link to="/products" className="btn-primary">
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <div className="cart-header__actions">
          {cartItems.length > 0 && (
            <button className="clear-cart-btn" onClick={clearCart}>
              <Trash2 size={14} />
              Clear Cart
            </button>
          )}
          <Link to="/products" className="continue-shopping-link">
            <ArrowLeft size={15} />
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="cart-layout">
        {/* ---------- Cart items list ---------- */}
        <div className="cart-items">
          {cartItems.length === 0 ? (
            <p className="no-items-text">
              Your cart is empty. Check your saved items below.
            </p>
          ) : (
            groupedItems.map(({ product, quantity }) => (
              <div className="cart-item" key={product.id}>
                <img
                  src={getImage(product.name)}
                  alt={product.name}
                  className="cart-image"
                />

                <div className="cart-item__info">
                  <h3>{product.name}</h3>
                  <p className="cart-item__unit-price">
                    ₹{product.price} each
                  </p>

                  <div className="qty-stepper">
                    <button
                      onClick={() => decreaseQty(product.id)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span>{quantity}</span>
                    <button
                      onClick={() => increaseQty(product)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    className="save-later-btn"
                    onClick={() => moveToSaved(product)}
                  >
                    <Bookmark size={13} />
                    Save for later
                  </button>
                </div>

                <div className="cart-item__right">
                  <p className="cart-item__line-total">
                    ₹{product.price * quantity}
                  </p>
                  <button
                    className="remove-btn"
                    onClick={() => removeItem(product.id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}

          {/* ---------- Saved for later ---------- */}
          {savedItems.length > 0 && (
            <div className="saved-section">
              <h3 className="saved-section__title">
                Saved For Later ({savedItems.length})
              </h3>

              {savedItems.map((product) => (
                <div className="cart-item cart-item--saved" key={product.id}>
                  <img
                    src={getImage(product.name)}
                    alt={product.name}
                    className="cart-image"
                  />

                  <div className="cart-item__info">
                    <h3>{product.name}</h3>
                    <p className="cart-item__unit-price">₹{product.price}</p>
                  </div>

                  <div className="cart-item__right">
                    <button
                      className="move-to-cart-btn"
                      onClick={() => moveToCart(product)}
                    >
                      Move to Cart
                    </button>
                    <button
                      className="remove-btn"
                      onClick={() => removeSaved(product.id)}
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ---------- Recommended products ---------- */}
          {recommended.length > 0 && (
            <div className="recommended-section">
              <h3 className="recommended-section__title">
                <Sparkles size={16} />
                You Might Also Like
              </h3>

              <div className="recommended-grid">
                {recommended.map((product) => (
                  <div className="recommended-card" key={product.id}>
                    <img
                      src={product.imageUrl || getImage(product.name)}
                      alt={product.name}
                      onError={(e) => {
                        e.target.src = getImage(product.name);
                      }}
                    />
                    <p className="recommended-card__name">{product.name}</p>
                    <p className="recommended-card__price">
                      ₹{product.price}
                    </p>
                    <button onClick={() => addRecommended(product)}>
                      Add to Cart
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ---------- Order summary ---------- */}
        {cartItems.length > 0 && (
          <div className="order-summary">
            <h2>Order Summary</h2>

            <form className="coupon-form" onSubmit={applyCoupon}>
              <div className="coupon-input-wrap">
                <Tag size={15} />
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  disabled={!!appliedCoupon}
                />
              </div>
              {appliedCoupon ? (
                <button
                  type="button"
                  className="coupon-remove-btn"
                  onClick={removeCoupon}
                >
                  <X size={14} />
                </button>
              ) : (
                <button type="submit" className="coupon-apply-btn">
                  Apply
                </button>
              )}
            </form>

            {appliedCoupon && (
              <p className="coupon-success">
                "{appliedCoupon.code}" applied — {appliedCoupon.label}
              </p>
            )}
            {couponError && <p className="coupon-error">{couponError}</p>}

            <p className="coupon-hint">Try: SAVE10 or FLAT100</p>

            <div className="order-summary__divider" />

            <div className="order-summary__row">
              <span>Subtotal ({totalItems} items)</span>
              <span>₹{subtotal}</span>
            </div>

            {discount > 0 && (
              <div className="order-summary__row order-summary__row--discount">
                <span>Discount</span>
                <span>-₹{discount}</span>
              </div>
            )}

            <div className="order-summary__row">
              <span>Tax (GST 5%)</span>
              <span>₹{tax}</span>
            </div>

            <div className="order-summary__row">
              <span>Shipping</span>
              <span className="free-tag">Free</span>
            </div>

            <div className="order-summary__divider" />

            <div className="order-summary__row order-summary__total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>

            <div className="delivery-estimate">
              <Calendar size={14} />
              Estimated delivery: <strong>{deliveryEstimate}</strong>
            </div>

            <Link to="/checkout" className="checkout-btn">
              Proceed To Checkout
            </Link>

            <div className="order-summary__trust">
              <span>
                <ShieldCheck size={14} />
                Secure Checkout
              </span>
              <span>
                <Truck size={14} />
                Fast Delivery
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;