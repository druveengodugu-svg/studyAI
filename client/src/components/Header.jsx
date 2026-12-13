const Header = () => {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <h1 className="brand-title">StudyAI</h1>
        </div>

        <nav className="header-nav" aria-label="Primary navigation">
          <a href="#dashboard" className="nav-link">
            Dashboard
          </a>
          <a href="#tasks" className="nav-link active">
            Tasks
          </a>
          <a href="#about" className="nav-link">
            About
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Header;
