import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Navigate } from "react-router-dom";
import {
  addProduct,
  getProducts,
  deleteProduct as deleteProductAPI,
  updateProduct,
} from "../services/ProductServices";

import { getDashboardStats } from "../services/DashBoardServices";

import {
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
} from "../services/OrderServices";

import "./Admin.css";
import {
  Package,
  ShoppingCart,
  Users,
  Wallet,
  Search,
  Pencil,
  Trash2,
  Plus,
  X,
  Image as ImageIcon,
  Loader2,
  Download,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

const API_ORIGIN = "http://localhost:5298";

const getProductImageSrc = (product) => {
  const image = product.imageUrl || product.image || product.imagePath || "";

  if (!image) return "";

  if (/^(https?:|data:|blob:)/i.test(image)) {
    return image;
  }

  return `${API_ORIGIN}/${image.replace(/^\/+/, "")}`;
};

const LOW_STOCK_THRESHOLD = 5;
const USERS_API = "http://localhost:5298/api/Users"; // adjust if your route differs

function Admin() {
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [stock, setStock] = useState("");

  const [products, setProducts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("products");
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [brokenImages, setBrokenImages] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState("");

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
  });

  const productNameRef = useRef(null);

  const normalizeApiArray = useCallback((value) => {
    if (Array.isArray(value)) return value;
    const nested = value?.$values ?? value?.data;
    return Array.isArray(nested) ? nested : [];
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const data = await getProducts();
      setProducts(normalizeApiArray(data));
    } catch (error) {
      console.error("Unable to load products", error);
      alert("Unable to load products.");
    }
  }, [normalizeApiArray]);

  const loadOrders = useCallback(async () => {
    try {
      setLoadingOrders(true);
      const data = await getAllOrders();
      setOrders(normalizeApiArray(data));
    } catch (error) {
      console.error(error);
      alert("Unable to load orders.");
    } finally {
      setLoadingOrders(false);
    }
  }, [normalizeApiArray]);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setUsersError("");
    try {
      const response = await fetch(USERS_API);
      if (!response.ok) throw new Error("Failed to load users");
      const data = await response.json();
      setUsers(normalizeApiArray(data));
    } catch (error) {
      console.error(error);
      setUsersError(
        "Couldn't load users. Please verify the /api/Users endpoint exists on your backend."
      );
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  }, [normalizeApiArray]);

  useEffect(() => {
    loadProducts();
    loadOrders();
    loadDashboard();
  }, [loadProducts, loadOrders, loadDashboard]);

  useEffect(() => {
    if (activeTab === "users" && users.length === 0) {
      loadUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const resetForm = () => {
    setProductName("");
    setPrice("");
    setCategory("");
    setImageUrl("");
    setStock("");
    setEditId(null);
  };

  const handleSubmit = async () => {
    if (!productName.trim() || !price || !category.trim()) {
      alert("Please fill in name, price, and category.");
      return;
    }

    const newProduct = {
      name: productName,
      price: Number(price),
      category,
      imageUrl,
      ...(stock !== "" ? { stock: Number(stock) } : {}),
    };

    setSavingProduct(true);

    if (editId !== null) {
      try {
        const updatedProduct = { id: editId, ...newProduct };
        await updateProduct(editId, updatedProduct);

        setProducts((prev) =>
          prev.map((p) => (p.id === editId ? updatedProduct : p))
        );

        resetForm();
      } catch (error) {
        console.error("Unable to update product", error);
        alert("Failed to update product.");
      } finally {
        setSavingProduct(false);
      }
    } else {
      try {
        const savedProduct = await addProduct(newProduct);
        setProducts((prev) => [...prev, savedProduct]);
        resetForm();
      } catch (error) {
        console.error("Unable to save product", error);
        alert("Unable to save product.");
      } finally {
        setSavingProduct(false);
      }
    }
  };

  const deleteProduct = async (idToDelete) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await deleteProductAPI(idToDelete);
      setProducts((prev) => prev.filter((p) => p.id !== idToDelete));
      setSelectedIds((prev) => prev.filter((id) => id !== idToDelete));
    } catch (error) {
      console.error("Unable to delete product", error);
      alert("Failed to delete product.");
    }
  };

  const editProduct = (id) => {
    const productToEdit = products.find((p) => p.id === id);
    if (!productToEdit) return;

    setProductName(productToEdit.name || "");
    setPrice(productToEdit.price || "");
    setCategory(productToEdit.category || "");
    setImageUrl(
  productToEdit.imageUrl ||
  productToEdit.image ||
  productToEdit.imagePath ||
  ""
);
    setStock(productToEdit.stock ?? "");
    setEditId(id);

    productNameRef.current?.focus();
  };

  const filteredProducts = products.filter((product) => {
    const name = product.name?.toLowerCase().trim() || "";
    return name.includes(searchTerm.toLowerCase().trim());
  });

  const lowStockProducts = products.filter(
    (p) => typeof p.stock === "number" && p.stock <= LOW_STOCK_THRESHOLD
  );

  // ---------- Bulk select ----------
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredProducts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredProducts.map((p) => p.id));
    }
  };

  const bulkDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected products?`))
      return;

    setBulkDeleting(true);
    try {
      for (const id of selectedIds) {
        await deleteProductAPI(id);
      }
      setProducts((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
      setSelectedIds([]);
    } catch (error) {
      console.error(error);
      alert("Some products could not be deleted.");
    } finally {
      setBulkDeleting(false);
    }
  };

  // ---------- CSV export ----------
  const exportProductsCSV = () => {
    if (products.length === 0) return;

    const headers = ["ID", "Name", "Price", "Category", "Stock", "ImageUrl"];
    const rows = products.map((p) => [
      p.id,
      `"${(p.name || "").replace(/"/g, '""')}"`,
      p.price,
      p.category,
      p.stock ?? "",
      p.imageUrl || "",
    ]);

    const csvContent = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // ---------- Revenue chart data (last 7 days, from orders) ----------
  const revenueChartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({
        key: d.toDateString(),
        label: d.toLocaleDateString("en-IN", { weekday: "short" }),
        total: 0,
      });
    }

    orders.forEach((order) => {
      if (!order.orderDate) return;
      const key = new Date(order.orderDate).toDateString();
      const day = days.find((d) => d.key === key);
      if (day) day.total += order.totalAmount || 0;
    });

    const maxTotal = Math.max(...days.map((d) => d.total), 1);
    return { days, maxTotal };
  }, [orders]);

  // ---------- Orders search + filter ----------
  const filteredOrders = useMemo(() => {
    let list = orders;

    if (orderStatusFilter !== "All") {
      list = list.filter((o) => o.status === orderStatusFilter);
    }

    const query = orderSearch.trim().toLowerCase();
    if (query) {
      list = list.filter(
        (o) =>
          String(o.id).includes(query) ||
          (o.customerName || "").toLowerCase().includes(query) ||
          (o.productName || "").toLowerCase().includes(query)
      );
    }

    return list;
  }, [orders, orderStatusFilter, orderSearch]);

  const statusColors = {
    Pending: "#f59e0b",
    Packed: "#0ea5e9",
    Shipped: "#6366f1",
    Delivered: "#16a34a",
    Cancelled: "#ef4444",
  };

  // All hooks are declared above this point — safe to conditionally
  // return now without breaking the Rules of Hooks.
  if (!user || !token) return <Navigate to="/login" />;
  if (user.role !== "Admin") return <Navigate to="/" />;

  return (
    <div className="admin-container">
      <h1>Admin Dashboard</h1>

      {/* ---------- Stats ---------- */}
      <div className="stats-grid">
        <div className="stat-card stat-card--blue">
          <span className="stat-card__icon">
            <Package size={22} />
          </span>
          <div>
            <p className="stat-card__label">Products</p>
            <h2>{stats.totalProducts}</h2>
          </div>
        </div>

        <div className="stat-card stat-card--green">
          <span className="stat-card__icon">
            <ShoppingCart size={22} />
          </span>
          <div>
            <p className="stat-card__label">Orders</p>
            <h2>{stats.totalOrders}</h2>
          </div>
        </div>

        <div className="stat-card stat-card--orange">
          <span className="stat-card__icon">
            <Users size={22} />
          </span>
          <div>
            <p className="stat-card__label">Users</p>
            <h2>{stats.totalUsers}</h2>
          </div>
        </div>

        <div className="stat-card stat-card--purple">
          <span className="stat-card__icon">
            <Wallet size={22} />
          </span>
          <div>
            <p className="stat-card__label">Revenue</p>
            <h2>₹{stats.totalRevenue}</h2>
          </div>
        </div>
      </div>

      {/* ---------- Revenue chart ---------- */}
      <div className="admin-card">
        <div className="admin-card__header">
          <h3>
            <TrendingUp size={16} style={{ marginRight: 6, verticalAlign: -2 }} />
            Revenue — Last 7 Days
          </h3>
        </div>

        <div className="revenue-chart">
          {revenueChartData.days.map((day) => (
            <div className="revenue-chart__col" key={day.key}>
              <div className="revenue-chart__bar-track">
                <div
                  className="revenue-chart__bar"
                  style={{
                    height: `${(day.total / revenueChartData.maxTotal) * 100}%`,
                  }}
                  title={`₹${day.total}`}
                />
              </div>
              <span className="revenue-chart__value">₹{day.total}</span>
              <span className="revenue-chart__label">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Low stock warning ---------- */}
      {lowStockProducts.length > 0 && (
        <div className="low-stock-banner">
          <AlertTriangle size={16} />
          <span>
            <strong>{lowStockProducts.length}</strong> product(s) running low
            on stock:{" "}
            {lowStockProducts.map((p) => p.name).join(", ")}
          </span>
        </div>
      )}

      {/* ---------- Tabs ---------- */}
      <div className="admin-tabs">
        <button
          className={activeTab === "products" ? "active" : ""}
          onClick={() => setActiveTab("products")}
        >
          Products
        </button>
        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => setActiveTab("orders")}
        >
          Orders
        </button>
        <button
          className={activeTab === "users" ? "active" : ""}
          onClick={() => setActiveTab("users")}
        >
          Users
        </button>
      </div>

      {activeTab === "products" && (
        <>
          {/* ---------- Product form ---------- */}
          <div className="admin-card">
            <h3>{editId !== null ? "Edit Product" : "Add New Product"}</h3>

            <div className="product-form-grid">
              <input
                ref={productNameRef}
                type="text"
                placeholder="Product Name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />

              <input
                type="number"
                placeholder="Price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />

              <input
                type="text"
                placeholder="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />

              <input
                type="text"
                placeholder="Image URL"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />

              <input
                type="number"
                placeholder="Stock (optional)"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>

            <div className="product-form-actions">
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="image-preview"
                  onError={(e) => (e.target.style.display = "none")}
                />
              )}

              <div className="product-form-buttons">
                {editId !== null && (
                  <button className="btn-secondary" onClick={resetForm}>
                    <X size={15} />
                    Cancel
                  </button>
                )}
                <button
                  className="btn-primary"
                  onClick={handleSubmit}
                  disabled={savingProduct}
                >
                  {savingProduct ? (
                    <Loader2 size={15} className="spin" />
                  ) : editId !== null ? (
                    <Pencil size={15} />
                  ) : (
                    <Plus size={15} />
                  )}
                  {editId !== null ? "Update Product" : "Add Product"}
                </button>
              </div>
            </div>
          </div>

          {/* ---------- Product list ---------- */}
          <div className="admin-card">
            <div className="admin-card__header">
              <h3>Products ({products.length})</h3>

              <div className="admin-card__header-actions">
                <div className="admin-search">
                  <Search size={15} />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <button className="btn-secondary" onClick={exportProductsCSV}>
                  <Download size={14} />
                  Export CSV
                </button>
              </div>
            </div>

            {filteredProducts.length > 0 && (
              <div className="bulk-bar">
                <label className="bulk-select-all">
                  <input
                    type="checkbox"
                    checked={
                      selectedIds.length === filteredProducts.length &&
                      filteredProducts.length > 0
                    }
                    onChange={toggleSelectAll}
                  />
                  Select all ({filteredProducts.length})
                </label>

                {selectedIds.length > 0 && (
                  <button
                    className="btn-danger"
                    onClick={bulkDeleteSelected}
                    disabled={bulkDeleting}
                  >
                    {bulkDeleting ? (
                      <Loader2 size={14} className="spin" />
                    ) : (
                      <Trash2 size={14} />
                    )}
                    Delete Selected ({selectedIds.length})
                  </button>
                )}
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <p className="empty-text">No products found.</p>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => {
                  const isLowStock =
                    typeof product.stock === "number" &&
                    product.stock <= LOW_STOCK_THRESHOLD;

                  return (
                    <div className="product-card" key={product.id}>
                      <label className="product-card__checkbox">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(product.id)}
                          onChange={() => toggleSelect(product.id)}
                        />
                      </label>

                     <div className="product-card__image">
  {getProductImageSrc(product) &&
  !brokenImages.includes(product.id) ? (
    <img
      src={getProductImageSrc(product)}
      alt={product.name}
      onError={() =>
        setBrokenImages((prev) => [...prev, product.id])
      }
    />
  ) : (
    <ImageIcon size={26} />
  )}
</div>

                      <div className="product-card__info">
                        <h4>{product.name}</h4>
                        <p className="product-card__category">
                          {product.category}
                        </p>
                        <p className="product-card__price">
                          ₹{product.price}
                        </p>
                        {typeof product.stock === "number" && (
                          <span
                            className={`stock-pill${
                              isLowStock ? " stock-pill--low" : ""
                            }`}
                          >
                            {isLowStock
                              ? `Low stock: ${product.stock}`
                              : `Stock: ${product.stock}`}
                          </span>
                        )}
                      </div>

                      <div className="product-card__actions">
                        <button
                          className="icon-btn"
                          onClick={() => editProduct(product.id)}
                          aria-label="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon-btn icon-btn--danger"
                          onClick={() => deleteProduct(product.id)}
                          aria-label="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === "orders" && (
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Orders Management ({filteredOrders.length})</h3>

            <div className="admin-card__header-actions">
              <div className="admin-search">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search by ID, customer, product..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="order-filter-tabs">
            {["All", "Pending", "Packed", "Shipped", "Delivered", "Cancelled"].map(
              (tab) => (
                <button
                  key={tab}
                  className={orderStatusFilter === tab ? "active" : ""}
                  onClick={() => setOrderStatusFilter(tab)}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          {loadingOrders ? (
            <div className="state-message">
              <Loader2 size={28} className="spin" />
              <p>Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <p className="empty-text">No orders found.</p>
          ) : (
            <div className="table-wrap">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Payment Status</th>
                    <th>Order Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.customerName}</td>
                      <td>{order.productName}</td>
                      <td>{order.quantity}</td>
                      <td className="cell-strong">₹{order.totalAmount}</td>
                      <td>{order.paymentMethod}</td>
                      <td>
                        <span
                          className={`payment-pill payment-pill--${
                            order.paymentStatus === "Paid" ? "paid" : "pending"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <select
                          className="status-select"
                          value={order.status}
                          style={{
                            borderColor: statusColors[order.status] || "#ccc",
                            color: statusColors[order.status] || "#333",
                          }}
                          onChange={(e) => {
                            const newStatus = e.target.value;
                            setOrders((prev) =>
                              prev.map((o) =>
                                o.id === order.id
                                  ? { ...o, status: newStatus }
                                  : o
                              )
                            );
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Packed">Packed</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="icon-btn"
                            disabled={updatingOrderId === order.id}
                            onClick={async () => {
                              setUpdatingOrderId(order.id);
                              try {
                                await updateOrderStatus(order.id, order.status);
                                loadOrders();
                              } catch (err) {
                                alert("Failed to update order.");
                              } finally {
                                setUpdatingOrderId(null);
                              }
                            }}
                            aria-label="Update order"
                          >
                            {updatingOrderId === order.id ? (
                              <Loader2 size={14} className="spin" />
                            ) : (
                              <Pencil size={14} />
                            )}
                          </button>

                          <button
                            className="icon-btn icon-btn--danger"
                            onClick={async () => {
                              if (!window.confirm("Delete this order?"))
                                return;
                              try {
                                await deleteOrder(order.id);
                                loadOrders();
                              } catch (err) {
                                alert("Delete failed");
                              }
                            }}
                            aria-label="Delete order"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "users" && (
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Users ({users.length})</h3>
          </div>

          {loadingUsers ? (
            <div className="state-message">
              <Loader2 size={28} className="spin" />
              <p>Loading users...</p>
            </div>
          ) : usersError ? (
            <p className="empty-text">{usersError}</p>
          ) : users.length === 0 ? (
            <p className="empty-text">No users found.</p>
          ) : (
            <div className="table-wrap">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>#{u.id}</td>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span
                          className={`payment-pill ${
                            u.role === "Admin"
                              ? "payment-pill--paid"
                              : "payment-pill--pending"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Admin;