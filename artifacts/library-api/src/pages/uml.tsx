import { useState } from "react";
import { GitBranch, ArrowRight, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = ["Class Diagram", "Sequence Diagram", "Component Diagram"] as const;
type Tab = typeof tabs[number];

export default function UMLPage() {
  const [activeTab, setActiveTab] = useState<Tab>("Class Diagram");

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <GitBranch className="w-6 h-6 text-primary" />
          UML Diagrams
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Milestone 1 — System design diagrams for the Library REST API
        </p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 bg-muted/50 rounded-lg p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-all",
              activeTab === tab
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Class Diagram" && <ClassDiagram />}
      {activeTab === "Sequence Diagram" && <SequenceDiagram />}
      {activeTab === "Component Diagram" && <ComponentDiagram />}
    </div>
  );
}

function ClassDiagram() {
  return (
    <div className="space-y-6">
      <div className="bg-card border rounded-xl p-6">
        <h2 className="font-semibold text-sm mb-1">Class Diagram</h2>
        <p className="text-xs text-muted-foreground mb-6">
          Shows the entities, their attributes, and relationships in the Library REST API system.
        </p>

        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            {/* Classes */}
            <div className="flex items-start gap-12 justify-center flex-wrap">
              {/* Author class */}
              <UMLClass
                name="Author"
                stereotype="Entity"
                attributes={[
                  { name: "id", type: "int", visibility: "+" },
                  { name: "name", type: "string", visibility: "+" },
                  { name: "nationality", type: "string?", visibility: "+" },
                  { name: "bio", type: "string?", visibility: "+" },
                  { name: "createdAt", type: "DateTime", visibility: "+" },
                  { name: "updatedAt", type: "DateTime", visibility: "+" },
                ]}
                methods={[
                  { name: "getBooks()", type: "Book[]", visibility: "+" },
                ]}
              />

              <div className="flex flex-col items-center justify-center gap-2 self-center pt-8">
                <div className="text-xs text-muted-foreground font-medium">1</div>
                <div className="flex items-center gap-1">
                  <div className="w-12 h-0.5 bg-foreground/40" />
                  <div className="text-foreground/40">◆</div>
                </div>
                <div className="text-xs text-muted-foreground font-medium">0..*</div>
                <p className="text-xs text-center text-muted-foreground mt-1">writes</p>
              </div>

              {/* Book class */}
              <UMLClass
                name="Book"
                stereotype="Entity"
                attributes={[
                  { name: "id", type: "int", visibility: "+" },
                  { name: "title", type: "string", visibility: "+" },
                  { name: "genre", type: "string", visibility: "+" },
                  { name: "isbn", type: "string", visibility: "+" },
                  { name: "publishedYear", type: "int?", visibility: "+" },
                  { name: "description", type: "string?", visibility: "+" },
                  { name: "authorId", type: "int", visibility: "+" },
                  { name: "createdAt", type: "DateTime", visibility: "+" },
                  { name: "updatedAt", type: "DateTime", visibility: "+" },
                ]}
                methods={[
                  { name: "getAuthor()", type: "Author", visibility: "+" },
                ]}
              />
            </div>

            {/* Controller classes */}
            <div className="mt-12 flex items-start gap-12 justify-center flex-wrap">
              <UMLClass
                name="AuthorsController"
                stereotype="Controller"
                color="bg-purple-50 border-purple-200"
                headerColor="bg-purple-100"
                attributes={[]}
                methods={[
                  { name: "GetAll()", type: "Author[]", visibility: "+" },
                  { name: "GetById(id: int)", type: "Author", visibility: "+" },
                  { name: "Create(body: CreateAuthorBody)", type: "Author", visibility: "+" },
                  { name: "Update(id: int, body: UpdateAuthorBody)", type: "Author", visibility: "+" },
                  { name: "Delete(id: int)", type: "void", visibility: "+" },
                ]}
              />

              <UMLClass
                name="BooksController"
                stereotype="Controller"
                color="bg-purple-50 border-purple-200"
                headerColor="bg-purple-100"
                attributes={[]}
                methods={[
                  { name: "GetAll(search?, genre?)", type: "Book[]", visibility: "+" },
                  { name: "GetById(id: int)", type: "Book", visibility: "+" },
                  { name: "Create(body: CreateBookBody)", type: "Book", visibility: "+" },
                  { name: "Update(id: int, body: UpdateBookBody)", type: "Book", visibility: "+" },
                  { name: "Delete(id: int)", type: "void", visibility: "+" },
                  { name: "GetStats()", type: "BookStats", visibility: "+" },
                ]}
              />
            </div>

            {/* Dependency arrows */}
            <div className="mt-6 flex justify-center gap-16">
              <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                <div className="w-0.5 h-6 bg-purple-300 border-dashed" style={{ borderStyle: "dashed", borderWidth: "1px", height: "24px" }} />
                <span>uses</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                <div className="w-0.5 h-6 bg-purple-300" style={{ borderStyle: "dashed", borderWidth: "1px", height: "24px" }} />
                <span>uses</span>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-6 pt-4 border-t flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="text-foreground font-medium">+</span> public</span>
          <span className="flex items-center gap-1.5"><span className="text-foreground font-medium">-</span> private</span>
          <span className="flex items-center gap-1.5"><span className="text-foreground">◆</span> composition</span>
          <span className="flex items-center gap-1.5"><span className="italic">type?</span> nullable</span>
        </div>
      </div>

      {/* HTTP Status Codes reference */}
      <div className="bg-card border rounded-xl p-6">
        <h3 className="font-semibold text-sm mb-4">HTTP Status Code Usage</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { code: "200 OK", desc: "Successful GET or PUT response", color: "bg-green-100 text-green-700" },
            { code: "201 Created", desc: "Resource created via POST", color: "bg-green-100 text-green-700" },
            { code: "204 No Content", desc: "Successful DELETE with no body", color: "bg-green-100 text-green-700" },
            { code: "400 Bad Request", desc: "Validation error / missing field", color: "bg-amber-100 text-amber-700" },
            { code: "404 Not Found", desc: "Resource does not exist", color: "bg-red-100 text-red-700" },
            { code: "500 Internal Server Error", desc: "Unexpected server error", color: "bg-red-100 text-red-700" },
          ].map((s) => (
            <div key={s.code} className="flex items-center gap-3">
              <span className={`text-xs font-mono px-2 py-1 rounded font-semibold ${s.color}`}>{s.code}</span>
              <span className="text-xs text-muted-foreground">{s.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SequenceDiagram() {
  return (
    <div className="space-y-6">
      <div className="bg-card border rounded-xl p-6">
        <h2 className="font-semibold text-sm mb-1">Sequence Diagram — Create Book Flow</h2>
        <p className="text-xs text-muted-foreground mb-6">
          Shows the interaction between components when a client creates a new book via POST /api/books.
        </p>

        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            {/* Actors */}
            <div className="flex justify-between mb-2 px-8">
              {["Client", "Router", "BooksController", "Validator", "Database"].map((actor) => (
                <div key={actor} className="flex flex-col items-center gap-1 w-28">
                  <div className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold border text-center w-full",
                    actor === "Client" ? "bg-primary/10 border-primary/30 text-primary" :
                    actor === "Database" ? "bg-green-50 border-green-200 text-green-700" :
                    "bg-purple-50 border-purple-200 text-purple-700"
                  )}>
                    {actor}
                  </div>
                  <div className="w-0.5 bg-border" style={{ height: "400px" }} />
                </div>
              ))}
            </div>

            {/* Messages */}
            <div className="relative -mt-[390px] px-4 space-y-6">
              <SequenceMessage from={0} to={1} label="POST /api/books" sublabel='{ title, genre, isbn, authorId }' />
              <SequenceMessage from={1} to={2} label="route('/books', POST)" />
              <SequenceMessage from={2} to={3} label="CreateBookBody.safeParse(body)" />
              <SequenceMessage from={3} to={2} label="{ success: true, data }" dashed />
              <SequenceMessage from={2} to={4} label="SELECT author WHERE id = authorId" />
              <SequenceMessage from={4} to={2} label="Author row" dashed />
              <SequenceMessage from={2} to={4} label="INSERT INTO books VALUES (...)" />
              <SequenceMessage from={4} to={2} label="Inserted book row" dashed />
              <SequenceMessage from={2} to={0} label="201 Created" sublabel="{ id, title, genre, ... }" dashed />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card border rounded-xl p-6">
        <h2 className="font-semibold text-sm mb-1">Sequence Diagram — Get Book by ID</h2>
        <p className="text-xs text-muted-foreground mb-6">
          Interaction when a client fetches a single book via GET /api/books/:id.
        </p>

        <div className="overflow-x-auto">
          <div className="min-w-[560px]">
            <div className="flex justify-between mb-2 px-8">
              {["Client", "Router", "BooksController", "Database"].map((actor) => (
                <div key={actor} className="flex flex-col items-center gap-1 w-28">
                  <div className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold border text-center w-full",
                    actor === "Client" ? "bg-primary/10 border-primary/30 text-primary" :
                    actor === "Database" ? "bg-green-50 border-green-200 text-green-700" :
                    "bg-purple-50 border-purple-200 text-purple-700"
                  )}>
                    {actor}
                  </div>
                  <div className="w-0.5 bg-border" style={{ height: "280px" }} />
                </div>
              ))}
            </div>

            <div className="relative -mt-[268px] px-4 space-y-6">
              <SequenceMessage from={0} to={1} label="GET /api/books/42" total={4} />
              <SequenceMessage from={1} to={2} label="route('/books/:id', GET)" total={4} />
              <SequenceMessage from={2} to={3} label="SELECT books JOIN authors WHERE id = 42" total={4} />
              <SequenceMessageBranch
                label="book found?"
                yes={<SequenceMessage from={3} to={0} label="200 OK: { id, title, ... }" dashed total={4} />}
                no={<SequenceMessage from={3} to={0} label="404 Not Found: { error }" dashed total={4} />}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ComponentDiagram() {
  return (
    <div className="bg-card border rounded-xl p-6 space-y-6">
      <div>
        <h2 className="font-semibold text-sm mb-1">Component Diagram</h2>
        <p className="text-xs text-muted-foreground">
          High-level architecture showing how the components of the Library REST API system interact.
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[600px] space-y-4">
          {/* Client layer */}
          <ComponentLayer label="Client Layer" color="bg-blue-50 border-blue-200">
            <Component name="Web Browser / Mobile App" icon="🌐" description="Sends HTTP requests to the REST API" />
            <Component name="API Testing Tool (Postman)" icon="🔧" description="Used to test endpoints during development" />
          </ComponentLayer>

          <LayerArrow label="HTTP / REST (JSON)" />

          {/* API layer */}
          <ComponentLayer label="API Server Layer (Express 5)" color="bg-purple-50 border-purple-200">
            <Component name="Router" icon="↗" description="Maps URL paths to controller methods" />
            <Component name="BooksController" icon="📚" description="Handles /api/books endpoints" />
            <Component name="AuthorsController" icon="👤" description="Handles /api/authors endpoints" />
            <Component name="Zod Validator" icon="✓" description="Validates request bodies and params" />
          </ComponentLayer>

          <LayerArrow label="Drizzle ORM / SQL" />

          {/* Data layer */}
          <ComponentLayer label="Data Layer" color="bg-green-50 border-green-200">
            <Component name="PostgreSQL Database" icon="🗄" description="Stores books and authors tables" />
            <Component name="books table" icon="📋" description="id, title, genre, isbn, published_year, author_id" />
            <Component name="authors table" icon="📋" description="id, name, nationality, bio" />
          </ComponentLayer>
        </div>
      </div>

      {/* REST Principles summary */}
      <div className="mt-6 pt-6 border-t">
        <h3 className="font-semibold text-sm mb-4">REST Principles Applied</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            {
              principle: "Stateless",
              desc: "Each request contains all information needed — no session state on server",
            },
            {
              principle: "Resource-Based",
              desc: "URIs identify resources: /api/books and /api/authors",
            },
            {
              principle: "Uniform Interface",
              desc: "Standard HTTP verbs: GET, POST, PUT, DELETE for CRUD operations",
            },
            {
              principle: "Client-Server",
              desc: "Frontend and backend are decoupled — communicate only via HTTP",
            },
            {
              principle: "Layered System",
              desc: "Client does not know whether it talks directly to the server",
            },
            {
              principle: "JSON Representation",
              desc: "Resources transferred as JSON — Content-Type: application/json",
            },
          ].map((p) => (
            <div key={p.principle} className="flex gap-3 p-3 rounded-lg bg-muted/40 border">
              <div className="w-1.5 rounded-full bg-primary flex-shrink-0 mt-1 self-start" />
              <div>
                <p className="font-semibold text-xs">{p.principle}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function UMLClass({
  name,
  stereotype,
  attributes,
  methods,
  color = "bg-blue-50 border-blue-200",
  headerColor = "bg-blue-100",
}: {
  name: string;
  stereotype: string;
  attributes: { name: string; type: string; visibility: string }[];
  methods: { name: string; type: string; visibility: string }[];
  color?: string;
  headerColor?: string;
}) {
  return (
    <div className={`border rounded-lg overflow-hidden w-64 font-mono text-xs ${color}`}>
      <div className={`px-3 py-2 border-b text-center ${headerColor}`}>
        <p className="text-muted-foreground italic text-[10px]">«{stereotype}»</p>
        <p className="font-bold text-sm">{name}</p>
      </div>
      {attributes.length > 0 && (
        <div className="px-3 py-2 border-b">
          {attributes.map((a) => (
            <p key={a.name} className="text-[11px] py-0.5">
              <span className="text-muted-foreground">{a.visibility} </span>
              <span>{a.name}</span>
              <span className="text-muted-foreground">: {a.type}</span>
            </p>
          ))}
        </div>
      )}
      <div className="px-3 py-2">
        {methods.map((m) => (
          <p key={m.name} className="text-[11px] py-0.5 text-primary">
            <span className="text-muted-foreground">{m.visibility} </span>
            <span>{m.name}</span>
            <span className="text-muted-foreground">: {m.type}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

function SequenceMessage({
  from,
  to,
  label,
  sublabel,
  dashed = false,
  total = 5,
}: {
  from: number;
  to: number;
  label: string;
  sublabel?: string;
  dashed?: boolean;
  total?: number;
}) {
  const step = 100 / (total - 1);
  const fromPct = from * step;
  const toPct = to * step;
  const left = Math.min(fromPct, toPct);
  const width = Math.abs(toPct - fromPct);
  const goingRight = to > from;

  return (
    <div className="relative h-8">
      <div
        className={cn(
          "absolute top-4 h-0.5",
          dashed ? "border-t-2 border-dashed border-primary/40" : "bg-foreground/30"
        )}
        style={{
          left: `${left}%`,
          width: `${width}%`,
        }}
      />
      {goingRight ? (
        <ArrowRight
          className="absolute top-2.5 w-3 h-3 text-foreground/50"
          style={{ left: `${toPct}%`, transform: "translateX(-50%)" }}
        />
      ) : (
        <div
          className="absolute top-2.5 w-3 h-3 text-foreground/50"
          style={{ left: `${toPct}%`, transform: "translateX(-50%) rotate(180deg)" }}
        >
          <ArrowRight className="w-3 h-3" />
        </div>
      )}
      <p
        className="absolute text-[10px] text-foreground/70 font-medium whitespace-nowrap"
        style={{
          left: `${left + width / 2}%`,
          top: "-2px",
          transform: "translateX(-50%)",
        }}
      >
        {label}
      </p>
      {sublabel && (
        <p
          className="absolute text-[9px] text-muted-foreground whitespace-nowrap"
          style={{
            left: `${left + width / 2}%`,
            bottom: "-2px",
            transform: "translateX(-50%)",
          }}
        >
          {sublabel}
        </p>
      )}
    </div>
  );
}

function SequenceMessageBranch({ label, yes, no }: { label: string; yes: React.ReactNode; no: React.ReactNode }) {
  return (
    <div className="border rounded-lg p-3 border-dashed border-muted-foreground/30 bg-muted/10">
      <p className="text-[10px] text-muted-foreground font-medium mb-2 italic">alt [{label}]</p>
      <div className="space-y-2">
        <div className="border-l-2 border-green-300 pl-2">{yes}</div>
        <div className="border-l-2 border-red-300 pl-2">{no}</div>
      </div>
    </div>
  );
}

function ComponentLayer({
  label,
  color,
  children,
}: {
  label: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`border rounded-xl p-4 ${color}`}>
      <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">{label}</p>
      <div className="flex flex-wrap gap-3">{children}</div>
    </div>
  );
}

function Component({ name, icon, description }: { name: string; icon: string; description: string }) {
  return (
    <div className="bg-white/70 border rounded-lg p-3 flex items-start gap-2.5 min-w-[160px] max-w-[200px]">
      <span className="text-lg leading-none mt-0.5 flex-shrink-0">{icon}</span>
      <div>
        <p className="font-semibold text-xs">{name}</p>
        <p className="text-[10px] text-muted-foreground mt-0.5">{description}</p>
      </div>
    </div>
  );
}

function LayerArrow({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 py-1">
      <ArrowDown className="w-4 h-4 text-muted-foreground" />
      <span className="text-xs text-muted-foreground">{label}</span>
      <ArrowDown className="w-4 h-4 text-muted-foreground" />
    </div>
  );
}
