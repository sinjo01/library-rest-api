import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HttpMethodBadge } from "@/components/http-method-badge";

const endpoints = [
  {
    path: "/books",
    method: "GET",
    desc: "Retrieve a list of all books in the library.",
    reqBody: null,
    resBody: "[\n  {\n    \"id\": 1,\n    \"title\": \"1984\",\n    \"genre\": \"Dystopian\",\n    \"isbn\": \"978-0451524935\",\n    \"authorId\": 1\n  }\n]",
    statusCodes: [200]
  },
  {
    path: "/books",
    method: "POST",
    desc: "Create a new book.",
    reqBody: "{\n  \"title\": \"string\",\n  \"genre\": \"string\",\n  \"isbn\": \"string\",\n  \"authorId\": \"number\"\n}",
    resBody: "{\n  \"id\": 2,\n  \"title\": \"string\",\n  ...\n}",
    statusCodes: [201, 400]
  },
  {
    path: "/books/:id",
    method: "GET",
    desc: "Retrieve a specific book by ID.",
    reqBody: null,
    resBody: "{\n  \"id\": 1,\n  \"title\": \"1984\",\n  ...\n}",
    statusCodes: [200, 404]
  },
  {
    path: "/authors",
    method: "GET",
    desc: "Retrieve a list of all authors.",
    reqBody: null,
    resBody: "[\n  {\n    \"id\": 1,\n    \"name\": \"George Orwell\",\n    \"nationality\": \"British\"\n  }\n]",
    statusCodes: [200]
  }
];

export default function Docs() {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">API Documentation</h1>
        <p className="text-muted-foreground">
          Reference for the REST endpoints available in this project.
        </p>
      </div>

      <div className="space-y-6">
        {endpoints.map((ep, i) => (
          <Card key={i} className="border-zinc-800">
            <CardHeader className="bg-zinc-900/30 border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <HttpMethodBadge method={ep.method} />
                <span className="font-mono text-lg font-bold">/api{ep.path}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{ep.desc}</p>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {ep.reqBody && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Request Schema</h4>
                    <pre className="p-3 bg-zinc-950 border border-zinc-800 rounded-md font-mono text-xs text-blue-400 overflow-x-auto">
                      {ep.reqBody}
                    </pre>
                  </div>
                )}
                <div className={!ep.reqBody ? "col-span-2" : ""}>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Response Example</h4>
                  <pre className="p-3 bg-zinc-950 border border-zinc-800 rounded-md font-mono text-xs text-green-400 overflow-x-auto">
                    {ep.resBody}
                  </pre>
                </div>
              </div>
              
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Status Codes</h4>
                <div className="flex gap-2">
                  {ep.statusCodes.map(code => (
                    <span key={code} className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-xs font-mono">
                      {code}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        <Card className="border-zinc-800 mt-12 bg-primary/5">
          <CardHeader>
            <CardTitle>Tools Used for Testing</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>This project uses standard HTTP tools for verification:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Swagger UI</strong>: Available at <code className="text-primary bg-primary/10 px-1 rounded">/api/docs</code> if configured on the server.</li>
              <li><strong>Postman / Insomnia</strong>: Used for isolated endpoint testing.</li>
              <li><strong>Chrome DevTools</strong>: Network tab for inspecting raw traffic.</li>
              <li><strong>GitHub</strong>: Version control for API schema changes.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}