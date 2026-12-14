
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  BookOpen, Plus, Search, Pencil, Trash2, Pin, PinOff,
  FileText, X, Save, LoaderCircle, StickyNote, Clock3
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useLanguage } from "../../app/language/LanguageContext";
import "./NotesPage.css";

type Subject = {
  id: string;
  name: string;
};

type Note = {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
};

export default function NotesPage() {
  const { language } = useLanguage();
  const bn = language === "bn";

  const [notes, setNotes] = useState<Note[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [pinnedOnly, setPinnedOnly] = useState(false);

  const t = {
    eyebrow: bn ? "তোমার ব্যক্তিগত নোটবুক" : "YOUR PERSONAL NOTEBOOK",
    title: bn ? "আমার নোট" : "My Notes",
    subtitle: bn
      ? "গুরুত্বপূর্ণ তথ্য, ক্লাস নোট ও পড়ার বিষয়গুলো এক জায়গায় রাখো।"
      : "Keep your important ideas, class notes and study material in one place.",
    total: bn ? "মোট নোট" : "Total notes",
    pinned: bn ? "পিন করা নোট" : "Pinned notes",
    subjects: bn ? "বিষয়" : "Subjects",
    create: bn ? "নতুন নোট" : "New note",
    edit: bn ? "নোট সম্পাদনা" : "Edit note",
    createTitle: bn ? "নতুন নোট তৈরি করো" : "Create a new note",
    titleLabel: bn ? "নোটের শিরোনাম" : "Note title",
    titlePlaceholder: bn ? "নোটের একটি নাম দাও..." : "Give your note a title...",
    contentLabel: bn ? "নোটের বিষয়বস্তু" : "Note content",
    contentPlaceholder: bn ? "এখানে তোমার নোট লেখো..." : "Write your notes here...",
    subjectLabel: bn ? "বিষয় নির্বাচন" : "Select subject",
    noSubject: bn ? "কোনো বিষয় নয়" : "No subject",
    save: bn ? "নোট সংরক্ষণ" : "Save note",
    update: bn ? "পরিবর্তন সংরক্ষণ" : "Save changes",
    cancel: bn ? "বাতিল" : "Cancel",
    search: bn ? "নোট খুঁজুন..." : "Search your notes...",
    all: bn ? "সব নোট" : "All notes",
    pinnedFilter: bn ? "পিন করা" : "Pinned",
    emptyTitle: bn ? "এখনো কোনো নোট নেই" : "Your notebook is empty",
    emptyText: bn
      ? "তোমার প্রথম নোটটি তৈরি করে পড়াশোনা গুছিয়ে নাও।"
      : "Create your first note and keep your learning organized.",
    noResults: bn ? "কোনো নোট পাওয়া যায়নি" : "No notes found",
    noResultsText: bn
      ? "অন্য কোনো শব্দ দিয়ে খুঁজে দেখো।"
      : "Try searching with another keyword.",
    pin: bn ? "পিন করো" : "Pin note",
    unpin: bn ? "পিন সরাও" : "Unpin note",
    delete: bn ? "মুছে ফেলো" : "Delete note",
    editLabel: bn ? "সম্পাদনা" : "Edit",
    loading: bn ? "নোট লোড হচ্ছে..." : "Loading your notes...",
    loadError: bn ? "নোট লোড করা যায়নি। আবার চেষ্টা করো।" : "Could not load notes. Please try again.",
    saveError: bn ? "নোট সংরক্ষণ করা যায়নি। আবার চেষ্টা করো।" : "Could not save the note. Please try again.",
    deleteConfirm: bn ? "এই নোটটি মুছে ফেলতে চাও?" : "Are you sure you want to delete this note?",
    deleteError: bn ? "নোট মুছে ফেলা যায়নি।" : "Could not delete the note.",
    sessionError: bn ? "সেশন পাওয়া যায়নি। আবার সাইন ইন করো।" : "Session not found. Please sign in again.",
    untitled: bn ? "শিরোনামহীন নোট" : "Untitled note",
    updated: bn ? "আপডেট" : "Updated",
    characters: bn ? "অক্ষর" : "characters",
    pinnedBadge: bn ? "পিন করা" : "PINNED",
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data: userData, error: authError } = await supabase.auth.getUser();

      if (authError || !userData.user) {
        setError(t.sessionError);
        return;
      }

      const userId = userData.user.id;

      const [notesResult, subjectsResult] = await Promise.all([
        supabase
          .from("notes")
          .select("id, user_id, subject_id, title, content, is_pinned, created_at, updated_at")
          .eq("user_id", userId)
          .order("is_pinned", { ascending: false })
          .order("updated_at", { ascending: false }),
        supabase
          .from("subjects")
          .select("id, name")
          .eq("user_id", userId)
          .order("name", { ascending: true }),
      ]);

      if (notesResult.error) {
        setError(notesResult.error.message);
        return;
      }

      if (subjectsResult.error) {
        setError(subjectsResult.error.message);
        return;
      }

      setNotes((notesResult.data ?? []) as Note[]);
      setSubjects((subjectsResult.data ?? []) as Subject[]);
    } catch {
      setError(t.loadError);
    } finally {
      setLoading(false);
    }
  }, [bn]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function resetEditor() {
    setTitle("");
    setContent("");
    setSubjectId("");
    setEditingId(null);
    setShowEditor(false);
  }

  function startNewNote() {
    setTitle("");
    setContent("");
    setSubjectId("");
    setEditingId(null);
    setShowEditor(true);
    setError("");
  }

  function startEditing(note: Note) {
    setTitle(note.title);
    setContent(note.content);
    setSubjectId(note.subject_id ?? "");
    setEditingId(note.id);
    setShowEditor(true);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving || !content.trim()) return;

    setSaving(true);
    setError("");

    try {
      const { data: userData, error: authError } = await supabase.auth.getUser();

      if (authError || !userData.user) {
        setError(t.sessionError);
        return;
      }

      const userId = userData.user.id;
      const noteData = {
        title: title.trim() || t.untitled,
        content: content.trim(),
        subject_id: subjectId || null,
        updated_at: new Date().toISOString(),
      };

      const result = editingId
        ? await supabase
            .from("notes")
            .update(noteData)
            .eq("id", editingId)
            .eq("user_id", userId)
        : await supabase
            .from("notes")
            .insert({
              ...noteData,
              user_id: userId,
              is_pinned: false,
            });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      resetEditor();
      await loadData();
    } catch {
      setError(t.saveError);
    } finally {
      setSaving(false);
    }
  }

  async function togglePin(note: Note) {
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      const { data: userData, error: authError } = await supabase.auth.getUser();

      if (authError || !userData.user) {
        setError(t.sessionError);
        return;
      }

      const { error: updateError } = await supabase
        .from("notes")
        .update({
          is_pinned: !note.is_pinned,
          updated_at: new Date().toISOString(),
        })
        .eq("id", note.id)
        .eq("user_id", userData.user.id);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setNotes((current) =>
        current.map((item) =>
          item.id === note.id
            ? { ...item, is_pinned: !item.is_pinned }
            : item
        ).sort((a, b) => {
          if (a.is_pinned !== b.is_pinned) return Number(b.is_pinned) - Number(a.is_pinned);
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        })
      );
    } catch {
      setError(t.saveError);
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote(note: Note) {
    if (saving || !window.confirm(t.deleteConfirm)) return;

    setSaving(true);
    setError("");

    try {
      const { data: userData, error: authError } = await supabase.auth.getUser();

      if (authError || !userData.user) {
        setError(t.sessionError);
        return;
      }

      const { error: deleteError } = await supabase
        .from("notes")
        .delete()
        .eq("id", note.id)
        .eq("user_id", userData.user.id);

      if (deleteError) {
        setError(deleteError.message);
        return;
      }

      setNotes((current) => current.filter((item) => item.id !== note.id));

      if (editingId === note.id) resetEditor();
    } catch {
      setError(t.deleteError);
    } finally {
      setSaving(false);
    }
  }

  const pinnedCount = notes.filter((note) => note.is_pinned).length;

  const filteredNotes = useMemo(() => {
    const term = search.trim().toLowerCase();

    return notes.filter((note) => {
      const matchesSearch =
        !term ||
        note.title.toLowerCase().includes(term) ||
        note.content.toLowerCase().includes(term);

      const matchesSubject =
        filterSubject === "all" || note.subject_id === filterSubject;

      const matchesPinned = !pinnedOnly || note.is_pinned;

      return matchesSearch && matchesSubject && matchesPinned;
    });
  }, [notes, search, filterSubject, pinnedOnly]);

  const number = (value: number) =>
    value.toLocaleString(bn ? "bn-BD" : "en-BD");

  const dateLabel = (value: string) =>
    new Date(value).toLocaleDateString(bn ? "bn-BD" : "en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  function subjectName(id: string | null) {
    if (!id) return t.noSubject;
    return subjects.find((subject) => subject.id === id)?.name ?? t.noSubject;
  }

  return (
    <section className="notes-page">
      <div className="notes-heading">
        <div>
          <p className="notes-eyebrow">{t.eyebrow}</p>
          <h1>{t.title}<span>.</span></h1>
          <p className="notes-subtitle">{t.subtitle}</p>
        </div>
        <div className="notes-heading-icon"><StickyNote size={26} /></div>
      </div>

      <div className="notes-stats">
        <div className="notes-stat">
          <span className="notes-stat-icon"><FileText size={19} /></span>
          <div><strong>{number(notes.length)}</strong><span>{t.total}</span></div>
        </div>
        <div className="notes-stat">
          <span className="notes-stat-icon"><Pin size={19} /></span>
          <div><strong>{number(pinnedCount)}</strong><span>{t.pinned}</span></div>
        </div>
        <div className="notes-stat">
          <span className="notes-stat-icon"><BookOpen size={19} /></span>
          <div><strong>{number(subjects.length)}</strong><span>{t.subjects}</span></div>
        </div>
      </div>

      {showEditor && (
        <section className="notes-editor">
          <div className="notes-editor-heading">
            <div>
              <p className="notes-eyebrow">{editingId ? t.edit : t.create}</p>
              <h2>{editingId ? t.edit : t.createTitle}</h2>
            </div>
            <button type="button" className="notes-icon-button" onClick={resetEditor} aria-label={t.cancel}>
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="note-title">{t.titleLabel}</label>
            <input
              id="note-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t.titlePlaceholder}
              maxLength={120}
            />

            <label htmlFor="note-subject">{t.subjectLabel}</label>
            <select
              id="note-subject"
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
            >
              <option value="">{t.noSubject}</option>
              {subjects.map((subject) => (
                <option value={subject.id} key={subject.id}>{subject.name}</option>
              ))}
            </select>

            <div className="notes-content-label">
              <label htmlFor="note-content">{t.contentLabel}</label>
              <span>{number(content.length)} {t.characters}</span>
            </div>
            <textarea
              id="note-content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={t.contentPlaceholder}
              rows={8}
              maxLength={20000}
              required
            />

            <div className="notes-editor-actions">
              <button className="notes-save-button" type="submit" disabled={saving || !content.trim()}>
                {saving ? <LoaderCircle size={17} className="notes-spin" /> : <Save size={17} />}
                {editingId ? t.update : t.save}
              </button>
              <button className="notes-cancel-button" type="button" onClick={resetEditor} disabled={saving}>
                {t.cancel}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="notes-toolbar">
        <div className="notes-toolbar-title">
          <div>
            <p className="notes-eyebrow">{bn ? "তোমার সংগ্রহ" : "YOUR COLLECTION"}</p>
            <h2>{t.all} <span>{number(filteredNotes.length)}</span></h2>
          </div>
          {!showEditor && (
            <button className="notes-create-button" type="button" onClick={startNewNote}>
              <Plus size={18} /> {t.create}
            </button>
          )}
        </div>

        <div className="notes-filters">
          <div className="notes-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.search}
              aria-label={t.search}
            />
          </div>

          <select
            value={filterSubject}
            onChange={(event) => setFilterSubject(event.target.value)}
            aria-label={t.subjectLabel}
          >
            <option value="all">{t.all}</option>
            {subjects.map((subject) => (
              <option value={subject.id} key={subject.id}>{subject.name}</option>
            ))}
          </select>

          <button
            type="button"
            className={`notes-filter-button ${pinnedOnly ? "active" : ""}`}
            onClick={() => setPinnedOnly((current) => !current)}
          >
            <Pin size={15} /> {t.pinnedFilter}
          </button>
        </div>
      </div>

      {error && <div className="notes-error" role="alert">{error}</div>}

      {loading ? (
        <div className="notes-loading">
          <LoaderCircle size={25} className="notes-spin" />
          <span>{t.loading}</span>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="notes-empty">
          <span className="notes-empty-icon"><StickyNote size={29} /></span>
          <h3>{notes.length === 0 ? t.emptyTitle : t.noResults}</h3>
          <p>{notes.length === 0 ? t.emptyText : t.noResultsText}</p>
          {notes.length === 0 && (
            <button className="notes-create-button" type="button" onClick={startNewNote}>
              <Plus size={17} /> {t.create}
            </button>
          )}
        </div>
      ) : (
        <div className="notes-grid">
          {filteredNotes.map((note) => (
            <article className={`note-card ${note.is_pinned ? "note-card-pinned" : ""}`} key={note.id}>
              <div className="note-card-top">
                <span className="note-subject-tag">{subjectName(note.subject_id)}</span>
                {note.is_pinned && <span className="note-pinned-label"><Pin size={12} /> {t.pinnedBadge}</span>}
              </div>

              <h3>{note.title || t.untitled}</h3>
              <p className="note-card-content">{note.content}</p>

              <div className="note-card-footer">
                <span className="note-date"><Clock3 size={13} /> {t.updated} · {dateLabel(note.updated_at)}</span>
                <div className="note-card-actions">
                  <button type="button" onClick={() => void togglePin(note)} title={note.is_pinned ? t.unpin : t.pin} aria-label={note.is_pinned ? t.unpin : t.pin} disabled={saving}>
                    {note.is_pinned ? <PinOff size={16} /> : <Pin size={16} />}
                  </button>
                  <button type="button" onClick={() => startEditing(note)} title={t.editLabel} aria-label={t.editLabel} disabled={saving}>
                    <Pencil size={16} />
                  </button>
                  <button type="button" onClick={() => void deleteNote(note)} title={t.delete} aria-label={t.delete} disabled={saving}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
