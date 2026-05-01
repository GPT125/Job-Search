import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  MessageSquare, Sparkles, Brain, Send, Loader2, ChevronRight,
  RefreshCw, ThumbsUp, ThumbsDown, Lightbulb, Target, Star,
  Mic, Volume2, CheckCircle2, Clock, Zap, BookOpen
} from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

const INTERVIEW_TYPES = [
  { value: "behavioral", label: "Behavioral", desc: "STAR method questions" },
  { value: "technical", label: "Technical", desc: "Coding & system design" },
  { value: "product", label: "Product", desc: "PM & product thinking" },
  { value: "case", label: "Case Study", desc: "Consulting style" },
  { value: "culture", label: "Culture Fit", desc: "Values & team fit" },
];

const DIFFICULTY_LEVELS = [
  { value: "entry", label: "Entry Level" },
  { value: "mid", label: "Mid Level" },
  { value: "senior", label: "Senior" },
  { value: "executive", label: "Executive" },
];

export default function InterviewPrep() {
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [interviewType, setInterviewType] = useState("behavioral");
  const [difficulty, setDifficulty] = useState("mid");
  const [session, setSession] = useState(null); // { question, userAnswer, feedback, score }
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [history, setHistory] = useState([]);
  const [sessionStarted, setSessionStarted] = useState(false);
  const answerRef = useRef(null);

  const startSession = async () => {
    if (!role.trim()) { toast.error("Please enter a job role"); return; }
    setLoading(true);
    setSessionStarted(true);
    setHistory([]);
    await generateQuestion();
    setLoading(false);
  };

  const generateQuestion = async () => {
    setLoading(true);
    setAnswer("");
    setSession(null);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate a single ${interviewType} interview question for a ${difficulty} ${role}${company ? ` role at ${company}` : ""}.

The question should be realistic, specific, and appropriately challenging for the level.
For behavioral: Use STAR method scenarios.
For technical: Ask about specific technologies, algorithms, or system design relevant to the role.
For product: Focus on product thinking, metrics, or design problems.

Also provide:
- A "what the interviewer is really looking for" hint
- 3 key points a great answer should include`,
      response_json_schema: {
        type: "object",
        properties: {
          question: { type: "string" },
          what_they_seek: { type: "string" },
          key_points: { type: "array", items: { type: "string" } }
        }
      }
    });

    setSession({ question: result.question, what_they_seek: result.what_they_seek, key_points: result.key_points, userAnswer: null, feedback: null, score: null });
    setLoading(false);
    setTimeout(() => answerRef.current?.focus(), 100);
  };

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setEvaluating(true);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are an expert ${role} interviewer at ${company || "a top tech company"}. Evaluate this interview answer:

Question: ${session.question}
Candidate's Answer: ${answer}
Interview Type: ${interviewType}
Level: ${difficulty}

Provide a thorough evaluation:
- Overall score 1-10
- What they did well (2-3 points)
- What could be improved (2-3 points)
- An ideal answer outline (key points they should have hit)
- One specific suggestion to make the answer stronger`,
      response_json_schema: {
        type: "object",
        properties: {
          score: { type: "number" },
          strengths: { type: "array", items: { type: "string" } },
          improvements: { type: "array", items: { type: "string" } },
          ideal_answer: { type: "string" },
          top_suggestion: { type: "string" }
        }
      }
    });

    const updatedSession = { ...session, userAnswer: answer, feedback: result, score: result.score };
    setSession(updatedSession);
    setHistory(prev => [...prev, updatedSession]);
    setEvaluating(false);
  };

  const avgScore = history.length > 0
    ? Math.round(history.reduce((sum, h) => sum + (h.score || 0), 0) / history.length * 10) / 10
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium text-primary">AI Interview Coach</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Interview Practice</h1>
        <p className="text-muted-foreground mt-1">Practice with an AI coach that adapts to your role and gives instant feedback</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Config Panel */}
        <div className="space-y-5">
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" /> Session Setup
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Job Role *</label>
                <Input
                  placeholder="e.g. Senior Product Manager"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Company (optional)</label>
                <Input
                  placeholder="e.g. Google, Stripe..."
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Interview Type</label>
                <div className="grid grid-cols-1 gap-1.5">
                  {INTERVIEW_TYPES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setInterviewType(t.value)}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-all ${interviewType === t.value ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/30"}`}
                    >
                      <div>
                        <span className="text-xs font-medium">{t.label}</span>
                        <p className="text-[10px] text-muted-foreground">{t.desc}</p>
                      </div>
                      {interviewType === t.value && <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Difficulty</label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DIFFICULTY_LEVELS.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={sessionStarted ? generateQuestion : startSession}
                disabled={loading || !role.trim()}
                className="w-full rounded-xl gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {sessionStarted ? "Next Question" : "Start Session"}
              </Button>
            </CardContent>
          </Card>

          {/* Session Stats */}
          {history.length > 0 && (
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <BarChart className="w-4 h-4 text-primary" /> Session Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Questions answered</span>
                  <Badge variant="outline">{history.length}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Average score</span>
                  <Badge className={`${avgScore >= 7 ? "bg-emerald-50 text-emerald-700" : avgScore >= 5 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"} border-0`}>
                    {avgScore}/10
                  </Badge>
                </div>
                <Separator />
                <div className="space-y-1.5">
                  {history.map((h, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground truncate flex-1">Q{i + 1}: {h.question.substring(0, 30)}...</span>
                      <span className={`ml-2 font-semibold ${h.score >= 7 ? "text-emerald-600" : h.score >= 5 ? "text-amber-600" : "text-red-500"}`}>{h.score}/10</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Interview Area */}
        <div className="lg:col-span-2 space-y-5">
          {!sessionStarted ? (
            <Card className="border-dashed border-2">
              <CardContent className="p-16 text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Brain className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Ready to practice?</h3>
                <p className="text-muted-foreground max-w-sm mx-auto text-sm leading-relaxed">
                  Configure your session on the left, then start. The AI coach will ask you questions and give you detailed feedback on every answer.
                </p>
                <div className="grid grid-cols-3 gap-4 mt-8">
                  {[
                    { icon: MessageSquare, label: "Real questions" },
                    { icon: Zap, label: "Instant feedback" },
                    { icon: Star, label: "Score & tips" },
                  ].map((f) => (
                    <div key={f.label} className="flex flex-col items-center gap-2">
                      <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center">
                        <f.icon className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <span className="text-xs text-muted-foreground">{f.label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : loading ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground text-sm">Generating your question...</p>
              </CardContent>
            </Card>
          ) : session && (
            <>
              {/* Question Card */}
              <Card className="border-primary/20 bg-primary/[0.01]">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs capitalize">{interviewType}</Badge>
                        <Badge variant="outline" className="text-xs capitalize">{difficulty}</Badge>
                      </div>
                      <p className="font-medium text-base leading-relaxed">{session.question}</p>
                    </div>
                  </div>

                  {/* Hints (if no answer yet) */}
                  {!session.userAnswer && (
                    <details className="mt-4">
                      <summary className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors select-none">
                        <Lightbulb className="w-3.5 h-3.5" /> Show hint (what they're looking for)
                      </summary>
                      <div className="mt-3 p-3 bg-secondary rounded-xl space-y-2">
                        <p className="text-xs font-medium">{session.what_they_seek}</p>
                        <div className="space-y-1">
                          {session.key_points?.map((kp, i) => (
                            <div key={i} className="flex items-start gap-2">
                              <ChevronRight className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />
                              <p className="text-xs text-muted-foreground">{kp}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </details>
                  )}
                </CardContent>
              </Card>

              {/* Answer Area */}
              {!session.userAnswer ? (
                <Card>
                  <CardContent className="p-5">
                    <label className="text-xs font-medium text-muted-foreground mb-2 block">Your Answer</label>
                    <Textarea
                      ref={answerRef}
                      placeholder="Type your answer here. Be specific, use examples, and structure your thoughts clearly..."
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      rows={7}
                      className="resize-none text-sm"
                    />
                    <div className="flex items-center justify-between mt-3">
                      <p className="text-xs text-muted-foreground">{answer.length} characters</p>
                      <Button
                        onClick={submitAnswer}
                        disabled={evaluating || !answer.trim()}
                        className="rounded-xl gap-2"
                      >
                        {evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        {evaluating ? "Evaluating..." : "Submit Answer"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Answer submitted view */}
                  <Card className="border-border bg-secondary/30">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground">Your Answer</span>
                      </div>
                      <p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-wrap">{session.userAnswer}</p>
                    </CardContent>
                  </Card>

                  {/* Feedback Card */}
                  {session.feedback && (
                    <Card className="border-border">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-5">
                          <h3 className="font-bold flex items-center gap-2">
                            <Brain className="w-5 h-5 text-primary" /> AI Feedback
                          </h3>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">Score:</span>
                            <div className={`text-2xl font-extrabold ${session.feedback.score >= 7 ? "text-emerald-600" : session.feedback.score >= 5 ? "text-amber-600" : "text-red-500"}`}>
                              {session.feedback.score}<span className="text-sm font-normal text-muted-foreground">/10</span>
                            </div>
                          </div>
                        </div>

                        {session.feedback.strengths?.length > 0 && (
                          <div className="mb-4">
                            <h4 className="text-sm font-semibold flex items-center gap-2 text-emerald-700 mb-2">
                              <ThumbsUp className="w-3.5 h-3.5" /> What you did well
                            </h4>
                            <div className="space-y-1.5">
                              {session.feedback.strengths.map((s, i) => (
                                <div key={i} className="flex items-start gap-2 text-sm">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-foreground/80">{s}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {session.feedback.improvements?.length > 0 && (
                          <div className="mb-4">
                            <h4 className="text-sm font-semibold flex items-center gap-2 text-amber-700 mb-2">
                              <ThumbsDown className="w-3.5 h-3.5" /> Areas to improve
                            </h4>
                            <div className="space-y-1.5">
                              {session.feedback.improvements.map((s, i) => (
                                <div key={i} className="flex items-start gap-2 text-sm">
                                  <ChevronRight className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-foreground/80">{s}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {session.feedback.top_suggestion && (
                          <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 mb-4">
                            <p className="text-xs font-semibold text-primary mb-1">💡 Key Tip</p>
                            <p className="text-sm">{session.feedback.top_suggestion}</p>
                          </div>
                        )}

                        {session.feedback.ideal_answer && (
                          <details className="mt-2">
                            <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                              Show ideal answer outline
                            </summary>
                            <div className="mt-2 p-3 bg-secondary rounded-xl">
                              <p className="text-xs leading-relaxed text-foreground/80">{session.feedback.ideal_answer}</p>
                            </div>
                          </details>
                        )}

                        <Separator className="my-4" />
                        <Button onClick={generateQuestion} disabled={loading} className="w-full rounded-xl gap-2">
                          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                          Next Question
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Missing import fix
function BarChart(props) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
}