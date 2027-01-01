"use client";

import type { MouseEvent, ReactNode } from "react";

interface ConfirmSubmitButtonProps {
  message: string;
  className?: string;
  name?: string;
  value?: string;
  children: ReactNode;
}

/** A submit button that asks for confirmation before the form is sent. */
export function ConfirmSubmitButton({ message, className, name, value, children }: ConfirmSubmitButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (!window.confirm(message)) event.preventDefault();
  }

  return (
    <button type="submit" name={name} value={value} onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
