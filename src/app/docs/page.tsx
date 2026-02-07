import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default function DocsPage() {
  const endpoints = [
    {
      method: "GET",
      path: "/api/employees",
      desc: "List all employees",
      params: "department, status",
    },
    {
      method: "GET",
      path: "/api/employees/[id]",
      desc: "Get employee details",
    },
    {
      method: "POST",
      path: "/api/events/[eventId]/verify-halo",
      desc: "Submit validation to HALO API",
      badge: "External",
    },
    {
      method: "POST",
      path: "/api/employees/[id]/events",
      desc: "Create new career event",
    },
    {
      method: "PATCH",
      path: "/api/events/[eventId]/status",
      desc: "Webhook: Update verification status",
      badge: "Inbound",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 py-10">
      <div className="space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight">
          API Documentation
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          FakeHR provides a secure, predictable REST API for integrating with
          the HALO platform and managing organizational data.
        </p>
      </div>

      <Card className="border-none shadow-premium bg-card/40 backdrop-blur-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-border/40">
          <CardTitle className="text-sm font-mono flex items-center gap-2">
            Authentication
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 font-mono text-sm space-y-4">
          <p>
            All requests must include the{" "}
            <code className="bg-white/10 px-1 rounded text-blue-400">
              x-api-key
            </code>{" "}
            header.
          </p>
          <div className="bg-black/40 p-4 rounded-lg border border-border/40">
            x-api-key: demo-api-key-2026
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">Primary Endpoints</h2>
        <div className="grid gap-4">
          {endpoints.map((ep) => (
            <Card
              key={ep.path}
              className="border-none shadow-premium bg-card/40 backdrop-blur-sm hover:bg-card/60 transition-colors"
            >
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6">
                  <div className="flex items-center gap-4">
                    <span
                      className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                        ep.method === "GET"
                          ? "bg-green-500/10 text-green-500"
                          : ep.method === "POST"
                            ? "bg-blue-500/10 text-blue-500"
                            : "bg-orange-500/10 text-orange-500"
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="font-mono text-sm">{ep.path}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-sm text-muted-foreground">{ep.desc}</p>
                    {ep.badge && (
                      <Badge
                        variant="secondary"
                        className="bg-blue-600/20 text-blue-400 border-none uppercase text-[9px] font-bold tracking-widest"
                      >
                        {ep.badge}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="bg-blue-600/5 p-8 rounded-3xl border border-blue-500/20 space-y-4">
        <h3 className="text-lg font-bold text-blue-400">
          HALO Verification Flow
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          FakeHR supports a <strong>Push-based</strong> verification model. When
          a career milestone is verified by HR, FakeHR constructs a validation
          request matching the{" "}
          <code className="text-blue-400">
            HALO External Integration API v1.0
          </code>
          and submits it to HALO's{" "}
          <code className="text-blue-400">/api/v1/validations</code> endpoint.
          Once the user approves the validation in their HALO profile, the
          status is updated back in FakeHR via the
          <code className="text-blue-400">PATCH /status</code> webhook, and the
          event is permanently anchored to the blockchain.
        </p>
      </div>
    </div>
  );
}
