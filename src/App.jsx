// src/App.jsx
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ocrRecognize } from "@/lib/ocr";
import { parseCloseoutText } from "@/lib/parseCloseoutText";

export default function App() {
  const [files, setFiles] = useState([]);
  const [text, setText] = useState("");
  const [log, setLog] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [parsed, setParsed] = useState({
    techCrissId: "",
    cxCallId: "",
    cxName: "",
    btn: "",
    cxAddress: "",
    installType: "",
    contactOnSite: "",
    serviceVerifiedWith: "",
    ontLocation: "",
    rgLocation: "",
    eeroDownMbps: "",
    eeroUpMbps: "",
    spanInstalled: "",
    dropInstalled: "",
    ontModel: "",
    workNotes: "",
    ticiReadings: [],
    codesUsed: [],
  });
  const [copied, setCopied] = useState(false);

  const onFileChange = (e) => {
    const list = Array.from(e.target.files || []);
    setFiles(list);
    setText("");
    setLog([]);
    setParsed({
      techCrissId: "",
      cxCallId: "",
      cxName: "",
      btn: "",
      cxAddress: "",
      installType: "",
      contactOnSite: "",
      serviceVerifiedWith: "",
      ontLocation: "",
      rgLocation: "",
      eeroDownMbps: "",
      eeroUpMbps: "",
      spanInstalled: "",
      dropInstalled: "",
      ontModel: "",
      workNotes: "",
      ticiReadings: [],
      codesUsed: [],
    });
  };

  const runOcr = async () => {
    if (!files.length) return;
    setProcessing(true);
    setLog([]);
    let combined = "";

    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        setLog((prev) => [
          ...prev,
          `Reading (${i + 1}/${files.length}): ${f.name}`,
        ]);

        const textOut = await ocrRecognize(f, (m) => {
          if (m?.status) {
            const pct =
              m.progress != null ? ` ${Math.round(m.progress * 100)}%` : "";
            setLog((prev) => [...prev, `  • ${m.status}${pct}`]);
          }
        });

        if (textOut) combined += (combined ? "\n\n" : "") + textOut;
        setLog((prev) => [...prev, `Finished: ${f.name}`]);
      }

      setText(combined);
      setLog((prev) => [...prev, "All OCR complete"]);

      const p = parseCloseoutText(combined);
      setParsed(p);
    } catch (e) {
      setLog((prev) => [...prev, `OCR failed: ${e.message}`]);
    } finally {
      setProcessing(false);
    }
  };

  const clearAll = () => {
    setFiles([]);
    setText("");
    setLog([]);
    setParsed({
      techCrissId: "",
      cxCallId: "",
      cxName: "",
      btn: "",
      cxAddress: "",
      installType: "",
      contactOnSite: "",
      serviceVerifiedWith: "",
      ontLocation: "",
      rgLocation: "",
      eeroDownMbps: "",
      eeroUpMbps: "",
      spanInstalled: "",
      dropInstalled: "",
      ontModel: "",
      workNotes: "",
      ticiReadings: [],
      codesUsed: [],
    });
  };

  function buildCloseoutText() {
    const lines = [];
    if (parsed.techCrissId) lines.push(`Tech CRISS ID: ${parsed.techCrissId}`);
    if (parsed.cxCallId) lines.push(`Cx Call ID: ${parsed.cxCallId}`);
    if (parsed.cxName) lines.push(`Cx name: ${parsed.cxName}`);
    if (parsed.btn) lines.push(`BTN: ${parsed.btn}`);
    if (parsed.cxAddress) lines.push(`Cx Address: ${parsed.cxAddress}`);
    if (parsed.installType) lines.push(`Install Type: ${parsed.installType}`);
    if (parsed.contactOnSite)
      lines.push(`Contact on-site: ${parsed.contactOnSite}`);
    if (parsed.serviceVerifiedWith)
      lines.push(`Service Verified With: ${parsed.serviceVerifiedWith}`);

    lines.push("");
    lines.push("Installation Details:");
    if (parsed.ontLocation) lines.push(`\nONT Location: ${parsed.ontLocation}`);
    if (parsed.rgLocation) lines.push(`RG Location: ${parsed.rgLocation}`);
    if (parsed.eeroDownMbps || parsed.eeroUpMbps) {
      const a = parsed.eeroDownMbps ? parsed.eeroDownMbps : "";
      const b = parsed.eeroUpMbps ? parsed.eeroUpMbps : "";
      const speeds = a && b ? `${a} Mbps / ${b} Mbps` : `${a || b} Mbps`;
      lines.push(`Eero speed test: ${speeds}`);
    }
    if (parsed.spanInstalled)
      lines.push(`Span Installed: ${parsed.spanInstalled}`);
    if (parsed.dropInstalled)
      lines.push(`Drop Installed: ${parsed.dropInstalled}`);
    if (parsed.ontModel) lines.push(`ONT Model: ${parsed.ontModel}`);

    lines.push("");
    lines.push("Work Notes:");
    if (parsed.workNotes) lines.push(parsed.workNotes);

    lines.push("");
    if (parsed.ticiReadings?.length) {
      lines.push(`TICI Readings: ${parsed.ticiReadings.join(", ")}`);
    } else {
      lines.push("TICI Readings:");
    }

    if (parsed.codesUsed?.length) {
      lines.push("");
      lines.push(`Codes Used: ${parsed.codesUsed.join(", ")}`);
    }

    return lines.join("\n");
  }

  async function copyFormatted() {
    await navigator.clipboard.writeText(buildCloseoutText());
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <main className="p-6 max-w-4xl mx-auto grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Closeout OCR — Template Output</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-1">
            <Label htmlFor="file">Select screenshots</Label>
            <Input
              id="file"
              type="file"
              accept="image/*"
              multiple
              onChange={onFileChange}
            />
            {files.length > 0 && (
              <div className="text-sm text-gray-600">
                Selected: {files.length} file{files.length > 1 ? "s" : ""}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button disabled={!files.length || processing} onClick={runOcr}>
              {processing ? "Processing..." : "Run OCR"}
            </Button>
            <Button variant="secondary" onClick={clearAll}>
              Clear
            </Button>
          </div>

          {log.length > 0 && (
            <div className="bg-gray-50 border rounded p-3 text-xs max-h-48 overflow-auto">
              {log.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Raw OCR Output (combined)</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            className="min-h-[200px]"
            value={text}
            readOnly
            placeholder="OCR text from all images will appear here..."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Formatted Closeout Output</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Textarea
            className="min-h-[220px] font-mono"
            readOnly
            value={buildCloseoutText()}
          />
          <div className="flex gap-2">
            <Button onClick={copyFormatted}>
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
