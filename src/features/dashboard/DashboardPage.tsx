
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, BookOpen, CalendarDays, CheckCircle2, Clock3,
  GraduationCap, Target, TrendingUp, Circle, RefreshCw
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../app/auth/AuthContext";
import { useLanguage } from "../../app/language/LanguageContext";
import "./DashboardPage.css";

type Subject = { id: string; name: string };

type Task = {
  id: string;
  title: string;
  due_date: string | null;
  status: string;
  priority: string | null;
  subject_id: string | null;
};

type Exam = { id: string; title: string; exam_date: string };

type Session = {
  id: string;
  duration_minutes: number;
  started_at: string;
};

type DashboardData = {
  name: string;
  subjects: Subject[];
  tasks: Task[];
  exams: Exam[];
  sessions: Session[];
};

const emptyData: DashboardData = {
  name: "",
  subjects: [],
  tasks: [],
  exams: [],
  sessions: [],
};

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isCompleted(status: string) {
  return ["completed", "complete", "done"].includes(status.toLowerCase());
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const bn = language === "bn";
  const locale = bn ? "bn-BD" : "en-BD";

  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const text = {
    morning: bn ? "শুভ সকাল" : "Good morning",
    afternoon: bn ? "শুভ দুপুর" : "Good afternoon",
    evening: bn ? "শুভ সন্ধ্যা" : "Good evening",
    student: bn ? "শিক্ষার্থী" : "Student",
    subtitle: bn
      ? "আজকের দিনটি কাজে লাগাও। প্রতিটি মনোযোগী মিনিট তোমাকে এগিয়ে নিয়ে যাবে।"
      : "Make today count. Every focused minute moves you forward.",
    overview: bn ? "তোমার সারসংক্ষেপ" : "Your overview",
    overviewDesc: bn ? "তোমার পড়াশোনার কার্যক্রমের সংক্ষিপ্ত চিত্র।" : "A live summary of your learning activity.",
    totalSubjects: bn ? "মোট বিষয়" : "Total subjects",
    learningSubjects: bn ? "তোমার পড়ার বিষয়সমূহ" : "Your learning subjects",
    completedTasks: bn ? "সম্পন্ন কাজ" : "Tasks completed",
    outOf: bn ? "মোট" : "Out of",
    totalTasks: bn ? "টি কাজের মধ্যে" : "total tasks",
    studyTime: bn ? "পড়াশোনার সময়" : "Study time",
    lastSevenDays: bn ? "গত ৭ দিনের হিসাব" : "Recorded in the last 7 days",
    pendingTasks: bn ? "বাকি কাজ" : "Pending tasks",
    tasksLeft: bn ? "সম্পন্ন করার জন্য বাকি" : "Tasks left to complete",
    todayPlan: bn ? "আজকের পরিকল্পনা" : "Today's plan",
    todayPlanDesc: bn ? "আজকের জন্য নির্ধারিত কাজসমূহ" : "Your tasks scheduled for today",
    loadingTasks: bn ? "কাজগুলো লোড হচ্ছে..." : "Loading your tasks...",
    openDay: bn ? "আজকের দিনটি ফাঁকা।" : "Your day is open.",
    noTasks: bn ? "আজকের জন্য কোনো কাজ নির্ধারিত নেই।" : "No tasks scheduled for today.",
    createPlan: bn ? "পড়ার পরিকল্পনা তৈরি করো" : "Create a study plan",
    completed: bn ? "সম্পন্ন" : "completed",
    openPlanner: bn ? "স্টাডি প্ল্যানার খুলুন" : "Open study planner",
    upcomingExams: bn ? "আসন্ন পরীক্ষা" : "Upcoming exams",
    examsDesc: bn ? "পরবর্তী পরীক্ষার জন্য প্রস্তুত থাকো" : "Stay prepared for what's next",
    loadingExams: bn ? "পরীক্ষার তথ্য লোড হচ্ছে..." : "Loading exams...",
    noExams: bn ? "সামনে কোনো পরীক্ষা নেই।" : "No upcoming exams.",
    examSchedule: bn ? "তোমার পরীক্ষার সময়সূচি এখানে দেখা যাবে।" : "Your exam schedule will appear here.",
    addExam: bn ? "পরীক্ষা যোগ করো" : "Add an exam",
    daysRemaining: bn ? "দিন বাকি" : "days remaining",
    examCenter: bn ? "পরীক্ষা কেন্দ্রে যাও" : "Go to exam center",
    weeklyActivity: bn ? "সাপ্তাহিক পড়াশোনার কার্যক্রম" : "Weekly study activity",
    weeklyDesc: bn ? "গত ৭ দিনের পড়াশোনার সময়" : "Your recorded study time over the last 7 days",
    loadingActivity: bn ? "কার্যক্রম লোড হচ্ছে..." : "Loading activity...",
    quickActions: bn ? "দ্রুত কাজ" : "Quick actions",
    quickDesc: bn ? "যেখান থেকে শেষ করেছিলে, সেখান থেকে শুরু করো" : "Pick up where you left off",
    manageSubjects: bn ? "বিষয় পরিচালনা করো" : "Manage subjects",
    planStudy: bn ? "পড়ার পরিকল্পনা করো" : "Plan your study",
    startFocus: bn ? "ফোকাস সেশন শুরু করো" : "Start focus session",
    viewProgress: bn ? "তোমার অগ্রগতি দেখো" : "View your progress",
    retry: bn ? "আবার চেষ্টা করো" : "Retry",
    unable: bn ? "ড্যাশবোর্ড লোড করা যায়নি:" : "Unable to load your dashboard:",
    normal: bn ? "সাধারণ" : "Normal",
  };

  async function loadDashboard() {
    if (!user?.id) return;

    setLoading(true);
    setError("");

    const today = localDate();
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);

    const [
      profileResult,
      subjectsResult,
      tasksResult,
      examsResult,
      sessionsResult,
    ] = await Promise.all([
      supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
      supabase.from("subjects").select("id,name").eq("user_id", user.id),
      supabase.from("tasks").select("id,title,due_date,status,priority,subject_id").eq("user_id", user.id),
      supabase.from("exams").select("id,title,exam_date").eq("user_id", user.id).gte("exam_date", today).order("exam_date", { ascending: true }).limit(5),
      supabase.from("study_sessions").select("id,duration_minutes,started_at").eq("user_id", user.id).gte("started_at", weekStart.toISOString()).order("started_at", { ascending: false }),
    ]);

    const firstError =
      profileResult.error ||
      subjectsResult.error ||
      tasksResult.error ||
      examsResult.error ||
      sessionsResult.error;

    if (firstError) {
      setError(firstError.message);
      setLoading(false);
      return;
    }

    setData({
      name: profileResult.data?.display_name || user.email?.split("@")[0] || text.student,
      subjects: subjectsResult.data || [],
      tasks: tasksResult.data || [],
      exams: examsResult.data || [],
      sessions: sessionsResult.data || [],
    });

    setLoading(false);
  }

  useEffect(() => {
    void loadDashboard();
  }, [user?.id]);

  const today = localDate();
  const completedTasks = data.tasks.filter((task) => isCompleted(task.status));
  const pendingTasks = data.tasks.filter((task) => !isCompleted(task.status));
  const todayTasks = data.tasks.filter((task) => task.due_date === today);
  const todayCompleted = todayTasks.filter((task) => isCompleted(task.status)).length;

  const totalMinutes = data.sessions.reduce(
    (sum, session) => sum + (session.duration_minutes || 0),
    0
  );

  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  const weekActivity = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const key = localDate(date);

      const minutes = data.sessions
        .filter((session) => localDate(new Date(session.started_at)) === key)
        .reduce((sum, session) => sum + (session.duration_minutes || 0), 0);

      return {
        day: date.toLocaleDateString(locale, { weekday: "short" }),
        minutes,
      };
    });
  }, [data.sessions, locale]);

  const maxActivity = Math.max(60, ...weekActivity.map((day) => day.minutes));

  const hour = new Date().getHours();
  const greeting = hour < 12
    ? text.morning
    : hour < 17
      ? text.afternoon
      : text.evening;

  const formatDate = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
    });

  const formatNumber = (value: number) => value.toLocaleString(locale);

  return (
    <section className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <p className="dashboard-eyebrow">
            {new Date().toLocaleDateString(locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }).toUpperCase()}
          </p>
          <h1>{greeting}, {data.name || text.student}.</h1>
          <p className="dashboard-subtitle">{text.subtitle}</p>
        </div>
        <div className="dashboard-welcome-icon">
          <GraduationCap size={35} strokeWidth={1.4} />
        </div>
      </div>

      {error && (
        <div className="dashboard-error">
          <span>{text.unable} {error}</span>
          <button onClick={() => void loadDashboard()}>
            <RefreshCw size={15} /> {text.retry}
          </button>
        </div>
      )}

      <div className="dashboard-section-heading">
        <div>
          <h2>{text.overview}</h2>
          <p>{text.overviewDesc}</p>
        </div>
        <button
          className="dashboard-refresh"
          onClick={() => void loadDashboard()}
          disabled={loading}
          aria-label="Refresh dashboard"
        >
          <RefreshCw size={17} className={loading ? "dashboard-spinning" : ""} />
        </button>
      </div>

      <div className="dashboard-stats">
        <article className="dashboard-stat">
          <div className="dashboard-stat-top"><span>{text.totalSubjects}</span><BookOpen /></div>
          <strong>{loading ? "—" : formatNumber(data.subjects.length)}</strong>
          <p>{text.learningSubjects}</p>
        </article>

        <article className="dashboard-stat">
          <div className="dashboard-stat-top"><span>{text.completedTasks}</span><CheckCircle2 /></div>
          <strong>{loading ? "—" : formatNumber(completedTasks.length)}</strong>
          <p>{text.outOf} {formatNumber(data.tasks.length)} {text.totalTasks}</p>
        </article>

        <article className="dashboard-stat">
          <div className="dashboard-stat-top"><span>{text.studyTime}</span><Clock3 /></div>
          <strong>{loading ? "—" : `${formatNumber(totalHours)}h ${formatNumber(remainingMinutes)}m`}</strong>
          <p>{text.lastSevenDays}</p>
        </article>

        <article className="dashboard-stat">
          <div className="dashboard-stat-top"><span>{text.pendingTasks}</span><Target /></div>
          <strong>{loading ? "—" : formatNumber(pendingTasks.length)}</strong>
          <p>{text.tasksLeft}</p>
        </article>
      </div>

      <div className="dashboard-main-grid">
        <article className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>{text.todayPlan}</h2>
              <p>{text.todayPlanDesc}</p>
            </div>
            <Link to="/calendar" className="dashboard-calendar-link" aria-label="Open calendar" title="Open calendar">
              <CalendarDays size={20} />
            </Link>
          </div>

          {loading ? (
            <div className="dashboard-empty">{text.loadingTasks}</div>
          ) : todayTasks.length === 0 ? (
            <div className="dashboard-empty">
              <CalendarDays size={29} />
              <strong>{text.openDay}</strong>
              <span>{text.noTasks}</span>
              <Link to="/planner" className="dashboard-text-link">
                {text.createPlan} <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <>
              <div className="dashboard-progress-label">
                <span>
                  {formatNumber(todayCompleted)} {text.outOf} {formatNumber(todayTasks.length)} {text.completed}
                </span>
                <span>{formatNumber(Math.round(todayCompleted / todayTasks.length * 100))}%</span>
              </div>

              <div className="dashboard-progress-track">
                <div style={{ width: `${todayCompleted / todayTasks.length * 100}%` }} />
              </div>

              <div className="dashboard-task-list">
                {todayTasks.slice(0, 5).map((task) => (
                  <div className="dashboard-task" key={task.id}>
                    {isCompleted(task.status)
                      ? <CheckCircle2 size={19} />
                      : <Circle size={19} />}
                    <span className={isCompleted(task.status) ? "dashboard-task-done" : ""}>
                      {task.title}
                    </span>
                    <small>{task.priority || text.normal}</small>
                  </div>
                ))}
              </div>

              <Link to="/planner" className="dashboard-panel-link">
                {text.openPlanner} <ArrowRight size={15} />
              </Link>
            </>
          )}
        </article>

        <article className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>{text.upcomingExams}</h2>
              <p>{text.examsDesc}</p>
            </div>
            <Link to="/calendar" className="dashboard-calendar-link" aria-label="Open calendar" title="Open calendar">
              <CalendarDays size={20} />
            </Link>
          </div>

          {loading ? (
            <div className="dashboard-empty">{text.loadingExams}</div>
          ) : data.exams.length === 0 ? (
            <div className="dashboard-empty">
              <CalendarDays size={29} />
              <strong>{text.noExams}</strong>
              <span>{text.examSchedule}</span>
              <Link to="/exams" className="dashboard-text-link">
                {text.addExam} <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="dashboard-exam-list">
              {data.exams.map((exam) => (
                <div className="dashboard-exam" key={exam.id}>
                  <div className="dashboard-exam-date">{formatDate(exam.exam_date)}</div>
                  <div>
                    <strong>{exam.title}</strong>
                    <span>
                      {formatNumber(Math.max(
                        0,
                        Math.ceil(
                          (new Date(`${exam.exam_date}T00:00:00`).getTime() -
                            new Date(`${today}T00:00:00`).getTime()) / 86400000
                        )
                      ))} {text.daysRemaining}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Link to="/exams" className="dashboard-panel-link">
            {text.examCenter} <ArrowRight size={15} />
          </Link>
        </article>
      </div>

      <div className="dashboard-bottom-grid">
        <article className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>{text.weeklyActivity}</h2>
              <p>{text.weeklyDesc}</p>
            </div>
            <TrendingUp size={20} />
          </div>

          {loading ? (
            <div className="dashboard-empty">{text.loadingActivity}</div>
          ) : (
            <div className="dashboard-week-chart">
              {weekActivity.map((day) => (
                <div className="dashboard-week-column" key={day.day}>
                  <span>{day.minutes ? `${formatNumber(day.minutes)}m` : "—"}</span>
                  <div className="dashboard-week-bar">
                    <div style={{
                      height: `${day.minutes ? Math.max(5, day.minutes / maxActivity * 100) : 0}%`
                    }} />
                  </div>
                  <small>{day.day}</small>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="dashboard-panel dashboard-quick-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>{text.quickActions}</h2>
              <p>{text.quickDesc}</p>
            </div>
            <ArrowRight size={20} />
          </div>

          <Link to="/subjects" className="dashboard-action">
            <span><BookOpen size={19} /> {text.manageSubjects}</span>
            <ArrowRight size={16} />
          </Link>

          <Link to="/planner" className="dashboard-action">
            <span><CalendarDays size={19} /> {text.planStudy}</span>
            <ArrowRight size={16} />
          </Link>

          <Link to="/focus" className="dashboard-action">
            <span><Clock3 size={19} /> {text.startFocus}</span>
            <ArrowRight size={16} />
          </Link>

          <Link to="/progress" className="dashboard-action">
            <span><TrendingUp size={19} /> {text.viewProgress}</span>
            <ArrowRight size={16} />
          </Link>
        </article>
      </div>
    </section>
  );
}
