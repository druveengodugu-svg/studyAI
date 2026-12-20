import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const Register = () => {
  const { register } = useAuth();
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
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) {
      return;
    }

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
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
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

    setSubmitting(true);

    try {
      const result = await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });

      if (!result.success) {
        setAuthError(result.error);
        return;
      }

      if (result.authenticated) {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-card" aria-label="Register">
      <h2 className="section-title">Create a StudyAI Account</h2>
      <p className="auth-hint">Register to track your study tasks and progress.</p>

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
            disabled={submitting}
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
            disabled={submitting}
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
            placeholder="At least 8 characters"
            value={password}
            disabled={submitting}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password && e.target.value.length >= MIN_PASSWORD_LENGTH) {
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
            disabled={submitting}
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
          disabled={submitting}
        >
          {submitting ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="auth-footer">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </section>
  );
};

export default Register;
