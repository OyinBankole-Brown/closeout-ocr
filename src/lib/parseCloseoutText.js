// src/lib/parseCloseoutText.js

// Small helpers
const grab = (text, re, group = 1) => {
  const m = re.exec(text);
  return m ? (m[group] || "").trim() : "";
};
const grabAll = (text, re) => {
  return [...text.matchAll(re)]
    .map((m) => m[1] || m[0])
    .map((s) => (s || "").trim());
};
const cleanLine = (s) => (s || "").replace(/\s+/g, " ").trim();

export function parseCloseoutText(raw) {
  if (!raw) {
    return {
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
      ticiReadings: [], // array of strings (can be negative)
      codesUsed: [], // array of strings, normalized with quantities
    };
  }

  // Keep original and a normalized copy
  const original = raw;
  const oneLine = raw.replace(/\r/g, "").replace(/\t/g, "    ");
  const lower = oneLine.toLowerCase();

  // Generic "after label until end-of-line" grabber
  const after = (label) =>
    cleanLine(
      grab(oneLine, new RegExp(label + "\\s*[:\\-]?\\s*([^\\n]+)", "i"), 1)
    );

  // Header fields
  const techCrissId = after("(Tech\\s*CRISS\\s*ID|CRISS\\s*ID)");
  const cxCallId = after(
    "(Cx\\s*Call\\s*ID|Customer\\s*Call\\s*ID|Call\\s*ID)"
  );
  const cxName = after("(Cx\\s*name|Customer\\s*name|Name)");
  const btn = after("(BTN|Billing\\s*Telephone\\s*Number)");
  const cxAddress = after("(Cx\\s*Address|Customer\\s*Address|Address)");
  const installType = after("(Install\\s*Type|Installation\\s*Type)");
  const contactOnSite = after(
    "(Contact\\s*on\\-site|Contact\\s*on\\s*site|On\\-site\\s*Contact)"
  );
  const serviceVerifiedWith = after(
    "(Service\\s*Verified\\s*With|Verified\\s*With)"
  );

  // Installation details
  const ontLocation = after("(ONT\\s*Location)");
  const rgLocation = after(
    "(RG\\s*Location|Gateway\\s*Location|Router\\s*Location)"
  );

  // Eero speeds: "Eero speed test: 568.2 Mbps / 543.7 Mbps"
  let eeroDownMbps = "",
    eeroUpMbps = "";
  const eeroPair = oneLine.match(
    /Eero\s*speed\s*test\s*:\s*([\d.]+)\s*Mbps\s*\/\s*([\d.]+)\s*Mbps/i
  );
  if (eeroPair) {
    eeroDownMbps = eeroPair[1];
    eeroUpMbps = eeroPair[2];
  } else {
    // fallback: any single Mbps figure if present
    const eeroSingle = oneLine.match(
      /Eero\s*speed\s*test\s*:\s*([\d.]+)\s*Mbps/i
    );
    if (eeroSingle) eeroDownMbps = eeroSingle[1];
  }

  const spanInstalled = after("(Span\\s*Installed|Span)");
  const dropInstalled = after("(Drop\\s*Installed|Drop)");

  const ontModel = after("(ONT\\s*Model|Model)");

  // Work Notes: from "Work Notes:" up to "TICI Readings:" (or Codes Used / end)
  let workNotes = "";
  {
    const startIdx = oneLine.search(/Work\s*Notes\s*:/i);
    if (startIdx >= 0) {
      // find the next section header
      const rest = oneLine.slice(
        startIdx + oneLine.match(/Work\s*Notes\s*:/i)[0].length
      );
      const stop = rest.search(/(TICI\s*Readings\s*:|Codes\s*Used\s*:)/i);
      workNotes = cleanLine(stop >= 0 ? rest.slice(0, stop) : rest);
    }
  }

  // TICI readings: allow negatives, decimals, multiple values on the line
  // e.g., "TICI Readings: -17.12, -17.28, -17.44, -17.33"
  let ticiReadings = [];
  {
    const ticiLine = after("(TICI\\s*Readings)");
    if (ticiLine) {
      ticiReadings = grabAll(ticiLine, /(-?\d{1,2}\.\d{2})/g);
    }
    if (!ticiReadings.length) {
      // fallback: scan entire doc for a cluster near "TICI"
      const blockMatch = oneLine.match(/TICI[\s\S]{0,120}/i);
      if (blockMatch) {
        ticiReadings = grabAll(blockMatch[0], /(-?\d{1,2}\.\d{2})/g);
      }
    }
  }

  // Codes Used: comma-separated, with optional "xN" or "× N" quantities
  // Example: "Codes Used: F014-1, 1-F014-5, 2-F014-5 x5, F014-6, F014-7, F006 × 5"
  let codesUsed = [];
  {
    const codesLine = after("(Codes\\s*Used)");
    if (codesLine) {
      // split on commas, normalize "xN" or "× N"
      const parts = codesLine
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      codesUsed = parts.map((p) => {
        // try to pull quantity suffix
        const qtySuffix = p.match(/[x×]\s*(\d+)/i);
        const qty = qtySuffix ? qtySuffix[1] : "";
        // normalize remove qty suffix from code token
        const code = p.replace(/[x×]\s*\d+/i, "").trim();
        return qty ? `${code} x${qty}` : code;
      });
    }
  }

  return {
    techCrissId,
    cxCallId,
    cxName,
    btn,
    cxAddress,
    installType,
    contactOnSite,
    serviceVerifiedWith,
    ontLocation,
    rgLocation,
    eeroDownMbps,
    eeroUpMbps,
    spanInstalled,
    dropInstalled,
    ontModel,
    workNotes,
    ticiReadings,
    codesUsed,
  };
}
