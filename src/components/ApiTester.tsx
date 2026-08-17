import React, { useState } from "react";
import {
  Send,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  Copy,
  Check,
  Code2,
  Sparkles,
  AlertTriangle,
  FileJson
} from "lucide-react";
import { ApiTestResult } from "../types.ts";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

interface Preset {
  name: string;
  method: HttpMethod;
  endpoint: string;
  expectedStatus: number;
  description: string;
  body?: string;
}

const PRESETS: Preset[] = [
  {
    name: "1. GET All Notes",
    method: "GET",
    endpoint: "/api/notes",
    expectedStatus: 200,
    description: "Fetches all active notes in the in-memory database."
  },
  {
    name: "2. GET Single Note (ID: 1)",
    method: "GET",
    endpoint: "/api/notes/1",
    expectedStatus: 200,
    description: "Fetches single note details for existing ID 1."
  },
  {
    name: "3. POST Create Note (201 Created)",
    method: "POST",
    endpoint: "/api/notes",
    expectedStatus: 201,
    description: "Creates a new note with validated title & content.",
    body: JSON.stringify(
      {
        title: "Master Node & Express",
        content: "Understanding middleware, routing, and REST status codes for DevSynt Week 3."
      },
      null,
      2
    )
  },
  {
    name: "4. PUT Update Note (ID: 1)",
    method: "PUT",
    endpoint: "/api/notes/1",
    expectedStatus: 200,
    description: "Updates title and content of note ID 1.",
    body: JSON.stringify(
      {
        title: "Welcome to Notes API (Updated)",
        content: "This note has been modified using the PUT /api/notes/1 endpoint."
      },
      null,
      2
    )
  },
  {
    name: "5. DELETE Note (ID: 3)",
    method: "DELETE",
    endpoint: "/api/notes/3",
    expectedStatus: 200,
    description: "Deletes note ID 3 and returns the deleted note payload."
  },
  {
    name: "6. [Bonus] Validation Error (400 Bad Request)",
    method: "POST",
    endpoint: "/api/notes",
    expectedStatus: 400,
    description: "Tests middleware rejection when title or content is empty string.",
    body: JSON.stringify(
      {
        title: "",
        content: "   "
      },
      null,
      2
    )
  },
  {
    name: "7. [Bonus] Non-Existent Note (404 Not Found)",
    method: "GET",
    endpoint: "/api/notes/999",
    expectedStatus: 404,
    description: "Tests 404 response when querying a non-existent note ID 999."
  },
  {
    name: "8. [Bonus] Invalid ID Type (400 Bad Request)",
    method: "GET",
    endpoint: "/api/notes/abc",
    expectedStatus: 400,
    description: "Tests 400 Bad Request when note ID parameter is not a number."
  }
];

