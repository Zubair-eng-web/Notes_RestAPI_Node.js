import React, { useState } from "react";
import {
  FileCode,
  Copy,
  Check,
  Download,
  Terminal,
  FolderTree,
  ExternalLink,
  GitBranch,
  FileCheck
} from "lucide-react";
import { projectFiles, postmanCollectionJson, ProjectFile } from "../data/fileContents.ts";

export const CodeExplorer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<ProjectFile>(projectFiles[0]);
  const [copiedFile, setCopiedFile] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  const handleCopyFileContent = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopiedFile(true);
    setTimeout(() => setCopiedFile(false), 2000);
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCommand(id);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  const handleDownloadPostmanCollection = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(postmanCollectionJson, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "DevSynt_Week3_Notes_API_Postman_Collection.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Postman Export & Git Commands */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-blue-400" />
              Complete Project Structure & Source Code
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Pure Node.js & Express.js source files ready for submission, local execution, or GitHub repository upload.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="btn-download-postman"
              onClick={handleDownloadPostmanCollection}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-orange-600/90 hover:bg-orange-500 text-white shadow-md shadow-orange-600/20 active:scale-95 transition"
            >
              <Download className="w-4 h-4" />
              <span>Export Postman Collection</span>
            </button>
          </div>
        </div>

        {/* Quick GitHub Submission Bar */}
        <div className="mt-4 pt-4 border-t border-slate-800/80">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
            <GitBranch className="w-3.5 h-3.5 text-blue-400" />
            <span>GitHub Push Commands (Copy-Paste to Terminal)</span>
          </div>
          <div className="flex items-center justify-between bg-slate-950 px-3.5 py-2.5 rounded-xl border border-slate-800 font-mono text-xs text-slate-300">
            <span className="truncate mr-3 text-blue-300">
              git init && git add . && git commit -m "feat: complete DevSynt Week 3 Notes REST API"
            </span>
            <button
              onClick={() =>
                handleCopyText(
                  'git init && git add . && git commit -m "feat: complete DevSynt Week 3 Notes REST API" && git branch -M main',
                  "git-cmd"
                )
              }
              className="flex items-center space-x-1 text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800 shrink-0"
            >
              {copiedCommand === "git-cmd" ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span className="text-[11px]">{copiedCommand === "git-cmd" ? "Copied!" : "Copy"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Code Viewer Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar: File List */}
        <div className="lg:col-span-4 space-y-2">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 mb-2">
              Project Files
            </div>

            {projectFiles.map((file) => {
              const isSelected = selectedFile.path === file.path;

              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-start space-x-3 ${
                    isSelected
                      ? "bg-blue-600/10 border-blue-500/40 text-blue-200"
                      : "bg-slate-950/40 border-slate-800/60 text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"
                  }`}
                >
                  <FileCode
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      isSelected ? "text-blue-400" : "text-slate-400"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-xs font-bold truncate">{file.path}</div>
                    <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{file.description}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Terminal Guide Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm text-xs space-y-3">
            <div className="flex items-center space-x-2 font-semibold text-slate-200">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>Running Locally</span>
            </div>
            <div className="space-y-1.5 font-mono text-[11px] text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-500"># 1. Install dependencies</div>
              <div className="text-emerald-300">npm install</div>
              <div className="text-slate-500 pt-1"># 2. Run server</div>
              <div className="text-emerald-300">npm start</div>
            </div>
          </div>
        </div>

        {/* Main Code Viewer Window */}
        <div className="lg:col-span-8">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <FileCheck className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="font-mono font-bold text-slate-100 text-sm">{selectedFile.path}</h3>
                  <p className="text-xs text-slate-400">{selectedFile.description}</p>
                </div>
              </div>

              <button
                id="btn-copy-selected-code"
                onClick={handleCopyFileContent}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition shrink-0"
              >
                {copiedFile ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedFile ? "Copied to Clipboard!" : "Copy Full File"}</span>
              </button>
            </div>

            {/* Code Output Block */}
            <div className="relative bg-slate-950 rounded-xl border border-slate-800 p-4 overflow-x-auto max-h-[540px]">
              <pre className="font-mono text-xs text-slate-200 whitespace-pre leading-relaxed">
                {selectedFile.content}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
