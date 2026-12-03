import React from 'react';
import './FormField.css';

export interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  hint,
  disabled,
  id,
  className = '',
  ...rest
}) => {
  const inputId = id ?? `field-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const state = error ? 'error' : disabled ? 'disabled' : 'default';

  return (
    <div className={['form-field', `form-field--${state}`, className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className="form-field__label">
        {label}
      </label>
      <input id={inputId} className="form-field__input" disabled={disabled} {...rest} />
      {error ? (
        <span className="form-field__error">{error}</span>
      ) : hint ? (
        <span className="form-field__hint">{hint}</span>
      ) : null}
    </div>
  );
};

export default FormField;
