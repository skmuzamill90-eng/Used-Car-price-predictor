import { useEffect } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PredictionResult from '../components/PredictionResult';

function PredictionResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state;

  useEffect(() => {
    if (!result?.prediction || !result?.carDetails) {
      navigate('/predict', { replace: true });
    }
  }, [navigate, result]);

  if (!result?.prediction || !result?.carDetails) {
    return null;
  }

  return (
    <section className="page-section result-page">
      <div className="container result-layout">
        <Link className="back-link" to="/predict">
          <ArrowLeft size={17} /> Back to prediction form
        </Link>
        <PredictionResult
          prediction={result.prediction}
          carDetails={result.carDetails}
        />
        <div className="result-actions">
          <Link className="button" to="/predict">
            <RotateCcw size={18} /> Predict Another Car
          </Link>
          <Link className="button button-secondary" to="/">Back to Home</Link>
        </div>
      </div>
    </section>
  );
}

export default PredictionResultPage;
