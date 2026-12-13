import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Home = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate(isAuthenticated ? "/dashboard" : "/login");
  };

  return (
    <section className="home-hero">
      <span className="hero-badge">AI-Powered Student Productivity Platform</span>
      <h2 className="hero-title">Welcome to StudyAI</h2>
      <p className="hero-description">
        Organize your study schedule, track assignments across JavaScript, React,
        and Node.js, and monitor your daily progress in one focused workspace.
      </p>

      <div className="hero-actions">
        <button
          type="button"
          className="submit-btn"
          onClick={handleGetStarted}
        >
          Get Started
        </button>

        {!isAuthenticated ? (
          <>
            <Link to="/login" className="secondary-link-btn">
              Login
            </Link>
            <Link to="/register" className="secondary-link-btn">
              Register
            </Link>
          </>
        ) : (
          <Link to="/dashboard" className="secondary-link-btn">
            Go to Dashboard
          </Link>
        )}
      </div>
    </section>
  );
};

export default Home;
