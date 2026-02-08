import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderOpen,
  Plus,
  Search,
  Trash2,
  Edit3,
  Save,
  X,
  FileText,
  Calendar,
  Tag,
  MoreVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const MyNotes = () => {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem("userNotes");
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((note: any) => ({
        ...note,
        createdAt: new Date(note.createdAt),
        updatedAt: new Date(note.updatedAt),
      }));
    }
    return [];
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editTags, setEditTags] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'editor'>('list');

  useEffect(() => {
    localStorage.setItem("userNotes", JSON.stringify(notes));
  }, [notes]);

  const generateId = () => Math.random().toString(36).substring(2, 15);

  const createNewNote = () => {
    const newNote: Note = {
      id: generateId(),
      title: "Untitled Note",
      content: "",
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setNotes([newNote, ...notes]);
    setSelectedNote(newNote);
    setIsEditing(true);
    setEditTitle(newNote.title);
    setEditContent(newNote.content);
    setEditTags(newNote.tags.join(", "));
    setMobileView('editor');
  };

  const saveNote = () => {
    if (!selectedNote) return;

    const updatedNote: Note = {
      ...selectedNote,
      title: editTitle || "Untitled Note",
      content: editContent,
      tags: editTags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t),
      updatedAt: new Date(),
    };

    setNotes(notes.map((n) => (n.id === selectedNote.id ? updatedNote : n)));
    setSelectedNote(updatedNote);
    setIsEditing(false);
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
    if (selectedNote?.id === id) {
      setSelectedNote(null);
    }
    setShowDeleteConfirm(null);
  };

  const startEditing = () => {
    if (!selectedNote) return;
    setIsEditing(true);
    setEditTitle(selectedNote.title);
    setEditContent(selectedNote.content);
    setEditTags(selectedNote.tags.join(", "));
  };

  const cancelEditing = () => {
    setIsEditing(false);
    if (selectedNote?.content === "" && selectedNote?.title === "Untitled Note") {
      deleteNote(selectedNote.id);
    }
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <FolderOpen className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
              My Notes
            </h1>
            <p className="text-muted-foreground mt-1 text-sm hidden sm:block">
              Organize and manage all your study notes in one place.
            </p>
          </div>
          <Button variant="hero" onClick={createNewNote} className="w-full sm:w-auto">
            <Plus className="w-5 h-5 mr-2" />
            New Note
          </Button>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex gap-4 sm:gap-6 overflow-hidden">
          {/* Notes List */}
          <div className={`${mobileView === 'list' ? 'flex' : 'hidden'} md:flex w-full md:w-72 lg:w-80 flex-col bg-card rounded-xl border border-border shadow-card overflow-hidden md:shrink-0`}>
            {/* Search */}
            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes..."
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:border-transparent outline-none"
                />
              </div>
            </div>

            {/* Notes List */}
            <div className="flex-1 overflow-y-auto p-2">
              {filteredNotes.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-4">
                  <FileText className="w-12 h-12 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground text-sm">
                    {notes.length === 0
                      ? "No notes yet. Create your first note!"
                      : "No notes match your search."}
                  </p>
                </div>
              ) : (
                <AnimatePresence>
                  {filteredNotes.map((note) => (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      onClick={() => {
                        setSelectedNote(note);
                        setIsEditing(false);
                        setMobileView('editor');
                      }}
                      className={`p-3 rounded-lg cursor-pointer mb-2 transition-all ${
                        selectedNote?.id === note.id
                          ? "bg-oasis-light border border-primary"
                          : "hover:bg-muted"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-foreground truncate">
                            {note.title}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {note.content || "No content"}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Calendar className="w-3 h-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {formatDate(note.updatedAt)}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowDeleteConfirm(note.id);
                          }}
                          className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                      {note.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {note.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Delete Confirmation */}
                      {showDeleteConfirm === note.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="mt-2 p-2 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800"
                        >
                          <p className="text-xs text-red-600 dark:text-red-400 mb-2">
                            Delete this note?
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNote(note.id);
                              }}
                              className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                            >
                              Delete
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowDeleteConfirm(null);
                              }}
                              className="px-2 py-1 bg-muted text-foreground text-xs rounded hover:bg-muted/80"
                            >
                              Cancel
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* Note Editor/Viewer */}
          <div className={`${mobileView === 'editor' ? 'flex' : 'hidden'} md:flex flex-1 flex-col bg-card rounded-xl border border-border shadow-card overflow-hidden`}>
            {selectedNote ? (
              <>
                {/* Note Header */}
                <div className="flex items-center justify-between p-3 sm:p-4 border-b border-border gap-2">
                  {/* Back button for mobile */}
                  <button
                    onClick={() => setMobileView('list')}
                    className="md:hidden p-2 -ml-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  
                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Note title..."
                      className="flex-1 text-lg sm:text-xl font-display font-bold bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground min-w-0"
                    />
                  ) : (
                    <h2 className="flex-1 text-lg sm:text-xl font-display font-bold text-foreground truncate">
                      {selectedNote.title}
                    </h2>
                  )}
                  <div className="flex gap-1 sm:gap-2 shrink-0">
                    {isEditing ? (
                      <>
                        <Button variant="outline" size="sm" onClick={cancelEditing} className="px-2 sm:px-3">
                          <X className="w-4 h-4 sm:mr-1" />
                          <span className="hidden sm:inline">Cancel</span>
                        </Button>
                        <Button variant="hero" size="sm" onClick={saveNote} className="px-2 sm:px-3">
                          <Save className="w-4 h-4 sm:mr-1" />
                          <span className="hidden sm:inline">Save</span>
                        </Button>
                      </>
                    ) : (
                      <Button variant="outline" size="sm" onClick={startEditing} className="px-2 sm:px-3">
                        <Edit3 className="w-4 h-4 sm:mr-1" />
                        <span className="hidden sm:inline">Edit</span>
                      </Button>
                    )}
                  </div>
                </div>

                {/* Tags */}
                {isEditing ? (
                  <div className="px-4 py-2 border-b border-border">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-muted-foreground" />
                      <input
                        type="text"
                        value={editTags}
                        onChange={(e) => setEditTags(e.target.value)}
                        placeholder="Add tags (comma separated)..."
                        className="flex-1 text-sm bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                  </div>
                ) : selectedNote.tags.length > 0 ? (
                  <div className="px-4 py-2 border-b border-border flex items-center gap-2">
                    <Tag className="w-4 h-4 text-muted-foreground" />
                    <div className="flex flex-wrap gap-1">
                      {selectedNote.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-oasis-light text-primary rounded text-xs font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Content */}
                <div className="flex-1 p-4 overflow-y-auto">
                  {isEditing ? (
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      placeholder="Start writing your note..."
                      className="w-full h-full resize-none bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground leading-relaxed"
                    />
                  ) : (
                    <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
                      {selectedNote.content || (
                        <span className="text-muted-foreground italic">
                          No content yet. Click Edit to add content.
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-4 py-2 border-t border-border text-xs text-muted-foreground">
                  Created: {formatDate(selectedNote.createdAt)} • Last updated:{" "}
                  {formatDate(selectedNote.updatedAt)}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
                <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mb-4" />
                <h2 className="text-lg sm:text-xl font-display font-semibold text-foreground mb-2">
                  Select a Note
                </h2>
                <p className="text-muted-foreground text-sm max-w-md">
                  Choose a note from the list to view or edit, or create a new one.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MyNotes;
