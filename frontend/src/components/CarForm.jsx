import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import ErrorMessage from './ErrorMessage';
import LoadingSpinner from './LoadingSpinner';

const initialValues = {
  name: '',
  year: '',
  fuel: '',
  transmission: '',
  owner: '',
  km_driven: '',
};

function CarForm({ onSubmit, isLoading, error }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    const year = Number(values.year);
    const kilometres = Number(values.km_driven);

    if (!values.name.trim()) nextErrors.name = 'Enter the car brand and model.';
    if (!values.year) nextErrors.year = 'Enter the manufacturing year.';
    else if (year < 1900 || year > currentYear) {
      nextErrors.year = `Year must be between 1900 and ${currentYear}.`;
    }
    if (!values.fuel) nextErrors.fuel = 'Select a fuel type.';
    if (!values.transmission) nextErrors.transmission = 'Select a transmission.';
    if (!values.owner) nextErrors.owner = 'Select the ownership type.';
    if (values.km_driven === '') nextErrors.km_driven = 'Enter kilometres driven.';
    else if (!Number.isFinite(kilometres) || kilometres < 0) {
      nextErrors.km_driven = 'Kilometres driven cannot be negative.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: values.name.trim(),
      year: Number(values.year),
      km_driven: Number(values.km_driven),
      fuel: values.fuel,
      transmission: values.transmission,
      owner: values.owner,
    });
  };

  return (
    <form className="car-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field form-field-wide">
          <label htmlFor="name">Car brand / model</label>
          <input
            id="name"
            name="name"
            type="text"
            value={values.name}
            onChange={handleChange}
            placeholder="e.g. Maruti Suzuki Swift"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
          />
          {errors.name && <span className="field-error" id="name-error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="year">Manufacturing year</label>
          <input
            id="year"
            name="year"
            type="number"
            min="1900"
            max={currentYear}
            value={values.year}
            onChange={handleChange}
            placeholder="e.g. 2018"
            aria-invalid={Boolean(errors.year)}
          />
          {errors.year && <span className="field-error">{errors.year}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="km_driven">Kilometres driven</label>
          <input
            id="km_driven"
            name="km_driven"
            type="number"
            min="0"
            value={values.km_driven}
            onChange={handleChange}
            placeholder="e.g. 45000"
            aria-invalid={Boolean(errors.km_driven)}
          />
          {errors.km_driven && <span className="field-error">{errors.km_driven}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="fuel">Fuel type</label>
          <select id="fuel" name="fuel" value={values.fuel} onChange={handleChange}>
            <option value="">Select fuel</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="CNG">CNG</option>
          </select>
          {errors.fuel && <span className="field-error">{errors.fuel}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="transmission">Transmission</label>
          <select
            id="transmission"
            name="transmission"
            value={values.transmission}
            onChange={handleChange}
          >
            <option value="">Select transmission</option>
            <option value="Manual">Manual</option>
            <option value="Automatic">Automatic</option>
          </select>
          {errors.transmission && <span className="field-error">{errors.transmission}</span>}
        </div>

        <div className="form-field form-field-wide">
          <label htmlFor="owner">Ownership</label>
          <select id="owner" name="owner" value={values.owner} onChange={handleChange}>
            <option value="">Select ownership</option>
            <option value="First Owner">First Owner</option>
            <option value="Second Owner">Second Owner</option>
            <option value="Third Owner">Third Owner</option>
            <option value="Fourth & Above Owner">Fourth & Above Owner</option>
            <option value="Test Drive Car">Test Drive Car</option>
          </select>
          {errors.owner && <span className="field-error">{errors.owner}</span>}
        </div>
      </div>

      <ErrorMessage message={error} />

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <button className="button button-full" type="submit">
          Predict Price <ArrowRight size={18} aria-hidden="true" />
        </button>
      )}
    </form>
  );
}

export default CarForm;
