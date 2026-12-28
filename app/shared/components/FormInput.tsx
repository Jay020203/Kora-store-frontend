import { memo, type InputHTMLAttributes } from "react";
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

interface FormInputProps<TFieldValues extends FieldValues>
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "defaultValue"> {
  name: FieldPath<TFieldValues>;
  control: Control<TFieldValues>;
  label: string;
  id: string;
  hint?: string;
  hideError?: boolean;
  transformValue?: (value: string) => string;
}

function FormInputInner<TFieldValues extends FieldValues>({
  name,
  control,
  label,
  id,
  hint,
  hideError = false,
  className = "",
  transformValue,
  ...inputProps
}: FormInputProps<TFieldValues>) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const hasError = Boolean(fieldState.error?.message);
        const describedBy =
          hasError && !hideError ? errorId : hint ? hintId : undefined;

        return (
          <div className="field">
            <label htmlFor={id} className="field__label">
              {label}
            </label>
            <input
              {...inputProps}
              id={id}
              name={field.name}
              ref={field.ref}
              value={field.value ?? ""}
              onBlur={field.onBlur}
              onChange={(event) => {
                const raw = event.target.value;
                field.onChange(transformValue ? transformValue(raw) : raw);
              }}
              aria-invalid={hasError}
              aria-describedby={describedBy}
              className={`field__input${hasError ? " is-invalid" : ""}${className ? ` ${className}` : ""}`}
            />
            {hasError && !hideError ? (
              <span id={errorId} className="field__error" role="alert">
                {fieldState.error?.message}
              </span>
            ) : hint ? (
              <span id={hintId} className="field__hint">
                {hint}
              </span>
            ) : null}
          </div>
        );
      }}
    />
  );
}

export const FormInput = memo(FormInputInner) as typeof FormInputInner;
