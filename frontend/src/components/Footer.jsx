import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link className="brand brand-light" to="/">
            <span className="brand-mark">AV</span>
            <span>AutoValue <strong>AI</strong></span>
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
        <p>© {new Date().getFullYear()} AutoValue AI. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
