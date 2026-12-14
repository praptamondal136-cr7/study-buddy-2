
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlarmClock,
  BookOpen,
  Check,
  Clock3,
  History,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Target,
  Timer,
  TrendingUp,
  Zap,
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../app/auth/AuthContext";
import { useLanguage } from "../../app/language/LanguageContext";
import "./FocusPage.css";

type Subject = {
  id: string;
  name: string;
};

type StudySession = {
  id: string;
  duration_minutes: number;
  started_at: string;
  ended_at: string | null;
  subject_id: string | null;
};

type TimerMode = "pomodoro" | "short" | "long" | "custom";

type TimerState = {
  mode: TimerMode;
  durationSeconds: number;
  remainingSeconds: number;
  running: boolean;
  startedAt: string | null;
  runningSince: number | null;
  elapsedSeconds: number;
  subjectId: string;
};

const PRESETS: {
  id: TimerMode;
  label: string;
  bn: string;
  minutes: number;
}[] = [
  { id: "pomodoro", label: "Focus", bn: "ফোকাস", minutes: 25 },
  { id: "short", label: "Short break", bn: "ছোট বিরতি", minutes: 5 },
  { id: "long", label: "Long break", bn: "বড় বিরতি", minutes: 15 },
];

const emptyTimer: TimerState = {
  mode: "pomodoro",
  durationSeconds: 25 * 60,
  remainingSeconds: 25 * 60,
  running: false,
  startedAt: null,
  runningSince: null,
  elapsedSeconds: 0,
  subjectId: "",
};

