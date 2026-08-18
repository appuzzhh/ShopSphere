import "./CheckOut.css";
import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Banknote,
  Smartphone,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  Loader2,
  X,
} from "lucide-react";

import laptopImg from "../assets/laptop.webp";
import smartphoneImg from "../assets/smartphone.webp";
import headphoneImg from "../assets/headphone.webp";
import mouseImg from "../assets/gamingmouse.webp";

const PAYMENT_OPTIONS = [
  {
    value: "Cash on Delivery",
    label: "Cash on Delivery",
    desc: "Pay when your order arrives",
    icon: Banknote,
  },
  {
    value: "UPI",
    label: "UPI",
    desc: "Pay instantly via GPay, PhonePe, Paytm",
    icon: Smartphone,
  },
  {
    value: "Card",
    label: "Credit / Debit Card",
    desc: "Visa, Mastercard, RuPay accepted",
    icon: CreditCard,
  },
];

function CheckOut() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [cartItems, setCartItems] = useState([]);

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

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const cart = JSON.parse(localStorage.getItem(cartKey)) || [];
      setCartItems(Array.isArray(cart) ? cart : []);
    } catch {
      setCartItems([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getImage = (productName) => {
    const nm = productName?.toLowerCase() || "";
    if (nm.includes("laptop")) return laptopImg;
    if (nm.includes("headphone")) return headphoneImg;
    if (nm.includes("smartphone") || nm.includes("phone")) return smartphoneImg;
    if (nm.includes("mouse")) return mouseImg;
    return laptopImg;
  };

  // Remove a product entirely from checkout (also updates localStorage cart)
  const removeCheckoutItem = (id) => {
    const updated = cartItems.filter((item) => item.id !== id);
    setCartItems(updated);
    localStorage.setItem(cartKey, JSON.stringify(updated));
  };

  // Group cart into { product, quantity } so orders reflect correct quantity/total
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

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price || 0), 0);

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!address.trim()) newErrors.address = "Address is required";
    if (!phone.trim()) newErrors.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(phone.trim()))
      newErrors.phone = "Enter a valid 10-digit phone number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const placeOrder = async () => {
    if (!validate()) return;

    if (!user) {
      navigate("/login");
      return;
    }

    if (groupedItems.length === 0) {
      alert("Your cart is empty");
      return;
    }

    setSubmitting(true);

    try {
      for (const { product, quantity } of groupedItems) {
        const order = {
          userId: user.id,
          customerName: name,
          address: address,
          phone: phone,
          productName: product.name,
          productId: product.id,
          price: product.price,
          quantity: quantity,
          totalAmount: product.price * quantity,
          status: "Pending",
          paymentMethod: paymentMethod,
          paymentStatus:
            paymentMethod === "Cash on Delivery" ? "Pending" : "Paid",
        };

        const response = await fetch("http://localhost:5298/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(order),
        });

        if (!response.ok) throw new Error("Failed to place order");
      }

      localStorage.removeItem(cartKey);
      navigate("/myorders");
    } catch (error) {
      console.error(error);
      alert("Unable to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (groupedItems.length === 0) {
    return (
      <div className="checkout-container">
        <div className="checkout-empty">
          <span className="checkout-empty__icon">
            <ShoppingBag size={36} />
          </span>
          <h2>Your cart is empty</h2>
          <p>Add some products before checking out.</p>
          <Link to="/products" className="btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      <div className="checkout-layout">
        {/* ---------- Left: shipping + payment form ---------- */}
        <div className="checkout-form">
          <div className="checkout-section">
            <h3>Shipping Details</h3>

            <div className="form-field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={errors.name ? "input-error" : ""}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label>Delivery Address</label>
              <textarea
                placeholder="House no, street, city, pincode"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={errors.address ? "input-error" : ""}
                rows={3}
              />
              {errors.address && (
                <span className="field-error">{errors.address}</span>
              )}
            </div>

            <div className="form-field">
              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={errors.phone ? "input-error" : ""}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
          </div>

          <div className="checkout-section">
            <h3>Payment Method</h3>

            <div className="payment-options">
              {PAYMENT_OPTIONS.map(({ value, label, desc, icon: Icon }) => (
                <label
                  key={value}
                  className={`payment-option${
                    paymentMethod === value ? " payment-option--active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={paymentMethod === value}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span className="payment-option__icon">
                    <Icon size={20} />
                  </span>
                  <span className="payment-option__text">
                    <strong>{label}</strong>
                    <small>{desc}</small>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* ---------- Right: order summary ---------- */}
        <div className="checkout-summary">
          <h3>Order Summary</h3>

          <div className="checkout-summary__items">
            {groupedItems.map(({ product, quantity }) => (
              <div className="summary-item" key={product.id}>
                <img src={getImage(product.name)} alt={product.name} />
                <div className="summary-item__info">
                  <p className="summary-item__name">{product.name}</p>
                  <p className="summary-item__qty">Qty: {quantity}</p>
                </div>
                <p className="summary-item__price">
                  ₹{product.price * quantity}
                </p>
                <button
                  className="summary-item__remove"
                  onClick={() => removeCheckoutItem(product.id)}
                  aria-label={`Remove ${product.name}`}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="checkout-summary__divider" />

          <div className="checkout-summary__row">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="checkout-summary__row">
            <span>Shipping</span>
            <span className="free-tag">Free</span>
          </div>

          <div className="checkout-summary__divider" />

          <div className="checkout-summary__row checkout-summary__total">
            <span>Total</span>
            <span>₹{subtotal}</span>
          </div>

          <button
            className="place-order-btn"
            onClick={placeOrder}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="spin" />
                Placing Order...
              </>
            ) : (
              "Place Order"
            )}
          </button>

          <div className="checkout-summary__trust">
            <ShieldCheck size={13} />
            Safe & secure checkout
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckOut;