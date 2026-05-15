import { Badge } from "@/components/ui/badge";

interface HttpMethodBadgeProps {
  method: string;
}

export function HttpMethodBadge({ method }: HttpMethodBadgeProps) {
  const m = method.toUpperCase();
  let variant: "default" | "secondary" | "destructive" | "outline" = "default";
  let colorClass = "";

  switch (m) {
    case "GET":
      colorClass = "bg-blue-500/10 text-blue-500 border-blue-500/20";
      break;
    case "POST":
      colorClass = "bg-green-500/10 text-green-500 border-green-500/20";
      break;
    case "PUT":
    case "PATCH":
      colorClass = "bg-amber-500/10 text-amber-500 border-amber-500/20";
      break;
    case "DELETE":
      colorClass = "bg-red-500/10 text-red-500 border-red-500/20";
      break;
    default:
      colorClass = "bg-gray-500/10 text-gray-500 border-gray-500/20";
      break;
  }

  return (
    <Badge variant="outline" className={`font-mono font-bold ${colorClass}`}>
      {m}
    </Badge>
  );
}

export function HttpStatusBadge({ status, statusText }: { status: number | null; statusText?: string }) {
  if (!status) {
    return <Badge variant="outline" className="text-gray-400">Error</Badge>;
  }

  let colorClass = "";
  if (status >= 200 && status < 300) {
    colorClass = "bg-green-500/10 text-green-500 border-green-500/20";
  } else if (status >= 400 && status < 500) {
    colorClass = "bg-amber-500/10 text-amber-500 border-amber-500/20";
  } else if (status >= 500) {
    colorClass = "bg-red-500/10 text-red-500 border-red-500/20";
  } else {
    colorClass = "bg-blue-500/10 text-blue-500 border-blue-500/20";
  }

  return (
    <Badge variant="outline" className={`font-mono font-bold ${colorClass}`}>
      {status} {statusText}
    </Badge>
  );
}
