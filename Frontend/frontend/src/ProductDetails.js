import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { getProductById } from "./services/ProductServices";

import laptopImg from "./assets/laptop.webp";
import smartphoneImg from "./assets/smartphone.webp";
import headphoneImg from "./assets/headphone.webp";
import mouseImg from "./assets/gamingmouse.webp";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const data = await getProductById(id);

      let item = null;

      if (data) {
        item = data.$values ? data.$values[0] : data;
      }

      if (!item) {
        setError("Product not found.");
      } else {
        setProduct(item);
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load product.");
    } finally {
      setLoading(false);
    }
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

  const addToCart = () => {
    let user = null;

    try {
      const userData = localStorage.getItem("user");

      if (
        userData &&
        userData !== "undefined" &&
        userData !== "null"
      ) {
        user = JSON.parse(userData);
      }
    } catch {
      localStorage.removeItem("user");
    }

    if (!user) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    const cartKey = `cart_${user.email}`;

    let cart = [];

    try {
      cart = JSON.parse(localStorage.getItem(cartKey)) || [];
    } catch {
      cart = [];
    }

    cart.push(product);

    localStorage.setItem(cartKey, JSON.stringify(cart));

    alert("Product Added To Cart");
  };

  if (loading) {
    return (
      <div style={{ padding: "30px" }}>
        Loading Product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ padding: "30px" }}>
        {error}
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "30px auto",
        padding: "20px",
      }}
    >
      <h1>Product Details</h1>

     <img
  src={product.imageUrl || getImage(product.name)}
  alt={product.name}
  style={{
    width: "300px",
    borderRadius: "10px",
  }}
  onError={(e) => {
    e.currentTarget.src = getImage(product.name);
  }}
/>

      <h2>{product.name}</h2>

      <h3>₹{product.price}</h3>

      <p>
        <strong>Category:</strong>{" "}
        {product.category || "Electronics"}
      </p>

      <p>
        <strong>Product ID:</strong> {product.id}
      </p>

      <button onClick={addToCart}>
        Add To Cart
      </button>
    </div>
  );
}

export default ProductDetails;