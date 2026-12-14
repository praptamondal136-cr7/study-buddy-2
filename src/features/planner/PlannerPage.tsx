
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CalendarDays, Check, CheckCircle2, Circle, Clock3, ListTodo,
  LoaderCircle, Plus, Search, Trash2, Pencil, X, BookOpen,
  AlertCircle, RotateCcw, Target
} from "lucide-react";
import { useAuth } from "../../app/auth/AuthContext";
import { useLanguage } from "../../app/language/LanguageContext";
import { supabase } from "../../lib/supabaseClient";
import "./PlannerPage.css";

type Subject = {
  id: string;
  name: string;
};

type Task = {
  id: string;
  title: string;
  due_date: string | null;
  status: string;
  priority: string | null;
  subject_id: string | null;
};

type Filter = "all" | "pending" | "completed";

const today = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const completed = (status: string) =>
  ["completed", "complete", "done"].includes(status.toLowerCase());

export default function PlannerPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const bn = language === "bn";
  const locale = bn ? "bn-BD" : "en-BD";

  const text = {
    eyebrow: bn ? "সঠিক পরিকল্পনা · ভালো পড়াশোনা" : "PLAN SMARTER · STUDY BETTER",
    title: bn ? "স্টাডি প্ল্যানার" : "Study Planner",
    subtitle: bn
      ? "তোমার পড়াশোনার কাজ সাজাও, নিয়মিত পড়ো এবং প্রতিটি দিন কাজে লাগাও।"
      : "Organize your study tasks, stay consistent and make every day count.",
    totalTasks: bn ? "মোট কাজ" : "Total tasks",
    pendingTasks: bn ? "বাকি কাজ" : "Pending tasks",
    completedTasks: bn ? "সম্পন্ন কাজ" : "Completed tasks",
    overallProgress: bn ? "সামগ্রিক অগ্রগতি" : "Overall progress",
    performance: bn ? "তোমার পারফরম্যান্স" : "YOUR PERFORMANCE",
    studyProgress: bn ? "পড়াশোনার অগ্রগতি" : "Study progress",
    tasksCompleted: bn ? "টি কাজ সম্পন্ন" : "tasks completed",
    remaining: bn ? "টি বাকি" : "remaining",
    todayTasks: bn ? "আজকের কাজ" : "Today's tasks",
    overdueTasks: bn ? "সময় পার হওয়া কাজ" : "Overdue tasks",
    updatePlan: bn ? "পরিকল্পনা আপডেট করো" : "UPDATE YOUR PLAN",
    planDay: bn ? "দিনের পরিকল্পনা করো" : "PLAN YOUR DAY",
    editTask: bn ? "কাজ সম্পাদনা" : "Edit task",
    addTask: bn ? "নতুন কাজ যোগ করো" : "Add a task",
    taskTitle: bn ? "কাজের নাম" : "Task title",
    taskPlaceholder: bn
      ? "যেমন: পদার্থবিজ্ঞানের ৩য় অধ্যায় শেষ করা"
      : "e.g. Complete Physics chapter 3",
    subject: bn ? "বিষয়" : "Subject",
    generalStudy: bn ? "সাধারণ পড়াশোনা / কোনো বিষয় নয়" : "General study / No subject",
    dueDate: bn ? "শেষ তারিখ" : "Due date",
    priority: bn ? "অগ্রাধিকার" : "Priority",
    low: bn ? "কম অগ্রাধিকার" : "Low priority",
    medium: bn ? "মাঝারি অগ্রাধিকার" : "Medium priority",
    high: bn ? "বেশি অগ্রাধিকার" : "High priority",
    saveChanges: bn ? "পরিবর্তন সংরক্ষণ" : "Save changes",
    createTask: bn ? "কাজ তৈরি করো" : "Create task",
    cancelEditing: bn ? "সম্পাদনা বাতিল" : "Cancel editing",
    workspace: bn ? "তোমার দৈনিক কর্মক্ষেত্র" : "YOUR DAILY WORKSPACE",
    studyTasks: bn ? "পড়াশোনার কাজ" : "Study tasks",
    searchTasks: bn ? "কাজ খুঁজুন" : "Search tasks",
    searchPlaceholder: bn ? "তোমার কাজ খুঁজুন..." : "Search your tasks...",
    all: bn ? "সব কাজ" : "All tasks",
    pending: bn ? "বাকি" : "Pending",
    completed: bn ? "সম্পন্ন" : "Completed",
    allSubjects: bn ? "সব বিষয়" : "All subjects",
    loading: bn ? "তোমার পরিকল্পনা লোড হচ্ছে..." : "Loading your study plan...",
    noMatching: bn ? "কোনো কাজ পাওয়া যায়নি" : "No matching tasks",
    empty: bn ? "তোমার প্ল্যানার খালি" : "Your planner is empty",
    changeFilters: bn
      ? "সার্চ অথবা ফিল্টার পরিবর্তন করে দেখো।"
      : "Try changing your search or filters.",
    emptyDescription: bn
      ? "তোমার প্রথম পড়াশোনার কাজ যোগ করে পরিকল্পনা শুরু করো।"
      : "Add your first study task and start organizing your learning.",
    noDeadline: bn ? "শেষ তারিখ নেই" : "No deadline",
    general: bn ? "সাধারণ পড়াশোনা" : "General study",
    edit: bn ? "কাজ সম্পাদনা" : "Edit task",
    delete: bn ? "কাজ মুছে ফেলো" : "Delete task",
    markPending: bn ? "অসম্পন্ন হিসেবে চিহ্নিত করো" : "Mark as pending",
    markCompleted: bn ? "সম্পন্ন হিসেবে চিহ্নিত করো" : "Mark as completed",
    saved: bn
      ? "তোমার কাজগুলো ব্যক্তিগত Study Buddy অ্যাকাউন্টে সংরক্ষিত।"
      : "Your tasks are saved to your private Study Buddy account.",
    taskUpdated: bn ? "কাজ আপডেট হয়েছে।" : "Task updated successfully.",
    taskAdded: bn ? "নতুন পড়াশোনার কাজ যোগ হয়েছে।" : "New study task added.",
    taskDeleted: bn ? "কাজ মুছে ফেলা হয়েছে।" : "Task deleted.",
    deleteConfirm: bn
      ? "এই কাজটি মুছে ফেলতে চাও?"
      : "Delete this task?",
    loadError: bn
      ? "তোমার প্ল্যানার লোড করা যায়নি। আবার চেষ্টা করো।"
      : "Could not load your planner. Please try again.",
    saveError: bn
      ? "কাজ সংরক্ষণ করা যায়নি। আবার চেষ্টা করো।"
      : "Could not save this task. Please try again.",
    updateError: bn
      ? "কাজ আপডেট করা যায়নি। আবার চেষ্টা করো।"
      : "Could not update task. Please try again.",
    deleteError: bn
      ? "কাজ মুছে ফেলা যায়নি। আবার চেষ্টা করো।"
      : "Could not delete task. Please try again.",
  };

  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(today());
  const [subjectId, setSubjectId] = useState("");
  const [priority, setPriority] = useState("medium");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const formatDate = (value: string | null) => {
    if (!value) return text.noDeadline;

    return new Date(`${value}T00:00:00`).toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatNumber = (value: number) =>
    value.toLocaleString(locale);

  const loadData = useCallback(async () => {
    if (!user?.id) return;

    setLoading(true);
    setError("");

    try {
      const [taskResult, subjectResult] = await Promise.all([
        supabase
          .from("tasks")
          .select("id,title,due_date,status,priority,subject_id")
          .eq("user_id", user.id)
          .order("due_date", { ascending: true }),

        supabase
          .from("subjects")
          .select("id,name")
          .eq("user_id", user.id)
          .order("name", { ascending: true }),
      ]);

      if (taskResult.error) throw taskResult.error;
      if (subjectResult.error) throw subjectResult.error;

      setTasks((taskResult.data ?? []) as Task[]);
      setSubjects((subjectResult.data ?? []) as Subject[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : text.loadError);
    } finally {
      setLoading(false);
    }
  }, [user?.id, text.loadError]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const completedTaskList = tasks.filter((task) => completed(task.status));
  const pendingTaskList = tasks.filter((task) => !completed(task.status));
  const todayTaskList = tasks.filter((task) => task.due_date === today());

  const overdueTaskList = pendingTaskList.filter(
    (task) => task.due_date && task.due_date < today()
  );

  const progress = tasks.length
    ? Math.round((completedTaskList.length / tasks.length) * 100)
    : 0;

  const filteredTasks = useMemo(() => {
    const term = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(term);

      const matchesFilter =
        filter === "all" ||
        (filter === "completed" && completed(task.status)) ||
        (filter === "pending" && !completed(task.status));

      const matchesSubject =
        subjectFilter === "all" || task.subject_id === subjectFilter;

      return matchesSearch && matchesFilter && matchesSubject;
    });
  }, [tasks, search, filter, subjectFilter]);

  function resetForm() {
    setTitle("");
    setDueDate(today());
    setSubjectId("");
    setPriority("medium");
    setEditingId(null);
  }

  function startEditing(task: Task) {
    setTitle(task.title);
    setDueDate(task.due_date ?? "");
    setSubjectId(task.subject_id ?? "");
    setPriority(task.priority || "medium");
    setEditingId(task.id);
    setSuccess("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user?.id || !title.trim()) return;

    setSaving(true);
    setError("");
    setSuccess("");

    const taskData = {
      title: title.trim(),
      due_date: dueDate || null,
      priority,
      subject_id: subjectId || null,
    };

    try {
      if (editingId) {
        const { error: updateError } = await supabase
          .from("tasks")
          .update(taskData)
          .eq("id", editingId)
          .eq("user_id", user.id);

        if (updateError) throw updateError;
        setSuccess(text.taskUpdated);
      } else {
        const { error: insertError } = await supabase
          .from("tasks")
          .insert({
            ...taskData,
            user_id: user.id,
            status: "pending",
          });

        if (insertError) throw insertError;
        setSuccess(text.taskAdded);
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : text.saveError);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task: Task) {
    if (!user?.id || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    const nextStatus = completed(task.status) ? "pending" : "completed";

    try {
      const { error: updateError } = await supabase
        .from("tasks")
        .update({ status: nextStatus })
        .eq("id", task.id)
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      setTasks((current) =>
        current.map((item) =>
          item.id === task.id ? { ...item, status: nextStatus } : item
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : text.updateError);
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask(task: Task) {
    if (!user?.id || saving) return;

    const confirmMessage = bn
      ? `“${task.title}” কাজটি মুছে ফেলতে চাও?`
      : `Delete "${task.title}"?`;

    if (!window.confirm(confirmMessage)) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("tasks")
        .delete()
        .eq("id", task.id)
        .eq("user_id", user.id);

      if (deleteError) throw deleteError;

      setTasks((current) => current.filter((item) => item.id !== task.id));

      if (editingId === task.id) resetForm();

      setSuccess(text.taskDeleted);
    } catch (err) {
      setError(err instanceof Error ? err.message : text.deleteError);
    } finally {
      setSaving(false);
    }
  }

  function getSubjectName(id: string | null) {
    return subjects.find((subject) => subject.id === id)?.name || text.general;
  }

  function getPriorityLabel(value: string | null) {
    switch (value) {
      case "low":
        return text.low;
      case "high":
        return text.high;
      default:
        return text.medium;
    }
  }

  return (
    <section className="planner-page">
      <header className="planner-heading">
        <div>
          <p className="planner-eyebrow">{text.eyebrow}</p>
          <h1>{text.title}<span>.</span></h1>
          <p className="planner-subtitle">{text.subtitle}</p>
        </div>
        <div className="planner-heading-icon"><CalendarDays size={25} /></div>
      </header>

      <div className="planner-stats">
        <article className="planner-stat">
          <span className="planner-stat-icon"><ListTodo size={19} /></span>
          <div><strong>{formatNumber(tasks.length)}</strong><span>{text.totalTasks}</span></div>
        </article>
        <article className="planner-stat">
          <span className="planner-stat-icon"><Clock3 size={19} /></span>
          <div><strong>{formatNumber(pendingTaskList.length)}</strong><span>{text.pendingTasks}</span></div>
        </article>
        <article className="planner-stat">
          <span className="planner-stat-icon"><CheckCircle2 size={19} /></span>
          <div><strong>{formatNumber(completedTaskList.length)}</strong><span>{text.completedTasks}</span></div>
        </article>
        <article className="planner-stat">
          <span className="planner-stat-icon"><Target size={19} /></span>
          <div><strong>{formatNumber(progress)}%</strong><span>{text.overallProgress}</span></div>
        </article>
      </div>

      <section className="planner-progress-card">
        <div className="planner-progress-top">
          <div>
            <p className="planner-eyebrow">{text.performance}</p>
            <h2>{text.studyProgress}</h2>
          </div>
          <strong>{formatNumber(progress)}%</strong>
        </div>
        <div className="planner-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>
        <div className="planner-progress-footer">
          <span>{formatNumber(completedTaskList.length)} {text.tasksCompleted}</span>
          <span>{formatNumber(pendingTaskList.length)} {text.remaining}</span>
        </div>
      </section>

      <div className="planner-insights">
        <div><CalendarDays size={18} /><span>{text.todayTasks}</span><strong>{formatNumber(todayTaskList.length)}</strong></div>
        <div><AlertCircle size={18} /><span>{text.overdueTasks}</span><strong>{formatNumber(overdueTaskList.length)}</strong></div>
      </div>

      <div className="planner-workspace">
        <section className="planner-form-card">
          <div className="planner-card-heading">
            <div>
              <p className="planner-eyebrow">{editingId ? text.updatePlan : text.planDay}</p>
              <h2>{editingId ? text.editTask : text.addTask}</h2>
            </div>
            <span><Plus size={20} /></span>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="planner-title">{text.taskTitle}</label>
            <input
              id="planner-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={text.taskPlaceholder}
              maxLength={150}
              required
            />

            <label htmlFor="planner-subject">{text.subject}</label>
            <select
              id="planner-subject"
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
            >
              <option value="">{text.generalStudy}</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.name}</option>
              ))}
            </select>

            <label htmlFor="planner-date">{text.dueDate}</label>
            <input
              id="planner-date"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />

            <label htmlFor="planner-priority">{text.priority}</label>
            <select
              id="planner-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
            >
              <option value="low">{text.low}</option>
              <option value="medium">{text.medium}</option>
              <option value="high">{text.high}</option>
            </select>

            <button className="planner-submit" type="submit" disabled={saving || !title.trim()}>
              {saving ? <LoaderCircle size={17} className="planner-spin" /> : <Plus size={17} />}
              {editingId ? text.saveChanges : text.createTask}
            </button>

            {editingId && (
              <button className="planner-cancel" type="button" onClick={resetForm} disabled={saving}>
                <X size={16} /> {text.cancelEditing}
              </button>
            )}
          </form>
        </section>

        <section className="planner-list-section">
          <div className="planner-list-heading">
            <div>
              <p className="planner-eyebrow">{text.workspace}</p>
              <h2>{text.studyTasks} <span>{formatNumber(filteredTasks.length)}</span></h2>
            </div>
          </div>

          {error && <div className="planner-message planner-error" role="alert">{error}</div>}
          {success && <div className="planner-message planner-success"><CheckCircle2 size={16} />{success}</div>}

          <div className="planner-search">
            <Search size={17} />
            <input
              aria-label={text.searchTasks}
              placeholder={text.searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="planner-filters">
            {(["all", "pending", "completed"] as Filter[]).map((item) => (
              <button
                type="button"
                key={item}
                className={filter === item ? "active" : ""}
                onClick={() => setFilter(item)}
              >
                {item === "all" ? text.all : item === "pending" ? text.pending : text.completed}
              </button>
            ))}
          </div>

          <div className="planner-subject-filter">
            <BookOpen size={16} />
            <select
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
              aria-label={text.allSubjects}
            >
              <option value="all">{text.allSubjects}</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.name}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="planner-empty">
              <LoaderCircle size={25} className="planner-spin" />
              <span>{text.loading}</span>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="planner-empty">
              <span className="planner-empty-icon"><CalendarDays size={26} /></span>
              <h3>
                {search || filter !== "all" || subjectFilter !== "all"
                  ? text.noMatching
                  : text.empty}
              </h3>
              <p>
                {search || filter !== "all" || subjectFilter !== "all"
                  ? text.changeFilters
                  : text.emptyDescription}
              </p>
            </div>
          ) : (
            <div className="planner-task-list">
              {filteredTasks.map((task) => {
                const isDone = completed(task.status);
                const isOverdue = !isDone && task.due_date && task.due_date < today();

                return (
                  <article className={`planner-task ${isDone ? "is-done" : ""}`} key={task.id}>
                    <button
                      type="button"
                      className={`planner-task-check ${isDone ? "checked" : ""}`}
                      onClick={() => void toggleTask(task)}
                      disabled={saving}
                      aria-label={isDone ? text.markPending : text.markCompleted}
                    >
                      {isDone ? <Check size={15} /> : <Circle size={19} />}
                    </button>

                    <div className="planner-task-content">
                      <strong>{task.title}</strong>
                      <div className="planner-task-meta">
                        <span><BookOpen size={13} />{getSubjectName(task.subject_id)}</span>
                        <span className={isOverdue ? "overdue" : ""}>
                          <CalendarDays size={13} />{formatDate(task.due_date)}
                        </span>
                        <span className={`priority priority-${task.priority || "medium"}`}>
                          {getPriorityLabel(task.priority)}
                        </span>
                      </div>
                    </div>

                    <div className="planner-task-actions">
                      <button
                        type="button"
                        onClick={() => startEditing(task)}
                        title={text.edit}
                        aria-label={text.edit}
                        disabled={saving}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteTask(task)}
                        title={text.delete}
                        aria-label={text.delete}
                        disabled={saving}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <div className="planner-bottom-note">
        <RotateCcw size={15} />
        <span>{text.saved}</span>
      </div>
    </section>
  );
}
