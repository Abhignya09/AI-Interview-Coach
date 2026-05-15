import React, { useState } from "react";

const CATEGORIES = ["Behavioral", "Technical", "Situational", "Culture Fit"];

const categoryMeta = {
  Behavioral:   { icon: "🧠", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  Technical:    { icon: "⚙️", color: "#0369a1", bg: "#f0f9ff", border: "#bae6fd" },
  Situational:  { icon: "🎯", color: "#b45309", bg: "#fffbeb", border: "#fde68a" },
  "Culture Fit":{ icon: "🤝", color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0" },
};

const InterviewPage = ({ resumeText = "", jobDescription = "", onBack }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("Behavioral");
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [difficulty, setDifficulty] = useState("Mixed");
  const [count, setCount] = useState(5);

  // Per-question answer state: key = "Category-idx", value = { loading, text }
  const [answers, setAnswers] = useState({});

  const groqCall = async (prompt, temperature = 0.4) => {
    const apiKey = process.env.REACT_APP_GROQ_API_KEY;
    if (!apiKey) throw new Error("REACT_APP_GROQ_API_KEY is not set.");

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature,
      }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message || "Groq API error");
    const raw = data?.choices?.[0]?.message?.content;
    if (!raw) throw new Error("No response from Groq");
    return raw;
  };

  // ─── GENERATE QUESTIONS ────────────────────────────────────────
  const generateQuestions = async () => {
    if (!resumeText.trim()) {
      setError("No resume content found. Please go back and add your resume.");
      return;
    }
    setIsGenerating(true);
    setError("");
    setQuestions(null);
    setExpandedIdx(null);
    setAnswers({});

    const difficultyNote = difficulty === "Mixed"
      ? "Mix easy, medium, and hard difficulty questions."
      : `All questions should be ${difficulty} difficulty.`;

    const prompt = `You are an expert technical interviewer. Generate interview questions tailored SPECIFICALLY to this candidate's resume${jobDescription ? " and the target job description" : ""}.

RULES:
- Questions must reference the candidate's ACTUAL experience, projects, or skills from their resume.
- ${difficultyNote}
- Each question must have a "hint" field: a 1-sentence tip on how to approach answering it.
- Each question must have a "difficulty" field: "Easy", "Medium", or "Hard".
- Generate exactly ${count} questions per category.
- Return ONLY valid JSON, no markdown, no preamble.

Return this exact structure:
{
  "Behavioral": [
    { "question": "...", "hint": "...", "difficulty": "Easy|Medium|Hard" }
  ],
  "Technical": [...],
  "Situational": [...],
  "Culture Fit": [...]
}

Resume:
${resumeText}
${jobDescription ? `\nJob Description:\n${jobDescription}` : ""}`;

    try {
      const raw = await groqCall(prompt, 0.4);
      const cleaned = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      setQuestions(parsed);
      setActiveCategory("Behavioral");
    } catch (err) {
      setError(err.message || "Failed to generate questions. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // ─── GENERATE ANSWER ───────────────────────────────────────────
  const generateAnswer = async (category, idx, question, hint) => {
    const key = `${category}-${idx}`;
    setAnswers((prev) => ({ ...prev, [key]: { loading: true, text: "" } }));

    const prompt = `You are an expert interview coach helping a candidate answer an interview question.

Use the STAR method where appropriate (Situation, Task, Action, Result).
Tailor the answer specifically to this candidate's background from their resume.
Be concrete, specific, and confident. Keep it 150-250 words — thorough but not rambling.
Do NOT use generic filler. Reference actual skills, projects, or experiences from the resume where possible.

Interview Question: ${question}
Hint: ${hint}
Category: ${category}

Resume:
${resumeText}
${jobDescription ? `\nJob Description:\n${jobDescription}` : ""}

Write a strong, personalized sample answer the candidate can adapt:`;

    try {
      const text = await groqCall(prompt, 0.5);
      setAnswers((prev) => ({ ...prev, [key]: { loading: false, text: text.trim() } }));
    } catch (err) {
      setAnswers((prev) => ({ ...prev, [key]: { loading: false, text: `Error: ${err.message}` } }));
    }
  };

  // ─── HELPERS ───────────────────────────────────────────────────
  const difficultyColor = (d) =>
    d === "Hard" ? "#b91c1c" : d === "Medium" ? "#b45309" : "#15803d";
  const difficultyBg = (d) =>
    d === "Hard" ? "#fef2f2" : d === "Medium" ? "#fffbeb" : "#f0fdf4";

  const activeQ = questions?.[activeCategory] ?? [];

  // ─── RENDER ────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: "100vh",
      background: "#f8fafc",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    }}>
      {/* Navbar */}
      <div style={{
        background: "#fff", borderBottom: "1px solid #e5e7eb",
        padding: "0 2rem", height: 56,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={onBack} style={{
            background: "none", border: "none", cursor: "pointer",
            fontSize: 13, color: "#6b7280", display: "flex", alignItems: "center", gap: 4,
            padding: "4px 8px", borderRadius: 6,
          }}>← Back</button>
          <span style={{ color: "#d1d5db" }}>|</span>
          <span style={{ fontSize: 20 }}>🎤</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>Interview Prep</span>
        </div>
        <span style={{ fontSize: 12, color: "#9ca3af" }}>Powered by Groq · llama-3.3-70b</span>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "2rem 1.5rem" }}>

        {/* Header card */}
        <div style={{
          background: "#fff", border: "1px solid #e5e7eb",
          borderRadius: 16, padding: "1.75rem 2rem", marginBottom: 24,
        }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", marginBottom: 6 }}>
            Generate Interview Questions
          </div>
          <div style={{ fontSize: 14, color: "#6b7280", marginBottom: 20 }}>
            {jobDescription
              ? "Questions tailored to your resume and the target job description."
              : "Questions based on your resume. Add a job description in the analyzer for more targeted questions."}
          </div>

          {/* Controls */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-end" }}>
            {/* Difficulty */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Difficulty</div>
              <div style={{ display: "flex", gap: 6 }}>
                {["Mixed", "Easy", "Medium", "Hard"].map((d) => (
                  <button key={d} onClick={() => setDifficulty(d)} style={{
                    padding: "6px 14px", fontSize: 13, borderRadius: 8, cursor: "pointer",
                    border: `1px solid ${difficulty === d ? "#6366f1" : "#e5e7eb"}`,
                    background: difficulty === d ? "#eef2ff" : "transparent",
                    color: difficulty === d ? "#4338ca" : "#6b7280",
                    fontWeight: difficulty === d ? 600 : 400, transition: "all 0.15s",
                  }}>{d}</button>
                ))}
              </div>
            </div>

            {/* Count */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Questions per category</div>
              <div style={{ display: "flex", gap: 6 }}>
                {[3, 5, 7].map((n) => (
                  <button key={n} onClick={() => setCount(n)} style={{
                    padding: "6px 14px", fontSize: 13, borderRadius: 8, cursor: "pointer",
                    border: `1px solid ${count === n ? "#6366f1" : "#e5e7eb"}`,
                    background: count === n ? "#eef2ff" : "transparent",
                    color: count === n ? "#4338ca" : "#6b7280",
                    fontWeight: count === n ? 600 : 400, transition: "all 0.15s",
                  }}>{n}</button>
                ))}
              </div>
            </div>

            {/* Generate button */}
            <button onClick={generateQuestions} disabled={isGenerating} style={{
              padding: "10px 24px", fontSize: 14, fontWeight: 700,
              borderRadius: 10, border: "none",
              background: isGenerating ? "#a5b4fc" : "#6366f1",
              color: "#fff", cursor: isGenerating ? "not-allowed" : "pointer",
              transition: "all 0.2s", whiteSpace: "nowrap",
            }}>
              {isGenerating ? "⏳ Generating..." : "🎯 Generate Questions"}
            </button>
          </div>

          {error && (
            <div style={{
              marginTop: 14, fontSize: 13, color: "#b91c1c",
              background: "#fef2f2", border: "1px solid #fecaca",
              borderRadius: 8, padding: "8px 12px",
            }}>{error}</div>
          )}
        </div>

        {/* Loading skeleton */}
        {isGenerating && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{
                height: 72, background: "#fff", border: "1px solid #e5e7eb",
                borderRadius: 12, overflow: "hidden",
              }}>
                <div style={{
                  height: "100%",
                  background: "linear-gradient(90deg, #f3f4f6 25%, #e9eaeb 50%, #f3f4f6 75%)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.4s infinite",
                }} />
              </div>
            ))}
            <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
          </div>
        )}

        {/* Questions panel */}
        {questions && !isGenerating && (
          <div>
            {/* Category tabs */}
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              {CATEGORIES.map((cat) => {
                const meta = categoryMeta[cat];
                const active = activeCategory === cat;
                return (
                  <button key={cat} onClick={() => { setActiveCategory(cat); setExpandedIdx(null); }} style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "8px 16px", fontSize: 13, borderRadius: 10, cursor: "pointer",
                    border: `1px solid ${active ? meta.color : "#e5e7eb"}`,
                    background: active ? meta.bg : "#fff",
                    color: active ? meta.color : "#6b7280",
                    fontWeight: active ? 700 : 400, transition: "all 0.15s",
                  }}>
                    <span>{meta.icon}</span>
                    {cat}
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: "1px 7px", borderRadius: 99,
                      background: active ? meta.color : "#f3f4f6",
                      color: active ? "#fff" : "#9ca3af",
                    }}>{questions[cat]?.length ?? 0}</span>
                  </button>
                );
              })}
            </div>

            {/* Question list */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {activeQ.map((item, idx) => {
                const expanded = expandedIdx === idx;
                const meta = categoryMeta[activeCategory];
                const answerKey = `${activeCategory}-${idx}`;
                const answerState = answers[answerKey];

                return (
                  <div key={idx} style={{
                    background: "#fff",
                    border: `1px solid ${expanded ? meta.color + "55" : "#e5e7eb"}`,
                    borderRadius: 12, overflow: "hidden", transition: "border-color 0.2s",
                  }}>
                    {/* Question header */}
                    <button
                      onClick={() => setExpandedIdx(expanded ? null : idx)}
                      style={{
                        width: "100%", textAlign: "left", padding: "14px 18px",
                        background: "none", border: "none", cursor: "pointer",
                        display: "flex", alignItems: "flex-start", gap: 12,
                      }}
                    >
                      <span style={{
                        minWidth: 26, height: 26, borderRadius: 8,
                        background: meta.bg, color: meta.color,
                        fontSize: 12, fontWeight: 700,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        marginTop: 1, flexShrink: 0,
                      }}>{idx + 1}</span>
                      <span style={{ flex: 1, fontSize: 14, color: "#111827", fontWeight: 500, lineHeight: 1.5 }}>
                        {item.question}
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                        <span style={{
                          fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 99,
                          background: difficultyBg(item.difficulty),
                          color: difficultyColor(item.difficulty),
                        }}>{item.difficulty}</span>
                        <span style={{
                          fontSize: 16, color: "#9ca3af",
                          transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 0.2s", display: "inline-block",
                        }}>⌄</span>
                      </div>
                    </button>

                    {/* Expanded: hint + generate answer */}
                    {expanded && (
                      <div style={{ padding: "0 18px 16px 56px", borderTop: `1px solid ${meta.border}` }}>

                        {/* Hint */}
                        <div style={{
                          marginTop: 12,
                          background: meta.bg, border: `1px solid ${meta.border}`,
                          borderRadius: 8, padding: "10px 14px",
                          fontSize: 13, color: meta.color,
                          display: "flex", gap: 8, alignItems: "flex-start",
                        }}>
                          <span>💡</span>
                          <div>
                            <span style={{ fontWeight: 700 }}>Hint: </span>
                            {item.hint}
                          </div>
                        </div>

                        {/* Generate Answer button — shown when no answer yet */}
                        {!answerState && (
                          <button
                            onClick={() => generateAnswer(activeCategory, idx, item.question, item.hint)}
                            style={{
                              marginTop: 12,
                              padding: "8px 18px", fontSize: 13, fontWeight: 600,
                              borderRadius: 8, border: `1px solid ${meta.color}`,
                              background: "transparent", color: meta.color,
                              cursor: "pointer", transition: "all 0.15s",
                            }}
                            onMouseOver={(e) => { e.currentTarget.style.background = meta.bg; }}
                            onMouseOut={(e) => { e.currentTarget.style.background = "transparent"; }}
                          >
                            ✨ Generate Sample Answer
                          </button>
                        )}

                        {/* Loading state */}
                        {answerState?.loading && (
                          <div style={{
                            marginTop: 12, padding: "12px 16px",
                            background: "#f9fafb", border: "1px solid #e5e7eb",
                            borderRadius: 8, fontSize: 13, color: "#9ca3af",
                            display: "flex", alignItems: "center", gap: 8,
                          }}>
                            <span>⏳</span> Crafting a personalized answer...
                          </div>
                        )}

                        {/* Answer */}
                        {answerState && !answerState.loading && (
                          <div style={{ marginTop: 12 }}>
                            <div style={{
                              background: "#f9fafb", border: "1px solid #e5e7eb",
                              borderRadius: 8, padding: "14px 16px",
                            }}>
                              <div style={{
                                fontSize: 11, fontWeight: 700, color: "#9ca3af",
                                textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8,
                              }}>📝 Sample Answer</div>
                              <p style={{
                                fontSize: 13, color: "#374151", lineHeight: 1.7,
                                margin: 0, whiteSpace: "pre-wrap",
                              }}>
                                {answerState.text}
                              </p>
                            </div>

                            {/* Regenerate */}
                            <button
                              onClick={() => generateAnswer(activeCategory, idx, item.question, item.hint)}
                              style={{
                                marginTop: 8, fontSize: 12, color: "#9ca3af",
                                background: "none", border: "none", cursor: "pointer",
                                padding: "2px 0", textDecoration: "underline",
                              }}
                            >
                              🔄 Regenerate answer
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 20, textAlign: "center", fontSize: 12, color: "#9ca3af" }}>
              Click any question to expand. Use "Generate Sample Answer" for AI-crafted responses tailored to your resume.
            </div>
          </div>
        )}

        {/* Empty state */}
        {!questions && !isGenerating && (
          <div style={{ textAlign: "center", padding: "4rem 2rem", color: "#9ca3af" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎤</div>
            <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 6 }}>Ready to prep for your interview?</div>
            <div style={{ fontSize: 13 }}>Choose your settings above and click Generate Questions.</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewPage;