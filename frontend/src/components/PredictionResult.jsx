import { CalendarDays, Gauge, Fuel, Cog, UserRound, Store } from 'lucide-react';
import { formatIndianCurrency } from '../utils/formatCurrency';

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="result-detail">
      <Icon size={20} aria-hidden="true" />
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function PredictionResult({ prediction, carDetails }) {
  return (
    <section className="prediction-card" aria-labelledby="prediction-title">
      <div className="prediction-card-head">
        <span className="eyebrow eyebrow-light">Prediction complete</span>
        <h2 id="prediction-title">Estimated Used Car Value</h2>
        <p className="predicted-price">{formatIndianCurrency(prediction.predicted_price)}</p>
        <span className="prediction-note">Predicted by the trained machine learning model</span>
      </div>

      <div className="prediction-card-body">
        <h3>{[carDetails.brand, carDetails.model, carDetails.variant].filter(Boolean).join(' ')}</h3>
        <div className="result-details">
          <Detail icon={CalendarDays} label="Year" value={carDetails.year} />
          <Detail icon={Gauge} label="Kilometres" value={`${carDetails.km_driven.toLocaleString('en-IN')} km`} />
          <Detail icon={Fuel} label="Fuel" value={carDetails.fuel} />
          <Detail icon={Store} label="Seller type" value={carDetails.seller_type} />
          <Detail icon={Cog} label="Transmission" value={carDetails.transmission} />
          <Detail icon={UserRound} label="Ownership" value={carDetails.owner} />
        </div>
      </div>
    </section>
  );
}

export default PredictionResult;
