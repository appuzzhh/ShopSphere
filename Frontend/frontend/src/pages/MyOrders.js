import "./MyOrders.css";
import { useEffect, useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  PackageSearch,
  Loader2,
  Clock,
  PackageCheck,
  Truck,
  CheckCircle2,
  XCircle,
  Search,
  ChevronDown,
  Download,
  RotateCcw,
  Ban,
} from "lucide-react";

const STATUS_STEPS = ["Pending", "Packed", "Shipped", "Delivered"];
const FILTER_TABS = ["All", "Pending", "Packed", "Shipped", "Delivered"];

const STATUS_META = {
  Pending: {
    color: "#f59e0b",
    icon: Clock,
    message: "Your order has been placed successfully.",
  },
  Packed: {
    color: "#0ea5e9",
    icon: PackageCheck,
    message: "Your order has been packed.",
  },
  Shipped: {
    color: "#6366f1",
    icon: Truck,
    message: "Your order is on the way.",
  },
  Delivered: {
    color: "#16a34a",
    icon: CheckCircle2,
    message: "Your order has been delivered.",
  },
  Cancelled: {
    color: "#ef4444",
    icon: XCircle,
    message: "This order has been cancelled.",
  },
};

// Orders API base — adjust if your backend route differs
const API_BASE = "http://localhost:5298/api/orders";

