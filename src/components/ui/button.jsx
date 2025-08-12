import React from "react";

export function Button({ children, className = "", variant, ...props }) {
  return (
    <button className={`px-3 py-2 border rounded ${className}`} {...props}>
      {children}
    </button>
  );
}
