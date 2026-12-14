
import { useEffect, useMemo, useState } from "react";
import {
  TrendingUp, Clock3, CheckCircle2, Target, BookOpen,
  RefreshCw, GraduationCap, BarChart3, CalendarDays
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../app/auth/AuthContext";
import { useLanguage } from "../../app/language/LanguageContext";
import "./ProgressPage.css";

type Subject = { id: string; name: string };

type Task = {
  id: string;
  title: string;
  status: string;
  subject_id: string | null;
};

type Session = {
  id: string;
  duration_minutes: number;
  started_at: string;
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

export default function ProgressPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const bn = language === "bn";
  const locale = bn ? "bn-BD" : "en-BD";

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const text = {
    title: bn ? "তোমার অগ্রগতি" : "Your Progress",
    subtitle: bn
      ? "তোমার পড়াশোনার অগ্রগতি ও অর্জন এক জায়গায় দেখো।"
      : "Track your learning activity, consistency and achievements.",
    overview: bn ? "সামগ্রিক পরিসংখ্যান" : "Overall Statistics",
    overviewDesc: bn ? "তোমার পড়াশোনার বর্তমান অবস্থা" : "A summary of your learning activity",
    studyTime: bn ? "মোট পড়াশোনার সময়" : "Total Study Time",
    studyTimeDesc: bn ? "গত ৭ দিনের রেকর্ড" : "Recorded in the last 7 days",
    completed: bn ? "সম্পন্ন কাজ" : "Completed Tasks",
    completedDesc: bn ? "তোমার সম্পন্ন করা কাজ" : "Tasks marked as completed",
    completion: bn ? "কাজ সম্পন্নের হার" : "Task Completion Rate",
    completionDesc: bn ? "মোট কাজের মধ্যে সম্পন্ন" : "Percentage of all tasks",
    sessions: bn ? "ফোকাস সেশন" : "Focus Sessions",
    sessionsDesc: bn ? "গত ৭ দিনের সেশন" : "Sessions in the last 7 days",
    weekly: bn ? "সাপ্তাহিক কার্যক্রম" : "Weekly Activity",
    weeklyDesc: bn ? "প্রতিদিনের পড়াশোনার সময়" : "Your daily study time",
    subjects: bn ? "বিষয়ভিত্তিক অগ্রগতি" : "Subject Progress",
    subjectsDesc: bn ? "প্রতিটি বিষয়ে কাজের অবস্থা" : "Your completed tasks by subject",
    noSubjects: bn ? "এখনো কোনো বিষয় যোগ করা হয়নি।" : "No subjects added yet.",
    noTasks: bn ? "এই বিষয়ে এখনো কোনো কাজ নেই।" : "No tasks available for this subject.",
    noActivity: bn ? "এখনো কোনো পড়াশোনার রেকর্ড নেই।" : "No study activity recorded yet.",
    total: bn ? "মোট কাজ" : "Total tasks",
    done: bn ? "সম্পন্ন" : "Completed",
    remaining: bn ? "বাকি" : "Remaining",
    minutes: bn ? "মিনিট" : "min",
    hours: bn ? "ঘণ্টা" : "h",
    refresh: bn ? "রিফ্রেশ" : "Refresh",
    loading: bn ? "অগ্রগতির তথ্য লোড হচ্ছে..." : "Loading progress...",
    error: bn ? "তথ্য লোড করা যায়নি:" : "Unable to load progress:",
    retry: bn ? "আবার চেষ্টা করো" : "Try again",
    noData: bn ? "এখনো কোনো তথ্য নেই" : "No data yet",
    days: bn ? "দিন" : "days",
    achievement: bn ? "তোমার অগ্রযাত্রা" : "Your Learning Journey",
    achievementDesc: bn
      ? "নিয়মিত পড়াশোনা চালিয়ে যাও। প্রতিদিনের ছোট অগ্রগতিই বড় অর্জন তৈরি করে।"
      : "Keep learning consistently. Small daily improvements lead to meaningful progress.",
    recorded: bn ? "রেকর্ড করা পড়াশোনা" : "Recorded study time",
  };

  async function loadProgress() {
    if (!user?.id) return;

    setLoading(true);
    setError("");

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);

    const [subjectsResult, tasksResult, sessionsResult] = await Promise.all([
      supabase
        .from("subjects")
        .select("id,name")
        .eq("user_id", user.id),

      supabase
        .from("tasks")
        .select("id,title,status,subject_id")
        .eq("user_id", user.id),

      supabase
        .from("study_sessions")
        .select("id,duration_minutes,started_at")
        .eq("user_id", user.id)
        .gte("started_at", weekStart.toISOString())
        .order("started_at", { ascending: false }),
    ]);

    const firstError =
      subjectsResult.error ||
      tasksResult.error ||
      sessionsResult.error;

    if (firstError) {
      setError(firstError.message);
      setLoading(false);
      return;
    }

    setSubjects(subjectsResult.data || []);
    setTasks(tasksResult.data || []);
    setSessions(sessionsResult.data || []);
    setLoading(false);
  }

  useEffect(() => {
    void loadProgress();
  }, [user?.id]);

  const completedTasks = tasks.filter((task) => isCompleted(task.status));
  const totalTasks = tasks.length;
  const completionRate = totalTasks
    ? Math.round((completedTasks.length / totalTasks) * 100)
    : 0;

  const totalMinutes = sessions.reduce(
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

      const minutes = sessions
        .filter(
          (session) =>
            localDate(new Date(session.started_at)) === key
        )
        .reduce(
          (sum, session) => sum + (session.duration_minutes || 0),
          0
        );

      return {
        key,
        day: date.toLocaleDateString(locale, { weekday: "short" }),
        minutes,
      };
    });
  }, [sessions, locale]);

  const maxActivity = Math.max(
    60,
    ...weekActivity.map((day) => day.minutes)
  );

  const formatNumber = (value: number) => value.toLocaleString(locale);

  const subjectProgress = subjects.map((subject) => {
    const subjectTasks = tasks.filter(
      (task) => task.subject_id === subject.id
    );

    const done = subjectTasks.filter(
      (task) => isCompleted(task.status)
    ).length;

    const percentage = subjectTasks.length
      ? Math.round((done / subjectTasks.length) * 100)
      : 0;

    return {
      ...subject,
      total: subjectTasks.length,
      done,
      percentage,
    };
  });

  return (
    <section className="progress-page">
      <div className="progress-welcome">
        <div>
          <p className="progress-eyebrow">STUDY BUDDY</p>
          <h1>{text.title}</h1>
          <p>{text.subtitle}</p>
        </div>

        <div className="progress-welcome-icon">
          <GraduationCap size={35} strokeWidth={1.4} />
        </div>
      </div>

      {error && (
        <div className="progress-error">
          <span>{text.error} {error}</span>
          <button onClick={() => void loadProgress()}>
            <RefreshCw size={15} />
            {text.retry}
          </button>
        </div>
      )}

      <div className="progress-section-heading">
        <div>
          <h2>{text.overview}</h2>
          <p>{text.overviewDesc}</p>
        </div>

        <button
          className="progress-refresh"
          onClick={() => void loadProgress()}
          disabled={loading}
          aria-label={text.refresh}
          title={text.refresh}
        >
          <RefreshCw
            size={17}
            className={loading ? "progress-spinning" : ""}
          />
        </button>
      </div>

      <div className="progress-stats">
        <article className="progress-stat">
          <div className="progress-stat-top">
            <span>{text.studyTime}</span>
            <Clock3 />
          </div>
          <strong>
            {loading
              ? "—"
              : `${formatNumber(totalHours)}${text.hours} ${formatNumber(remainingMinutes)}m`}
          </strong>
          <p>{text.studyTimeDesc}</p>
        </article>

        <article className="progress-stat">
          <div className="progress-stat-top">
            <span>{text.completed}</span>
            <CheckCircle2 />
          </div>
          <strong>
            {loading ? "—" : formatNumber(completedTasks.length)}
          </strong>
          <p>{text.completedDesc}</p>
        </article>

        <article className="progress-stat">
          <div className="progress-stat-top">
            <span>{text.completion}</span>
            <Target />
          </div>
          <strong>
            {loading ? "—" : `${formatNumber(completionRate)}%`}
          </strong>
          <p>{text.completionDesc}</p>
        </article>

        <article className="progress-stat">
          <div className="progress-stat-top">
            <span>{text.sessions}</span>
            <BookOpen />
          </div>
          <strong>
            {loading ? "—" : formatNumber(sessions.length)}
          </strong>
          <p>{text.sessionsDesc}</p>
        </article>
      </div>

      <div className="progress-main-grid">
        <article className="progress-panel">
          <div className="progress-panel-heading">
            <div>
              <h2>{text.weekly}</h2>
              <p>{text.weeklyDesc}</p>
            </div>
            <TrendingUp size={20} />
          </div>

          {loading ? (
            <div className="progress-empty">{text.loading}</div>
          ) : sessions.length === 0 ? (
            <div className="progress-empty">
              <BarChart3 size={30} />
              <strong>{text.noActivity}</strong>
              <span>{text.recorded}</span>
            </div>
          ) : (
            <>
              <div className="progress-chart-summary">
                <strong>
                  {formatNumber(totalHours)}h {formatNumber(remainingMinutes)}m
                </strong>
                <span>{text.recorded}</span>
              </div>

              <div className="progress-chart">
                {weekActivity.map((day) => (
                  <div className="progress-chart-column" key={day.key}>
                    <span>
                      {day.minutes
                        ? `${formatNumber(day.minutes)}m`
                        : "—"}
                    </span>
                    <div className="progress-chart-track">
                      <div
                        style={{
                          height: day.minutes
                            ? `${Math.max(5, (day.minutes / maxActivity) * 100)}%`
                            : "0%",
                        }}
                      />
                    </div>
                    <small>{day.day}</small>
                  </div>
                ))}
              </div>
            </>
          )}
        </article>

        <article className="progress-panel">
          <div className="progress-panel-heading">
            <div>
              <h2>{text.achievement}</h2>
              <p>{text.achievementDesc}</p>
            </div>
            <Target size={20} />
          </div>

          <div className="progress-overall">
            <div className="progress-circle">
              <div>
                <strong>
                  {loading ? "—" : `${formatNumber(completionRate)}%`}
                </strong>
                <span>{bn ? "সম্পন্ন" : "Completed"}</span>
              </div>
            </div>

            <div className="progress-overall-details">
              <div>
                <span>{text.total}</span>
                <strong>{loading ? "—" : formatNumber(totalTasks)}</strong>
              </div>
              <div>
                <span>{text.done}</span>
                <strong>{loading ? "—" : formatNumber(completedTasks.length)}</strong>
              </div>
              <div>
                <span>{text.remaining}</span>
                <strong>
                  {loading
                    ? "—"
                    : formatNumber(totalTasks - completedTasks.length)}
                </strong>
              </div>
            </div>
          </div>
        </article>
      </div>

      <article className="progress-panel progress-subject-panel">
        <div className="progress-panel-heading">
          <div>
            <h2>{text.subjects}</h2>
            <p>{text.subjectsDesc}</p>
          </div>
          <BookOpen size={20} />
        </div>

        {loading ? (
          <div className="progress-empty">{text.loading}</div>
        ) : subjectProgress.length === 0 ? (
          <div className="progress-empty">
            <BookOpen size={30} />
            <strong>{text.noSubjects}</strong>
          </div>
        ) : (
          <div className="progress-subject-list">
            {subjectProgress.map((subject) => (
              <div className="progress-subject" key={subject.id}>
                <div className="progress-subject-info">
                  <strong>{subject.name}</strong>
                  <span>
                    {subject.total === 0
                      ? text.noTasks
                      : `${formatNumber(subject.done)} / ${formatNumber(subject.total)} ${text.total}`}
                  </span>
                </div>

                <div className="progress-subject-bottom">
                  <div className="progress-subject-track">
                    <div style={{ width: `${subject.percentage}%` }} />
                  </div>
                  <strong>{formatNumber(subject.percentage)}%</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </article>

      <div className="progress-footer-note">
        <CalendarDays size={17} />
        <span>
          {bn
            ? "তোমার অগ্রগতির হিসাব সংরক্ষিত পড়াশোনা ও কাজের তথ্যের ওপর ভিত্তি করে তৈরি।"
            : "Your progress is calculated from your recorded study sessions and tasks."}
        </span>
      </div>
    </section>
  );
}