function StatusStepper({ status }) {
  if (status === "Cancelled") {
    return (
      <div className="status-cancelled">
        <XCircle size={16} />
        Order Cancelled
      </div>
    );
  }

  const currentIndex = STATUS_STEPS.indexOf(status);

  return (
    <div className="status-stepper">
      {STATUS_STEPS.map((step, index) => {
        const isDone = index <= currentIndex;
        return (
          <div className="status-stepper__step" key={step}>
            <div className="status-stepper__track">
              <span
                className={`status-stepper__dot${isDone ? " status-stepper__dot--done" : ""}`}
              />
              {index < STATUS_STEPS.length - 1 && (
                <span
                  className={`status-stepper__line${index < currentIndex ? " status-stepper__line--done" : ""}`}
                />
              )}
            </div>
            <span
              className={`status-stepper__label${isDone ? " status-stepper__label--done" : ""}`}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [expandedIds, setExpandedIds] = useState([]);
  const [cancellingId, setCancellingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadOrders = async () => {
    let user = null;

    try {
      const userData = localStorage.getItem("user");
      if (userData && userData !== "undefined" && userData !== "null") {
        user = JSON.parse(userData);
      }
    } catch (err) {
      console.error("Invalid user data", err);
      localStorage.removeItem("user");
    }

    if (!user) {
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/user/${user.id}`);
      if (!response.ok) throw new Error("Failed to load orders");

      const data = await response.json();
      let list = [];

      if (Array.isArray(data)) list = data;
      else if (Array.isArray(data.$values)) list = data.$values;
      else if (Array.isArray(data.data)) list = data.data;

      setOrders(list);
    } catch (error) {
      console.error(error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // ---------- Cancel order ----------
  const cancelOrder = async (order) => {
    if (!window.confirm(`Cancel order #${order.id}?`)) return;

    setCancellingId(order.id);
    try {
      const response = await fetch(`${API_BASE}/${order.id}/cancel`, {
        method: "PUT",
      });

      if (!response.ok) throw new Error("Cancel failed");

      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, status: "Cancelled" } : o
        )
      );
    } catch (err) {
      console.error(err);
      alert(
        "Couldn't cancel the order right now. Please check the /cancel API endpoint or try again later."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // ---------- Reorder ----------
  const reorder = (order) => {
    let user = null;
    try {
      const userData = localStorage.getItem("user");
      if (userData && userData !== "undefined" && userData !== "null") {
        user = JSON.parse(userData);
      }
    } catch {
      user = null;
    }

    const cartKey = user ? `cart_${user.email}` : "cart_guest";
    const existingCart = JSON.parse(localStorage.getItem(cartKey) || "[]");

    // Assumes order has a productId field — adjust if your order object
    // stores the product reference under a different name.
    const product = {
      id: order.productId ?? order.id,
      name: order.productName,
      price: order.price,
    };

    const quantity = order.quantity || 1;
    const additions = Array.from({ length: quantity }, () => product);

    localStorage.setItem(
      cartKey,
      JSON.stringify([...existingCart, ...additions])
    );

    alert(`${order.productName} added to cart!`);
    navigate("/cart");
  };

  // ---------- Invoice ----------
  const downloadInvoice = (order) => {
    const win = window.open("", "_blank", "width=700,height=800");
    if (!win) {
      alert("Please allow pop-ups to download the invoice.");
      return;
    }

    win.document.write(`
      <html>
        <head>
          <title>Invoice - Order #${order.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; color: #111827; }
            h1 { color: #0F766E; margin-bottom: 4px; }
            .muted { color: #6B7280; font-size: 13px; margin-bottom: 24px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { text-align: left; padding: 10px; border-bottom: 1px solid #E5E7EB; font-size: 14px; }
            .total-row td { font-weight: bold; font-size: 16px; }
            .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; background: #0F766E; color: white; font-size: 12px; }
          </style>
        </head>
        <body>
          <h1>ShopSphere</h1>
          <p class="muted">Invoice for Order #${order.id}</p>

          <table>
            <tr><th>Product</th><td>${order.productName}</td></tr>
            <tr><th>Customer</th><td>${order.customerName}</td></tr>
            <tr><th>Order Date</th><td>${
              order.orderDate ? new Date(order.orderDate).toLocaleString() : "-"
            }</td></tr>
            <tr><th>Quantity</th><td>${order.quantity}</td></tr>
            <tr><th>Unit Price</th><td>₹${order.price}</td></tr>
            <tr><th>Payment Method</th><td>${order.paymentMethod || "Cash on Delivery"}</td></tr>
            <tr><th>Payment Status</th><td>${order.paymentStatus || "Pending"}</td></tr>
            <tr><th>Order Status</th><td><span class="badge">${order.status}</span></td></tr>
            <tr class="total-row"><td>Total Amount</td><td>₹${order.totalAmount}</td></tr>
          </table>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  // ---------- Filter + search pipeline ----------
  const filteredOrders = useMemo(() => {
    let list = orders;

    if (statusFilter !== "All") {
      list = list.filter((o) => o.status === statusFilter);
    }

    const query = searchText.trim().toLowerCase();
    if (query) {
      list = list.filter(
        (o) =>
          String(o.id).includes(query) ||
          (o.productName || "").toLowerCase().includes(query)
      );
    }

    return list;
  }, [orders, statusFilter, searchText]);

  return (
    <div className="orders-container">
      <div className="orders-header">
        <h1>My Orders</h1>
        {orders.length > 0 && (
          <span className="orders-count">{orders.length} orders</span>
        )}
      </div>

      {!loading && orders.length > 0 && (
        <div className="orders-toolbar">
          <div className="orders-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by order ID or product..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <div className="orders-filter-tabs">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                className={statusFilter === tab ? "active" : ""}
                onClick={() => setStatusFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="state-message">
          <Loader2 size={32} className="spin" />
          <p>Loading your orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="state-message">
          <PackageSearch size={40} />
          <p>No orders found</p>
          <Link to="/products" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="state-message">
          <PackageSearch size={40} />
          <p>No orders match your search/filter</p>
        </div>
      ) : (
        <div className="orders-list">
          {filteredOrders.map((order) => {
            const meta = STATUS_META[order.status] || {};
            const StatusIcon = meta.icon;
            const isExpanded = expandedIds.includes(order.id);
            const canCancel = ["Pending", "Packed"].includes(order.status);

            return (
              <div className="order-card" key={order.id}>
                <button
                  className="order-card__top"
                  onClick={() => toggleExpand(order.id)}
                >
                  <div className="order-card__top-left">
                    <p className="order-card__id">Order #{order.id}</p>
                    <p className="order-card__date">
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString(
                            "en-IN",
                            { day: "numeric", month: "short", year: "numeric" }
                          )
                        : "-"}{" "}
                      · {order.productName}
                    </p>
                  </div>

                  <div className="order-card__top-right">
                    <span
                      className="order-card__status-badge"
                      style={{ background: meta.color || "#6b7280" }}
                    >
                      {StatusIcon && <StatusIcon size={14} />}
                      {order.status}
                    </span>
                    <strong className="order-card__total-inline">
                      ₹{order.totalAmount}
                    </strong>
                    <ChevronDown
                      size={18}
                      className={`chevron${isExpanded ? " chevron--open" : ""}`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="order-card__details">
                    <div className="order-card__body">
                      <div className="order-card__product">
                        <h3>{order.productName}</h3>
                        <p className="order-card__customer">
                          Customer: {order.customerName}
                        </p>

                        <div className="order-card__meta">
                          <span>Qty: {order.quantity}</span>
                          <span>Price: ₹{order.price}</span>
                          <span>
                            Payment: {order.paymentMethod || "Cash on Delivery"}
                          </span>
                          <span
                            className={`payment-status payment-status--${
                              order.paymentStatus === "Paid" ? "paid" : "pending"
                            }`}
                          >
                            {order.paymentStatus || "Pending"}
                          </span>
                        </div>
                      </div>

                      <div className="order-card__total">
                        <span>Total</span>
                        <strong>₹{order.totalAmount}</strong>
                      </div>
                    </div>

                    <StatusStepper status={order.status} />

                    {meta.message && (
                      <p className="order-card__note">{meta.message}</p>
                    )}

                    <div className="order-card__actions">
                      <button
                        className="action-btn"
                        onClick={() => downloadInvoice(order)}
                      >
                        <Download size={14} />
                        Invoice
                      </button>

                      <button
                        className="action-btn"
                        onClick={() => reorder(order)}
                      >
                        <RotateCcw size={14} />
                        Reorder
                      </button>

                      {canCancel && (
                        <button
                          className="action-btn action-btn--danger"
                          onClick={() => cancelOrder(order)}
                          disabled={cancellingId === order.id}
                        >
                          <Ban size={14} />
                          {cancellingId === order.id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyOrders;