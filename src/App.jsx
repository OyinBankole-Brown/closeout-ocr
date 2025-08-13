// src/App.jsx
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ocrRecognize } from "@/lib/ocr";

export default function App() {
  const [file, setFile] = useState(null); // selected image file
  const [text, setText] = useState(""); // raw OCR text
  const [log, setLog] = useState([]); // progress/status messages
  const [processing, setProcessing] = useState(false); // whether OCR is running

  const onFileChange = (e) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setText("");
    setLog([]);
  };

  const runOcr = async () => {
    if (!file) return;
    setProcessing(true);
    setLog((prev) => [...prev, `Reading: ${file.name} ...`]);

    try {
      const textOut = await ocrRecognize(file, (m) => {
        if (m?.status) {
          const pct =
            m.progress != null ? ` ${Math.round(m.progress * 100)}%` : "";
          setLog((prev) => [...prev, `${m.status}${pct}`]);
        }
      });

      setText(textOut);
      setLog((prev) => [...prev, "OCR complete"]);
    } catch (e) {
      setLog((prev) => [...prev, `OCR failed: ${e.message}`]);
    } finally {
      setProcessing(false);
    }
  };

  const clearAll = () => {
    setFile(null);
    setText("");
    setLog([]);
  };

  return (
    <main className="p-6 max-w-3xl mx-auto grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Closeout OCR — Day 2 (OCR MVP)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-1">
            <Label htmlFor="file">Select screenshot</Label>
            <Input
              id="file"
              type="file"
              accept="image/*"
              onChange={onFileChange}
            />
            {file && (
              <div className="text-sm text-gray-600">Selected: {file.name}</div>
            )}
          </div>

          <div className="flex gap-2">
            <Button disabled={!file || processing} onClick={runOcr}>
              {processing ? "Processing..." : "Run OCR"}
            </Button>
            <Button variant="secondary" onClick={clearAll}>
              Clear
            </Button>
          </div>

          {log.length > 0 && (
            <div className="bg-gray-50 border rounded p-3 text-xs">
              {log.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Raw OCR Output</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            className="min-h-[240px]"
            value={text}
            readOnly
            placeholder="OCR text will appear here..."
          />
        </CardContent>
      </Card>
    </main>
  );
}
