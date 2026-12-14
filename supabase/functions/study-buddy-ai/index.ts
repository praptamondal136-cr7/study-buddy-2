import { withSupabase } from "@supabase/server";

type HistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

export default {
  fetch: withSupabase({ auth: "user" }, async (req, _ctx) => {
    if (req.method !== "POST") {
      return Response.json(
        { success: false, message: "Method not allowed" },
        { status: 405 }
      );
    }

    let body: {
      message?: unknown;
      history?: unknown;
    };

    try {
      body = await req.json();
    } catch {
      return Response.json(
        { success: false, message: "Invalid JSON request" },
        { status: 400 }
      );
    }

    if (
      typeof body.message !== "string" ||
      !body.message.trim() ||
      body.message.length > 5000
    ) {
      return Response.json(
        { success: false, message: "Message must contain 1–5000 characters" },
        { status: 400 }
      );
    }

    if (body.history !== undefined && !Array.isArray(body.history)) {
      return Response.json(
        { success: false, message: "Invalid conversation history" },
        { status: 400 }
      );
    }

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const validHistory: HistoryMessage[] = [];

    for (const item of rawHistory) {
      if (
        !item ||
        typeof item !== "object" ||
        !("role" in item) ||
        !("content" in item)
      ) {
        return Response.json(
          { success: false, message: "Invalid history message" },
          { status: 400 }
        );
      }

      const entry = item as Record<string, unknown>;

      if (
        (entry.role !== "user" && entry.role !== "assistant") ||
        typeof entry.content !== "string" ||
        !entry.content.trim() ||
        entry.content.length > 5000
      ) {
        return Response.json(
          { success: false, message: "Invalid history message" },
          { status: 400 }
        );
      }

      validHistory.push({
        role: entry.role,
        content: entry.content,
      });
    }

    const apiKey = Deno.env.get("GROQ_API_KEY");

    if (!apiKey) {
      return Response.json(
        { success: false, message: "AI service is not configured." },
        { status: 500 }
      );
    }

    try {
      const isExamRequest = body.message.includes(
        "Create exactly 10 educational multiple-choice questions"
      );

      const isBengaliExam =
        isExamRequest && /Language:\s*Bengali/i.test(body.message);

      const examLanguage = isBengaliExam ? "Bengali" : "English";

      const systemMessage = {
        role: "system",
        content: `You are Study Buddy AI, a helpful educational assistant for students.

General rules:
- Explain concepts clearly and accurately.
- Support both Bengali and English.
- Reply in the language requested by the student.
- For Bangladesh curriculum questions, consider the NCTB Class 9-10 curriculum when relevant.
- Use simple explanations, examples and structured answers.
- Avoid inventing facts. If unsure, say so.
- Keep answers student-friendly and focused on learning.
- Remember previous messages when answering follow-up questions.
- Do not claim to remember information that is not present in conversation history.

Exam generation rules:
- Follow the exact language specified in the user's exam-generation request.
- If the requested language is Bengali, write every subject name, chapter name, question, option and explanation in natural Bengali.
- Translate English subject and chapter names into Bengali when the requested language is Bengali.
- Do not leave questions or options in English when Bengali is requested, except necessary scientific terms, formulas, symbols and standard abbreviations.
- If the requested language is English, write all generated content in English.
- Do not mix Bengali and English unnecessarily.
- Return valid JSON only when JSON is requested.
- Escape quotation marks and special characters correctly in JSON strings.`,
      };

      const examInstruction = isExamRequest
        ? `
IMPORTANT EXAM LANGUAGE:
The required language is ${examLanguage}.
${isBengaliExam
  ? "Translate the provided subject and chapter names into Bengali. The subjectName, chapterName, every question, all four options, and every explanation MUST be in Bengali. Keep scientific formulas and standard symbols unchanged."
  : "The subjectName, chapterName, every question, all four options, and every explanation MUST be in English."}

Return exactly 10 questions in this JSON structure:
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

Rules:
- Exactly 10 questions.
- Exactly 4 options per question.
- answerIndex must be 0, 1, 2, or 3.
- Exactly one correct answer.
- Questions must be based only on the selected chapter.
- Use accurate Bangladesh NCTB Class 9-10 textbook-level concepts.
- Avoid duplicate or ambiguous questions.
- Return JSON only. No markdown fences or extra text.
`
        : "";

      const conversationMessages = [
        systemMessage,
        ...validHistory.slice(-12),
        {
          role: "user",
          content: body.message.trim() + examInstruction,
        },
      ];

      const groqResponse = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "openai/gpt-oss-20b",
            messages: conversationMessages,
            max_completion_tokens: isExamRequest ? 5000 : 1200,
            ...(isExamRequest
              ? { response_format: { type: "json_object" } }
              : {}),
          }),
        }
      );

      if (!groqResponse.ok) {
        const details = await groqResponse.text();
        console.error("Groq API error:", groqResponse.status, details);

        return Response.json(
          {
            success: false,
            message: `AI service request failed (HTTP ${groqResponse.status}).`,
          },
          { status: 502 }
        );
      }

      const result = await groqResponse.json();
      const answer = result?.choices?.[0]?.message?.content;

      if (typeof answer !== "string" || !answer.trim()) {
        return Response.json(
          { success: false, message: "AI returned an empty response." },
          { status: 502 }
        );
      }

      if (isExamRequest) {
        let parsed: unknown;

        try {
          parsed = JSON.parse(answer);
        } catch {
          return Response.json(
            {
              success: false,
              message: "AI returned invalid question data. Please try again.",
            },
            { status: 502 }
          );
        }

        if (
          !parsed ||
          typeof parsed !== "object" ||
          !("questions" in parsed) ||
          !Array.isArray((parsed as { questions: unknown }).questions)
        ) {
          return Response.json(
            {
              success: false,
              message: "AI returned an invalid exam format. Please try again.",
            },
            { status: 502 }
          );
        }

        const exam = parsed as {
          subjectName?: unknown;
          chapterName?: unknown;
          questions: unknown[];
        };

        if (
          typeof exam.subjectName !== "string" ||
          typeof exam.chapterName !== "string" ||
          exam.questions.length < 5
        ) {
          return Response.json(
            {
              success: false,
              message: "AI could not generate enough valid questions. Please try again.",
            },
            { status: 502 }
          );
        }

        return Response.json({
          success: true,
          message: JSON.stringify(exam),
        });
      }

      return Response.json({
        success: true,
        message: answer.trim(),
      });
    } catch (error) {
      console.error("AI request failed:", error);

      return Response.json(
        { success: false, message: "Could not connect to the AI service." },
        { status: 502 }
      );
    }
  }),
};
