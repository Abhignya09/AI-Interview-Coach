import React, { useState, useRef } from "react";
import pdfToText from "react-pdftotext";
import * as mammoth from "mammoth";
import InterviewPage from "../InterviewGen/InterviewPage";

const ResumeAnalyzer = () => {
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [useTextInput, setUseTextInput] = useState(true);
  const [useJD, setUseJD] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [page, setPage] = useState("analyzer"); // "analyzer" | "interview"
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // ─── FILE UPLOAD ───────────────────────────────────────────────
  const handleFileUpload = (file) => {
    if (!file) return;
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(file.type)) {
      setError("Only PDF or DOCX files are supported.");
      setResumeFile(null);
      return;
    }
    setResumeFile(file);
    setError("");
  };

  const extractTextFromFile = async (file) => {
    if (file.type === "application/pdf") {
      const text = await pdfToText(file);
      return text.replace(/\s+/g, " ").trim();
    }
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value.replace(/\s+/g, " ").trim();
  };

  // ─── GROQ API CALL ─────────────────────────────────────────────
  const analyzeResume = async (resume, jd) => {
    const apiKey = process.env.REACT_APP_GROQ_API_KEY;
    if (!apiKey) throw new Error("REACT_APP_GROQ_API_KEY is not set in .env");

    const prompt = jd
      ? `You are a warm, encouraging career coach AND a strict ATS keyword expert. Your analysis must be laser-focused on THIS specific job description — not generic advice.

STRICT RULES:
- matchedKeywords: ONLY include keywords/skills/tools that are LITERALLY present in BOTH the resume AND the job description. Do not invent or assume.
- missingKeywords: ONLY include keywords/skills/tools that are explicitly mentioned in the job description but genuinely absent from the resume. No generic filler like "communication" unless the JD specifically mentions it.
- atsIssues: specific formatting issues found in THIS resume, not generic tips.
- strengths: specific to THIS candidate's resume — mention their actual projects, skills, or achievements by name.
- improvements: specific, actionable changes tied to THIS job description. E.g. if JD mentions "agentic AI" and resume doesn't, say so specifically.
- Be warm, encouraging and kind in tone. Frame everything constructively. Celebrate genuine wins.

Analyze the resume against the job description. Return ONLY valid JSON, no markdown, no explanation:
{
  "atsScore": <0-100, based on ATS formatting and how well resume keywords match THIS JD>,
  "jobSuitability": <0-100, honest fit score for THIS specific role>,
  "atsIssues": [<max 4 specific formatting issues found in this resume>],
  "sectionScores": { "contact": 0, "summary": 0, "skills": 0, "experience": 0, "education": 0 },
  "matchedKeywords": [<ONLY real matches between resume and THIS JD, max 12>],
  "missingKeywords": [<ONLY keywords from THIS JD missing from resume, max 8>],
  "strengths": [<3-4 specific strengths referencing this candidate's actual resume content>],
  "improvements": [<4-5 specific actionable tips tied to THIS JD's requirements>],
  "verdict": "<Excellent|Good|Promising|Keep Polishing>"
}

Resume:
${resume}

Job Description:
${jd}`
      : `You are a warm, encouraging career coach AND a strict ATS expert. Your analysis must be specific to THIS resume — not generic advice.

STRICT RULES:
- atsIssues: only real formatting issues you can actually see in this resume.
- strengths: mention this candidate's actual projects, skills, or achievements by name.
- improvements: specific, actionable suggestions for THIS resume, not copy-paste advice.
- Be warm, encouraging and kind. Frame everything constructively.

Analyze this resume for ATS compatibility. Return ONLY valid JSON, no markdown, no explanation:
{
  "atsScore": <0-100>,
  "atsIssues": [<max 4 specific issues found in THIS resume>],
  "sectionScores": { "contact": 0, "summary": 0, "skills": 0, "experience": 0, "education": 0 },
  "strengths": [<3-4 specific strengths referencing this candidate's actual content>],
  "improvements": [<4-5 specific actionable tips for THIS resume>],
  "verdict": "<Excellent|Good|Promising|Keep Polishing>"
}

Resume:
${resume}`;

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
      }),
    });

    const data = await res.json();
    if (data.error) throw new Error(data.error.message || "Groq API error");

    const raw = data?.choices?.[0]?.message?.content;
    if (!raw) throw new Error("No response from Groq");

    const cleaned = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  };

  // ─── MAIN FLOW ─────────────────────────────────────────────────
  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError("");
    setAnalysisResult(null);

    try {
      let resumeContent = "";

      if (useTextInput) {
        resumeContent = resumeText.trim();
      } else {
        if (!resumeFile) throw new Error("Please upload a resume file.");
        resumeContent = await extractTextFromFile(resumeFile);
      }

      if (!resumeContent) throw new Error("Resume content is empty.");
      if (useJD && !jobDescription.trim()) throw new Error("Please paste a job description.");

      // Save extracted text so InterviewPage can use it
      setExtractedText(resumeContent);

      const result = await analyzeResume(
        resumeContent,
        useJD ? jobDescription.trim() : null
      );

      setAnalysisResult({
        ...result,
        matchedKeywords: result.matchedKeywords ?? [],
        missingKeywords: result.missingKeywords ?? [],
        atsIssues: result.atsIssues ?? [],
        sectionScores: result.sectionScores ?? {},
        strengths: result.strengths ?? [],
        improvements: result.improvements ?? [],
      });
    } catch (err) {
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ─── HELPERS ───────────────────────────────────────────────────
  const scoreColor = (s) =>
    s >= 75 ? "#16a34a" : s >= 50 ? "#d97706" : "#2563eb";

  const scoreBg = (s) =>
    s >= 75 ? "#f0fdf4" : s >= 50 ? "#fffbeb" : "#eff6ff";

  const getVerdict = (ats, suit) => {
    const s = useJD ? suit : ats;
    if (s >= 80) return { icon: "🌟", bg: "#f0fdf4", border: "#bbf7d0", color: "#15803d", text: "You're in great shape!", sub: useJD ? "Your resume aligns really well with this role. Go ahead and apply with confidence!" : "Your resume is well-optimized for ATS — recruiters will love it!" };
    if (s >= 55) return { icon: "💪", bg: "#fffbeb", border: "#fde68a", color: "#b45309", text: "Looking good, almost there!", sub: "You've got a solid foundation. A few small tweaks could really make this shine!" };
    return { icon: "✨", bg: "#eff6ff", border: "#bfdbfe", color: "#1d4ed8", text: "Great start — let's polish it up!", sub: "Every great resume starts somewhere! Check the tips below to help yours stand out." };
  };

  // ─── RESULT PANEL ──────────────────────────────────────────────
  const renderResults = () => {
    if (!analysisResult) return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#9ca3af", gap: 12 }}>
        <div style={{ fontSize: 48 }}>📊</div>
        <div style={{ fontSize: 15, fontWeight: 500 }}>Your analysis will appear here</div>
        <div style={{ fontSize: 13 }}>Upload a resume and click Analyze</div>
      </div>
    );

    const { atsScore = 0, jobSuitability = 0, atsIssues = [], sectionScores = {},
      matchedKeywords = [], missingKeywords = [], strengths = [], improvements = [], verdict } = analysisResult;
    const v = getVerdict(atsScore, jobSuitability);

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Verdict */}
        <div style={{ background: v.bg, border: `1px solid ${v.border}`, borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 24 }}>{v.icon}</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: v.color }}>{v.text}</div>
            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{v.sub}</div>
          </div>
        </div>

        {/* Score cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ background: scoreBg(atsScore), borderRadius: 12, padding: "1rem 1.25rem", border: `1px solid ${scoreColor(atsScore)}22` }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>ATS Score</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: scoreColor(atsScore), lineHeight: 1 }}>{atsScore}<span style={{ fontSize: 18, fontWeight: 400 }}>%</span></div>
            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>Formatting & keywords</div>
          </div>
          {useJD ? (
            <div style={{ background: scoreBg(jobSuitability), borderRadius: 12, padding: "1rem 1.25rem", border: `1px solid ${scoreColor(jobSuitability)}22` }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>Job Match</div>
              <div style={{ fontSize: 36, fontWeight: 800, color: scoreColor(jobSuitability), lineHeight: 1 }}>{jobSuitability}<span style={{ fontSize: 18, fontWeight: 400 }}>%</span></div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>Role suitability</div>
            </div>
          ) : (
            <div style={{ background: "#f9fafb", borderRadius: 12, padding: "1rem 1.25rem", border: "1px solid #f3f4f6" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>Verdict</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: v.color, marginTop: 4 }}>{verdict || "—"}</div>
            </div>
          )}
        </div>

        {/* Section scores */}
        {Object.keys(sectionScores).length > 0 && (
          <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "1rem 1.25rem" }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: "#111827" }}>Section Scores</div>
            {Object.entries(sectionScores).map(([k, v]) => {
              const pct = Math.min(100, Math.max(0, Math.round(v)));
              return (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ minWidth: 80, fontSize: 12, color: "#6b7280", textTransform: "capitalize" }}>{k}</span>
                  <div style={{ flex: 1, height: 7, background: "#f3f4f6", borderRadius: 99, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: scoreColor(pct), borderRadius: 99, transition: "width 0.8s ease" }} />
                  </div>
                  <span style={{ minWidth: 32, textAlign: "right", fontSize: 12, fontWeight: 600, color: scoreColor(pct) }}>{pct}%</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Keywords */}
        {useJD && (matchedKeywords.length > 0 || missingKeywords.length > 0) && (
          <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "1rem 1.25rem" }}>
            {matchedKeywords.length > 0 && (
              <>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>✅ Matched Keywords</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: missingKeywords.length ? 14 : 0 }}>
                  {matchedKeywords.map((k, i) => <span key={i} style={{ fontSize: 12, padding: "3px 10px", borderRadius: 99, fontWeight: 500, background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0" }}>{k}</span>)}
                </div>
              </>
            )}
            {missingKeywords.length > 0 && (
              <>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>❌ Missing Keywords</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {missingKeywords.map((k, i) => <span key={i} style={{ fontSize: 12, padding: "3px 10px", borderRadius: 99, fontWeight: 500, background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" }}>{k}</span>)}
                </div>
              </>
            )}
          </div>
        )}

        {/* Strengths */}
        {strengths.length > 0 && (
          <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "1rem 1.25rem" }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: "#111827" }}>What You're Doing Great 🎉</div>
            {strengths.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 13, color: "#374151", lineHeight: 1.6, marginBottom: 6 }}>
                <span style={{ color: "#16a34a", marginTop: 1 }}>✓</span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        )}

        {/* Improvements */}
        {improvements.length > 0 && (
          <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "1rem 1.25rem" }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: "#111827" }}>Easy Wins to Try 🚀</div>
            {improvements.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 13, color: "#374151", lineHeight: 1.6, marginBottom: 6 }}>
                <span style={{ color: "#d97706", marginTop: 1 }}>→</span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        )}

        {/* ATS Issues */}
        {atsIssues.length > 0 && (
          <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "1rem 1.25rem" }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: "#111827" }}>Quick Formatting Tips 🛠️</div>
            {atsIssues.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 13, color: "#374151", lineHeight: 1.6, marginBottom: 6 }}>
                <span style={{ color: "#6366f1", marginTop: 1 }}>•</span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        )}

        {/* ── Interview Prep Button ── */}
        <button
          onClick={() => setPage("interview")}
          style={{
            width: "100%", padding: 12, fontSize: 14, fontWeight: 700,
            borderRadius: 10, border: "none",
            background: "#0f172a", color: "#fff",
            cursor: "pointer", transition: "opacity 0.2s",
          }}
          onMouseOver={(e) => e.currentTarget.style.opacity = "0.85"}
          onMouseOut={(e) => e.currentTarget.style.opacity = "1"}
        >
          🎤 Practice Interview Questions
        </button>
      </div>
    );
  };

  const inputPanel = (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {["Paste Text", "Upload File"].map((label, i) => {
          const active = i === 0 ? useTextInput : !useTextInput;
          return (
            <button key={label} onClick={() => setUseTextInput(i === 0)}
              style={{ padding: "7px 16px", fontSize: 13, borderRadius: 8, border: `1px solid ${active ? "#6366f1" : "#e5e7eb"}`, background: active ? "#eef2ff" : "transparent", cursor: "pointer", color: active ? "#4338ca" : "#6b7280", fontWeight: active ? 600 : 400, transition: "all 0.15s" }}>
              {label}
            </button>
          );
        })}
      </div>

      {useTextInput ? (
        <>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, display: "block" }}>Your Resume</label>
          <textarea rows={10} value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste your resume content here..."
            style={{ width: "100%", border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 12px", fontSize: 13, fontFamily: "inherit", color: "#111827", background: "#fff", resize: "vertical", outline: "none", boxSizing: "border-box" }} />
        </>
      ) : (
        <>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, display: "block" }}>Upload Resume</label>
          <div onClick={() => fileInputRef.current?.click()} onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFileUpload(e.dataTransfer.files[0]); }}
            style={{ border: `2px dashed ${isDragging ? "#6366f1" : "#d1d5db"}`, borderRadius: 12, padding: "2.5rem 1rem", textAlign: "center", cursor: "pointer", color: "#6b7280", fontSize: 14, background: isDragging ? "#eef2ff" : "#fafafa", transition: "all 0.15s" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📄</div>
            <div style={{ fontWeight: 500 }}>Click to upload or drag & drop</div>
            <div style={{ fontSize: 12, marginTop: 4, color: "#9ca3af" }}>PDF, DOCX supported</div>
            {resumeFile && <div style={{ marginTop: 8, fontSize: 13, fontWeight: 600, color: "#16a34a" }}>✓ {resumeFile.name}</div>}
          </div>
          <input ref={fileInputRef} type="file" accept=".pdf,.docx,.doc" style={{ display: "none" }} onChange={(e) => handleFileUpload(e.target.files?.[0])} />
        </>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "14px 0 10px" }}>
        <input type="checkbox" id="use-jd" checked={useJD} onChange={(e) => setUseJD(e.target.checked)} style={{ width: 15, height: 15, cursor: "pointer", accentColor: "#6366f1" }} />
        <label htmlFor="use-jd" style={{ fontSize: 13, color: "#6b7280", cursor: "pointer" }}>Add job description for keyword match</label>
      </div>

      {useJD && (
        <>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, display: "block" }}>Job Description</label>
          <textarea rows={7} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the job description here..."
            style={{ width: "100%", border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 12px", fontSize: 13, fontFamily: "inherit", color: "#111827", background: "#fff", resize: "vertical", outline: "none", boxSizing: "border-box" }} />
        </>
      )}

      {error && <div style={{ fontSize: 13, color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "8px 12px", marginTop: 10 }}>{error}</div>}

      <button onClick={handleAnalyze} disabled={isAnalyzing}
        style={{ marginTop: 16, width: "100%", padding: 12, fontSize: 14, fontWeight: 700, borderRadius: 10, border: "none", background: isAnalyzing ? "#a5b4fc" : "#6366f1", color: "#fff", cursor: isAnalyzing ? "not-allowed" : "pointer", transition: "all 0.2s", letterSpacing: "0.01em" }}>
        {isAnalyzing ? "⏳ Analyzing..." : "✨ Analyze Resume"}
      </button>
    </div>
  );

  // ─── MAIN RENDER ───────────────────────────────────────────────

  // Show InterviewPage when page === "interview"
  if (page === "interview") {
    return (
      <InterviewPage
        resumeText={extractedText}
        jobDescription={jobDescription}
        onBack={() => setPage("analyzer")}
      />
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      {/* Top navbar */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "0 2rem", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>📋</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>ATS Resume Analyzer</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, color: "#9ca3af" }}>Powered by Groq · llama-3.3-70b</span>
        </div>
      </div>

      {/* Two column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "420px 1fr", gap: 0, minHeight: "calc(100vh - 56px)" }}>
        {/* Left: Input panel */}
        <div style={{ background: "#fff", borderRight: "1px solid #e5e7eb", padding: "1.75rem 1.5rem", overflowY: "auto" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#111827", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.06em" }}>Resume Input</div>
          {inputPanel}
        </div>

        {/* Right: Results panel */}
        <div style={{ padding: "1.75rem 2rem", overflowY: "auto", background: "#f8fafc" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#111827", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.06em" }}>Analysis Results</div>
          {renderResults()}
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyzer;