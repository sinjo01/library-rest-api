import { useState } from "react";
import { apiClient } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HttpInspector } from "@/components/http-inspector";
import { AlertTriangle, Play } from "lucide-react";

const errorScenarios = [
  {
    id: "not-found",
    name: "404 Not Found",
    description: "Requesting a resource that doesn't exist.",
    request: { method: "GET", url: "/books/99999" },
  },
  {
    id: "bad-request",
    name: "400 Bad Request",
    description: "Sending a POST request with an invalid/empty body.",
    request: { method: "POST", url: "/books", body: {} },
  },
  {
    id: "timeout",
    name: "Client Timeout",
    description: "Aborting the request after 1ms using AbortController.",
    request: { method: "GET", url: "/books", timeoutMs: 1 },
  },
  {
    id: "invalid-id",
    name: "Invalid ID Format",
    description: "Passing a non-numeric ID where a number is expected.",
    request: { method: "GET", url: "/authors/abc" },
  },
  {
    id: "missing-fields",
    name: "Missing Required Fields",
    description: "Creating an author without the required 'name' field.",
    request: { method: "POST", url: "/authors", body: { nationality: "Unknown" } },
  }
];

export default function ErrorsDemo() {
  const [results, setResults] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const triggerScenario = async (scenario: typeof errorScenarios[0]) => {
    setLoading(prev => ({ ...prev, [scenario.id]: true }));
    try {
      const res = await apiClient(scenario.request);
      setResults(prev => ({ ...prev, [scenario.id]: res }));
    } catch (e: any) {
      setResults(prev => ({ ...prev, [scenario.id]: {
        error: e.message,
        method: scenario.request.method,
        url: "/api" + scenario.request.url,
        requestBody: scenario.request.body ? JSON.stringify(scenario.request.body) : null,
        status: null,
        duration: 0,
        ok: false
      }}));
    } finally {
      setLoading(prev => ({ ...prev, [scenario.id]: false }));
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Error Handling</h1>
        <p className="text-muted-foreground">
          Demonstrating client and server error responses. Trigger the scenarios below to inspect the HTTP details.
        </p>
      </div>

      <div className="space-y-6">
        {errorScenarios.map((scenario) => (
          <Card key={scenario.id} className="border-zinc-800">
            <CardHeader className="bg-zinc-900/30 border-b border-zinc-800">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    {scenario.name}
                  </CardTitle>
                  <CardDescription className="mt-1">{scenario.description}</CardDescription>
                </div>
                <Button 
                  onClick={() => triggerScenario(scenario)} 
                  disabled={loading[scenario.id]}
                  variant="secondary"
                  className="bg-zinc-800 hover:bg-zinc-700"
                >
                  <Play className="h-4 w-4 mr-2" />
                  {loading[scenario.id] ? "Running..." : "Trigger"}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {results[scenario.id] ? (
                <div className="p-4 bg-zinc-950/50">
                  <HttpInspector result={results[scenario.id]} title="Response Details" defaultOpen={true} />
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  Click trigger to execute this request
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}