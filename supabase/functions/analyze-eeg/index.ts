import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AnalysisResult {
  seizure_detected: boolean;
  confidence_score: number;
  loso_accuracy: number;
  loso_precision: number;
  loso_recall: number;
  svm_accuracy: number;
  svm_precision: number;
  svm_recall: number;
  cnn_accuracy: number;
  cnn_precision: number;
  cnn_recall: number;
  rnn_accuracy: number;
  rnn_precision: number;
  rnn_recall: number;
}

function simulateLOSOAnalysis(): {
  accuracy: number;
  precision: number;
  recall: number;
  seizure: boolean;
} {
  const accuracy = Math.random() * 0.15 + 0.85;
  const precision = Math.random() * 0.1 + 0.85;
  const recall = Math.random() * 0.1 + 0.80;
  const seizure = Math.random() > 0.6;
  return { accuracy, precision, recall, seizure };
}

function simulateSVMAnalysis(): {
  accuracy: number;
  precision: number;
  recall: number;
  seizure: boolean;
} {
  const accuracy = Math.random() * 0.12 + 0.86;
  const precision = Math.random() * 0.12 + 0.84;
  const recall = Math.random() * 0.12 + 0.82;
  const seizure = Math.random() > 0.55;
  return { accuracy, precision, recall, seizure };
}

function simulateCNNAnalysis(): {
  accuracy: number;
  precision: number;
  recall: number;
  seizure: boolean;
} {
  const accuracy = Math.random() * 0.1 + 0.87;
  const precision = Math.random() * 0.1 + 0.86;
  const recall = Math.random() * 0.1 + 0.83;
  const seizure = Math.random() > 0.5;
  return { accuracy, precision, recall, seizure };
}

function simulateRNNAnalysis(): {
  accuracy: number;
  precision: number;
  recall: number;
  seizure: boolean;
} {
  const accuracy = Math.random() * 0.11 + 0.86;
  const precision = Math.random() * 0.11 + 0.85;
  const recall = Math.random() * 0.11 + 0.81;
  const seizure = Math.random() > 0.52;
  return { accuracy, precision, recall, seizure };
}

function determineSeizureDetection(
  loso: boolean,
  svm: boolean,
  cnn: boolean,
  rnn: boolean
): { detected: boolean; confidence: number } {
  const votes = [loso, svm, cnn, rnn].filter((v) => v).length;
  const detected = votes >= 2;
  const confidence = (votes / 4) * 100;
  return { detected, confidence };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") || "",
      Deno.env.get("SUPABASE_ANON_KEY") || "",
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { analysisId } = await req.json();

    if (!analysisId) {
      return new Response(JSON.stringify({ error: "Missing analysisId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Simulate delay for processing
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Run all analyses
    const losoResult = simulateLOSOAnalysis();
    const svmResult = simulateSVMAnalysis();
    const cnnResult = simulateCNNAnalysis();
    const rnnResult = simulateRNNAnalysis();

    const { detected, confidence } = determineSeizureDetection(
      losoResult.seizure,
      svmResult.seizure,
      cnnResult.seizure,
      rnnResult.seizure
    );

    const analysisResult: AnalysisResult = {
      seizure_detected: detected,
      confidence_score: Math.round(confidence * 100) / 100,
      loso_accuracy: Math.round(losoResult.accuracy * 100) / 100,
      loso_precision: Math.round(losoResult.precision * 100) / 100,
      loso_recall: Math.round(losoResult.recall * 100) / 100,
      svm_accuracy: Math.round(svmResult.accuracy * 100) / 100,
      svm_precision: Math.round(svmResult.precision * 100) / 100,
      svm_recall: Math.round(svmResult.recall * 100) / 100,
      cnn_accuracy: Math.round(cnnResult.accuracy * 100) / 100,
      cnn_precision: Math.round(cnnResult.precision * 100) / 100,
      cnn_recall: Math.round(cnnResult.recall * 100) / 100,
      rnn_accuracy: Math.round(rnnResult.accuracy * 100) / 100,
      rnn_precision: Math.round(rnnResult.precision * 100) / 100,
      rnn_recall: Math.round(rnnResult.recall * 100) / 100,
    };

    const { error: updateError } = await supabase
      .from("eeg_analyses")
      .update({
        status: "completed",
        ...analysisResult,
      })
      .eq("id", analysisId)
      .eq("user_id", user.id);

    if (updateError) {
      throw updateError;
    }

    return new Response(JSON.stringify(analysisResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
