"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "../../../components/ui/input";

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function PasswordInput({ value, onChange, className, ...props }: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative w-full">
      <Input
        type={showPassword ? "text" : "password"}
        data-slot="input"
        value={value}
        onChange={onChange}
        {...props}
      />

      <button
        type="button"
        disabled={props.disabled}
        aria-label={showPassword ? "Hide password" : "Show password"}
        aria-pressed={showPassword}
        onClick={() => setShowPassword((prev) => !prev)}
        className={cn(
          "absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer",
          "text-[var(--input-placeholder)] transition-colors duration-200",
          "hover:text-[var(--text-primary)]",
          "focus-visible:text-[var(--text-primary)] focus-visible:outline-none",
          "disabled:pointer-events-none",
        )}
      >
        {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
      </button>
    </div>
  );
}
