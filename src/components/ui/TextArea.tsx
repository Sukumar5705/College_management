import React from 'react';
import './FormField.css';

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({
  label,
  error,
  disabled,
  id,
  rows = 4,
  className = '',
  ...rest
}) => {
  const areaId = id ?? `textarea-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const state = error ? 'error' : disabled ? 'disabled' : 'default';

  return (
    <div className={['form-field', `form-field--${state}`, className].filter(Boolean).join(' ')}>
      <label htmlFor={areaId} className="form-field__label">
        {label}
      </label>
      <textarea
        id={areaId}
        className="form-field__input"
        disabled={disabled}
        rows={rows}
        {...rest}
      />
      {error && <span className="form-field__error">{error}</span>}
    </div>
  );
};

export default TextArea;
