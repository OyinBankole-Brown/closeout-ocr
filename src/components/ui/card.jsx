import React from "react";

export function Card({ className = "", children }) {
  return <div className={`border rounded ${className}`}>{children}</div>;
}
export function CardHeader({ className = "", children }) {
  return <div className={`p-3 border-b ${className}`}>{children}</div>;
}
export function CardTitle({ className = "", children }) {
  return <h2 className={`font-bold ${className}`}>{children}</h2>;
}
export function CardContent({ className = "", children }) {
  return <div className={`p-3 ${className}`}>{children}</div>;
}
