import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Circle,
  Clock3,
  LoaderCircle,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useLanguage } from "../../app/language/LanguageContext";
import "./ExamPage.css";

type Subject = {
  id: string;
  name: string;
};

type Chapter = {
  id: string;
  subject_id: string;
  name: string;
};

type Question = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

type ParsedExam = {
  subjectName: string;
  chapterName: string;
  questions: Question[];
};

type Phase = "setup" | "loading" | "test" | "result";

export default function ExamPage() {
  const { language } = useLanguage();
  const bn = language === "bn";

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<Phase>("setup");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remaining, setRemaining] = useState(600);

  const [testSubjectName, setTestSubjectName] = useState("");
  const [testChapterName, setTestChapterName] = useState("");

  const selectedSubject = subjects.find((item) => item.id === subjectId);
  const selectedChapter = chapters.find((item) => item.id === chapterId);

  const availableChapters = useMemo(
    () => chapters.filter((chapter) => chapter.subject_id === subjectId),
    [chapters, subjectId]
  );

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoadingData(true);
      setError("");

      try {
        const { data: userData, error: userError } =
          await supabase.auth.getUser();

        if (userError || !userData.user) {
          throw new Error(
            bn
              ? "সেশন পাওয়া যায়নি। আবার সাইন ইন করো।"
              : "Session not found. Please sign in again."
          );
        }

        const userId = userData.user.id;

        const [subjectResult, chapterResult] = await Promise.all([
          supabase
            .from("subjects")
            .select("id, name")
            .eq("user_id", userId)
            .order("created_at", { ascending: true }),

          supabase
            .from("chapters")
            .select("id, subject_id, name")
            .eq("user_id", userId)
            .order("created_at", { ascending: true }),
        ]);

        if (subjectResult.error) throw subjectResult.error;
        if (chapterResult.error) throw chapterResult.error;

        if (!active) return;

        setSubjects(subjectResult.data ?? []);
        setChapters(chapterResult.data ?? []);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : bn
                ? "তথ্য লোড করা যায়নি।"
                : "Could not load your data."
          );
        }
      } finally {
        if (active) setLoadingData(false);
      }
    }

    void loadData();

    return () => {
      active = false;
    };
  }, [bn]);

  useEffect(() => {
    if (phase !== "test") return;

    const timer = window.setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          setPhase("result");
          return 0;
        }

        return value - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase]);

  function formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }

  function parseQuestions(raw: string): ParsedExam {
    const cleaned = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const start = cleaned.search(/[\[{]/);
    const end = Math.max(
      cleaned.lastIndexOf("]"),
      cleaned.lastIndexOf("}")
    );

    if (start === -1 || end < start) {
      throw new Error(
        bn
          ? "AI সঠিক প্রশ্নের ফরম্যাট দিতে পারেনি। আবার চেষ্টা করো।"
          : "AI did not return valid question data. Please try again."
      );
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      throw new Error(
        bn
          ? "AI-এর প্রশ্নের তথ্য সঠিক JSON ফরম্যাটে আসেনি। আবার চেষ্টা করো।"
          : "AI returned incorrectly formatted question data. Please try again."
      );
    }

    let rawQuestions: unknown;
    let subjectName = selectedSubject?.name ?? "";
    let chapterName = selectedChapter?.name ?? "";

    if (Array.isArray(parsed)) {
      rawQuestions = parsed;
    } else if (parsed && typeof parsed === "object") {
      const exam = parsed as Record<string, unknown>;

      rawQuestions = exam.questions;

      if (typeof exam.subjectName === "string" && exam.subjectName.trim()) {
        subjectName = exam.subjectName.trim();
      }

      if (typeof exam.chapterName === "string" && exam.chapterName.trim()) {
        chapterName = exam.chapterName.trim();
      }
    }

    if (!Array.isArray(rawQuestions) || rawQuestions.length < 5) {
      throw new Error(
        bn
          ? "পর্যাপ্ত প্রশ্ন তৈরি হয়নি। আবার চেষ্টা করো।"
          : "Not enough questions were generated."
      );
    }

    const valid: Question[] = rawQuestions.filter(
      (item: unknown): item is Question => {
        if (!item || typeof item !== "object") return false;

        const question = item as Record<string, unknown>;

        return (
          typeof question.question === "string" &&
          question.question.trim().length > 0 &&
          Array.isArray(question.options) &&
          question.options.length === 4 &&
          question.options.every(
            (option: unknown) =>
              typeof option === "string" && option.trim().length > 0
          ) &&
          Number.isInteger(question.answerIndex) &&
          (question.answerIndex as number) >= 0 &&
          (question.answerIndex as number) <= 3 &&
          typeof question.explanation === "string"
        );
      }
    );

    if (valid.length < 5) {
      throw new Error(
        bn
          ? "AI তৈরি করা প্রশ্নগুলো যাচাই করা যায়নি। আবার চেষ্টা করো।"
          : "The generated questions could not be validated. Please try again."
      );
    }

    return {
      subjectName,
      chapterName,
      questions: valid.slice(0, 10),
    };
  }

  async function startTest() {
    if (!selectedSubject || !selectedChapter || phase === "loading") return;

    setError("");
    setPhase("loading");

    const prompt = `
Create exactly 10 educational multiple-choice questions for a Bangladesh NCTB Class 9-10 student.

Subject: ${selectedSubject.name}
Chapter: ${selectedChapter.name}
Language: ${bn ? "Bengali" : "English"}

STRICT LANGUAGE REQUIREMENTS:
${
  bn
    ? `- Write the subject name and chapter name in natural Bengali.
- Translate the provided English subject and chapter names into Bengali.
- Every question MUST be written in Bengali.
- All four options MUST be written in Bengali.
- Every explanation MUST be written in Bengali.
- Do not write English sentences or English questions.
- Keep only necessary scientific terms, formulas, symbols and standard abbreviations in their usual form.`
    : `- Write the subject name and chapter name in English.
- Every question, all four options and every explanation MUST be in English.
- Do not mix Bengali into the questions.`
}

Other requirements:
- Questions must be based on the selected chapter only.
- Use accurate textbook-level concepts.
- Each question must have exactly 4 options.
- Exactly one correct answer per question.
- answerIndex must be a zero-based integer (0, 1, 2, or 3).
- Include a short, accurate explanation.
- Avoid duplicate questions.
- Do not invent facts or ambiguous questions.
- Return ONLY a valid JSON object. No markdown or extra text.

Required format:
{
  "subjectName": "Translated subject name",
  "chapterName": "Translated chapter name",
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answerIndex": 0,
      "explanation": "Short explanation"
    }
  ]
}
`;

    try {
      const { data, error: invokeError } =
        await supabase.functions.invoke("study-buddy-ai", {
          body: {
            message: prompt,
            history: [],
          },
        });

      if (invokeError) {
        let message = invokeError.message;

        if (invokeError.context instanceof Response) {
          try {
            const details = await invokeError.context.clone().json();
            message = details.message || message;
          } catch {
            // Keep the original error message.
          }
        }

        throw new Error(message);
      }

      if (!data?.success || typeof data.message !== "string") {
        throw new Error(
          data?.message ||
            (bn
              ? "AI থেকে প্রশ্ন পাওয়া যায়নি।"
              : "Could not get questions from AI.")
        );
      }

      const generated = parseQuestions(data.message);

      setQuestions(generated.questions);
      setTestSubjectName(generated.subjectName);
      setTestChapterName(generated.chapterName);
      setAnswers({});
      setCurrentIndex(0);
      setRemaining(generated.questions.length * 60);
      setPhase("test");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : bn
            ? "প্রশ্ন তৈরি করা যায়নি।"
            : "Could not generate questions."
      );

      setPhase("setup");
    }
  }

  function finishTest() {
    setPhase("result");
  }

  function resetTest() {
    setQuestions([]);
    setAnswers({});
    setCurrentIndex(0);
    setRemaining(600);
    setTestSubjectName("");
    setTestChapterName("");
    setError("");
    setPhase("setup");
  }

  const score = questions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.answerIndex ? 1 : 0),
    0
  );

  const percentage = questions.length
    ? Math.round((score / questions.length) * 100)
    : 0;

  const answeredCount = Object.keys(answers).length;

  return (
    <section className="exam-page">
      <div className="exam-heading">
        <div>
          <p className="exam-eyebrow">STUDY BUDDY · EXAM CENTRE</p>
          <h1>
            {bn ? "পরীক্ষা কেন্দ্র" : "Exam Centre"}
            <span>.</span>
          </h1>
          <p className="exam-subtitle">
            {bn
              ? "নিজের প্রস্তুতি যাচাই করো, AI দিয়ে অনুশীলন করো।"
              : "Test your preparation and practise with AI-generated questions."}
          </p>
        </div>

        <div className="exam-heading-icon">
          <BookOpen size={27} />
        </div>
      </div>

      {error && (
        <div className="exam-error" role="alert">
          {error}
        </div>
      )}

      {loadingData ? (
        <div className="exam-loading">
          <LoaderCircle className="exam-spin" size={25} />
          {bn ? "তোমার বিষয়গুলো লোড হচ্ছে..." : "Loading your subjects..."}
        </div>
      ) : phase === "setup" || phase === "loading" ? (
        <>
          <div className="exam-welcome-card">
            <div className="exam-welcome-icon">
              <Bot size={27} />
            </div>

            <div>
              <span className="exam-card-eyebrow">AI POWERED PRACTICE</span>
              <h2>{bn ? "তোমার পরবর্তী Mock Test" : "Your next Mock Test"}</h2>
              <p>
                {bn
                  ? "একটি বিষয় ও অধ্যায় নির্বাচন করো। AI তোমার জন্য প্রশ্ন তৈরি করবে।"
                  : "Choose a subject and chapter. AI will generate a practice test for you."}
              </p>
            </div>
          </div>

          <div className="exam-setup-card">
            <div className="exam-section-title">
              <div>
                <span className="exam-card-eyebrow">
                  {bn ? "পরীক্ষা তৈরি করো" : "CONFIGURE YOUR TEST"}
                </span>
                <h2>
                  {bn ? "বিষয় ও অধ্যায় নির্বাচন" : "Select Subject & Chapter"}
                </h2>
              </div>

              <span className="exam-step-number">01</span>
            </div>

            {subjects.length === 0 ? (
              <div className="exam-empty">
                <BookOpen size={28} />
                <h3>
                  {bn
                    ? "তোমার Subject Library খালি"
                    : "Your Subject Library is empty"}
                </h3>
                <p>
                  {bn
                    ? "প্রথমে My Subjects থেকে বিষয় ও অধ্যায় যোগ করো।"
                    : "Add subjects and chapters from My Subjects first."}
                </p>
                <a href="/subjects">
                  {bn ? "My Subjects খুলুন" : "Open My Subjects"}
                </a>
              </div>
            ) : (
              <div className="exam-fields">
                <label>
                  <span>{bn ? "বিষয় নির্বাচন" : "Choose Subject"}</span>

                  <select
                    value={subjectId}
                    onChange={(event) => {
                      setSubjectId(event.target.value);
                      setChapterId("");
                    }}
                  >
                    <option value="">
                      {bn ? "একটি বিষয় বেছে নাও" : "Select a subject"}
                    </option>

                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>{bn ? "অধ্যায় নির্বাচন" : "Choose Chapter"}</span>

                  <select
                    value={chapterId}
                    onChange={(event) => setChapterId(event.target.value)}
                    disabled={!subjectId || availableChapters.length === 0}
                  >
                    <option value="">
                      {!subjectId
                        ? bn
                          ? "আগে বিষয় নির্বাচন করো"
                          : "Select a subject first"
                        : bn
                          ? "একটি অধ্যায় বেছে নাও"
                          : "Select a chapter"}
                    </option>

                    {availableChapters.map((chapter) => (
                      <option key={chapter.id} value={chapter.id}>
                        {chapter.name}
                      </option>
                    ))}
                  </select>

                  {subjectId && availableChapters.length === 0 && (
                    <small className="exam-field-hint">
                      {bn
                        ? "এই বিষয়ে এখনো কোনো অধ্যায় যোগ করা হয়নি।"
                        : "No chapters added to this subject yet."}
                    </small>
                  )}
                </label>
              </div>
            )}

            <div className="exam-test-info">
              <div>
                <BookOpen size={17} />
                <span>{bn ? "১০টি MCQ প্রশ্ন" : "10 MCQ Questions"}</span>
              </div>

              <div>
                <Clock3 size={17} />
                <span>{bn ? "প্রতি প্রশ্নে ১ মিনিট" : "1 minute per question"}</span>
              </div>

              <div>
                <Trophy size={17} />
                <span>{bn ? "১০ নম্বর" : "10 Marks"}</span>
              </div>
            </div>

            <button
              className="exam-primary-button"
              type="button"
              onClick={() => void startTest()}
              disabled={!chapterId || phase === "loading"}
            >
              {phase === "loading" ? (
                <>
                  <LoaderCircle className="exam-spin" size={18} />
                  {bn ? "AI প্রশ্ন তৈরি করছে..." : "AI is generating questions..."}
                </>
              ) : (
                <>
                  <Bot size={18} />
                  {bn ? "AI দিয়ে Mock Test তৈরি করো" : "Generate AI Mock Test"}
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
        </>
      ) : phase === "test" && currentQuestion ? (
        <div className="exam-test-card">
          <div className="exam-test-top">
            <div>
              <span className="exam-card-eyebrow">{testSubjectName}</span>
              <h2>{testChapterName}</h2>
            </div>

            <div
              className={`exam-timer ${
                remaining <= 60 ? "exam-timer-warning" : ""
              }`}
            >
              <Clock3 size={17} />
              {formatTime(remaining)}
            </div>
          </div>

          <div className="exam-test-progress">
            <div>
              <span>
                {bn ? "প্রশ্ন" : "Question"} {currentIndex + 1} / {questions.length}
              </span>
              <span>
                {answeredCount} {bn ? "উত্তর দেওয়া হয়েছে" : "answered"}
              </span>
            </div>

            <div className="exam-progress-track">
              <div
                style={{
                  width: `${((currentIndex + 1) / questions.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="exam-question">
            <span className="exam-question-number">
              Q{String(currentIndex + 1).padStart(2, "0")}
            </span>
            <h3>{currentQuestion.question}</h3>
          </div>

          <div className="exam-options">
            {currentQuestion.options.map((option, index) => (
              <button
                type="button"
                key={index}
                className={`exam-option ${
                  answers[currentIndex] === index ? "selected" : ""
                }`}
                onClick={() =>
                  setAnswers((current) => ({
                    ...current,
                    [currentIndex]: index,
                  }))
                }
              >
                <span className="exam-option-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option}</span>
                {answers[currentIndex] === index && <CheckCircle2 size={19} />}
              </button>
            ))}
          </div>

          <div className="exam-question-nav">
            <button
              type="button"
              className="exam-secondary-button"
              onClick={() =>
                setCurrentIndex((value) => Math.max(0, value - 1))
              }
              disabled={currentIndex === 0}
            >
              <ArrowLeft size={17} />
              {bn ? "আগের প্রশ্ন" : "Previous"}
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                className="exam-primary-button exam-next-button"
                onClick={() =>
                  setCurrentIndex((value) =>
                    Math.min(questions.length - 1, value + 1)
                  )
                }
              >
                {bn ? "পরের প্রশ্ন" : "Next Question"}
                <ArrowRight size={17} />
              </button>
            ) : (
              <button
                type="button"
                className="exam-primary-button exam-next-button"
                onClick={finishTest}
              >
                {bn ? "পরীক্ষা জমা দাও" : "Submit Test"}
                <CheckCircle2 size={17} />
              </button>
            )}
          </div>

          <div className="exam-question-dots">
            {questions.map((_, index) => (
              <button
                type="button"
                key={index}
                className={`${
                  currentIndex === index ? "active" : ""
                } ${answers[index] !== undefined ? "answered" : ""}`}
                onClick={() => setCurrentIndex(index)}
                aria-label={`${bn ? "প্রশ্ন" : "Question"} ${index + 1}`}
              >
                {answers[index] !== undefined ? (
                  <CheckCircle2 size={13} />
                ) : (
                  <Circle size={13} />
                )}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="exam-result-card">
          <div className="exam-result-icon">
            <Trophy size={30} />
          </div>

          <span className="exam-card-eyebrow">
            {bn ? "পরীক্ষা সম্পন্ন" : "TEST COMPLETED"}
          </span>

          <h2>{bn ? "তোমার ফলাফল" : "Your Result"}</h2>

          <div className="exam-test-top">
            <div>
              <span className="exam-card-eyebrow">{testSubjectName}</span>
              <h3>{testChapterName}</h3>
            </div>
          </div>

          <div className="exam-score">
            <strong>
              {score}
              <small>/{questions.length}</small>
            </strong>
            <span>{percentage}%</span>
          </div>

          <p className="exam-result-message">
            {bn
              ? percentage >= 80
                ? "দারুণ! তোমার প্রস্তুতি বেশ ভালো।"
                : percentage >= 50
                  ? "ভালো চেষ্টা। আরও কিছু অনুশীলন করো।"
                  : "আরও অনুশীলন করলে উন্নতি হবে।"
              : percentage >= 80
                ? "Excellent work! Your preparation looks strong."
                : percentage >= 50
                  ? "Good effort. Keep practising."
                  : "Keep practising to improve your result."}
          </p>

          <div className="exam-result-stats">
            <div>
              <CheckCircle2 size={19} />
              <strong>{score}</strong>
              <span>{bn ? "সঠিক" : "Correct"}</span>
            </div>

            <div>
              <XCircle size={19} />
              <strong>{questions.length - score}</strong>
              <span>{bn ? "ভুল / বাদ" : "Wrong / skipped"}</span>
            </div>

            <div>
              <Clock3 size={19} />
              <strong>{answeredCount}</strong>
              <span>{bn ? "উত্তর দিয়েছ" : "Attempted"}</span>
            </div>
          </div>

          <div className="exam-review">
            <h3>{bn ? "উত্তর পর্যালোচনা" : "Answer Review"}</h3>

            {questions.map((question, index) => {
              const correct = answers[index] === question.answerIndex;

              return (
                <article className="exam-review-item" key={index}>
                  <div className="exam-review-question">
                    {correct ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <XCircle size={18} />
                    )}

                    <strong>
                      {index + 1}. {question.question}
                    </strong>
                  </div>

                  <p>
                    {bn ? "তোমার উত্তর: " : "Your answer: "}
                    {answers[index] === undefined
                      ? bn
                        ? "উত্তর দেওয়া হয়নি"
                        : "Not answered"
                      : question.options[answers[index]]}
                  </p>

                  <p className="exam-correct-answer">
                    {bn ? "সঠিক উত্তর: " : "Correct answer: "}
                    {question.options[question.answerIndex]}
                  </p>

                  <div className="exam-explanation">
                    <strong>{bn ? "ব্যাখ্যা" : "Explanation"}</strong>
                    <p>{question.explanation}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            className="exam-primary-button"
            type="button"
            onClick={resetTest}
          >
            <RotateCcw size={17} />
            {bn ? "নতুন Mock Test" : "New Mock Test"}
          </button>
        </div>
      )}
    </section>
  );
}
