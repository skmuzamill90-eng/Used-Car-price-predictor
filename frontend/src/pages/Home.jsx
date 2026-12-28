import {
  ArrowRight,
  BarChart3,
  CarFront,
  CheckCircle2,
  Gauge,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const steps = [
  {
    number: '01',
    title: 'Enter car details',
    text: 'Share the model, year, fuel, transmission, ownership and kilometres.',
  },
  {
    number: '02',
    title: 'Run the AI model',
    text: 'The trained Random Forest pipeline analyzes your car information.',
  },
  {
    number: '03',
    title: 'See the estimate',
    text: 'Get a clear predicted price from the machine learning model.',
  },
];

const features = [
  {
    icon: Sparkles,
    title: 'AI-powered analysis',
    text: 'A trained Scikit-learn model evaluates the details you provide.',
  },
  {
    icon: Gauge,
    title: 'Fast and focused',
    text: 'A simple, streamlined form returns a prediction in seconds.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear inputs',
    text: 'Validation helps make sure the prediction request is complete.',
  },
];

function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="container hero-content">
          <span className="eyebrow eyebrow-light">
            <CarFront size={16} aria-hidden="true" /> Intelligent used-car valuation
          </span>
          <h1>Find the True Value of Your Car</h1>
          <p>
            Turn key vehicle details into a reliable AI-powered price estimate.
            Simple, fast and built for smarter used-car decisions.
          </p>
          <div className="hero-actions">
            <Link className="button" to="/predict">
              Predict Your Car Price <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="button button-ghost" to="/about">How it works</Link>
          </div>
          <div className="hero-proof">
            <span><CheckCircle2 size={18} /> Fast prediction</span>
            <span><CheckCircle2 size={18} /> Simple form</span>
            <span><CheckCircle2 size={18} /> ML powered</span>
          </div>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="section-heading centered">
            <span className="eyebrow">How it works</span>
            <h2>Three steps to a smarter estimate</h2>
            <p>From vehicle details to a model-generated price prediction.</p>
          </div>
          <div className="steps-grid">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container feature-layout">
          <div className="feature-copy">
            <span className="eyebrow">Built for clarity</span>
            <h2>Modern valuation, without the complexity</h2>
            <p>
              AutoValue AI combines a clean experience with a trained machine
              learning pipeline so you can understand the estimated value of a
              used car with less effort.
            </p>
            <Link className="text-link" to="/predict">
              Start a prediction <ArrowRight size={17} />
            </Link>
          </div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, text }) => (
              <article className="feature-card" key={title}>
                <span className="icon-box"><Icon size={24} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-card">
          <div>
            <span className="eyebrow eyebrow-light">Ready to estimate?</span>
            <h2>Know your car's predicted value today.</h2>
          </div>
          <Link className="button button-light" to="/predict">
            Predict Your Car Price <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}

export default Home;
