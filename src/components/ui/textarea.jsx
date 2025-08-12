import React from "react";

export function Textarea({ className = "", ...props }) {
  return (
    <textarea
      className={`px-2 py-1 border rounded w-full ${className}`}
      {...props}
    />
  );
}
