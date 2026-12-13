import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [authError, setAuthError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAuthError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const nextErrors = {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    };

    if (trimmedName === "") {
      nextErrors.name = "Name is required.";
    }

    if (trimmedEmail === "") {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (password === "") {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (confirmPassword === "") {
      nextErrors.confirmPassword = "Confirm password is required.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (
      nextErrors.name ||
      nextErrors.email ||
      nextErrors.password ||
      nextErrors.confirmPassword
    ) {
      setErrors(nextErrors);
      return;
    }

    const result = await register({
      name: trimmedName,
      email: trimmedEmail,
      password,
    });

    if (!result.success) {
      setAuthError(result.error);
      return;
    }

    navigate("/dashboard", { replace: true });
  };

  return (
    <section className="auth-card" aria-label="Register">
      <h2 className="section-title">Create a StudyAI Account</h2>
      <p className="auth-hint">
        Local mock authentication for practice — not production security.
      </p>

      {authError ? (
        <p className="auth-error-banner" role="alert">
          {authError}
        </p>
      ) : null}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="register-name">Name</label>
          <input
            id="register-name"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name && e.target.value.trim() !== "") {
                setErrors((prev) => ({ ...prev, name: "" }));
              }
            }}
            aria-invalid={errors.name !== ""}
          />
          {errors.name ? (
            <p className="field-error" role="alert">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email && EMAIL_REGEX.test(e.target.value.trim())) {
                setErrors((prev) => ({ ...prev, email: "" }));
              }
            }}
            aria-invalid={errors.email !== ""}
          />
          {errors.email ? (
            <p className="field-error" role="alert">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password && e.target.value.length >= 6) {
                setErrors((prev) => ({ ...prev, password: "" }));
              }
            }}
            aria-invalid={errors.password !== ""}
          />
          {errors.password ? (
            <p className="field-error" role="alert">
              {errors.password}
            </p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor="register-confirm-password">Confirm Password</label>
          <input
            id="register-confirm-password"
            type="password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirmPassword && e.target.value === password) {
                setErrors((prev) => ({ ...prev, confirmPassword: "" }));
              }
            }}
            aria-invalid={errors.confirmPassword !== ""}
          />
          {errors.confirmPassword ? (
            <p className="field-error" role="alert">
              {errors.confirmPassword}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          className="submit-btn full-width-btn"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="auth-footer">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </section>
  );
};

export default Register;
