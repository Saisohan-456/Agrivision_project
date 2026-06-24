"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, ScanLine } from "lucide-react";
import type { QualityAnalysisResult } from "@/lib/quality";
import { inr } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import dynamic from "next/dynamic";

const ConfidenceChart = dynamic(() => import("@/components/features/confidence-chart").then((mod) => mod.ConfidenceChart), {
  ssr: false,
  loading: () => (
    <div className="h-40 w-full animate-pulse bg-emerald-950/20 dark:bg-emerald-900/10 rounded-xl border border-emerald-500/10 flex items-center justify-center text-sm text-emerald-400/50">
      <span>Loading Confidence Chart...</span>
    </div>
  ),
});

const gradeColor: Record<string, string> = {
  A: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  B: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  C: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  D: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
};

export function QualityAnalyzerTool() {
  const [produce, setProduce] = useState("Tomato");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<QualityAnalysisResult | null>(null);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [validationOk, setValidationOk] = useState<boolean | null>(null);
  const [detectedProduce, setDetectedProduce] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function analyze() {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setValidationMsg(null);
    setValidationOk(null);
    setDetectedProduce(null);

    const formData = new FormData();
    formData.set("image", file);
    formData.set("produce", produce);

    try {
      const response = await fetch("/api/crop-quality", { method: "POST", body: formData });
      const payload = await response.json();

      if (payload.data?.error) {
        setValidationOk(false);
        setValidationMsg(payload.data.message || "Invalid image. Please upload a real photo of produce.");
      } else if (payload.data?.report) {
        setValidationOk(true);
        setDetectedProduce(payload.data.detectedProduce || produce);
        setValidationMsg(payload.data.mismatchNote || null);
        setResult(payload.data.report);
      } else if (payload.error) {
        setValidationOk(false);
        setValidationMsg(payload.error);
      } else {
        setValidationOk(false);
        setValidationMsg("Unexpected response. Please try again.");
      }
    } catch {
      setValidationOk(false);
      setValidationMsg("Analysis failed. Please check your connection and try again.");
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
          <CardTitle>Quality Analyzer</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="produce">Produce name</Label>
            <Input id="produce" value={produce} onChange={(event) => setProduce(event.target.value)} placeholder="Tomato, Rice, Chilli…" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="quality-image">Photo of fruit, vegetable, grain, or harvested crop</Label>
            <Input id="quality-image" type="file" accept="image/*" onChange={(event) => onFileChange(event.target.files?.[0] ?? null)} />
          </div>

          {preview && (
            <img src={preview} alt="Uploaded produce preview" className="h-64 w-full rounded-lg object-cover border" />
          )}

          {validationMsg && (
            <div className={`flex items-start gap-2 rounded-md p-3 text-sm ${validationOk ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200"}`}>
              {validationOk ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
              <span>{validationMsg}</span>
            </div>
          )}

          <div className="rounded-md bg-muted p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold">Accepted images:</p>
            <p>✅ Real photos of fruits, vegetables, grains, seeds, harvested crops</p>
            <p>❌ AI-generated, artificial/plastic produce, food dishes, people, screenshots</p>
          </div>

          <Button onClick={analyze} disabled={!file || loading}>
            <ScanLine className="h-4 w-4" />
            {loading ? "Analyzing…" : "Analyze Quality"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          {result ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle>
                  Grade {result.grade} {detectedProduce && <span className="text-base font-normal text-muted-foreground">— {detectedProduce}</span>}
                </CardTitle>
                <Badge className={gradeColor[result.grade] || ""}>
                  {result.priceMultiplier}x price
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Estimated market price: {inr.format(result.marketValueEstimate)}/kg
              </p>
            </>
          ) : (
            <CardTitle className="text-muted-foreground">
              {loading ? "Analyzing with Gemini AI…" : "Quality report will appear here"}
            </CardTitle>
          )}
        </CardHeader>

        {result && (
          <CardContent className="grid gap-5">
            <Score label="Overall Quality" value={result.qualityScore} />
            <Score label="Freshness" value={result.freshnessScore} />
            <Score label="Color" value={result.colorScore} />
            <Score label="Surface (defect-free)" value={100 - result.defectScore} />
            <ConfidenceChart data={result.confidenceBreakdown} />
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Observations</h3>
              {result.diseaseSigns.map((item, i) => (
                <p key={i} className="rounded-md border bg-background p-3 text-sm">{item}</p>
              ))}
            </div>
          </CardContent>
        )}

        {!result && !loading && (
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Upload a clear photo of your produce and click "Analyze Quality". The AI will grade it and estimate its market value.
            </p>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
}
