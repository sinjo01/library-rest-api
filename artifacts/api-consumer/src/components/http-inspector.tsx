import { HttpMethodBadge, HttpStatusBadge } from "@/components/http-method-badge";
import { JsonViewer } from "@/components/json-viewer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Clock } from "lucide-react";

interface HttpInspectorProps {
  result: any | null;
  title?: string;
  defaultOpen?: boolean;
}

export function HttpInspector({ result, title = "HTTP Details", defaultOpen = false }: HttpInspectorProps) {
  if (!result) return null;

  return (
    <Accordion type="single" collapsible defaultValue={defaultOpen ? "details" : undefined} className="w-full mt-4">
      <AccordionItem value="details" className="border rounded-md bg-zinc-950/50">
        <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-zinc-900/50">
          <div className="flex items-center gap-4 w-full pr-4 text-sm">
            <span className="font-medium text-muted-foreground">{title}</span>
            <HttpMethodBadge method={result.method} />
            <span className="font-mono flex-1 text-left truncate">{result.url}</span>
            <HttpStatusBadge status={result.status} statusText={result.statusText} />
            <span className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
              <Clock className="w-3 h-3" /> {result.duration}ms
            </span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-4 pb-4 pt-2 border-t border-zinc-800">
          <div className="space-y-4">
            {result.requestBody && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Request Body</h4>
                <JsonViewer data={result.requestBody} />
              </div>
            )}
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Response Body</h4>
              {result.error && !result.data ? (
                <div className="p-3 bg-destructive/10 text-destructive border border-destructive/20 rounded-md font-mono text-sm">
                  {result.error}
                </div>
              ) : (
                <JsonViewer data={result.data || result.responseBody || {}} />
              )}
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}