
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  BookOpen, Plus, Search, Pencil, Trash2, Check, X,
  ChevronDown, ChevronUp, BookMarked, CircleCheck, LoaderCircle
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useLanguage } from "../../app/language/LanguageContext";
import "./SubjectsPage.css";

type Subject = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

type Chapter = {
  id: string;
  subject_id: string;
  name: string;
  is_completed: boolean;
};

export default function SubjectsPage() {
  const { language } = useLanguage();
  const bn = language === "bn";

  const text = {
    eyebrow: bn ? "তোমার পড়াশোনার লাইব্রেরি" : "YOUR LEARNING LIBRARY",
    title: bn ? "আমার বিষয়সমূহ" : "My Subjects",
    subtitle: bn
      ? "তোমার বিষয়গুলো সাজাও, অধ্যায় পরিচালনা করো এবং পড়াশোনার অগ্রগতি দেখো।"
      : "Organize your subjects, manage chapters and keep track of your learning.",
    totalSubjects: bn ? "মোট বিষয়" : "Total subjects",
    totalChapters: bn ? "মোট অধ্যায়" : "Total chapters",
    completedChapters: bn ? "সম্পন্ন অধ্যায়" : "Completed chapters",
    overallProgress: bn ? "সামগ্রিক অগ্রগতি" : "Overall progress",
    updateLibrary: bn ? "লাইব্রেরি আপডেট করো" : "UPDATE YOUR LIBRARY",
    buildLibrary: bn ? "লাইব্রেরি তৈরি করো" : "BUILD YOUR LIBRARY",
    editSubject: bn ? "বিষয় সম্পাদনা" : "Edit subject",
    addSubject: bn ? "বিষয় যোগ করো" : "Add a subject",
    subjectName: bn ? "বিষয়ের নাম" : "Subject name",
    namePlaceholder: bn ? "যেমন: গণিত" : "e.g. Mathematics",
    description: bn ? "বিবরণ" : "Description",
    optional: bn ? "(ঐচ্ছিক)" : "(optional)",
    descriptionPlaceholder: bn
      ? "এই বিষয় সম্পর্কে সংক্ষিপ্ত কিছু লেখো..."
      : "A short note about this subject...",
    saveChanges: bn ? "পরিবর্তন সংরক্ষণ" : "Save changes",
    addSubjectButton: bn ? "বিষয় যোগ করো" : "Add subject",
    cancelEditing: bn ? "সম্পাদনা বাতিল" : "Cancel editing",
    collection: bn ? "তোমার সংগ্রহ" : "YOUR COLLECTION",
    allSubjects: bn ? "সকল বিষয়" : "All subjects",
    searchPlaceholder: bn ? "বিষয় খুঁজুন..." : "Search subjects...",
    searchLabel: bn ? "বিষয় খুঁজুন" : "Search subjects",
    loading: bn ? "তোমার বিষয়গুলো লোড হচ্ছে..." : "Loading your subjects...",
    noMatching: bn ? "কোনো মিল পাওয়া যায়নি" : "No matching subjects",
    emptyTitle: bn ? "তোমার লাইব্রেরি খালি" : "Your learning library is empty",
    trySearch: bn ? "অন্য কোনো শব্দ দিয়ে খুঁজে দেখো।" : "Try another search term.",
    emptyDescription: bn
      ? "তোমার অধ্যায় ও অগ্রগতি সাজাতে প্রথম বিষয়টি যোগ করো।"
      : "Add your first subject to start organizing your chapters and progress.",
    noDescription: bn ? "কোনো বিবরণ যোগ করা হয়নি" : "No description added",
    chapters: bn ? "টি অধ্যায়" : "chapters",
    completed: bn ? "সম্পন্ন" : "completed",
    collapse: bn ? "বন্ধ করো" : "Collapse",
    expand: bn ? "খোলো" : "Expand",
    edit: bn ? "বিষয় সম্পাদনা" : "Edit subject",
    delete: bn ? "বিষয় মুছে ফেলো" : "Delete subject",
    showChapters: bn ? "অধ্যায় দেখাও" : "Show chapters",
    collapseChapters: bn ? "অধ্যায় লুকাও" : "Collapse chapters",
    chapterHeading: bn ? "অধ্যায়সমূহ" : "Chapters",
    noChapters: bn
      ? "এখনো কোনো অধ্যায় নেই। নিচে তোমার প্রথম অধ্যায় যোগ করো।"
      : "No chapters yet. Add your first chapter below.",
    markComplete: bn ? "সম্পন্ন হিসেবে চিহ্নিত করো" : "Mark complete",
    markIncomplete: bn ? "অসম্পন্ন হিসেবে চিহ্নিত করো" : "Mark incomplete",
    deleteChapter: bn ? "অধ্যায় মুছে ফেলো" : "Delete chapter",
    chapterPlaceholder: bn ? "অধ্যায়ের নাম লিখো..." : "Enter a chapter name...",
    newChapter: bn ? "নতুন অধ্যায়" : "New chapter",
    addChapter: bn ? "অধ্যায় যোগ করো" : "Add chapter",
    deleteSubjectConfirm: bn
      ? "এই বিষয় এবং এর সব অধ্যায় মুছে ফেলতে চাও?"
      : "Delete this subject and all its chapters?",
    deleteChapterConfirm: bn
      ? "এই অধ্যায়টি মুছে ফেলতে চাও?"
      : "Delete this chapter?",
    sessionError: bn
      ? "তোমার সেশন যাচাই করা যায়নি। আবার সাইন ইন করো।"
      : "Your session could not be verified. Please sign in again.",
    signInAgain: bn ? "আবার সাইন ইন করো।" : "Please sign in again.",
    loadError: bn
      ? "বিষয়গুলো লোড করার সময় সমস্যা হয়েছে।"
      : "Something went wrong while loading your subjects.",
    saveError: bn
      ? "বিষয় সংরক্ষণ করা যায়নি। আবার চেষ্টা করো।"
      : "Unable to save the subject. Please try again.",
    deleteSubjectError: bn
      ? "বিষয় মুছে ফেলা যায়নি। আবার চেষ্টা করো।"
      : "Unable to delete the subject. Please try again.",
    addChapterError: bn
      ? "অধ্যায় যোগ করা যায়নি। আবার চেষ্টা করো।"
      : "Unable to add the chapter. Please try again.",
    updateChapterError: bn
      ? "অধ্যায়ের অগ্রগতি আপডেট করা যায়নি। আবার চেষ্টা করো।"
      : "Unable to update chapter progress. Please try again.",
    deleteChapterError: bn
      ? "অধ্যায় মুছে ফেলা যায়নি। আবার চেষ্টা করো।"
      : "Unable to delete the chapter. Please try again.",
  };

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);
  const [subjectName, setSubjectName] = useState("");
  const [subjectDescription, setSubjectDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [chapterInputs, setChapterInputs] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        setError(text.sessionError);
        return;
      }

      const userId = userData.user.id;

      const [subjectResult, chapterResult] = await Promise.all([
        supabase
          .from("subjects")
          .select("id, name, description, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),

        supabase
          .from("chapters")
          .select("id, subject_id, name, is_completed")
          .eq("user_id", userId)
          .order("created_at", { ascending: true }),
      ]);

      if (subjectResult.error) {
        setError(subjectResult.error.message);
        return;
      }

      if (chapterResult.error) {
        setError(chapterResult.error.message);
        return;
      }

      setSubjects((subjectResult.data ?? []) as Subject[]);
      setChapters((chapterResult.data ?? []) as Chapter[]);
    } catch {
      setError(text.loadError);
    } finally {
      setLoading(false);
    }
  }, [text.sessionError, text.loadError]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function getUserId(): Promise<string | null> {
    const { data, error: authError } = await supabase.auth.getUser();

    if (authError || !data.user) {
      setError(text.signInAgain);
      return null;
    }

    return data.user.id;
  }

  async function handleSubjectSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = subjectName.trim();

    if (!name || saving) return;

    setSaving(true);
    setError("");

    try {
      const userId = await getUserId();
      if (!userId) return;

      const result = editingId
        ? await supabase
            .from("subjects")
            .update({
              name,
              description: subjectDescription.trim() || null,
            })
            .eq("id", editingId)
            .eq("user_id", userId)
        : await supabase
            .from("subjects")
            .insert({
              user_id: userId,
              name,
              description: subjectDescription.trim() || null,
            });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      setSubjectName("");
      setSubjectDescription("");
      setEditingId(null);

      await loadData();
    } catch {
      setError(text.saveError);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(subject: Subject) {
    if (saving) return;

    setEditingId(subject.id);
    setSubjectName(subject.name);
    setSubjectDescription(subject.description ?? "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditing() {
    if (saving) return;

    setEditingId(null);
    setSubjectName("");
    setSubjectDescription("");
  }

  async function deleteSubject(subject: Subject) {
    if (saving) return;

    const confirmMessage = bn
      ? `“${subject.name}” বিষয় এবং এর সব অধ্যায় মুছে ফেলতে চাও?`
      : `Delete "${subject.name}" and all its chapters?`;

    if (!window.confirm(confirmMessage)) return;

    setSaving(true);
    setError("");

    try {
      const userId = await getUserId();
      if (!userId) return;

      const chapterDelete = await supabase
        .from("chapters")
        .delete()
        .eq("subject_id", subject.id)
        .eq("user_id", userId);

      if (chapterDelete.error) {
        setError(chapterDelete.error.message);
        return;
      }

      const subjectDelete = await supabase
        .from("subjects")
        .delete()
        .eq("id", subject.id)
        .eq("user_id", userId);

      if (subjectDelete.error) {
        setError(subjectDelete.error.message);
        return;
      }

      if (editingId === subject.id) {
        setEditingId(null);
        setSubjectName("");
        setSubjectDescription("");
      }

      await loadData();
    } catch {
      setError(text.deleteSubjectError);
    } finally {
      setSaving(false);
    }
  }

  async function addChapter(subjectId: string) {
    const name = (chapterInputs[subjectId] ?? "").trim();

    if (!name || saving) return;

    setSaving(true);
    setError("");

    try {
      const userId = await getUserId();
      if (!userId) return;

      const { error: insertError } = await supabase
        .from("chapters")
        .insert({
          user_id: userId,
          subject_id: subjectId,
          name,
          is_completed: false,
        });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setChapterInputs((current) => ({
        ...current,
        [subjectId]: "",
      }));

      await loadData();
    } catch {
      setError(text.addChapterError);
    } finally {
      setSaving(false);
    }
  }

  async function toggleChapter(chapter: Chapter) {
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      const userId = await getUserId();
      if (!userId) return;

      const nextValue = !chapter.is_completed;

      const { error: updateError } = await supabase
        .from("chapters")
        .update({ is_completed: nextValue })
        .eq("id", chapter.id)
        .eq("user_id", userId);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setChapters((current) =>
        current.map((item) =>
          item.id === chapter.id
            ? { ...item, is_completed: nextValue }
            : item
        )
      );
    } catch {
      setError(text.updateChapterError);
    } finally {
      setSaving(false);
    }
  }

  async function deleteChapter(chapter: Chapter) {
    if (saving) return;

    const confirmMessage = bn
      ? `“${chapter.name}” অধ্যায়টি মুছে ফেলতে চাও?`
      : `Delete chapter "${chapter.name}"?`;

    if (!window.confirm(confirmMessage)) return;

    setSaving(true);
    setError("");

    try {
      const userId = await getUserId();
      if (!userId) return;

      const { error: deleteError } = await supabase
        .from("chapters")
        .delete()
        .eq("id", chapter.id)
        .eq("user_id", userId);

      if (deleteError) {
        setError(deleteError.message);
        return;
      }

      setChapters((current) =>
        current.filter((item) => item.id !== chapter.id)
      );
    } catch {
      setError(text.deleteChapterError);
    } finally {
      setSaving(false);
    }
  }

  function toggleExpanded(id: string) {
    setExpanded((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  const filteredSubjects = subjects.filter((subject) => {
    const term = search.toLowerCase();

    return (
      subject.name.toLowerCase().includes(term) ||
      (subject.description ?? "").toLowerCase().includes(term)
    );
  });

  const totalChapters = chapters.length;
  const completedChapters = chapters.filter(
    (chapter) => chapter.is_completed
  ).length;

  const overallProgress = totalChapters
    ? Math.round((completedChapters / totalChapters) * 100)
    : 0;

  const number = (value: number) =>
    value.toLocaleString(bn ? "bn-BD" : "en-BD");

  return (
    <section className="subjects-page">
      <div className="subjects-heading">
        <div>
          <p className="subjects-eyebrow">{text.eyebrow}</p>
          <h1>{text.title}<span>.</span></h1>
          <p className="subjects-subtitle">{text.subtitle}</p>
        </div>
        <div className="subjects-heading-icon">
          <BookOpen size={25} />
        </div>
      </div>

      <div className="subjects-overview">
        <div className="subjects-stat">
          <span className="subjects-stat-icon"><BookMarked size={19} /></span>
          <div>
            <strong>{number(subjects.length)}</strong>
            <span>{text.totalSubjects}</span>
          </div>
        </div>

        <div className="subjects-stat">
          <span className="subjects-stat-icon"><BookOpen size={19} /></span>
          <div>
            <strong>{number(totalChapters)}</strong>
            <span>{text.totalChapters}</span>
          </div>
        </div>

        <div className="subjects-stat">
          <span className="subjects-stat-icon"><CircleCheck size={19} /></span>
          <div>
            <strong>{number(completedChapters)}</strong>
            <span>{text.completedChapters}</span>
          </div>
        </div>

        <div className="subjects-stat subjects-progress-stat">
          <div className="subjects-stat-top">
            <strong>{number(overallProgress)}%</strong>
            <span>{text.overallProgress}</span>
          </div>
          <div className="subjects-progress-track">
            <div style={{ width: `${overallProgress}%` }} />
          </div>
        </div>
      </div>

      <div className="subjects-workspace">
        <section className="subject-form-card">
          <div className="subject-form-heading">
            <div>
              <p className="subjects-eyebrow">
                {editingId ? text.updateLibrary : text.buildLibrary}
              </p>
              <h2>{editingId ? text.editSubject : text.addSubject}</h2>
            </div>
            <span className="subject-form-icon"><Plus size={20} /></span>
          </div>

          <form onSubmit={handleSubjectSubmit}>
            <label htmlFor="subject-name">{text.subjectName}</label>
            <input
              id="subject-name"
              value={subjectName}
              onChange={(event) => setSubjectName(event.target.value)}
              placeholder={text.namePlaceholder}
              maxLength={80}
              required
            />

            <label htmlFor="subject-description">
              {text.description} <span>{text.optional}</span>
            </label>
            <textarea
              id="subject-description"
              value={subjectDescription}
              onChange={(event) => setSubjectDescription(event.target.value)}
              placeholder={text.descriptionPlaceholder}
              rows={3}
              maxLength={250}
            />

            <button
              className="subject-submit"
              type="submit"
              disabled={saving || !subjectName.trim()}
            >
              {saving
                ? <LoaderCircle size={17} className="subjects-spin" />
                : <Plus size={17} />}
              {editingId ? text.saveChanges : text.addSubjectButton}
            </button>

            {editingId && (
              <button
                className="subject-cancel"
                type="button"
                onClick={cancelEditing}
                disabled={saving}
              >
                <X size={16} /> {text.cancelEditing}
              </button>
            )}
          </form>
        </section>

        <section className="subjects-list-section">
          <div className="subjects-list-heading">
            <div>
              <p className="subjects-eyebrow">{text.collection}</p>
              <h2>{text.allSubjects} <span>{number(subjects.length)}</span></h2>
            </div>

            <div className="subjects-search">
              <Search size={17} />
              <input
                aria-label={text.searchLabel}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={text.searchPlaceholder}
              />
            </div>
          </div>

          {error && (
            <div className="subjects-error" role="alert">{error}</div>
          )}

          {loading ? (
            <div className="subjects-loading">
              <LoaderCircle className="subjects-spin" size={25} />
              <span>{text.loading}</span>
            </div>
          ) : filteredSubjects.length === 0 ? (
            <div className="subjects-empty">
              <span><BookOpen size={27} /></span>
              <h3>
                {search ? text.noMatching : text.emptyTitle}
              </h3>
              <p>
                {search ? text.trySearch : text.emptyDescription}
              </p>
            </div>
          ) : (
            <div className="subjects-list">
              {filteredSubjects.map((subject, index) => {
                const subjectChapters = chapters.filter(
                  (chapter) => chapter.subject_id === subject.id
                );

                const completed = subjectChapters.filter(
                  (chapter) => chapter.is_completed
                ).length;

                const progress = subjectChapters.length
                  ? Math.round((completed / subjectChapters.length) * 100)
                  : 0;

                const isExpanded = expanded.includes(subject.id);

                return (
                  <article className="subject-card" key={subject.id}>
                    <div className="subject-card-main">
                      <button
                        className="subject-expand"
                        type="button"
                        onClick={() => toggleExpanded(subject.id)}
                        aria-label={`${isExpanded ? text.collapse : text.expand} ${subject.name}`}
                      >
                        <span className="subject-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="subject-book-icon">
                          <BookOpen size={20} />
                        </span>
                      </button>

                      <button
                        className="subject-card-info"
                        type="button"
                        onClick={() => toggleExpanded(subject.id)}
                      >
                        <strong>{subject.name}</strong>
                        <span>{subject.description || text.noDescription}</span>
                        <small>
                          {number(subjectChapters.length)} {text.chapters} · {number(completed)} {text.completed}
                        </small>
                      </button>

                      <div className="subject-card-progress">
                        <strong>{number(progress)}%</strong>
                        <div className="subjects-progress-track">
                          <div style={{ width: `${progress}%` }} />
                        </div>
                      </div>

                      <div className="subject-card-actions">
                        <button
                          type="button"
                          title={text.edit}
                          aria-label={text.edit}
                          onClick={() => startEditing(subject)}
                          disabled={saving}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title={text.delete}
                          aria-label={text.delete}
                          onClick={() => void deleteSubject(subject)}
                          disabled={saving}
                        >
                          <Trash2 size={16} />
                        </button>

                        <button
                          type="button"
                          title={isExpanded ? text.collapseChapters : text.showChapters}
                          aria-label={text.showChapters}
                          onClick={() => toggleExpanded(subject.id)}
                        >
                          {isExpanded
                            ? <ChevronUp size={18} />
                            : <ChevronDown size={18} />}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="subject-chapters">
                        <div className="subject-chapters-heading">
                          <strong>{text.chapterHeading}</strong>
                          <span>
                            {number(completed)}/{number(subjectChapters.length)} {text.completed}
                          </span>
                        </div>

                        {subjectChapters.length === 0 ? (
                          <p className="subject-no-chapters">
                            {text.noChapters}
                          </p>
                        ) : (
                          <div className="chapter-list">
                            {subjectChapters.map((chapter) => (
                              <div className="chapter-row" key={chapter.id}>
                                <button
                                  type="button"
                                  className={`chapter-check ${chapter.is_completed ? "is-complete" : ""}`}
                                  onClick={() => void toggleChapter(chapter)}
                                  disabled={saving}
                                  aria-label={
                                    chapter.is_completed
                                      ? text.markIncomplete
                                      : text.markComplete
                                  }
                                >
                                  {chapter.is_completed && <Check size={13} />}
                                </button>

                                <span className={
                                  chapter.is_completed ? "chapter-completed" : ""
                                }>
                                  {chapter.name}
                                </span>

                                <button
                                  type="button"
                                  className="chapter-delete"
                                  onClick={() => void deleteChapter(chapter)}
                                  disabled={saving}
                                  aria-label={`${text.deleteChapter}: ${chapter.name}`}
                                  title={text.deleteChapter}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <form
                          className="chapter-add-form"
                          onSubmit={(event) => {
                            event.preventDefault();
                            void addChapter(subject.id);
                          }}
                        >
                          <input
                            value={chapterInputs[subject.id] ?? ""}
                            onChange={(event) =>
                              setChapterInputs((current) => ({
                                ...current,
                                [subject.id]: event.target.value,
                              }))
                            }
                            placeholder={text.chapterPlaceholder}
                            aria-label={`${text.newChapter} ${subject.name}`}
                            maxLength={100}
                          />

                          <button
                            type="submit"
                            disabled={
                              saving ||
                              !(chapterInputs[subject.id] ?? "").trim()
                            }
                          >
                            <Plus size={16} /> {text.addChapter}
                          </button>
                        </form>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
