"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, UploadCloud } from "lucide-react";
import type { Language } from "@/types/domain";
import type { PestDetectionResult } from "@/lib/pest";
import { riskTone } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import dynamic from "next/dynamic";

const ConfidenceChart = dynamic(() => import("@/components/features/confidence-chart").then((mod) => mod.ConfidenceChart), {
  ssr: false,
  loading: () => (
    <div className="h-40 w-full animate-pulse bg-emerald-950/20 dark:bg-emerald-900/10 rounded-xl border border-emerald-500/10 flex items-center justify-center text-sm text-emerald-400/50">
      <span>Loading Confidence Chart...</span>
    </div>
  ),
});

export function PestDetectionTool() {
  const [crop, setCrop] = useState("Rice");
  const [language, setLanguage] = useState<Language>("en");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<PestDetectionResult | null>(null);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [validationOk, setValidationOk] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  async function analyze() {
    if (!file) return;
    setLoading(true);
    setValidationMsg(null);
    setValidationOk(null);
    setResult(null);
    setStatus("Validating image…");

    const formData = new FormData();
    formData.set("image", file);
    formData.set("crop", crop);
    formData.set("language", language);

    try {
      const response = await fetch("/api/pest-detection", { method: "POST", body: formData });
      const payload = await response.json();

      if (payload.data?.error) {
        // Image validation failed
        setValidationOk(false);
        setValidationMsg(payload.data.message || "Invalid image. Please upload a clear plant or crop photo.");
        setStatus("");
      } else if (payload.data?.report) {
        setValidationOk(true);
        setValidationMsg(payload.data.note || null);
        setResult(payload.data.report);
        setStatus("");
      } else if (payload.error) {
        setValidationOk(false);
        setValidationMsg(payload.error);
        setStatus("");
      } else {
        setValidationOk(false);
        setValidationMsg("Unexpected response. Please try again.");
        setStatus("");
      }
    } catch {
      setValidationOk(false);
      setValidationMsg("Analysis failed. Please check your internet connection and try again.");
      setStatus("");
    }

    setLoading(false);
  }

  function onFileChange(value: File | null) {
    setFile(value);
    setPreview(value ? URL.createObjectURL(value) : null);
    setResult(null);
    setValidationMsg(null);
    setValidationOk(null);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Upload Crop Image</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="pest-crop">Crop name</Label>
            <Input id="pest-crop" value={crop} onChange={(event) => setCrop(event.target.value)} placeholder="Rice, Wheat, Cotton…" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pest-language">Language</Label>
            <Select id="pest-language" value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="te">Telugu</option>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pest-image">Photo of leaf, stem, root, fruit, or insect on plant</Label>
            <Input id="pest-image" type="file" accept="image/*" onChange={(event) => onFileChange(event.target.files?.[0] ?? null)} />
          </div>

          {preview && (
            <img src={preview} alt="Uploaded crop preview" className="h-64 w-full rounded-lg object-cover border" />
          )}

          {/* Validation message */}
          {validationMsg && (
            <div className={`flex items-start gap-2 rounded-md p-3 text-sm ${validationOk ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200"}`}>
              {validationOk ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
              <span>{validationMsg}</span>
            </div>
          )}

          <div className="rounded-md bg-muted p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold">Accepted images:</p>
            <p>✅ Real photos of plant leaves, stems, roots, fruits, vegetables, grains, insects on plants</p>
            <p>❌ AI-generated images, artificial/plastic plants, food dishes, people, animals, screenshots</p>
          </div>

          <Button onClick={analyze} disabled={!file || loading}>
            <UploadCloud className="h-4 w-4" />
            {loading ? (status || "Analyzing…") : "Analyze Pest & Disease"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          {result ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle>{result.pestName}</CardTitle>
                <Badge className={riskTone(result.severityLevel)}>{result.severityLevel}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{result.localName} · {result.scientificName}</p>
              {result.diseaseName && (
                <p className="text-sm text-muted-foreground">Disease: {result.diseaseName}</p>
              )}
            </>
          ) : (
            <CardTitle className="text-muted-foreground">
              {loading ? "Analyzing image with Gemini AI…" : "Analysis results will appear here"}
            </CardTitle>
          )}
        </CardHeader>

        {result && (
          <CardContent className="grid gap-5">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Confidence</span>
                <span>{Math.round(result.confidenceScore * 100)}%</span>
              </div>
              <Progress value={Math.round(result.confidenceScore * 100)} />
            </div>
            <ConfidenceChart data={result.confidenceBreakdown} />
            <InfoList title="Symptoms observed" items={result.symptoms} />
            <InfoList title="Causes" items={result.causes} />
            <p className="rounded-md bg-muted p-3 text-sm">{result.spreadInformation}</p>
            <InfoList title="Chemical Treatment" items={result.treatments.chemical} />
            <InfoList title="Organic Treatment" items={result.treatments.organic} />
            <InfoList title="Biological Treatment" items={result.treatments.biological} />
            <InfoList title="Preventive Measures" items={result.preventiveMeasures} />
          </CardContent>
        )}

        {!result && !loading && (
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Upload a clear photo of your crop and click "Analyze". The AI will identify pests, diseases, symptoms, and recommend treatments.
            </p>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

function InfoList({ title, items }: { title: string; items: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="grid gap-2">
        {items.map((item, i) => (
          <p key={i} className="rounded-md border bg-background p-3 text-sm">
            {item}
          </p>
        ))}
      </div>
    </div>
  );
}
