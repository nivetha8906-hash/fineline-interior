import { cn } from '../../utils/helpers';

export function Field({ label, htmlFor, error, hint, required, children, className }) {
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={htmlFor} className="field-label">
          {label} {required ? <span className="text-olive">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="mt-1.5 text-[11.5px] text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[11.5px] text-charcoal/45">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({ label, error, hint, required, className, ...props }) {
  return (
    <Field
      label={label}
      htmlFor={props.id || props.name}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <input
        id={props.id || props.name}
        className={cn('field bg-white text-[14px]', error && 'field-error')}
        {...props}
      />
    </Field>
  );
}

export function TextAreaField({ label, error, hint, required, className, rows = 4, ...props }) {
  return (
    <Field
      label={label}
      htmlFor={props.id || props.name}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <textarea
        id={props.id || props.name}
        rows={rows}
        className={cn('field resize-y bg-white text-[14px]', error && 'field-error')}
        {...props}
      />
    </Field>
  );
}

export function SelectField({ label, error, hint, required, className, options = [], children, ...props }) {
  return (
    <Field
      label={label}
      htmlFor={props.id || props.name}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <select
        id={props.id || props.name}
        className={cn('field appearance-none bg-white text-[14px]', error && 'field-error')}
        {...props}
      >
        {children ||
          options.map((option) => {
            const value = typeof option === 'string' ? option : option.value;
            const optionLabel = typeof option === 'string' ? option : option.label;
            return (
              <option key={value} value={value}>
                {optionLabel}
              </option>
            );
          })}
      </select>
    </Field>
  );
}

export function ToggleField({ label, description, checked, onChange, className }) {
  return (
    <label className={cn('flex cursor-pointer items-start justify-between gap-4 border border-forest/10 bg-white px-4 py-3.5', className)}>
      <span>
        <span className="block text-[13px] font-medium text-forest-deep">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-[11.5px] leading-relaxed text-charcoal/55">
            {description}
          </span>
        ) : null}
      </span>
      <span className="relative mt-0.5 flex shrink-0">
        <input
          type="checkbox"
          checked={Boolean(checked)}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="block h-5 w-9 rounded-full bg-sage-soft transition-colors peer-checked:bg-olive" />
        <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  );
}