export const ApiTester: React.FC<{ onDataChanged?: () => void }> = ({ onDataChanged }) => {
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [endpoint, setEndpoint] = useState<string>("/api/notes");
  const [requestBody, setRequestBody] = useState<string>(
    JSON.stringify(
      {
        title: "My New Note",
        content: "Detailed content goes here..."
      },
      null,
      2
    )
  );

  const [loading, setLoading] = useState(false);
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseStatusText, setResponseStatusText] = useState<string>("");
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({});
  const [responseBody, setResponseBody] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  // Automated Test Suite State
  const [suiteRunning, setSuiteRunning] = useState(false);
  const [testResults, setTestResults] = useState<ApiTestResult[]>([]);
  const [showTestSuite, setShowTestSuite] = useState(false);

  const executeRequest = async (
    reqMethod = method,
    reqEndpoint = endpoint,
    reqBody = requestBody
  ) => {
    setLoading(true);
    const startTime = performance.now();

    try {
      const options: RequestInit = {
        method: reqMethod,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        }
      };

      if (reqMethod === "POST" || reqMethod === "PUT") {
        options.body = reqBody;
      }

      const res = await fetch(reqEndpoint, options);
      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);

      setResponseTime(duration);
      setResponseStatus(res.status);
      setResponseStatusText(res.statusText || (res.status === 200 ? "OK" : res.status === 201 ? "Created" : ""));

      const headersObj: Record<string, string> = {};
      res.headers.forEach((val, key) => {
        headersObj[key] = val;
      });
      setResponseHeaders(headersObj);

      const data = await res.json().catch(() => ({ error: "Could not parse JSON" }));
      setResponseBody(JSON.stringify(data, null, 2));

      if (onDataChanged && (reqMethod === "POST" || reqMethod === "PUT" || reqMethod === "DELETE")) {
        onDataChanged();
      }

      return {
        status: res.status,
        data,
        duration
      };
    } catch (err: any) {
      const endTime = performance.now();
      setResponseTime(Math.round(endTime - startTime));
      setResponseStatus(500);
      setResponseStatusText("Network / Fetch Error");
      setResponseBody(JSON.stringify({ error: err.message || "Failed to fetch" }, null, 2));
      return {
        status: 500,
        data: { error: err.message },
        duration: Math.round(endTime - startTime)
      };
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (preset: Preset) => {
    setMethod(preset.method);
    setEndpoint(preset.endpoint);
    if (preset.body) {
      setRequestBody(preset.body);
    } else {
      setRequestBody("");
    }
  };

  const runAllTests = async () => {
    setSuiteRunning(true);
    setShowTestSuite(true);
    const results: ApiTestResult[] = [];

    for (const preset of PRESETS) {
      const reqBody = preset.body || "";
      const result = await executeRequest(preset.method, preset.endpoint, reqBody);
      const passed = result.status === preset.expectedStatus;

      results.push({
        id: preset.name,
        name: preset.name,
        method: preset.method,
        endpoint: preset.endpoint,
        expectedStatus: preset.expectedStatus,
        actualStatus: result.status,
        passed,
        duration: result.duration,
        responseBody: result.data
      });
      // Small pause for visual feedback
      await new Promise((r) => setTimeout(r, 150));
    }

    setTestResults(results);
    setSuiteRunning(false);
    if (onDataChanged) onDataChanged();
  };

  const handleCopyResponse = () => {
    if (responseBody) {
      navigator.clipboard.writeText(responseBody);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const generateCurlCommand = () => {
    const origin = window.location.origin;
    let cmd = `curl -X ${method} "${origin}${endpoint}"`;
    if (method === "POST" || method === "PUT") {
      cmd += ` \\\n  -H "Content-Type: application/json" \\\n  -d '${requestBody.replace(/'/g, "'\\''")}'`;
    }
    return cmd;
  };

  const handleCopyCurl = () => {
    const cmd = generateCurlCommand();
    navigator.clipboard.writeText(cmd);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const getMethodBadgeColor = (m: HttpMethod) => {
    switch (m) {
      case "GET":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "POST":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "PUT":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "DELETE":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
    }
  };

  const getStatusBadge = (status: number) => {
    if (status >= 200 && status < 300) {
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/40";
    }
    if (status >= 400 && status < 500) {
      return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    }
    return "bg-rose-500/20 text-rose-300 border-rose-500/40";
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Quick Actions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-blue-400" />
              REST API Client & Postman Runner
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Send live HTTP requests to your Express.js server, validate CRUD operations, and verify status codes.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-run-all-tests"
              onClick={runAllTests}
              disabled={suiteRunning || loading}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/20 transition active:scale-95 disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${suiteRunning ? "animate-spin" : ""}`} />
              <span>{suiteRunning ? "Running 8 Tests..." : "Run Full Test Suite"}</span>
            </button>
          </div>
        </div>

        {/* Quick Presets Pills */}
        <div className="mt-5 pt-4 border-t border-slate-800/80">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Quick Endpoint Presets:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {PRESETS.map((preset, idx) => (
              <button
                key={idx}
                id={`btn-preset-${idx + 1}`}
                onClick={() => applyPreset(preset)}
                className="text-left px-2.5 py-2 rounded-lg bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-600 transition flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded border font-mono ${getMethodBadgeColor(
                      preset.method
                    )}`}
                  >
                    {preset.method}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">{preset.expectedStatus}</span>
                </div>
                <div className="text-xs font-medium text-slate-200 truncate" title={preset.name}>
                  {preset.name.replace(/^[0-9.]+\s*(\[Bonus\]\s*)?/, "")}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Automated Test Suite Summary Modal / Panel */}
      {showTestSuite && testResults.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm animate-in fade-in">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-slate-100">Assignment Test Suite Results</h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                {testResults.filter((r) => r.passed).length}/{testResults.length} Passed
              </span>
            </div>
            <button
              onClick={() => setShowTestSuite(false)}
              className="text-xs text-slate-400 hover:text-slate-200 px-2 py-1 rounded bg-slate-800"
            >
              Hide
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {testResults.map((result, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl border flex items-center justify-between text-sm ${
                  result.passed
                    ? "bg-emerald-950/20 border-emerald-900/40 text-emerald-200"
                    : "bg-rose-950/20 border-rose-900/40 text-rose-200"
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  {result.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <div>
                    <div className="font-medium text-slate-200 text-xs">{result.name}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {result.method} {result.endpoint}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs font-mono">
                  <span className="text-slate-400">Exp: {result.expectedStatus}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold ${
                      result.passed ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    Got: {result.actualStatus}
                  </span>
                  {result.duration && <span className="text-[10px] text-slate-500">{result.duration}ms</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Request / Response Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Request Builder */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>HTTP Request</span>
              <span className="text-xs lowercase text-slate-500 font-mono">http://localhost:3000</span>
            </h3>

            {/* Method + URL input */}
            <div className="flex gap-2">
              <select
                id="select-http-method"
                value={method}
                onChange={(e) => setMethod(e.target.value as HttpMethod)}
                className="bg-slate-800 text-slate-100 font-mono font-bold text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>

              <div className="relative flex-1">
                <input
                  id="input-api-endpoint"
                  type="text"
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                  placeholder="/api/notes"
                  className="w-full bg-slate-800/80 text-slate-100 font-mono text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                id="btn-send-request"
                onClick={() => executeRequest()}
                disabled={loading}
                className="px-5 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white flex items-center space-x-1.5 shadow-md shadow-blue-600/20 active:scale-95 disabled:opacity-50 transition"
              >
                <Send className={`w-4 h-4 ${loading ? "animate-pulse" : ""}`} />
                <span>{loading ? "Sending..." : "Send"}</span>
              </button>
            </div>

            {/* Request Body (for POST / PUT) */}
            {(method === "POST" || method === "PUT") && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <FileJson className="w-3.5 h-3.5 text-blue-400" />
                    JSON Request Body (Content-Type: application/json)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const parsed = JSON.parse(requestBody);
                        setRequestBody(JSON.stringify(parsed, null, 2));
                      } catch {
                        // ignore formatting if invalid
                      }
                    }}
                    className="text-[11px] text-blue-400 hover:underline"
                  >
                    Format JSON
                  </button>
                </div>

                <textarea
                  id="textarea-request-body"
                  rows={9}
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="w-full bg-slate-950 font-mono text-xs text-blue-200 p-3.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                  placeholder='{"title": "Note Title", "content": "Note Content"}'
                />
              </div>
            )}

            {/* cURL command bar */}
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                <span className="font-mono text-[11px]">cURL Equivalent</span>
                <button
                  onClick={handleCopyCurl}
                  className="flex items-center space-x-1 text-slate-300 hover:text-white"
                >
                  {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCurl ? "Copied!" : "Copy cURL"}</span>
                </button>
              </div>
              <pre className="bg-slate-950 text-slate-300 font-mono text-[11px] p-3 rounded-xl border border-slate-800/80 overflow-x-auto whitespace-pre-wrap">
                {generateCurlCommand()}
              </pre>
            </div>
          </div>
        </div>

        {/* Right Column: Live Response Viewer */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 h-full flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Response Inspector</h3>

              {responseStatus !== null && (
                <div className="flex items-center space-x-2">
                  {/* Status Badge */}
                  <span
                    id="badge-response-status"
                    className={`px-2.5 py-1 rounded-lg border font-mono font-bold text-xs flex items-center space-x-1.5 ${getStatusBadge(
                      responseStatus
                    )}`}
                  >
                    <span>Status: {responseStatus}</span>
                    <span className="text-[10px] opacity-80">{responseStatusText}</span>
                  </span>

                  {/* Timing */}
                  {responseTime !== null && (
                    <span className="px-2 py-1 rounded-lg bg-slate-800 border border-slate-700/60 font-mono text-xs text-slate-300 flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{responseTime} ms</span>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Response Viewer Output */}
            <div className="flex-1 min-h-[300px] flex flex-col bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
              <div className="bg-slate-900/90 px-3.5 py-2 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">Body (JSON)</span>
                {responseBody && (
                  <button
                    id="btn-copy-response-json"
                    onClick={handleCopyResponse}
                    className="flex items-center space-x-1 text-xs text-slate-300 hover:text-white px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? "Copied" : "Copy JSON"}</span>
                  </button>
                )}
              </div>

              <div className="p-4 flex-1 overflow-auto">
                {responseBody ? (
                  <pre className="font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {responseBody}
                  </pre>
                ) : (
                  <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-slate-500 text-xs">
                    <Send className="w-8 h-8 mb-2 opacity-30 text-slate-400" />
                    <span>Click "Send" or pick a preset above to inspect the API response.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Response Headers Details */}
            {Object.keys(responseHeaders).length > 0 && (
              <details className="text-xs text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <summary className="cursor-pointer font-mono font-medium hover:text-slate-200">
                  Response Headers ({Object.keys(responseHeaders).length})
                </summary>
                <div className="mt-2 space-y-1 font-mono text-[11px] text-slate-300 pt-2 border-t border-slate-800">
                  {Object.entries(responseHeaders).map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <span className="text-slate-500">{k}:</span>
                      <span className="text-slate-300 truncate">{v}</span>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
