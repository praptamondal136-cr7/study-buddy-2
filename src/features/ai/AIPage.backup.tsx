
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot,
  Sparkles,
  Send,
  Brain,
  NotebookPen,
  CalendarCheck,
  GraduationCap,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare,
  Trash2,
  LoaderCircle,
} from "lucide-react";
import { useLanguage } from "../../app/language/LanguageContext";
import { supabase } from "../../lib/supabaseClient";
import "./AIPage.css";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
};

type Chat = {
  id: string;
  title: string;
  messages: ChatMessage[];
};

// Fix escaped Markdown characters returned by the AI.
function normalizeMarkdown(content: string) {
  return content
    .replace(/\\([|*_#`~])/g, "$1")
    .replace(/&#x20;/g, " ")
    .replace(/&nbsp;/g, " ");
}

function AssistantMessage({ content }: { content: string }) {
  return (
    <div className="ai-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="ai-markdown-table-wrap">
              <table>{children}</table>
            </div>
          ),
          pre: ({ children }) => (
            <pre className="ai-markdown-code">{children}</pre>
          ),
        }}
      >
        {normalizeMarkdown(content)}
      </ReactMarkdown>
    </div>
  );
}

export default function AIPage() {
  const { language } = useLanguage();
  const bn = language === "bn";

  const [chats, setChats] = useState<Chat[]>([
    { id: "welcome", title: bn ? "নতুন Chat" : "New chat", messages: [] },
  ]);
  const [activeChatId, setActiveChatId] = useState("welcome");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId);
  const messages = activeChat?.messages ?? [];
  const hasMessages = messages.length > 0;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function createNewChat() {
    if (loading) return;

    const id = `chat-${Date.now()}`;

    setChats((previous) => [
      { id, title: bn ? "নতুন Chat" : "New chat", messages: [] },
      ...previous,
    ]);

    setActiveChatId(id);
    setMessage("");
    setSidebarOpen(false);
  }

  function deleteChat(id: string) {
    if (loading) return;

    const remaining = chats.filter((chat) => chat.id !== id);

    if (remaining.length === 0) {
      const newChat = {
        id: `chat-${Date.now()}`,
        title: bn ? "নতুন Chat" : "New chat",
        messages: [],
      };

      setChats([newChat]);
      setActiveChatId(newChat.id);
      return;
    }

    setChats(remaining);

    if (activeChatId === id) {
      setActiveChatId(remaining[0].id);
    }
  }

  function updateChat(chatId: string, updater: (chat: Chat) => Chat) {
    setChats((previous) =>
      previous.map((chat) =>
        chat.id === chatId ? updater(chat) : chat
      )
    );
  }

  async function sendMessage(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    const prompt = message.trim();

    if (!prompt || loading) return;

    const chatId = activeChatId;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: prompt,
    };

    updateChat(chatId, (chat) => ({
      ...chat,
      title:
        chat.messages.length === 0
          ? prompt.slice(0, 35) + (prompt.length > 35 ? "..." : "")
          : chat.title,
      messages: [...chat.messages, userMessage],
    }));

    setMessage("");
    setLoading(true);

    try {
      const { data, error: invokeError } =
        await supabase.functions.invoke("study-buddy-ai", {
          body: { message: prompt },
        });

      if (invokeError) {
        let errorMessage = invokeError.message;

        try {
          if (invokeError.context instanceof Response) {
            const details = await invokeError.context.clone().json();

            errorMessage =
              details.message || details.error || errorMessage;
          }
        } catch {
          // Keep the original error message.
        }

        throw new Error(errorMessage);
      }

      if (data?.success === false) {
        throw new Error(
          data.message || "The AI provider is not connected yet."
        );
      }

      updateChat(chatId, (chat) => ({
        ...chat,
        messages: [
          ...chat.messages,
          {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            content:
              typeof data?.message === "string"
                ? data.message
                : bn
                  ? "Backend থেকে উত্তর পাওয়া গেছে।"
                  : "A response was received from the backend.",
          },
        ],
      }));
    } catch (error) {
      updateChat(chatId, (chat) => ({
        ...chat,
        messages: [
          ...chat.messages,
          {
            id: `error-${Date.now()}`,
            role: "assistant",
            isError: true,
            content:
              error instanceof Error
                ? error.message
                : bn
                  ? "সংযোগ করা যায়নি। আবার চেষ্টা করো।"
                  : "Could not connect. Please try again.",
          },
        ],
      }));
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (message.trim() && !loading) {
        void sendMessage();
      }
    }
  }

  const suggestions = [
    {
      icon: GraduationCap,
      title: bn ? "বিষয় বুঝিয়ে দাও" : "Explain a topic",
      prompt: bn
        ? "নিউটনের গতির দ্বিতীয় সূত্র সহজ বাংলায় বুঝিয়ে দাও।"
        : "Explain Newton's second law in simple English.",
    },
    {
      icon: Brain,
      title: bn ? "MCQ Quiz তৈরি করো" : "Create an MCQ quiz",
      prompt: bn
        ? "আমার জন্য ৫টি বিজ্ঞান MCQ তৈরি করো।"
        : "Create 5 science MCQ questions for me.",
    },
    {
      icon: NotebookPen,
      title: bn ? "অধ্যায়ের Notes" : "Chapter notes",
      prompt: bn
        ? "একটি অধ্যায়ের গুরুত্বপূর্ণ বিষয়গুলো দিয়ে সহজ নোট তৈরি করো।"
        : "Create simple notes with the important points of a chapter.",
    },
    {
      icon: CalendarCheck,
      title: "Study Plan",
      prompt: bn
        ? "আমার জন্য একটি দৈনিক পড়ার রুটিন তৈরি করো।"
        : "Create a daily study plan for me.",
    },
  ];

  return (
    <section className="ai-chat-page">
      <style>{`
        .ai-markdown {
          font-size: 13px;
          line-height: 1.85;
          overflow-wrap: anywhere;
        }

        .ai-markdown > :first-child {
          margin-top: 0;
        }

        .ai-markdown > :last-child {
          margin-bottom: 0;
        }

        .ai-markdown h1,
        .ai-markdown h2,
        .ai-markdown h3,
        .ai-markdown h4 {
          margin: 20px 0 9px;
          font-weight: 750;
          line-height: 1.4;
        }

        .ai-markdown h1 { font-size: 21px; }
        .ai-markdown h2 { font-size: 18px; }
        .ai-markdown h3 { font-size: 15px; }
        .ai-markdown h4 { font-size: 14px; }

        .ai-markdown p {
          margin: 9px 0;
          line-height: 1.85;
        }

        .ai-markdown ul,
        .ai-markdown ol {
          margin: 10px 0;
          padding-left: 24px;
        }

        .ai-markdown li {
          margin: 5px 0;
          padding-left: 3px;
        }

        .ai-markdown blockquote {
          margin: 12px 0;
          padding: 9px 14px;
          border-left: 3px solid var(--muted);
          background: var(--surface-2);
          border-radius: 0 8px 8px 0;
        }

        .ai-markdown hr {
          border: 0;
          border-top: 1px solid var(--border);
          margin: 18px 0;
        }

        .ai-markdown a {
          color: var(--text);
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .ai-markdown :not(pre) > code {
          padding: 2px 6px;
          border: 1px solid var(--border);
          border-radius: 5px;
          background: var(--surface-2);
          font-size: 12px;
        }

        .ai-markdown-code {
          overflow-x: auto;
          margin: 12px 0;
          padding: 14px;
          border: 1px solid var(--border);
          border-radius: 10px;
          background: var(--bg);
          font-size: 12px;
          line-height: 1.7;
          white-space: pre;
        }

        .ai-markdown-code code {
          font-family: monospace;
        }

        .ai-markdown-table-wrap {
          max-width: 100%;
          overflow-x: auto;
          margin: 13px 0;
          border: 1px solid var(--border);
          border-radius: 9px;
        }

        .ai-markdown table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        .ai-markdown th,
        .ai-markdown td {
          padding: 9px 11px;
          border: 1px solid var(--border);
          text-align: left;
          vertical-align: top;
        }

        .ai-markdown th {
          background: var(--surface-2);
          font-weight: 700;
        }

        .ai-markdown tr:nth-child(even) td {
          background: var(--surface-2);
        }

        .ai-markdown strong {
          font-weight: 750;
        }
      `}</style>

      <aside className={`ai-chat-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="ai-sidebar-top">
          <div className="ai-sidebar-brand">
            <div className="ai-brand-icon">
              <Bot size={21} />
            </div>
            {sidebarOpen && <strong>Study Buddy</strong>}
          </div>

          <button
            type="button"
            className="ai-icon-button ai-sidebar-toggle"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <PanelLeftClose size={19} />
          </button>
        </div>

        <button
          type="button"
          className="ai-new-chat-button"
          onClick={createNewChat}
          disabled={loading}
        >
          <Plus size={18} />
          {sidebarOpen && (
            <span>{bn ? "নতুন Chat" : "New chat"}</span>
          )}
        </button>

        {sidebarOpen && (
          <>
            <p className="ai-history-label">
              {bn ? "সাম্প্রতিক Chat" : "Recent chats"}
            </p>

            <div className="ai-chat-history">
              {chats.map((chat) => (
                <div
                  className={`ai-history-item ${
                    activeChatId === chat.id ? "active" : ""
                  }`}
                  key={chat.id}
                >
                  <button
                    type="button"
                    className="ai-history-select"
                    onClick={() => setActiveChatId(chat.id)}
                    title={chat.title}
                  >
                    <MessageSquare size={16} />
                    <span>{chat.title}</span>
                  </button>

                  <button
                    type="button"
                    className="ai-history-delete"
                    onClick={() => deleteChat(chat.id)}
                    disabled={loading}
                    aria-label={bn ? "Chat মুছুন" : "Delete chat"}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="ai-sidebar-footer">
              <div className="ai-sidebar-status-dot" />
              <span>Study Buddy AI</span>
            </div>
          </>
        )}
      </aside>

      <main className="ai-chat-main">
        <header className="ai-chat-header">
          <div className="ai-chat-header-left">
            {!sidebarOpen && (
              <button
                type="button"
                className="ai-icon-button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
              >
                <PanelLeftOpen size={19} />
              </button>
            )}

            <div>
              <h1>Study Buddy AI</h1>
              <p>
                <span className="ai-header-status-dot" />
                {bn
                  ? "তোমার AI Study Assistant"
                  : "Your AI study assistant"}
              </p>
            </div>
          </div>

          <div className="ai-chat-header-mark">
            <Sparkles size={18} />
          </div>
        </header>

        <div className="ai-conversation">
          {!hasMessages ? (
            <div className="ai-empty-state">
              <div className="ai-empty-icon">
                <Bot size={34} />
              </div>

              <h2>
                {bn ? "আজ কী শিখতে চাও?" : "What can I help you with?"}
              </h2>

              <p>
                {bn
                  ? "পড়াশোনা নিয়ে যেকোনো প্রশ্ন লিখে শুরু করো।"
                  : "Start by asking anything about your studies."}
              </p>

              <div className="ai-suggestion-grid">
                {suggestions.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      type="button"
                      className="ai-suggestion-card"
                      key={item.title}
                      onClick={() => setMessage(item.prompt)}
                    >
                      <Icon size={19} />
                      <span>{item.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="ai-message-list">
              {messages.map((item) => (
                <article
                  className={`ai-message-row ${item.role} ${
                    item.isError ? "error" : ""
                  }`}
                  key={item.id}
                >
                  {item.role === "assistant" && (
                    <div className="ai-message-avatar">
                      <Bot size={18} />
                    </div>
                  )}

                  <div className="ai-message-content">
                    {item.role === "assistant" && (
                      <strong className="ai-message-author">
                        Study Buddy
                      </strong>
                    )}

                    {item.role === "assistant" && !item.isError ? (
                      <AssistantMessage content={item.content} />
                    ) : (
                      <p>{item.content}</p>
                    )}
                  </div>
                </article>
              ))}

              {loading && (
                <div className="ai-message-row assistant">
                  <div className="ai-message-avatar">
                    <Bot size={18} />
                  </div>

                  <div className="ai-typing-indicator">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="ai-composer-area">
          <form className="ai-chat-composer" onSubmit={sendMessage}>
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                bn
                  ? "Study Buddy-কে Message পাঠাও..."
                  : "Message Study Buddy..."
              }
              rows={1}
              maxLength={5000}
              disabled={loading}
              aria-label={bn ? "তোমার Message" : "Your message"}
            />

            <button
              type="submit"
              className="ai-composer-send"
              disabled={!message.trim() || loading}
              aria-label={bn ? "পাঠাও" : "Send message"}
            >
              {loading ? (
                <LoaderCircle size={19} className="ai-loading-icon" />
              ) : (
                <Send size={19} />
              )}
            </button>
          </form>

          <p className="ai-composer-disclaimer">
            {bn
              ? "Study Buddy AI-এর উত্তর যাচাই করে পড়বে।"
              : "Check important information provided by AI."}
          </p>
        </div>
      </main>
    </section>
  );
}
