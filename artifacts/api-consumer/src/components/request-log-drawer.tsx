import { useApiLogs, apiLogStore } from "@/lib/store";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, Clock, Trash2, X } from "lucide-react";
import { HttpMethodBadge, HttpStatusBadge } from "./http-method-badge";
import { JsonViewer } from "./json-viewer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { format } from "date-fns";

export function RequestLogDrawer() {
  const logs = useApiLogs();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size="lg" className="fixed bottom-6 right-6 shadow-xl rounded-full px-6 flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Request Log
          {logs.length > 0 && (
            <span className="ml-2 bg-primary-foreground text-primary text-xs font-bold px-2 py-0.5 rounded-full">
              {logs.length}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] sm:max-w-none flex flex-col p-0">
        <SheetHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle>HTTP Request Log</SheetTitle>
              <SheetDescription>Real-time log of all API traffic</SheetDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => apiLogStore.clear()}>
              <Trash2 className="h-4 w-4 mr-2" /> Clear
            </Button>
          </div>
        </SheetHeader>
        <ScrollArea className="flex-1">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <Activity className="h-8 w-8 mb-2 opacity-20" />
              <p>No requests made yet.</p>
            </div>
          ) : (
            <Accordion type="multiple" className="w-full">
              {logs.map((log) => (
                <AccordionItem key={log.id} value={log.id} className="border-b">
                  <AccordionTrigger className="px-6 hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/50 transition-colors">
                    <div className="flex flex-col items-start text-left gap-2 w-full pr-4">
                      <div className="flex items-center gap-2 w-full">
                        <HttpMethodBadge method={log.method} />
                        <span className="font-mono text-xs truncate flex-1" title={log.url}>
                          {log.url.split("?")[0]}
                        </span>
                        <HttpStatusBadge status={log.status} />
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground w-full">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {log.duration}ms
                        </span>
                        <span>{format(log.timestamp, 'HH:mm:ss.SSS')}</span>
                        {log.error && <span className="text-destructive truncate max-w-[150px]">{log.error}</span>}
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6 pt-2 bg-muted/20">
                    <div className="space-y-4">
                      {log.requestBody && (
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Request Body</h4>
                          <JsonViewer data={log.requestBody} />
                        </div>
                      )}
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Response Body</h4>
                        {log.error && !log.responseBody ? (
                          <div className="text-sm text-destructive font-mono bg-destructive/10 p-3 rounded-md border border-destructive/20">
                            {log.error}
                          </div>
                        ) : (
                          <JsonViewer data={log.responseBody} />
                        )}
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
