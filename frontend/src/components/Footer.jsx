import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link className="brand brand-light" to="/">
            <img
              className="brand-logo"
              src="/car-worth-ai-logo.png"
              alt=""
              aria-hidden="true"
            />
            <span>Car Worth <strong>AI</strong></span>
          </Link>
          <p>AI-powered used car price prediction built for clearer decisions.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/predict">Predict price</Link>
          <Link to="/about">About the project</Link>
        </div>
        <div>
          <h3>Technology</h3>
          <p>React + Vite</p>
          <p>FastAPI + Scikit-learn</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Car Worth AI. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
