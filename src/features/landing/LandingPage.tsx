
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardCheck,
  GraduationCap,
  Timer,
  NotebookPen,
  Check,
  Sparkles,
  Languages,
} from "lucide-react";
import { useLanguage } from "../../app/language/LanguageContext";
import SiteFooter from "../../components/shared/SiteFooter";
import "./LandingPage.css";

export default function LandingPage() {
  const { language, toggleLanguage } = useLanguage();
  const bn = language === "bn";

  const features = [
    {
      icon: BookOpen,
      title: bn ? "বিষয় ব্যবস্থাপনা" : "Subject Management",
      text: bn
        ? "বিষয়, অধ্যায় এবং পড়াশোনার অগ্রগতি সুন্দরভাবে সাজিয়ে রাখো।"
        : "Organize subjects, chapters and your learning progress.",
    },
    {
      icon: CalendarDays,
      title: bn ? "স্মার্ট স্টাডি প্ল্যানার" : "Smart Study Planner",
      text: bn
        ? "তৈরি করো প্রতিদিন ও প্রতি সপ্তাহের পড়াশোনার পরিকল্পনা।"
        : "Build a clear daily and weekly study routine.",
    },
    {
      icon: Timer,
      title: "Focus Room",
      text: bn
        ? "নির্দিষ্ট সময়ের সেশনে মনোযোগ ধরে রেখে পড়াশোনা করো।"
        : "Stay focused with structured study sessions.",
    },
    {
      icon: ClipboardCheck,
      title: bn ? "পরীক্ষা কেন্দ্র" : "Exam Center",
      text: bn
        ? "পরীক্ষার সময়সূচি এবং প্রস্তুতি গুছিয়ে রাখো।"
        : "Manage exam schedules and preparation.",
    },
    {
      icon: ChartNoAxesCombined,
      title: bn ? "অগ্রগতি পর্যবেক্ষণ" : "Progress Tracking",
      text: bn
        ? "নিজের পড়াশোনার অগ্রগতি ও অভ্যাস বুঝতে পারো।"
        : "Understand your progress and study habits.",
    },
    {
      icon: NotebookPen,
      title: bn ? "ব্যক্তিগত নোট" : "Personal Notes",
      text: bn
        ? "গুরুত্বপূর্ণ পড়াশোনার নোট এক জায়গায় সাজিয়ে রাখো।"
        : "Keep your important learning notes organized.",
    },
  ];

  return (
    <main className="landing">
      <header className="landing-nav">
        <Link to="/" className="landing-brand">
          <span className="landing-brand-icon">
            <GraduationCap size={23} />
          </span>
          <span>Study Buddy</span>
        </Link>

        <nav>
          <button
            type="button"
            className="landing-language-toggle"
            onClick={toggleLanguage}
            aria-label={bn ? "Switch to English" : "বাংলায় পরিবর্তন করো"}
          >
            <Languages size={16} />
            {bn ? "English" : "বাংলা"}
          </button>

          <a href="#features">
            {bn ? "ফিচার" : "Features"}
          </a>

          <a href="#how-it-works">
            {bn ? "যেভাবে কাজ করে" : "How it works"}
          </a>

          <Link className="landing-login" to="/auth">
            {bn ? "লগইন" : "Sign in"}
          </Link>

          <Link className="landing-nav-cta" to="/auth">
            {bn ? "শুরু করো" : "Get started"}
            <ArrowRight size={16} />
          </Link>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-content">
          <div className="landing-pill">
            <span />
            {bn
              ? "তোমার ব্যক্তিগত পড়াশোনার জায়গা"
              : "YOUR PERSONAL LEARNING SPACE"}
          </div>

          <h1>
            {bn ? (
              <>
                পড়াশোনার সময়কে
                <br />
                <span>কাজে লাগাও।</span>
              </>
            ) : (
              <>
                Make your study
                <br />
                time <span>count.</span>
              </>
            )}
          </h1>

          <p className="landing-hero-description">
            {bn
              ? "বিষয়, পড়াশোনার পরিকল্পনা, ফোকাস সেশন এবং একাডেমিক অগ্রগতি—সবকিছু এক জায়গায়। প্রতিদিন একটু একটু করে ভালো পড়াশোনার অভ্যাস গড়ে তোলো।"
              : "One organized space for your subjects, study plans, focus sessions and academic progress. Build better learning habits, one day at a time."}
          </p>

          <div className="landing-hero-actions">
            <Link to="/auth" className="landing-primary">
              {bn ? "পড়াশোনা শুরু করো" : "Start learning"}
              <ArrowRight size={18} />
            </Link>

            <a href="#features" className="landing-secondary">
              {bn ? "ফিচারগুলো দেখো" : "Explore features"}
            </a>
          </div>

          <div className="landing-trust">
            <span>
              <Check size={15} />
              {bn ? "ব্যক্তিগত ওয়ার্কস্পেস" : "Personal workspace"}
            </span>

            <span>
              <Check size={15} />
              {bn ? "গোছানো পড়াশোনা" : "Organized learning"}
            </span>

            <span>
              <Check size={15} />
              {bn ? "নিজের গতিতে শেখা" : "Your own pace"}
            </span>
          </div>
        </div>

        <div className="landing-preview">
          <div className="preview-top">
            <div>
              <span className="preview-dot" />
              <span className="preview-dot" />
              <span className="preview-dot" />
            </div>

            <span>
              {bn ? "শিক্ষার্থীর ওয়ার্কস্পেস" : "STUDENT WORKSPACE"}
            </span>
          </div>

          <div className="preview-body">
            <div className="preview-greeting">
              <span>
                {bn ? "তোমার পড়াশোনার সারসংক্ষেপ" : "YOUR LEARNING OVERVIEW"}
              </span>

              <h3>
                {bn ? "পড়াশোনার নতুন উপায়।" : "A better way to study."}
              </h3>

              <p>
                {bn
                  ? "তোমার প্রয়োজনীয় সবকিছু, এক জায়গায়।"
                  : "Everything you need, in one place."}
              </p>
            </div>

            <div className="preview-stats">
              <div>
                <BookOpen />
                <span>{bn ? "বিষয়" : "SUBJECTS"}</span>
                <strong>{bn ? "সাজানো" : "Organized"}</strong>
              </div>

              <div>
                <Timer />
                <span>FOCUS</span>
                <strong>
                  {bn ? "মনোযোগ ধরে রাখো" : "Stay on track"}
                </strong>
              </div>

              <div>
                <ChartNoAxesCombined />
                <span>{bn ? "অগ্রগতি" : "PROGRESS"}</span>
                <strong>{bn ? "এগিয়ে চলো" : "Keep growing"}</strong>
              </div>
            </div>

            <div className="preview-task">
              <div>
                <span className="preview-task-icon">
                  <CalendarDays />
                </span>

                <div>
                  <strong>
                    {bn
                      ? "পরবর্তী সেশনের পরিকল্পনা করো"
                      : "Plan your next session"}
                  </strong>

                  <small>
                    {bn
                      ? "গুরুত্বপূর্ণ কাজের জন্য সময় রাখো।"
                      : "Make time for what matters."}
                  </small>
                </div>
              </div>

              <ArrowRight size={18} />
            </div>

            <div className="preview-lines">
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <span>
            {bn ? "সবকিছু এক জায়গায়" : "EVERYTHING IN ONE PLACE"}
          </span>

          <h2>
            {bn ? (
              <>
                তোমার পড়াশোনা, <em>গোছানো।</em>
              </>
            ) : (
              <>
                Your learning, <em>organized.</em>
              </>
            )}
          </h2>

          <p>
            {bn
              ? "পড়াশোনার নিয়ন্ত্রণ নিজের হাতে রাখতে সাহায্য করবে এমন সহজ কিছু টুল।"
              : "Simple tools designed to help you take control of your studies."}
          </p>
        </div>

        <div className="landing-feature-grid">
          {features.map(({ icon: Icon, title, text }) => (
            <article className="landing-feature" key={title}>
              <div className="landing-feature-icon">
                <Icon size={22} />
              </div>

              <h3>{title}</h3>
              <p>{text}</p>

              <ArrowRight
                className="landing-feature-arrow"
                size={17}
              />
            </article>
          ))}
        </div>
      </section>

      <section className="landing-how" id="how-it-works">
        <div className="landing-section-heading">
          <span>
            {bn ? "এগিয়ে যাওয়ার সহজ পথ" : "A CLEARER WAY FORWARD"}
          </span>

          <h2>
            {bn ? (
              <>
                ছোট করে শুরু করো। <em>নিয়মিত চালিয়ে যাও।</em>
              </>
            ) : (
              <>
                Start small. <em>Stay consistent.</em>
              </>
            )}
          </h2>

          <p>
            {bn
              ? "তোমার পড়াশোনার ওয়ার্কস্পেস এখনই ব্যবহারের জন্য প্রস্তুত।"
              : "Your study workspace is ready when you are."}
          </p>
        </div>

        <div className="landing-steps">
          <div>
            <b>01</b>
            <h3>
              {bn ? "অ্যাকাউন্ট তৈরি করো" : "Create your account"}
            </h3>
            <p>
              {bn
                ? "নিজের ব্যক্তিগত পড়াশোনার জায়গা তৈরি করো।"
                : "Set up your personal learning space."}
            </p>
          </div>

          <div>
            <b>02</b>
            <h3>
              {bn ? "পড়াশোনা সাজিয়ে নাও" : "Organize your studies"}
            </h3>
            <p>
              {bn
                ? "বিষয়, অধ্যায় এবং পড়াশোনার লক্ষ্য যোগ করো।"
                : "Add subjects, chapters and study goals."}
            </p>
          </div>

          <div>
            <b>03</b>
            <h3>
              {bn ? "অগ্রগতি দেখো" : "Track your progress"}
            </h3>
            <p>
              {bn
                ? "নিয়মিত পড়াশোনার অভ্যাস গড়ে তোলো এবং অগ্রগতি দেখো।"
                : "Build consistency and see your progress."}
            </p>
          </div>
        </div>

        <Link
          to="/auth"
          className="landing-primary landing-bottom-cta"
        >
          {bn ? "অ্যাকাউন্ট তৈরি করো" : "Create your account"}
          <ArrowRight size={18} />
        </Link>
      </section>

      <section className="landing-how">
        <div className="landing-section-heading">
          <span>
            <Sparkles
              size={14}
              style={{
                display: "inline",
                verticalAlign: "middle",
              }}
            />{" "}
            {bn ? "ভবিষ্যতের পরিকল্পনা" : "WHAT'S COMING NEXT"}
          </span>

          <h2>
            {bn ? (
              <>
                পড়াশোনায় আরও <em>স্মার্ট সহায়তা।</em>
              </>
            ) : (
              <>
                Smarter support for <em>your learning.</em>
              </>
            )}
          </h2>

          <p>
            {bn
              ? "ভবিষ্যতে AI-ভিত্তিক পড়াশোনার সহায়তা এবং আরও কিছু শেখার টুল যুক্ত করার পরিকল্পনা রয়েছে।"
              : "AI-powered study assistance and additional learning tools are planned for the future."}
          </p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
