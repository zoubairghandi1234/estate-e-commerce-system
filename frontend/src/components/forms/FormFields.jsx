import { forwardRef } from 'react';

/* Small field primitives shared by every form in the app. */
export function Field({ label, htmlFor, error, hint, required, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={htmlFor} className="field-label">
          {label}
          {required && <span className="ml-0.5 text-error">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="field-error" role="alert">{error}</p>
      ) : (
        hint && <p className="font-body text-label-md text-on-surface-variant">{hint}</p>
      )}
    </div>
  );
}

export const FormInput = forwardRef(function FormInput(
  { label, id, error, hint, required, className = '', inputClassName = '', ...props },
  ref,
) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <input ref={ref} id={id} aria-invalid={Boolean(error)} className={`field-input ${inputClassName}`} {...props} />
    </Field>
  );
});

export const FormTextarea = forwardRef(function FormTextarea(
  { label, id, error, hint, required, rows = 4, className = '', inputClassName = '', ...props },
  ref,
) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`field-input resize-y ${inputClassName}`}
        {...props}
      />
    </Field>
  );
});

export const FormSelect = forwardRef(function FormSelect(
  { label, id, error, hint, required, options = [], placeholder, children, className = '', inputClassName = '', ...props },
  ref,
) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <select ref={ref} id={id} aria-invalid={Boolean(error)} className={`field-input ${inputClassName}`} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {children ||
          options.map((option) => {
            const value = typeof option === 'string' ? option : option.value;
            const labelValue = typeof option === 'string' ? option : option.label;
            return (
              <option key={value} value={value}>
                {labelValue}
              </option>
            );
          })}
      </select>
    </Field>
  );
});

export const FormCheckbox = forwardRef(function FormCheckbox(
  { label, id, error, className = '', ...props },
  ref,
) {
  return (
    <label className={`flex items-center gap-2 font-body text-body-md text-on-surface ${className}`}>
      <input
        ref={ref}
        id={id}
        type="checkbox"
        className="h-4 w-4 rounded border-outline text-primary focus:ring-primary"
        {...props}
      />
      <span>{label}</span>
      {error && <span className="field-error">{error}</span>}
    </label>
  );
});
