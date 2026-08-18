import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ShieldCheck,
  Truck,
  Award,
  Headphones,
  ArrowRight,
  Sparkles,
  Star,
  Users,
  Laptop,
  Smartphone,
  Watch,
  Speaker,
  Tag,
  Mail,
  Quote,
} from "lucide-react";
import "./Home.css";
import gadgetsImage from "../assets/gadgets-removebg-preview.png";
import { getProducts } from "../services/ProductServices";
import laptopImg from "../assets/laptop.webp";
import smartphoneImg from "../assets/smartphone.webp";
import headphoneImg from "../assets/headphone.webp";
import mouseImg from "../assets/gamingmouse.webp";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    subtitle: "100% protected",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    subtitle: "Quick & reliable",
  },
  {
    icon: Award,
    title: "Premium Quality",
    subtitle: "Genuine products",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    subtitle: "Always here to help",
  },
];

const CATEGORIES = [
  { icon: Laptop, name: "Laptops", query: "laptop" },
  { icon: Smartphone, name: "Smartphones", query: "phone" },
  { icon: Watch, name: "Smartwatches", query: "watch" },
  { icon: Speaker, name: "Audio", query: "headphone" },
];

const TESTIMONIALS = [
  {
    name: "Aditya Menon",
    role: "Verified Buyer",
    quote:
      "Ordered a laptop and it arrived a day early, perfectly packed. The whole checkout felt smooth and trustworthy.",
    rating: 5,
  },
  {
    name: "Sneha Rajan",
    role: "Verified Buyer",
    quote:
      "Customer support helped me pick the right earbuds for my budget. Genuinely felt like they cared about getting it right.",
    rating: 5,
  },
  {
    name: "Vishnu Prasad",
    role: "Verified Buyer",
    quote:
      "Prices are honestly better than most other sites I checked, and the quality has never disappointed me so far.",
    rating: 4,
  },
];

const BRANDS = ["Nimbus", "Vertex", "Orbital", "Lumen", "Nexora", "Solace"];

function HeroVisual() {
  return (
    <div className="hero-visual">
      <img
        src={gadgetsImage}
        alt="Laptop, phone, smartwatch, and earbuds floating above a podium"
        className="hero-visual__image"
      />
    </div>
  );
}

