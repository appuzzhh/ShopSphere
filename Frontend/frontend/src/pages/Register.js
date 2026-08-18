import "./Login.css";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ShoppingBag,
  Check,
} from "lucide-react";

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (password.length === 0) return { score: 0, label: "", color: "" };
  if (score <= 2) return { score: 1, label: "Weak", color: "#ef4444" };
  if (score <= 3) return { score: 2, label: "Fair", color: "#f59e0b" };
  if (score <= 4) return { score: 3, label: "Good", color: "#0ea5e9" };
  return { score: 4, label: "Strong", color: "#16a34a" };
}

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(password);

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(email))
      newErrors.email = "Enter a valid email";
    if (!password.trim()) newErrors.password = "Password is required";
    else if (password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    if (confirmPassword !== password)
      newErrors.confirmPassword = "Passwords do not match";
    if (!agreedToTerms) newErrors.terms = "Please accept the terms";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!validate()) return;

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5298/api/Users/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Registration successful! Redirecting to login...");
        setMessageType("success");

        setTimeout(() => {
          navigate("/login");
        }, 1200);
      } else {
        setMessage(data.message || "Registration failed");
        setMessageType("error");
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server");
      setMessageType("error");
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* ---------- Left: brand panel ---------- */}
      <div className="login-brand-panel">
        <div className="login-brand-panel__content">
          <span className="login-brand-panel__logo">
            <ShoppingBag size={26} />
          </span>
          <h1>
            Shop<span>Sphere</span>
          </h1>
          <p>Create an account and start shopping smarter.</p>

          <ul className="login-brand-panel__points">
            <li>✓ Track orders in real time</li>
            <li>✓ Save items to your wishlist</li>
            <li>✓ Exclusive deals for members</li>
          </ul>
        </div>
      </div>

      {/* ---------- Right: register form ---------- */}
      <div className="login-container">
        <div className="login-card">
          <div className="login-brand">
            <h2>Create Account</h2>
            <p>Join ShopSphere in a few seconds</p>
          </div>

          <form onSubmit={handleRegister} className="login-form">
            <div className="input-group">
              <User size={17} className="input-icon" />
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            {errors.name && <span className="field-error">{errors.name}</span>}

            <div className="input-group">
              <Mail size={17} className="input-icon" />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {errors.email && (
              <span className="field-error">{errors.email}</span>
            )}

            <div className="input-group">
              <Lock size={17} className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {password && (
              <div className="password-strength">
                <div className="password-strength__bar">
                  {[1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="password-strength__segment"
                      style={{
                        background:
                          i <= strength.score ? strength.color : undefined,
                      }}
                    />
                  ))}
                </div>
                <span
                  className="password-strength__label"
                  style={{ color: strength.color }}
                >
                  {strength.label}
                </span>
              </div>
            )}
            {errors.password && (
              <span className="field-error">{errors.password}</span>
            )}

            <div className="input-group">
              <Lock size={17} className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {confirmPassword && confirmPassword === password && (
                <Check size={17} className="input-icon-success" />
              )}
            </div>
            {errors.confirmPassword && (
              <span className="field-error">{errors.confirmPassword}</span>
            )}

            <label className="terms-checkbox">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
              />
              I agree to the Terms of Service and Privacy Policy
            </label>
            {errors.terms && (
              <span className="field-error">{errors.terms}</span>
            )}

            {message && (
              <p className={`login-message login-message--${messageType}`}>
                {message}
              </p>
            )}

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="spin" />
                  Creating account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <p className="login-footer">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;