function formatTime(seconds: number) {
  const safe = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(safe / 60);
  const remaining = safe % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function formatDuration(minutes: number, language: string) {
  const bn = language === "bn";

  if (minutes < 60) {
    return bn ? `${minutes} মিনিট` : `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (bn) {
    return remaining
      ? `${hours} ঘণ্টা ${remaining} মিনিট`
      : `${hours} ঘণ্টা`;
  }

  return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
}

function formatSessionDate(value: string, language: string) {
  return new Date(value).toLocaleDateString(
    language === "bn" ? "bn-BD" : "en-BD",
    {
      day: "numeric",
      month: "short",
    }
  );
}

function getLocalDate(value: string | Date) {
  const date = new Date(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getSavedTimer(userId: string): TimerState {
  try {
    const saved = localStorage.getItem(
      `study-buddy-focus-${userId}`
    );

    if (!saved) return emptyTimer;

    const parsed = JSON.parse(saved) as TimerState;

    const validModes: TimerMode[] = [
      "pomodoro",
      "short",
      "long",
      "custom",
    ];

    if (
      !parsed ||
      !validModes.includes(parsed.mode) ||
      !Number.isFinite(parsed.durationSeconds) ||
      !Number.isFinite(parsed.remainingSeconds) ||
      !Number.isFinite(parsed.elapsedSeconds)
    ) {
      return emptyTimer;
    }

    if (parsed.running && parsed.runningSince) {
      const elapsed =
        parsed.elapsedSeconds +
        Math.max(0, Date.now() - parsed.runningSince) / 1000;

      return {
        ...parsed,
        elapsedSeconds: elapsed,
        remainingSeconds: Math.max(
          0,
          parsed.durationSeconds - elapsed
        ),
        runningSince: Date.now(),
      };
    }

    return parsed;
  } catch {
    return emptyTimer;
  }
}

export default function FocusPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const bn = language === "bn";

  const [timer, setTimer] = useState<TimerState>(emptyTimer);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);

  const [customMinutes, setCustomMinutes] = useState("45");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [timerReady, setTimerReady] = useState(false);

  const finishLock = useRef(false);
  const savingLock = useRef(false);

  const isBreak =
    timer.mode === "short" || timer.mode === "long";

  const loadData = useCallback(async () => {
    if (!user?.id) return;

    setLoading(true);
    setError("");

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const [subjectResult, sessionResult] = await Promise.all([
      supabase
        .from("subjects")
        .select("id,name")
        .eq("user_id", user.id)
        .order("name", { ascending: true }),

      supabase
        .from("study_sessions")
        .select(
          "id,duration_minutes,started_at,ended_at,subject_id"
        )
        .eq("user_id", user.id)
        .gte("started_at", weekStart.toISOString())
        .order("started_at", { ascending: false }),
    ]);

    if (subjectResult.error || sessionResult.error) {
      setError(
        bn
          ? "তোমার পড়াশোনার তথ্য লোড করা যায়নি। আবার চেষ্টা করো।"
          : "Unable to load your focus data. Please try again."
      );

      setLoading(false);
      return;
    }

    setSubjects(subjectResult.data || []);
    setSessions(sessionResult.data || []);
    setLoading(false);
  }, [user?.id, bn]);

  useEffect(() => {
    if (!user?.id) return;

    setTimer(getSavedTimer(user.id));
    setTimerReady(true);

    void loadData();
  }, [user?.id, loadData]);

  useEffect(() => {
    if (!user?.id || !timerReady) return;

    localStorage.setItem(
      `study-buddy-focus-${user.id}`,
      JSON.stringify(timer)
    );
  }, [timer, user?.id, timerReady]);

  const saveCompletedSession = useCallback(
    async (completedTimer: TimerState) => {
      if (
        !user?.id ||
        !completedTimer.startedAt ||
        savingLock.current
      ) {
        return;
      }

      savingLock.current = true;
      setSaving(true);
      setNotice("");
      setError("");

      const durationMinutes = Math.max(
        1,
        Math.round(completedTimer.durationSeconds / 60)
      );

      const endedAt = new Date().toISOString();

      const { error: insertError } = await supabase
        .from("study_sessions")
        .insert({
          user_id: user.id,
          subject_id: completedTimer.subjectId || null,
          duration_minutes: durationMinutes,
          started_at: completedTimer.startedAt,
          ended_at: endedAt,
        });

      if (insertError) {
        setError(
          bn
            ? "সেশনটি সংরক্ষণ করা যায়নি। আবার চেষ্টা করো।"
            : `Session could not be saved: ${insertError.message}`
        );

        setSaving(false);
        savingLock.current = false;
        return;
      }

      setNotice(
        bn
          ? "অভিনন্দন! তোমার ফোকাস সেশন সফলভাবে সংরক্ষিত হয়েছে।"
          : "Your focus session has been saved successfully."
      );

      setSaving(false);
      savingLock.current = false;

      await loadData();
    },
    [user?.id, loadData, bn]
  );

  useEffect(() => {
    if (!timer.running || !timer.runningSince) return;

    const interval = window.setInterval(() => {
      const elapsed =
        timer.elapsedSeconds +
        (Date.now() - timer.runningSince!) / 1000;

      const remaining = Math.max(
        0,
        timer.durationSeconds - elapsed
      );

      if (remaining <= 0) {
        window.clearInterval(interval);

        const completedTimer: TimerState = {
          ...timer,
          running: false,
          remainingSeconds: 0,
          elapsedSeconds: timer.durationSeconds,
          runningSince: null,
        };

        setTimer(completedTimer);

        if (!finishLock.current) {
          finishLock.current = true;

          if (timer.mode === "short" || timer.mode === "long") {
            setNotice(
              bn
                ? "বিরতি শেষ! এবার কি আবার পড়াশোনা শুরু করবে?"
                : "Break completed. Ready for another focus session?"
            );

            finishLock.current = false;
          } else {
            void saveCompletedSession(completedTimer).finally(() => {
              finishLock.current = false;
            });
          }
        }

        return;
      }

      setTimer((current) => ({
        ...current,
        remainingSeconds: remaining,
      }));
    }, 250);

    return () => window.clearInterval(interval);
  }, [
    timer.running,
    timer.runningSince,
    timer.elapsedSeconds,
    timer.durationSeconds,
    timer.startedAt,
    timer.subjectId,
    timer.mode,
    saveCompletedSession,
    bn,
  ]);

  const startTimer = () => {
    if (timer.running || saving) return;

    setNotice("");
    setError("");

    finishLock.current = false;

    setTimer((current) => {
      const isNewSession =
        !current.startedAt ||
        current.remainingSeconds <= 0;

      return {
        ...current,
        running: true,
        startedAt: isNewSession
          ? new Date().toISOString()
          : current.startedAt,
        runningSince: Date.now(),
        elapsedSeconds: isNewSession
          ? 0
          : current.elapsedSeconds,
        remainingSeconds: isNewSession
          ? current.durationSeconds
          : current.remainingSeconds,
      };
    });
  };

  const pauseTimer = () => {
    if (!timer.running || !timer.runningSince) return;

    const elapsed =
      timer.elapsedSeconds +
      (Date.now() - timer.runningSince) / 1000;

    setTimer((current) => ({
      ...current,
      running: false,
      runningSince: null,
      elapsedSeconds: elapsed,
      remainingSeconds: Math.max(
        0,
        current.durationSeconds - elapsed
      ),
    }));
  };

  const resetTimer = () => {
    setTimer((current) => ({
      ...current,
      running: false,
      remainingSeconds: current.durationSeconds,
      startedAt: null,
      runningSince: null,
      elapsedSeconds: 0,
    }));

    setNotice("");
    setError("");
    finishLock.current = false;
  };

  const choosePreset = (
    mode: TimerMode,
    minutes: number
  ) => {
    if (timer.running || saving) return;

    const seconds = minutes * 60;

    setTimer({
      ...emptyTimer,
      mode,
      durationSeconds: seconds,
      remainingSeconds: seconds,
      subjectId: timer.subjectId,
    });

    setNotice("");
    setError("");
    finishLock.current = false;
  };

  const applyCustomTimer = () => {
    const minutes = Number(customMinutes);

    if (
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 180
    ) {
      setError(
        bn
          ? "১ থেকে ১৮০ মিনিটের মধ্যে সময় নির্বাচন করো।"
          : "Choose a duration between 1 and 180 minutes."
      );
      return;
    }

    choosePreset("custom", minutes);
  };

  const changeSubject = (subjectId: string) => {
    if (timer.running || timer.startedAt) return;

    setTimer((current) => ({
      ...current,
      subjectId,
    }));
  };

  const todayMinutes = useMemo(() => {
    const today = getLocalDate(new Date());

    return sessions
      .filter(
        (session) =>
          getLocalDate(session.started_at) === today
      )
      .reduce(
        (sum, session) => sum + session.duration_minutes,
        0
      );
  }, [sessions]);

  const weekMinutes = useMemo(
    () =>
      sessions.reduce(
        (sum, session) => sum + session.duration_minutes,
        0
      ),
    [sessions]
  );

  const sessionCount = sessions.length;

  const progress =
    timer.durationSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((timer.durationSeconds - timer.remainingSeconds) /
              timer.durationSeconds) *
              100
          )
        )
      : 0;

  const selectedSubject = subjects.find(
    (subject) => subject.id === timer.subjectId
  );

  const modeLabel =
    timer.mode === "pomodoro"
      ? bn ? "পোমোডোরো সেশন" : "Pomodoro session"
      : timer.mode === "short"
        ? bn ? "ছোট বিরতি" : "Short break"
        : timer.mode === "long"
          ? bn ? "বড় বিরতি" : "Long break"
          : bn ? "নিজস্ব সেশন" : "Custom session";

  return (
    <section className="focus-page">
      <div className="focus-heading">
        <div>
          <p className="focus-eyebrow">
            {bn ? "তোমার ব্যক্তিগত পড়াশোনার জায়গা" : "YOUR PERSONAL STUDY SPACE"}
          </p>

          <h1>
            Focus Room<span>.</span>
          </h1>

          <p className="focus-subtitle">
            {bn
              ? "একবারে একটি কাজে মনোযোগ দাও। প্রতিটি মিনিট কাজে লাগাও।"
              : "One task at a time. Make every minute count."}
          </p>
        </div>

        <div className="focus-heading-icon">
          <Target size={28} strokeWidth={1.5} />
        </div>
      </div>

      {error && (
        <div className="focus-message focus-error">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            {bn ? "বন্ধ করো" : "Dismiss"}
          </button>
        </div>
      )}

      {notice && (
        <div className="focus-message focus-success">
          <Check size={16} />
          <span>{notice}</span>
          <button onClick={() => setNotice("")}>
            {bn ? "বন্ধ করো" : "Dismiss"}
          </button>
        </div>
      )}

      <div className="focus-stats">
        <article className="focus-stat">
          <div className="focus-stat-icon">
            <Clock3 size={18} />
          </div>

          <span>{bn ? "আজকের পড়াশোনা" : "Today's focus"}</span>

          <strong>
            {loading ? "—" : formatDuration(todayMinutes, language)}
          </strong>

          <small>
            {bn ? "সংরক্ষিত পড়াশোনার সময়" : "Recorded study time"}
          </small>
        </article>

        <article className="focus-stat">
          <div className="focus-stat-icon">
            <TrendingUp size={18} />
          </div>

          <span>{bn ? "গত ৭ দিন" : "Last 7 days"}</span>

          <strong>
            {loading ? "—" : formatDuration(weekMinutes, language)}
          </strong>

          <small>
            {bn ? "সাপ্তাহিক পড়াশোনার সময়" : "Your weekly study time"}
          </small>
        </article>

        <article className="focus-stat">
          <div className="focus-stat-icon">
            <Zap size={18} />
          </div>

          <span>
            {bn ? "এই সপ্তাহের সেশন" : "Sessions this week"}
          </span>

          <strong>{loading ? "—" : sessionCount}</strong>

          <small>
            {bn ? "সম্পন্ন ফোকাস সেশন" : "Completed focus sessions"}
          </small>
        </article>
      </div>

      <div className="focus-workspace">
        <div className="focus-timer-panel">
          <div className="focus-panel-top">
            <div>
              <p className="focus-eyebrow">
                {bn ? "মনোযোগ ধরে রাখো" : "STAY IN THE ZONE"}
              </p>

              <h2>{bn ? "ফোকাস টাইমার" : "Focus timer"}</h2>
            </div>

            <div className="focus-live-indicator">
              <span className={timer.running ? "is-running" : ""} />
              {timer.running
                ? bn ? "চলছে" : "SESSION ACTIVE"
                : bn ? "প্রস্তুত" : "READY"}
            </div>
          </div>

          <div className="focus-mode-tabs">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                className={
                  timer.mode === preset.id ? "active" : ""
                }
                onClick={() =>
                  choosePreset(preset.id, preset.minutes)
                }
                disabled={timer.running || saving}
              >
                {bn ? preset.bn : preset.label}
              </button>
            ))}

            <button
              className={
                timer.mode === "custom" ? "active" : ""
              }
              onClick={() =>
                choosePreset(
                  "custom",
                  Number(customMinutes) || 45
                )
              }
              disabled={timer.running || saving}
            >
              {bn ? "নিজস্ব" : "Custom"}
            </button>
          </div>

          <div className="focus-clock-wrap">
            <svg
              className="focus-clock-ring"
              viewBox="0 0 280 280"
              aria-hidden="true"
            >
              <circle
                className="focus-ring-track"
                cx="140"
                cy="140"
                r="124"
              />

              <circle
                className="focus-ring-progress"
                cx="140"
                cy="140"
                r="124"
                strokeDasharray={`${2 * Math.PI * 124}`}
                strokeDashoffset={`${
                  2 * Math.PI * 124 * (1 - progress / 100)
                }`}
              />
            </svg>

            <div className="focus-clock-content">
              <span className="focus-clock-label">
                {timer.running
                  ? bn ? "মনোযোগ ধরে রাখো" : "STAY FOCUSED"
                  : timer.remainingSeconds === 0
                    ? bn ? "সম্পন্ন হয়েছে" : "COMPLETED"
                    : isBreak
                      ? bn ? "একটু বিশ্রাম নাও" : "TAKE A BREAK"
                      : bn ? "শুরু করার জন্য প্রস্তুত?" : "READY WHEN YOU ARE"}
              </span>

              <strong>{formatTime(timer.remainingSeconds)}</strong>

              <span className="focus-clock-mode">
                {modeLabel}
              </span>
            </div>
          </div>

          <div className="focus-timer-controls">
            {timer.running ? (
              <button
                className="focus-primary-button"
                onClick={pauseTimer}
              >
                <Pause size={18} fill="currentColor" />
                {bn ? "বিরতি" : "Pause"}
              </button>
            ) : (
              <button
                className="focus-primary-button"
                onClick={startTimer}
                disabled={saving}
              >
                <Play size={18} fill="currentColor" />

                {timer.startedAt && timer.remainingSeconds > 0
                  ? bn ? "আবার শুরু" : "Resume"
                  : bn ? "ফোকাস শুরু করো" : "Start focus"}
              </button>
            )}

            <button
              className="focus-reset-button"
              onClick={resetTimer}
              disabled={saving}
              title={bn ? "টাইমার রিসেট" : "Reset timer"}
              aria-label={bn ? "টাইমার রিসেট" : "Reset timer"}
            >
              <RotateCcw size={17} />
            </button>
          </div>

          {saving && (
            <p className="focus-saving">
              {bn
                ? "তোমার সম্পন্ন সেশন সংরক্ষণ হচ্ছে..."
                : "Saving your completed session..."}
            </p>
          )}

          <div className="focus-timer-footer">
            <span>
              <AlarmClock size={14} />
              {formatDuration(
                Math.round(timer.durationSeconds / 60),
                language
              )}{" "}
              {bn ? "সময়" : "duration"}
            </span>

            <span>
              <Check size={14} />
              {bn ? "স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে" : "Auto-save on completion"}
            </span>
          </div>
        </div>

        <aside className="focus-side-panel">
          <div className="focus-side-card">
            <div className="focus-side-heading">
              <div className="focus-side-icon">
                <BookOpen size={18} />
              </div>

              <div>
                <h3>{bn ? "পড়ার বিষয়" : "Study subject"}</h3>
                <p>
                  {bn
                    ? "কোন বিষয় পড়ছো তা নির্বাচন করো"
                    : "Choose what you're working on"}
                </p>
              </div>
            </div>

            <select
              className="focus-subject-select"
              value={timer.subjectId}
              onChange={(event) =>
                changeSubject(event.target.value)
              }
              disabled={timer.running || Boolean(timer.startedAt)}
            >
              <option value="">
                {bn ? "কোনো বিষয় নির্বাচন করা হয়নি" : "No subject selected"}
              </option>

              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>

            {selectedSubject && (
              <p className="focus-selected-subject">
                <Check size={14} />
                {selectedSubject.name}{" "}
                {bn ? "নির্বাচন করা হয়েছে" : "selected"}
              </p>
            )}

            {timer.startedAt &&
              !timer.running &&
              timer.remainingSeconds > 0 && (
                <p className="focus-hint">
                  {bn
                    ? "বিষয় পরিবর্তন করতে টাইমার রিসেট করো।"
                    : "Reset the timer to change your subject."}
                </p>
              )}
          </div>

          <div className="focus-side-card">
            <div className="focus-side-heading">
              <div className="focus-side-icon">
                <Settings2 size={18} />
              </div>

              <div>
                <h3>{bn ? "নিজস্ব সময়" : "Custom duration"}</h3>
                <p>
                  {bn
                    ? "নিজের পছন্দমতো সময় নির্ধারণ করো"
                    : "Set your own focus interval"}
                </p>
              </div>
            </div>

            <div className="focus-custom-control">
              <input
                type="number"
                min="1"
                max="180"
                value={customMinutes}
                onChange={(event) =>
                  setCustomMinutes(event.target.value)
                }
                disabled={timer.running || saving}
                aria-label={
                  bn
                    ? "নিজস্ব টাইমারের সময় মিনিটে"
                    : "Custom timer duration in minutes"
                }
              />

              <span>{bn ? "মিনিট" : "minutes"}</span>

              <button
                onClick={applyCustomTimer}
                disabled={timer.running || saving}
              >
                {bn ? "প্রয়োগ" : "Apply"}
              </button>
            </div>

            <p className="focus-hint">
              {bn
                ? "১ থেকে ১৮০ মিনিটের মধ্যে সময় নির্বাচন করো।"
                : "Choose between 1 and 180 minutes."}
            </p>
          </div>

          <div className="focus-tip-card">
            <div className="focus-tip-icon">
              <Zap size={19} />
            </div>

            <p className="focus-eyebrow">
              {bn ? "ছোট্ট একটি পরামর্শ" : "A SMALL REMINDER"}
            </p>

            <h3>
              {bn ? "নিখুঁত হওয়ার চেয়ে এগিয়ে যাওয়াই জরুরি।" : "Progress over perfection."}
            </h3>

            <p>
              {bn
                ? "বিরক্তিকর বিষয়গুলো দূরে রাখো, একটি বিষয় বেছে নাও এবং পুরো মনোযোগ দিয়ে পড়ো।"
                : "Put away distractions, choose one subject, and give it your full attention."}
            </p>
          </div>
        </aside>
      </div>

      <div className="focus-history-panel">
        <div className="focus-history-heading">
          <div>
            <p className="focus-eyebrow">
              {bn ? "তোমার সাম্প্রতিক কার্যক্রম" : "YOUR RECENT ACTIVITY"}
            </p>

            <h2>{bn ? "পড়াশোনার ইতিহাস" : "Session history"}</h2>

            <p>
              {bn
                ? "গত ৭ দিনের সংরক্ষিত পড়াশোনার সেশন।"
                : "Your recorded study sessions from the last 7 days."}
            </p>
          </div>

          <div className="focus-history-icon">
            <History size={21} />
          </div>
        </div>

        {loading ? (
          <div className="focus-history-empty">
            {bn ? "তোমার সেশনগুলো লোড হচ্ছে..." : "Loading your sessions..."}
          </div>
        ) : sessions.length === 0 ? (
          <div className="focus-history-empty">
            <div className="focus-history-empty-icon">
              <Timer size={25} />
            </div>

            <strong>
              {bn ? "এখনো কোনো সেশন সংরক্ষিত হয়নি" : "No sessions recorded yet"}
            </strong>

            <span>
              {bn
                ? "প্রথম ফোকাস সেশন সম্পন্ন করলে এখানে দেখতে পাবে।"
                : "Complete your first focus session to see it here."}
            </span>
          </div>
        ) : (
          <div className="focus-history-list">
            {sessions.slice(0, 10).map((session) => {
              const subject = subjects.find(
                (item) => item.id === session.subject_id
              );

              return (
                <div
                  className="focus-history-row"
                  key={session.id}
                >
                  <div className="focus-history-row-icon">
                    <BookOpen size={17} />
                  </div>

                  <div className="focus-history-details">
                    <strong>
                      {subject?.name ||
                        (bn ? "স্বতন্ত্র পড়াশোনা" : "Independent study")}
                    </strong>

                    <span>
                      {formatSessionDate(session.started_at, language)}
                      {" · "}
                      {new Date(
                        session.started_at
                      ).toLocaleTimeString(
                        bn ? "bn-BD" : "en",
                        {
                          hour: "numeric",
                          minute: "2-digit",
                        }
                      )}
                    </span>
                  </div>

                  <div className="focus-history-duration">
                    {formatDuration(session.duration_minutes, language)}
                  </div>

                  <div className="focus-history-status">
                    <Check size={13} />
                    {bn ? "সংরক্ষিত" : "Saved"}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
