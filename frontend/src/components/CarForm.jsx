import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getBrands, getModels, getOptions, getVariants } from '../services/api';
import ErrorMessage from './ErrorMessage';
import LoadingSpinner from './LoadingSpinner';

const initialValues = {
  brand: '',
  model: '',
  variant: '',
  year: '',
  km_driven: '',
  fuel: '',
  seller_type: '',
  transmission: '',
  owner: '',
};
const NO_VARIANT = '__no_variant_listed__';

const optionFields = [
  { name: 'fuel', label: 'Fuel type', placeholder: 'Select fuel type' },
  { name: 'seller_type', label: 'Seller type', placeholder: 'Select seller type' },
  { name: 'transmission', label: 'Transmission', placeholder: 'Select transmission' },
  { name: 'owner', label: 'Ownership', placeholder: 'Select ownership' },
];

function CarForm({ onSubmit, isLoading, error }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [variants, setVariants] = useState([]);
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState({
    brands: true,
    options: true,
    models: false,
    variants: false,
  });
  const [optionsError, setOptionsError] = useState('');
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getBrands(controller.signal), getOptions(controller.signal)])
      .then(([availableBrands, availableOptions]) => {
        setBrands(availableBrands);
        setOptions(availableOptions);
        setOptionsError('');
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setOptionsError(`Unable to load car selections: ${requestError.message}`);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading((current) => ({ ...current, brands: false, options: false }));
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    setModels([]);
    setVariants([]);
    if (!values.brand) {
      setLoading((current) => ({ ...current, models: false }));
      return undefined;
    }

    const controller = new AbortController();
    setLoading((current) => ({ ...current, models: true }));
    getModels(values.brand, controller.signal)
      .then(setModels)
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setOptionsError(`Unable to load models: ${requestError.message}`);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading((current) => ({ ...current, models: false }));
        }
      });

    return () => controller.abort();
  }, [values.brand]);

  useEffect(() => {
    setVariants([]);
    if (!values.brand || !values.model) {
      setLoading((current) => ({ ...current, variants: false }));
      return undefined;
    }

    const controller = new AbortController();
    setLoading((current) => ({ ...current, variants: true }));
    getVariants(values.brand, values.model, controller.signal)
      .then(setVariants)
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setOptionsError(`Unable to load variants: ${requestError.message}`);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading((current) => ({ ...current, variants: false }));
        }
      });

    return () => controller.abort();
  }, [values.brand, values.model]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => {
      const next = { ...current, [name]: value };
      if (name === 'brand') {
        next.model = '';
        next.variant = '';
      } else if (name === 'model') {
        next.variant = '';
      }
      return next;
    });
    setErrors((current) => ({ ...current, [name]: '' }));
    setOptionsError('');
  };

  const validate = () => {
    const nextErrors = {};
    const year = Number(values.year);
    const kilometres = Number(values.km_driven);

    if (!values.brand) nextErrors.brand = 'Select a car brand.';
    if (!values.model) nextErrors.model = 'Select a car model.';
    if (!values.variant) nextErrors.variant = 'Select a car variant.';
    if (values.year === '') nextErrors.year = 'Enter the manufacturing year.';
    else if (!Number.isInteger(year) || year < 1900 || year > currentYear) {
      nextErrors.year = `Year must be a whole number between 1900 and ${currentYear}.`;
    }
    if (values.km_driven === '') nextErrors.km_driven = 'Enter kilometres driven.';
    else if (!Number.isInteger(kilometres) || kilometres < 0) {
      nextErrors.km_driven = 'Kilometres driven must be a non-negative whole number.';
    }
    optionFields.forEach(({ name, label }) => {
      if (!values[name]) nextErrors[name] = `Select ${label.toLowerCase()}.`;
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isLoading || !validate()) return;

    onSubmit({
      ...values,
      variant: values.variant === NO_VARIANT ? '' : values.variant,
      year: Number(values.year),
      km_driven: Number(values.km_driven),
    });
  };

  return (
    <form className="car-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="brand">Brand</label>
          <select
            id="brand"
            name="brand"
            value={values.brand}
            onChange={handleChange}
            disabled={isLoading || loading.brands || Boolean(optionsError)}
            aria-invalid={Boolean(errors.brand)}
          >
            <option value="">{loading.brands ? 'Loading brands...' : 'Select brand'}</option>
            {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
          </select>
          {errors.brand && <span className="field-error">{errors.brand}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="model">Model</label>
          <select
            id="model"
            name="model"
            value={values.model}
            onChange={handleChange}
            disabled={isLoading || !values.brand || loading.models || Boolean(optionsError)}
            aria-invalid={Boolean(errors.model)}
          >
            <option value="">{loading.models ? 'Loading models...' : 'Select model'}</option>
            {models.map((model) => <option key={model} value={model}>{model}</option>)}
          </select>
          {errors.model && <span className="field-error">{errors.model}</span>}
        </div>

        <div className="form-field form-field-wide">
          <label htmlFor="variant">Variant</label>
          <select
            id="variant"
            name="variant"
            value={values.variant}
            onChange={handleChange}
            disabled={isLoading || !values.model || loading.variants || Boolean(optionsError)}
            aria-invalid={Boolean(errors.variant)}
          >
            <option value="">{loading.variants ? 'Loading variants...' : 'Select variant'}</option>
            {variants.map((variant) => (
              <option
                key={variant || NO_VARIANT}
                value={variant || NO_VARIANT}
              >
                {variant || 'No variant listed'}
              </option>
            ))}
          </select>
          {errors.variant && <span className="field-error">{errors.variant}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="year">Manufacturing year</label>
          <input
            id="year"
            name="year"
            type="number"
            min="1900"
            max={currentYear}
            step="1"
            value={values.year}
            onChange={handleChange}
            placeholder="e.g. 2018"
            disabled={isLoading}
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
            step="1"
            value={values.km_driven}
            onChange={handleChange}
            placeholder="e.g. 45000"
            disabled={isLoading}
            aria-invalid={Boolean(errors.km_driven)}
          />
          {errors.km_driven && <span className="field-error">{errors.km_driven}</span>}
        </div>

        {optionFields.map(({ name, label, placeholder }) => (
          <div className="form-field" key={name}>
            <label htmlFor={name}>{label}</label>
            <select
              id={name}
              name={name}
              value={values[name]}
              onChange={handleChange}
              disabled={isLoading || loading.options || Boolean(optionsError)}
              aria-invalid={Boolean(errors[name])}
            >
              <option value="">
                {loading.options ? 'Loading options...' : placeholder}
              </option>
              {(options[name] || []).map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            {errors[name] && <span className="field-error">{errors[name]}</span>}
          </div>
        ))}
      </div>

      <ErrorMessage message={optionsError || error} />

      {isLoading ? (
        <LoadingSpinner label="Predicting price..." />
      ) : (
        <button
          className="button button-full"
          type="submit"
          disabled={Boolean(optionsError) || loading.brands || loading.options}
        >
          Predict Price <ArrowRight size={18} aria-hidden="true" />
        </button>
      )}
    </form>
  );
}

export default CarForm;
