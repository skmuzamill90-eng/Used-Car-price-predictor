import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CarForm from '../components/CarForm';
import { predictCar } from '../services/api';

function Predict() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (carDetails) => {
    setError('');
    setIsLoading(true);

    try {
      const prediction = await predictCar(carDetails);
      navigate('/result', { state: { prediction, carDetails } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="page-section predict-page">
      <div className="container predict-layout">
        <div className="predict-intro">
          <span className="eyebrow">Price prediction</span>
          <h1>Tell us about your car</h1>
          <p>
            Choose a car directly from the available dataset and enter its
            current details for a model-generated estimate.
          </p>
          <div className="predict-tip">
            <strong>Tip</strong>
            <span>Use the current odometer reading and the vehicle details that match your car.</span>
          </div>
        </div>
        <div className="form-card">
          <CarForm onSubmit={handleSubmit} isLoading={isLoading} error={error} />
        </div>
      </div>
    </section>
  );
}

export default Predict;
