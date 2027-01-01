import { cn } from "@lap/core";

interface AuthFieldProps {
  id: string;
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
}

/** Labelled input styled like the enquiry form. */
export function AuthField({ id, name, label, type = "text", autoComplete, placeholder, error, required = true }: AuthFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[12px] font-bold text-ink">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "h-11 w-full rounded-lg bg-field px-4 text-[13px] text-ink placeholder:text-muted outline-none transition focus:bg-white focus:ring-2 focus:ring-navy",
          error && "ring-2 ring-red-500",
        )}
      />
      {error && (
        <p id={`${id}-error`} className="text-[12px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
