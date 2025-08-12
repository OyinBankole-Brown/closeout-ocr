// src/App.jsx
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function App() {
  return (
    <main className="p-6 max-w-xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Closeout OCR — Day 1</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">
            Vite + React setup complete.
            <br />
            UI components connected.
            <br />
            Ready for OCR tomorrow.
          </p>
          <Button onClick={() => alert("Hello from Day 1!")}>
            Test Button
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
