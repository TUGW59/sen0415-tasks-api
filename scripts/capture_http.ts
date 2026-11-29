// TUGCE TOPUZ - 2200004231
// R8: capture REAL live HTTP responses, then redact credentials before updating README.
// Start the API separately before running `deno task evidence`.
const base = (Deno.env.get("EVIDENCE_BASE_URL") ?? "http://localhost:8001").replace(
  /\/$/,
  "",
);
const email = `evidence-${crypto.randomUUID().slice(0, 8)}@example.test`;
const password = `${crypto.randomUUID()}Aa9!`;

type Payload = Record<string, unknown>;
type Entry = {
  description: string;
  method: string;
  path: string;
  requestBody?: Payload;
  authorized?: boolean;
  status: number;
  responseBody: unknown;
};
const entries: Entry[] = [];
let bearer = "";

function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Payload).map(([key, item]) => [
        key,
        ["token", "password", "passwordHash", "jwtSecret"].includes(key)
          ? "[REDACTED]"
          : redact(item),
      ]),
    );
  }
  return value;
}

async function capture(
  description: string,
  method: string,
  path: string,
  status: number,
  body?: Payload,
  authorized = false,
): Promise<Payload> {
  const headers: Record<string, string> = {};
  if (body) headers["content-type"] = "application/json";
  if (authorized) headers.authorization = `Bearer ${bearer}`;
  const response = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const responseText = await response.text();
  let result: unknown;
  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error(
      `${method} ${path}: expected JSON response, got ${responseText.slice(0, 150)}`,
    );
  }
  if (response.status !== status) {
    throw new Error(
      `${method} ${path}: expected HTTP ${status}, got ${response.status}: ${
        responseText.slice(0, 180)
      }`,
    );
  }
  entries.push({
    description,
    method,
    path,
    requestBody: body,
    authorized,
    status: response.status,
    responseBody: redact(result),
  });
  return result as Payload;
}

function showCurl(entry: Entry): string {
  let command = `curl.exe -i -X ${entry.method} "${base}${entry.path}"`;
  if (entry.authorized) command += ' -H "Authorization: Bearer <TOKEN>"';
  if (entry.requestBody) {
    command += ' -H "Content-Type: application/json"';
    // The body below is redacted and is a documented curl template, not a reusable password.
    command += ` --data-raw '${JSON.stringify(redact(entry.requestBody))}'`;
  }
  return command;
}

// Run the full scenario before writing any documentation, to avoid partial/false evidence.
await capture("Health", "GET", "/health", 200);
await capture("Register", "POST", "/auth/register", 201, { email, password });
const login = await capture("Login", "POST", "/auth/login", 200, { email, password });
if (typeof login.token !== "string") {
  throw new Error("Login response did not contain a token");
}
bearer = login.token;
await capture("List tasks", "GET", "/api/tasks", 200, undefined, true);
const created = await capture("Create task", "POST", "/api/tasks", 201, {
  title: "Live HTTP evidence task",
  status: "todo",
  priority: "medium",
}, true);
if (typeof created.id !== "number") {
  throw new Error("Create response did not contain a numeric id");
}
const id = created.id;
await capture("Get task", "GET", `/api/tasks/${id}`, 200, undefined, true);
await capture("Update task", "PUT", `/api/tasks/${id}`, 200, {
  title: "Verified evidence task",
  status: "done",
  priority: "high",
}, true);
await capture(
  "Filtered and paginated list",
  "GET",
  "/api/tasks?page=1&limit=2&status=done",
  200,
  undefined,
  true,
);
await capture("Delete task", "DELETE", `/api/tasks/${id}`, 200, undefined, true);
await capture(
  "Deleted task returns 404",
  "GET",
  `/api/tasks/${id}`,
  404,
  undefined,
  true,
);
await capture(
  "Restore task (Bonus 2)",
  "POST",
  `/api/tasks/${id}/restore`,
  200,
  undefined,
  true,
);
await capture("Task summary (Bonus 3)", "GET", "/api/me/summary", 200, undefined, true);
await capture(
  "Normal user cannot access admin (Bonus 9)",
  "GET",
  "/api/admin/users",
  403,
  undefined,
  true,
);
await capture("Liveness (Bonus 11)", "GET", "/healthz", 200);
await capture("Readiness (Bonus 11)", "GET", "/readyz", 200);
await capture("Unauthorized request returns 401", "GET", "/api/tasks", 401);

const generated = [
  "<!-- LIVE_HTTP_EVIDENCE_START -->",
  "### Verified live API responses (auto-generated; credentials redacted)",
  "",
  `Captured using live HTTP fetch against \`${base}\`. Commands below are reproducible curl templates; the displayed status codes and JSON bodies are the actual server responses. Replace \`<TOKEN>\` and \`[REDACTED]\` with your own credentials before replaying.`,
  "",
  ...entries.flatMap((entry) => [
    `#### ${entry.description} — HTTP ${entry.status}`,
    "",
    "```powershell",
    showCurl(entry),
    "```",
    "",
    "```json",
    JSON.stringify(entry.responseBody, null, 2),
    "```",
    "",
  ]),
  "<!-- LIVE_HTTP_EVIDENCE_END -->",
].join("\n");

const filename = "README.md";
const old = await Deno.readTextFile(filename);
const pattern =
  /<!-- LIVE_HTTP_EVIDENCE_START -->[\s\S]*?<!-- LIVE_HTTP_EVIDENCE_END -->/;
if (!pattern.test(old)) {
  throw new Error(
    "README.md does not have LIVE_HTTP_EVIDENCE markers; update README first",
  );
}
await Deno.writeTextFile(filename, old.replace(pattern, generated));
console.log(
  `Captured ${entries.length} real HTTP responses and updated README.md; password/JWT redacted.`,
);
console.log(`Review README and run deno fmt before committing. Demo account: ${email}`);
