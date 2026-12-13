import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [authError, setAuthError] = useState("");

  const redirectPath = location.state?.from?.pathname || "/dashboard";

  const handleEmailChange = (event) => {
    const nextEmail = event.target.value;
    setEmail(nextEmail);
    setAuthError("");

    if (errors.email && EMAIL_REGEX.test(nextEmail.trim())) {
      setErrors((prev) => ({ ...prev, email: "" }));
    }
  };

  const handlePasswordChange = (event) => {
    const nextPassword = event.target.value;
    setPassword(nextPassword);
    setAuthError("");

    if (errors.password && nextPassword.trim() !== "") {
      setErrors((prev) => ({ ...prev, password: "" }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const nextErrors = { email: "", password: "" };

    if (trimmedEmail === "") {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (password.trim() === "") {
      nextErrors.password = "Password is required.";
    }

    if (nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      return;
    }

    const result = await login(trimmedEmail, password);
    if (!result.success) {
      setAuthError(result.error);
      return;
    }

    navigate(redirectPath, { replace: true });
  };

  return (
    <section className="auth-card" aria-label="Login">
      <h2 className="section-title">Login to StudyAI</h2>
      <p className="auth-hint">
        Demo account: <strong>alice@example.com</strong> /{" "}
        <strong>password123</strong>
      </p>

      {authError ? (
        <p className="auth-error-banner" role="alert">
          {authError}
        </p>
      ) : null}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            placeholder="alice@example.com"
            value={email}
            onChange={handleEmailChange}
            aria-invalid={errors.email !== ""}
          />
          {errors.email ? (
            <p className="field-error" role="alert">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={handlePasswordChange}
            aria-invalid={errors.password !== ""}
          />
          {errors.password ? (
            <p className="field-error" role="alert">
              {errors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          className="submit-btn full-width-btn"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>

      <p className="auth-footer">
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </p>
    </section>
  );
};

export default Login;
