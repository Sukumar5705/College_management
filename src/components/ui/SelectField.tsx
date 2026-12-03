import React from 'react';
import './FormField.css';
import './SelectField.css';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label: string;
  options: SelectOption[];
  error?: string;
  placeholder?: string;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  options,
  error,
  placeholder,
  disabled,
  id,
  className = '',
  ...rest
}) => {
  const selectId = id ?? `select-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const state = error ? 'error' : disabled ? 'disabled' : 'default';

  return (
    <div className={['form-field', `form-field--${state}`, className].filter(Boolean).join(' ')}>
      <label htmlFor={selectId} className="form-field__label">
        {label}
      </label>
      <select id={selectId} className="form-field__input select-field__input" disabled={disabled} {...rest}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="form-field__error">{error}</span>}
    </div>
  );
};

export default SelectField;
