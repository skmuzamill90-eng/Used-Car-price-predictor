import {
  ArrowRight,
  BadgeCheck,
  CarFront,
  CircleDollarSign,
  Gauge,
  KeyRound,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const audienceFeatures = [
  {
    icon: Search,
    title: 'For Buyers',
    text: 'Get an additional reference before negotiating a used car purchase.',
  },
  {
    icon: CircleDollarSign,
    title: 'For Sellers',
    text: 'Understand an estimated vehicle value before setting an asking price.',
  },
  {
    icon: Sparkles,
    title: 'Data-Driven Estimation',
    text: 'Use Machine Learning to analyse vehicle attributes and identify pricing patterns.',
  },
];

const workflowSteps = [
  {
    icon: CarFront,
    title: 'Enter Vehicle Details',
    text: 'Provide the car model, manufacturing year, kilometres driven, fuel type, transmission and ownership information.',
  },
  {
    icon: ShieldCheck,
    title: 'Information Validation',
    text: 'The submitted vehicle information is checked for valid inputs.',
  },
  {
    icon: Gauge,
    title: 'Smart Analysis',
    text: 'The prediction system processes the vehicle details using its trained Machine Learning model.',
  },
  {
    icon: Sparkles,
    title: 'Price Estimation',
    text: 'The model generates an estimated selling price based on learned patterns.',
  },
  {
    icon: BadgeCheck,
    title: 'View Your Result',
    text: 'See the estimated vehicle price displayed in Indian Rupees.',
  },
];

function About() {
  return (
    <>
      <section className="about-hero" aria-labelledby="about-hero-title">
        <div className="about-hero-overlay" />
        <div className="container about-hero-content">
          <span className="eyebrow eyebrow-light">
            <CarFront size={16} aria-hidden="true" />
            AI-POWERED CAR VALUATION
          </span>
          <h1 id="about-hero-title">Know Your Car&apos;s Worth. Make Smarter Decisions.</h1>
          <p>
            An intelligent used car price estimation platform designed to bring
            more clarity and confidence to the second-hand car market.
          </p>
          <Link className="button" to="/predict">
            Estimate Your Car&apos;s Value <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="about-section about-problem" aria-labelledby="problem-title">
        <div className="container about-editorial">
          <div className="about-editorial-copy">
            <span className="eyebrow">The problem</span>
            <h2 id="problem-title">
              Buying or Selling a Used Car Shouldn&apos;t Be a Guessing Game.
            </h2>
            <p>
              Used car prices can vary significantly depending on manufacturing
              year, kilometres driven, fuel type, transmission and ownership history.
            </p>
            <p>
              Without a reliable reference, buyers may struggle to judge whether
              a quoted price is reasonable, while sellers may find it difficult
              to estimate their car&apos;s value.
            </p>
            <p className="about-emphasis">
              Our platform addresses this challenge by providing a data-driven
              estimated price based on important vehicle attributes.
            </p>
          </div>
          <figure className="about-editorial-media">
            <img
              src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85"
              alt="Premium sports car on a scenic road"
              loading="lazy"
            />
            <figcaption>
              <KeyRound size={18} aria-hidden="true" />
              A clearer reference for every car decision.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="about-section about-solution" aria-labelledby="solution-title">
        <div className="container">
          <div className="about-section-heading">
            <span className="eyebrow">Our solution</span>
            <h2 id="solution-title">
              Turning Vehicle Data into Meaningful Price Estimates.
            </h2>
            <p>
              Our application uses a trained Machine Learning model to analyse
              vehicle information and generate an estimated selling price.
            </p>
          </div>
          <div className="about-audience-grid">
            {audienceFeatures.map(({ icon: Icon, title, text }) => (
              <article className="about-audience-card" key={title}>
                <span className="about-icon-box">
                  <Icon size={25} aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section about-workflow-section" aria-labelledby="workflow-title">
        <div className="container">
          <div className="about-section-heading centered">
            <span className="eyebrow">How it works</span>
            <h2 id="workflow-title">From Car Details to Price Estimation.</h2>
            <p>
              Getting an estimated car price is simple. Provide a few vehicle
              details and let the prediction system analyse the information.
            </p>
          </div>
          <ol className="about-workflow">
            {workflowSteps.map(({ icon: Icon, title, text }, index) => (
              <li className="about-workflow-step" key={title}>
                <span className="about-step-number">0{index + 1}</span>
                <span className="about-step-icon">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="about-section about-mission" aria-labelledby="mission-title">
        <div className="container about-mission-layout">
          <div className="about-mission-media">
            <img
              src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=85"
              alt="Modern car driving through a city"
              loading="lazy"
            />
          </div>
          <div className="about-mission-copy">
            <span className="eyebrow">Our mission</span>
            <h2 id="mission-title">Making Used Car Valuation More Accessible.</h2>
            <p>
              We believe that understanding a vehicle&apos;s estimated value should
              be simple and accessible to everyone.
            </p>
            <p>
              Our mission is to use practical Machine Learning solutions to help
              buyers and sellers make more informed decisions in the second-hand
              car market.
            </p>
            <div className="about-mission-note">
              <Users size={22} aria-hidden="true" />
              <span>Designed for clearer, more confident car decisions.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="about-final-cta" aria-labelledby="cta-title">
        <div className="container about-final-cta-inner">
          <div>
            <span className="eyebrow eyebrow-light">Start with clarity</span>
            <h2 id="cta-title">A Smarter Starting Point for Every Car Decision.</h2>
            <p>
              Get an estimated value for your next used car and make your next
              decision with greater confidence.
            </p>
          </div>
          <Link className="button button-light" to="/predict">
            Estimate Your Car&apos;s Value <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}

export default About;
