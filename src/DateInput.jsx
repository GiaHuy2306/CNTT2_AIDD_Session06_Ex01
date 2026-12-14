import {formatDateVi} from './utils.js';

export default function DateInput({id, value, onChange, prefix, className = '', ariaLabel}) {
  return (
    <div className={`date-input-wrap ${className}`.trim()}>
      <span className="date-input-display">
        {prefix ? `${prefix}: ` : ''}
        {formatDateVi(value)}
      </span>
      <input
        id={id}
        type="date"
        className="date-input-native"
        value={value}
        aria-label={ariaLabel || prefix || 'Chọn ngày'}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
