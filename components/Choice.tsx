// components/Choice.tsx
// Bir nechta variantdan bittasini tanlash (radio tugmalar guruhi).
"use client";

export function Choice<T extends string>(props: {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm">{props.legend}</legend>
      <div className="flex flex-wrap gap-2">
        {props.options.map(({ value, label }) => (
          <label
            key={value}
            className="cursor-pointer rounded border border-neon/60 px-3 py-2 text-sm transition-colors hover:bg-neon/10 has-checked:border-neon has-checked:bg-neon/15 has-checked:text-neon has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-info"
          >
            <input
              type="radio"
              name={props.name}
              checked={props.value === value}
              onChange={() => props.onChange(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
