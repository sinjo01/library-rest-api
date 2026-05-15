import { useState } from "react";
import { apiClient } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HttpMethodBadge, HttpStatusBadge } from "@/components/http-method-badge";
import { JsonViewer } from "@/components/json-viewer";
import { Send, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const endpoints = [
  { path: "/books", method: "GET", description: "List all books", body: null },
  { path: "/books", method: "POST", description: "Create a book", body: '{\n  "title": "New Book",\n  "genre": "Fiction",\n  "isbn": "978-0-123456-47-2",\n  "authorId": 1,\n  "publishedYear": 2023,\n  "description": "A great book"\n}' },
  { path: "/books/1", method: "GET", description: "Get a specific book", body: null },
  { path: "/books/1", method: "PUT", description: "Update a book", body: '{\n  "title": "Updated Book",\n  "genre": "Fiction",\n  "isbn": "978-0-123456-47-2",\n  "authorId": 1\n}' },
  { path: "/books/1", method: "DELETE", description: "Delete a book", body: null },
  { path: "/books/stats", method: "GET", description: "Get library statistics", body: null },
  { path: "/authors", method: "GET", description: "List all authors", body: null },
  { path: "/authors", method: "POST", description: "Create an author", body: '{\n  "name": "Jane Doe",\n  "nationality": "American",\n  "bio": "A prolific writer"\n}' },
  { path: "/authors/1", method: "GET", description: "Get a specific author", body: null },
  { path: "/authors/1", method: "PUT", description: "Update an author", body: '{\n  "name": "Jane Doe Updated"\n}' },
  { path: "/authors/1", method: "DELETE", description: "Delete an author", body: null },
  { path: "/healthz", method: "GET", description: "API Health check", body: null },
];

export default function Explorer() {
  const [selectedEndpointIndex, setSelectedEndpointIndex] = useState<string>("0");
  const [urlParam, setUrlParam] = useState<string>("1");
  const [requestBody, setRequestBody] = useState<string>(endpoints[0].body || "");
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const { toast } = useToast();

  const endpoint = endpoints[parseInt(selectedEndpointIndex)];
  const hasParams = endpoint.path.includes("1"); // simplistic check
  const actualUrl = hasParams ? endpoint.path.replace("1", urlParam || "1") : endpoint.path;

  const handleSelect = (val: string) => {
    setSelectedEndpointIndex(val);
    const ep = endpoints[parseInt(val)];
    setRequestBody(ep.body || "");
    setLastResult(null);
  };

  const handleSend = async () => {
    setLoading(true);
    setLastResult(null);
    let parsedBody = undefined;

    if ((endpoint.method === "POST" || endpoint.method === "PUT") && requestBody.trim()) {
      try {
        parsedBody = JSON.parse(requestBody);
      } catch (e) {
        toast({ title: "Invalid JSON", description: "Could not parse request body.", variant: "destructive" });
        setLoading(false);
        return;
      }
    }

    try {
      const res = await apiClient({
        method: endpoint.method,
        url: actualUrl,
        body: parsedBody
      });
      setLastResult(res);
    } catch (e: any) {
      setLastResult({ error: e.message, ok: false, status: null });
      toast({ title: "Request Failed", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex flex-col gap-2 flex-shrink-0">
        <h1 className="text-3xl font-bold tracking-tight">API Explorer</h1>
        <p className="text-muted-foreground">
          Interactive request builder to test endpoints and see full HTTP responses.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0">
        <Card className="flex flex-col h-full border-zinc-800">
          <CardHeader className="flex-shrink-0 border-b border-zinc-800 pb-4 bg-zinc-900/50">
            <CardTitle>Request</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col flex-1 p-6 space-y-6 overflow-auto">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Endpoint</label>
              <Select value={selectedEndpointIndex} onValueChange={handleSelect}>
                <SelectTrigger className="font-mono text-sm">
                  <SelectValue placeholder="Select an endpoint" />
                </SelectTrigger>
                <SelectContent>
                  {endpoints.map((ep, idx) => (
                    <SelectItem key={idx} value={idx.toString()} className="font-mono text-xs">
                      <span className="inline-block w-16 font-bold">{ep.method}</span> {ep.path}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Target URL</label>
              <div className="flex items-center p-2 bg-zinc-950 rounded-md border border-zinc-800">
                <HttpMethodBadge method={endpoint.method} />
                <div className="ml-3 flex-1 font-mono text-sm flex items-center">
                  <span className="text-muted-foreground mr-1">/api</span>
                  {hasParams ? (
                    <>
                      <span>{endpoint.path.split("1")[0]}</span>
                      <Input 
                        value={urlParam}
                        onChange={(e) => setUrlParam(e.target.value)}
                        className="w-20 h-6 font-mono text-sm px-1 py-0 mx-1 bg-zinc-900"
                      />
                      <span>{endpoint.path.split("1")[1]}</span>
                    </>
                  ) : (
                    <span>{endpoint.path}</span>
                  )}
                </div>
              </div>
            </div>

            {(endpoint.method === "POST" || endpoint.method === "PUT") && (
              <div className="space-y-2 flex-1 flex flex-col">
                <label className="text-sm font-medium">JSON Body</label>
                <Textarea 
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="flex-1 font-mono text-xs resize-none min-h-[200px] bg-zinc-950 border-zinc-800"
                />
              </div>
            )}

            <div className="pt-4 mt-auto">
              <Button onClick={handleSend} disabled={loading} className="w-full h-12 text-md">
                {loading ? "Sending..." : <><Send className="w-4 h-4 mr-2" /> Send Request</>}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col h-full border-zinc-800">
          <CardHeader className="flex-shrink-0 border-b border-zinc-800 pb-4 bg-zinc-900/50 flex flex-row items-center justify-between space-y-0">
            <CardTitle>Response</CardTitle>
            {lastResult && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                  <Clock className="w-3 h-3" /> {lastResult.duration}ms
                </div>
                <HttpStatusBadge status={lastResult.status} statusText={lastResult.statusText} />
              </div>
            )}
          </CardHeader>
          <CardContent className="flex flex-col flex-1 p-0 overflow-hidden">
            {!lastResult ? (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-6">
                <Send className="w-12 h-12 mb-4 opacity-20" />
                <p>Send a request to see the response.</p>
              </div>
            ) : (
              <Tabs defaultValue="response" className="flex-1 flex flex-col w-full h-full">
                <div className="px-6 pt-4 border-b border-zinc-800">
                  <TabsList className="bg-zinc-900 border border-zinc-800">
                    <TabsTrigger value="response">Response Body</TabsTrigger>
                    <TabsTrigger value="details">Request Details</TabsTrigger>
                  </TabsList>
                </div>
                
                <TabsContent value="response" className="flex-1 p-6 overflow-auto m-0 data-[state=inactive]:hidden">
                  {lastResult.error && !lastResult.data ? (
                    <div className="p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-md font-mono text-sm">
                      {lastResult.error}
                    </div>
                  ) : (
                    <div className="h-full">
                      <JsonViewer data={lastResult.data || lastResult.responseBody || {}} />
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="details" className="flex-1 p-6 overflow-auto m-0 data-[state=inactive]:hidden">
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Request Information</h4>
                      <div className="bg-zinc-950 p-4 rounded-md border border-zinc-800 space-y-2 font-mono text-sm">
                        <div className="flex"><span className="text-muted-foreground w-24">Method:</span> <span className="font-bold text-primary">{lastResult.method}</span></div>
                        <div className="flex"><span className="text-muted-foreground w-24">URL:</span> <span>{lastResult.url}</span></div>
                        <div className="flex"><span className="text-muted-foreground w-24">Status:</span> <span>{lastResult.status || 'N/A'}</span></div>
                        <div className="flex"><span className="text-muted-foreground w-24">Time:</span> <span>{lastResult.duration}ms</span></div>
                      </div>
                    </div>
                    {lastResult.requestBody && (
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Payload Sent</h4>
                        <JsonViewer data={lastResult.requestBody} />
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}