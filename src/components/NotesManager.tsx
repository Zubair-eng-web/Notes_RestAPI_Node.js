import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Calendar,
  Save,
  X,
  AlertCircle,
  FileText,
  Clock,
  RefreshCw,
  Sparkles
} from "lucide-react";
import { Note } from "../types.ts";

interface NotesManagerProps {
  onApiTriggered?: () => void;
  refreshTrigger?: number;
}

export const NotesManager: React.FC<NotesManagerProps> = ({
  onApiTriggered,
  refreshTrigger = 0
}) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  // Create Note Form State
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>("");
  const [newContent, setNewContent] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  // Edit Note State
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState<string>("");
  const [editContent, setEditContent] = useState<string>("");

  const fetchNotes = async (query = search) => {
    setLoading(true);
    setError(null);
    try {
      const url = query ? `/api/notes?search=${encodeURIComponent(query)}` : "/api/notes";
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok && data.success) {
        setNotes(data.data || []);
      } else {
        setError(data.message || "Failed to load notes");
      }
    } catch (err: any) {
      setError(err.message || "Network error fetching notes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes(search);
  }, [search, refreshTrigger]);

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Client-side quick check (matching backend middleware validation)
    if (!newTitle.trim()) {
      setFormError("Title cannot be empty.");
      return;
    }
    if (!newContent.trim()) {
      setFormError("Content cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          content: newContent
        })
      });

      const data = await res.json();

      if (res.status === 201 && data.success) {
        setNewTitle("");
        setNewContent("");
        setShowCreateModal(false);
        fetchNotes();
        if (onApiTriggered) onApiTriggered();
      } else {
        setFormError(data.message || data.errors?.join(", ") || "Failed to create note.");
      }
    } catch (err: any) {
      setFormError(err.message || "Network error.");
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (note: Note) => {
    setEditingNoteId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setEditTitle("");
    setEditContent("");
  };

  const handleSaveEdit = async (id: number) => {
    if (!editTitle.trim() || !editContent.trim()) {
      alert("Title and content cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          content: editContent
        })
      });

      const data = await res.json();

      if (res.status === 200 && data.success) {
        setEditingNoteId(null);
        fetchNotes();
        if (onApiTriggered) onApiTriggered();
      } else {
        alert(data.message || data.errors?.join(", ") || "Failed to update note.");
      }
    } catch (err: any) {
      alert(err.message || "Network error.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (!window.confirm(`Are you sure you want to delete note #${id}?`)) return;

    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();

      if (res.status === 200 && data.success) {
        fetchNotes();
        if (onApiTriggered) onApiTriggered();
      } else {
        alert(data.message || "Failed to delete note.");
      }
    } catch (err: any) {
      alert(err.message || "Network error.");
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            Live In-Memory Notes Dashboard
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Visual CRUD interface directly backed by Express.js endpoints (`GET /api/notes`, `POST`, `PUT`, `DELETE`).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-refresh-notes"
            onClick={() => fetchNotes()}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
            title="Refresh Notes List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            id="btn-open-create-modal"
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Note</span>
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          id="input-search-notes"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter notes by title or content (GET /api/notes?search=...)"
          className="w-full bg-slate-900 text-slate-100 text-sm pl-10 pr-4 py-3 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-500"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs px-2 py-0.5 rounded bg-slate-800"
          >
            Clear
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-200 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Notes Grid */}
      {loading && notes.length === 0 ? (
        <div className="py-16 text-center text-slate-500 space-y-2">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-slate-400" />
          <p className="text-sm">Fetching notes from Express server...</p>
        </div>
      ) : notes.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-200">No notes found</h3>
            <p className="text-sm text-slate-400 mt-1">
              {search ? `No notes matching "${search}"` : "Create your first note using the button above or POST /api/notes endpoint."}
            </p>
          </div>
          {search ? (
            <button
              onClick={() => setSearch("")}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
            >
              Clear Search Filter
            </button>
          ) : (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Note</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {notes.map((note) => {
            const isEditing = editingNoteId === note.id;

            return (
              <div
                key={note.id}
                id={`note-card-${note.id}`}
                className="bg-slate-900 border border-slate-800/90 hover:border-slate-700/80 rounded-2xl p-5 shadow-sm transition flex flex-col justify-between group"
              >
                {isEditing ? (
                  /* Edit Mode Form */
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-blue-400 font-semibold">Editing Note #{note.id}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 font-mono">
                        PUT /api/notes/{note.id}
                      </span>
                    </div>

                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Note Title"
                      className="w-full bg-slate-950 font-bold text-sm text-slate-100 p-2.5 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <textarea
                      rows={4}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      placeholder="Note Content"
                      className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white bg-slate-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(note.id)}
                        disabled={saving}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 flex items-center space-x-1"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{saving ? "Saving..." : "Save (PUT)"}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* View Mode */
                  <>
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <div className="flex items-center space-x-2">
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                            #{note.id}
                          </span>
                          <h3 className="font-bold text-slate-100 text-base leading-snug line-clamp-1">
                            {note.title}
                          </h3>
                        </div>

                        <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition">
                          <button
                            id={`btn-edit-note-${note.id}`}
                            onClick={() => handleStartEdit(note)}
                            title="Edit Note (PUT /api/notes/:id)"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`btn-delete-note-${note.id}`}
                            onClick={() => handleDeleteNote(note.id)}
                            title="Delete Note (DELETE /api/notes/:id)"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-slate-300 whitespace-pre-wrap line-clamp-4 leading-relaxed mb-4">
                        {note.content}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {formatDate(note.createdAt)}
                      </span>
                      {note.updatedAt !== note.createdAt && (
                        <span className="flex items-center gap-1 text-slate-400" title="Updated at">
                          <Clock className="w-3 h-3" />
                          Edited
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Create Note */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-lg">Create New Note</h3>
                  <span className="text-[11px] font-mono text-blue-400">POST /api/notes</span>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-200 flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateNote} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Title <span className="text-rose-400">*</span>
                </label>
                <input
                  id="modal-input-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Express Routing Patterns"
                  className="w-full bg-slate-950 text-slate-100 text-sm p-3 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Content <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="modal-textarea-content"
                  rows={5}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write note content here..."
                  className="w-full bg-slate-950 text-slate-100 text-sm p-3 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  id="modal-btn-submit-note"
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/20 active:scale-95 disabled:opacity-50 transition"
                >
                  {saving ? "Creating (POST)..." : "Create Note (POST)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