function Hero() {
  const navigate = useNavigate();

  return (
    <section className="hero" id="home">
      <div className="hero__content">
        <span className="hero__eyebrow">
          <Sparkles size={14} />
          Premium Tech. Best Prices.
        </span>

        <h1 className="hero__title">
          Discover the
          <br />
          <span className="hero__title--accent">Future of</span>
          <br />
          Technology
        </h1>

        <p className="hero__description">
          Explore premium gadgets, smart devices, and cutting-edge
          innovations—all in one place.
        </p>

        <button
          className="btn btn--cta"
          onClick={() => navigate("/products")}
        >
          Explore Collection
          <ArrowRight size={18} />
        </button>

        <div className="trust-badges">
          <div className="trust-badges__item">
            <span className="trust-badges__stars">
              <Star size={16} fill="currentColor" strokeWidth={0} />
              <Star size={16} fill="currentColor" strokeWidth={0} />
              <Star size={16} fill="currentColor" strokeWidth={0} />
              <Star size={16} fill="currentColor" strokeWidth={0} />
              <Star size={16} fill="currentColor" strokeWidth={0} />
            </span>
            <span className="trust-badges__text">
              <strong>4.9</strong> rating
            </span>
          </div>
          <span className="trust-badges__divider" />
          <div className="trust-badges__item">
            <Users size={16} />
            <span className="trust-badges__text">
              <strong>50k+</strong> happy customers
            </span>
          </div>
        </div>

        <div className="feature-card">
          {FEATURES.map(({ icon: Icon, title, subtitle }) => (
            <div className="feature-card__item" key={title}>
              <span className="feature-card__icon">
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <span className="feature-card__title">{title}</span>
              <span className="feature-card__subtitle">{subtitle}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="hero__media">
        <HeroVisual />
      </div>
    </section>
  );
}

function CategoryShowcase() {
  const navigate = useNavigate();

  return (
    <section className="categories">
      <div className="section-heading">
        <h2>Shop by Category</h2>
        <p>Find exactly what you're looking for</p>
      </div>

      <div className="categories__grid">
        {CATEGORIES.map(({ icon: Icon, name, query }) => (
          <button
            key={name}
            className="category-card"
            onClick={() => navigate(`/products?search=${query}`)}
          >
            <span className="category-card__icon">
              <Icon size={26} strokeWidth={1.6} />
            </span>
            <span className="category-card__name">{name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function DealsBanner() {
  const navigate = useNavigate();

  return (
    <section className="deals-banner">
      <div className="deals-banner__content">
        <span className="deals-banner__tag">
          <Tag size={14} />
          Limited Time
        </span>
        <h2>Mega Tech Sale — Up to 40% Off</h2>
        <p>Grab your favorite gadgets before the deal ends.</p>
        <button
          className="btn btn--light"
          onClick={() => navigate("/products")}
        >
          Shop Deals
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  );
}

function FeaturedProducts() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getProducts();
        let list = [];

        if (Array.isArray(data)) list = data;
        else if (Array.isArray(data?.$values)) list = data.$values;
        else if (Array.isArray(data?.data)) list = data.data;

        setFeatured(list.slice(0, 4));
      } catch (err) {
        console.error(err);
        setFeatured([]);
      }
    };
    load();
  }, []);

  const getFallbackImage = (name = "") => {
    name = name.toLowerCase();
    if (name.includes("laptop")) return laptopImg;
    if (name.includes("headphone")) return headphoneImg;
    if (name.includes("smartphone") || name.includes("phone"))
      return smartphoneImg;
    if (name.includes("mouse")) return mouseImg;
    return laptopImg;
  };

  if (featured.length === 0) return null;

  return (
    <section className="featured">
      <div className="section-heading">
        <h2>Trending Now</h2>
        <p>Our most popular picks this week</p>
      </div>

      <div className="featured__grid">
        {featured.map((product) => (
          <Link
            to={`/products/${product.id}`}
            className="featured-card"
            key={product.id}
          >
            <img
              src={product.imageUrl || getFallbackImage(product.name)}
              alt={product.name}
              className="featured-card__image"
              onError={(e) => {
                e.target.src = getFallbackImage(product.name);
              }}
            />
            <h3 className="featured-card__name">{product.name}</h3>
            <p className="featured-card__price">₹{product.price}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="testimonials">
      <div className="section-heading">
        <h2>What Our Customers Say</h2>
        <p>Real feedback from real buyers</p>
      </div>

      <div className="testimonials__grid">
        {TESTIMONIALS.map(({ name, role, quote, rating }) => (
          <div className="testimonial-card" key={name}>
            <Quote size={22} className="testimonial-card__quote-icon" />
            <p className="testimonial-card__text">{quote}</p>
            <div className="testimonial-card__stars">
              {Array.from({ length: rating }).map((_, i) => (
                <Star key={i} size={14} fill="currentColor" strokeWidth={0} />
              ))}
            </div>
            <div className="testimonial-card__author">
              <span className="testimonial-card__name">{name}</span>
              <span className="testimonial-card__role">{role}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function BrandStrip() {
  return (
    <section className="brand-strip">
      <p className="brand-strip__label">Trusted by leading brands</p>
      <div className="brand-strip__row">
        {BRANDS.map((brand) => (
          <span className="brand-strip__item" key={brand}>
            {brand}
          </span>
        ))}
      </div>
    </section>
  );
}

function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <section className="newsletter">
      <div className="newsletter__content">
        <span className="newsletter__icon">
          <Mail size={22} />
        </span>
        <h2>Stay in the loop</h2>
        <p>Subscribe for exclusive deals and new arrivals in your inbox.</p>

        <form className="newsletter__form" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="newsletter__input"
            required
          />
          <button type="submit" className="btn btn--cta">
            Subscribe
          </button>
        </form>

        {submitted && (
          <p className="newsletter__success">
            🎉 You're subscribed! Watch your inbox for deals.
          </p>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="page">
      <Hero />
      <CategoryShowcase />
      <DealsBanner />
      <FeaturedProducts />
      <Testimonials />
      <BrandStrip />
      <Newsletter />
    </div>
  );
}