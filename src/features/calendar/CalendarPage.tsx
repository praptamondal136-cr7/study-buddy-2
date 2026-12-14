import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  GraduationCap,
  LoaderCircle,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../../app/auth/AuthContext";
import { useLanguage } from "../../app/language/LanguageContext";
import { supabase } from "../../lib/supabaseClient";
import "./CalendarPage.css";

type Task = {
  id: string;
  title: string;
  due_date: string | null;
  status: string;
  priority: string | null;
};

type Exam = {
  id: string;
  title: string;
  exam_date: string;
};

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isCompleted(status: string) {
  return ["completed", "complete", "done"].includes(status.toLowerCase());
}

export default function CalendarPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const bn = language === "bn";
  const locale = bn ? "bn-BD" : "en-BD";

  const today = dateKey(new Date());

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(today);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const text = {
    eyebrow: bn ? "তোমার পড়াশোনার সময়সূচি" : "YOUR STUDY SCHEDULE",
    title: bn ? "ক্যালেন্ডার" : "Calendar",
    subtitle: bn
      ? "তোমার কাজ ও পরীক্ষার সময়সূচি এক জায়গায় দেখো।"
      : "Keep track of your study tasks and upcoming exams.",
    today: bn ? "আজ" : "Today",
    previous: bn ? "আগের মাস" : "Previous month",
    next: bn ? "পরের মাস" : "Next month",
    selected: bn ? "নির্বাচিত দিনের পরিকল্পনা" : "Selected day's schedule",
    tasks: bn ? "পড়াশোনার কাজ" : "Study tasks",
    exams: bn ? "পরীক্ষা" : "Exams",
    noEvents: bn ? "এই দিনে কোনো কাজ বা পরীক্ষা নেই।" : "Nothing scheduled for this day.",
    addTask: bn ? "কাজ যোগ করো" : "Add a task",
    loading: bn ? "ক্যালেন্ডার লোড হচ্ছে..." : "Loading calendar...",
    error: bn ? "ক্যালেন্ডার লোড করা যায়নি।" : "Could not load calendar.",
    retry: bn ? "আবার চেষ্টা করো" : "Try again",
    completed: bn ? "সম্পন্ন" : "Completed",
    pending: bn ? "বাকি" : "Pending",
    taskCount: bn ? "টি কাজ" : "tasks",
    examCount: bn ? "টি পরীক্ষা" : "exams",
    noDeadline: bn ? "তারিখ নির্ধারিত নয়" : "No date",
  };

  const loadData = useCallback(async () => {
    if (!user?.id) return;

    setLoading(true);
    setError("");

    try {
      const [taskResult, examResult] = await Promise.all([
        supabase
          .from("tasks")
          .select("id,title,due_date,status,priority")
          .eq("user_id", user.id)
          .not("due_date", "is", null),
        supabase
          .from("exams")
          .select("id,title,exam_date")
          .eq("user_id", user.id),
      ]);

      if (taskResult.error) throw taskResult.error;
      if (examResult.error) throw examResult.error;

      setTasks((taskResult.data ?? []) as Task[]);
      setExams((examResult.data ?? []) as Exam[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : text.error);
    } finally {
      setLoading(false);
    }
  }, [user?.id, text.error]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const monthName = month.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });

  const weekdays = bn
    ? ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"]
    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const calendarDays = useMemo(() => {
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0
    ).getDate();

    const cells: (Date | null)[] = [];

    for (let i = 0; i < startOffset; i++) cells.push(null);

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(month.getFullYear(), month.getMonth(), day));
    }

    while (cells.length % 7 !== 0) cells.push(null);

    return cells;
  }, [month]);

  const selectedTasks = tasks.filter((task) => task.due_date === selectedDate);
  const selectedExams = exams.filter((exam) => exam.exam_date === selectedDate);

  function changeMonth(amount: number) {
    setMonth((current) =>
      new Date(current.getFullYear(), current.getMonth() + amount, 1)
    );
  }

  function goToday() {
    const now = new Date();
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(today);
  }

  function formatSelectedDate() {
    return new Date(`${selectedDate}T00:00:00`).toLocaleDateString(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <section className="calendar-page">
      <header className="calendar-heading">
        <div>
          <p className="calendar-eyebrow">{text.eyebrow}</p>
          <h1>{text.title}<span>.</span></h1>
          <p>{text.subtitle}</p>
        </div>
        <div className="calendar-heading-icon">
          <CalendarDays size={27} />
        </div>
      </header>

      {error && (
        <div className="calendar-error">
          <span>{text.error} {error}</span>
          <button onClick={() => void loadData()}>
            <RefreshCw size={15} /> {text.retry}
          </button>
        </div>
      )}

      <div className="calendar-layout">
        <section className="calendar-card">
          <div className="calendar-toolbar">
            <div>
              <p className="calendar-toolbar-label">
                {bn ? "মাস নির্বাচন" : "MONTH VIEW"}
              </p>
              <h2>{monthName}</h2>
            </div>

            <div className="calendar-toolbar-actions">
              <button onClick={goToday} className="calendar-today-button">
                {text.today}
              </button>
              <button
                onClick={() => changeMonth(-1)}
                aria-label={text.previous}
                title={text.previous}
              >
                <ArrowLeft size={17} />
              </button>
              <button
                onClick={() => changeMonth(1)}
                aria-label={text.next}
                title={text.next}
              >
                <ArrowRight size={17} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="calendar-loading">
              <LoaderCircle size={25} className="calendar-spin" />
              <span>{text.loading}</span>
            </div>
          ) : (
            <div className="calendar-grid">
              {weekdays.map((day) => (
                <div className="calendar-weekday" key={day}>{day}</div>
              ))}

              {calendarDays.map((date, index) => {
                if (!date) {
                  return <div className="calendar-day calendar-day-empty" key={`empty-${index}`} />;
                }

                const key = dateKey(date);
                const dayTasks = tasks.filter((task) => task.due_date === key);
                const dayExams = exams.filter((exam) => exam.exam_date === key);
                const isToday = key === today;
                const isSelected = key === selectedDate;

                return (
                  <button
                    type="button"
                    key={key}
                    className={[
                      "calendar-day",
                      isToday ? "is-today" : "",
                      isSelected ? "is-selected" : "",
                      dayTasks.length || dayExams.length ? "has-events" : "",
                    ].filter(Boolean).join(" ")}
                    onClick={() => setSelectedDate(key)}
                  >
                    <span className="calendar-day-number">
                      {date.toLocaleDateString(locale, { day: "numeric" })}
                    </span>
                    <span className="calendar-day-dots">
                      {dayTasks.length > 0 && <i className="task-dot" />}
                      {dayExams.length > 0 && <i className="exam-dot" />}
                    </span>
                    {(dayTasks.length > 0 || dayExams.length > 0) && (
                      <small>
                        {dayTasks.length + dayExams.length}
                      </small>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="calendar-legend">
            <span><i className="task-dot" /> {text.tasks}</span>
            <span><i className="exam-dot" /> {text.exams}</span>
          </div>
        </section>

        <aside className="calendar-details">
          <div className="calendar-details-heading">
            <div>
              <p className="calendar-toolbar-label">{text.selected}</p>
              <h2>{formatSelectedDate()}</h2>
            </div>
            <CalendarDays size={21} />
          </div>

          {loading ? (
            <div className="calendar-detail-empty">
              <LoaderCircle size={22} className="calendar-spin" />
              {text.loading}
            </div>
          ) : (
            <>
              <div className="calendar-event-section">
                <div className="calendar-event-heading">
                  <h3>{text.tasks}</h3>
                  <span>{selectedTasks.length}</span>
                </div>

                {selectedTasks.length ? selectedTasks.map((task) => (
                  <article className="calendar-event task-event" key={task.id}>
                    {isCompleted(task.status)
                      ? <CheckCircle2 size={18} />
                      : <Circle size={18} />}
                    <div>
                      <strong>{task.title}</strong>
                      <small>
                        {isCompleted(task.status) ? text.completed : text.pending}
                        {task.priority ? ` · ${task.priority}` : ""}
                      </small>
                    </div>
                  </article>
                )) : (
                  <p className="calendar-no-event">{text.noEvents}</p>
                )}
              </div>

              <div className="calendar-event-section">
                <div className="calendar-event-heading">
                  <h3>{text.exams}</h3>
                  <span>{selectedExams.length}</span>
                </div>

                {selectedExams.length ? selectedExams.map((exam) => (
                  <article className="calendar-event exam-event" key={exam.id}>
                    <GraduationCap size={19} />
                    <div><strong>{exam.title}</strong></div>
                  </article>
                )) : (
                  <p className="calendar-no-event">{text.noEvents}</p>
                )}
              </div>

              <Link to="/planner" className="calendar-add-button">
                <Plus size={17} /> {text.addTask}
              </Link>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}