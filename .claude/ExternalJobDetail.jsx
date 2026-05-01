import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin, DollarSign, Building2, Clock, Briefcase, ExternalLink,
  Sparkles, Send, Loader2, CheckCircle2, Bookmark, BookmarkCheck,
  Users, Heart, X, Star, Globe, ChevronRight, FileText, Zap
} from "lucide-react";
import { toast } from "sonner";

export default function ExternalJobDetail({ job, onClose, user, onSave, isSaved }) {
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [tailoredResume, setTailoredResume] = useState("");
  const [generatingCL, setGeneratingCL] = useState(false);
  const [generatingResume, setGeneratingResume] = useState(false);
  const [applied, setApplied] = useState(false);

  const generateCoverLetter = async () => {
    setGeneratingCL(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Write a compelling, tailored cover letter (max 250 words) for this job:

Job Title: ${job.title}
Company: ${job.company_name}
Company Description: ${job.company_description || ""}
What Employer Seeks: ${job.what_employer_seeks || ""}
Required Skills: ${(job.skills || []).join(", ")}
Key Responsibilities: ${(job.responsibilities || []).join("; ")}

Write in first person, be professional yet personable. Start with a strong hook. Highlight how the candidate's background aligns with what the employer needs. Show genuine interest in the company.`,
    });
    setCoverLetter(result);
    setGeneratingCL(false);
  };

  const generateTailoredResume = async () => {
    setGeneratingResume(true);
    // Get user profile
    let profile = null;
    if (user) {
      const profiles = await base44.entities.CandidateProfile.filter({ created_by: user.email });
      if (profiles.length > 0) profile = profiles[0];
    }

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Create a tailored resume summary and bullet points optimized for this specific job:

JOB: ${job.title} at ${job.company_name}
Required Skills: ${(job.skills || []).join(", ")}
Key Qualifications: ${(job.required_qualifications || []).join("; ")}
What Employer Seeks: ${job.what_employer_seeks || ""}

${profile ? `CANDIDATE PROFILE:
- Headline: ${profile.headline || "Not specified"}
- Skills: ${(profile.skills || []).join(", ")}
- Experience: ${profile.experience_years || 0} years
- Summary: ${profile.summary || ""}` : "Assume a qualified candidate with relevant experience."}

Generate:
1. A powerful 3-sentence professional summary tailored to this job
2. 5 achievement-focused bullet points that align with job requirements (use action verbs + quantifiable results)
3. Which of their skills best match this role (top 8)
4. Keywords from the job description to include (ATS optimization)
5. One thing to emphasize most strongly in the application`,
      response_json_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          bullet_points: { type: "array", items: { type: "string" } },
          matching_skills: { type: "array", items: { type: "string" } },
          ats_keywords: { type: "array", items: { type: "string" } },
          key_emphasis: { type: "string" }
        }
      }
    });

    setTailoredResume(result);
    setGeneratingResume(false);
  };

  const submitApplication = async () => {
    await base44.entities.Application.create({
      job_id: job.id || job.title,
      job_title: job.title,
      company_name: job.company_name,
      cover_letter: coverLetter,
      status: "applied",
    });
    setApplied(true);
    setShowApply(false);
    toast.success("Application tracked!");
  };

  const locationTypeColors = {
    remote: "bg-emerald-50 text-emerald-700 border-emerald-200",
    hybrid: "bg-amber-50 text-amber-700 border-amber-200",
    onsite: "bg-blue-50 text-blue-700 border-blue-200",
  };
  const locKey = (job.location_type || "").toLowerCase();

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden sticky top-24">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold leading-tight">{job.title}</h2>
              <p className="text-base text-muted-foreground mt-0.5">{job.company_name}</p>
              {job.industry && <p className="text-xs text-muted-foreground mt-0.5">{job.industry} · {job.company_size || "Company"}</p>}
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {job.location && (
            <Badge variant="outline" className="gap-1"><MapPin className="w-3 h-3" /> {job.location}</Badge>
          )}
          {job.location_type && (
            <Badge variant="outline" className={`gap-1 capitalize ${locationTypeColors[locKey] || ""}`}>
              {job.location_type}
            </Badge>
          )}
          {job.salary_range && (
            <Badge variant="outline" className="gap-1"><DollarSign className="w-3 h-3" /> {job.salary_range}</Badge>
          )}
          {job.job_type && (
            <Badge variant="outline" className="gap-1 capitalize"><Briefcase className="w-3 h-3" /> {job.job_type}</Badge>
          )}
          {job.experience_level && (
            <Badge variant="outline" className="capitalize">{job.experience_level}</Badge>
          )}
          {job.posted_date && (
            <Badge variant="outline" className="gap-1"><Clock className="w-3 h-3" /> {job.posted_date}</Badge>
          )}
        </div>

        <div className="flex gap-2">
          {applied ? (
            <Button size="sm" disabled className="rounded-xl gap-1.5"><CheckCircle2 className="w-4 h-4" /> Applied</Button>
          ) : (
            <Button size="sm" className="rounded-xl gap-1.5" onClick={() => { if (!user) { base44.auth.redirectToLogin(); return; } setShowApply(true); }}>
              <Send className="w-4 h-4" /> Apply Now
            </Button>
          )}
          {job.application_url && (
            <a href={job.application_url} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="outline" className="rounded-xl gap-1.5">
                <ExternalLink className="w-4 h-4" /> Apply Directly
              </Button>
            </a>
          )}
          <Button size="sm" variant="outline" className="rounded-xl gap-1.5" onClick={onSave}>
            {isSaved ? <BookmarkCheck className="w-4 h-4 text-primary" /> : <Bookmark className="w-4 h-4" />}
            {isSaved ? "Saved" : "Save"}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-h-[calc(100vh-420px)] overflow-y-auto">
        <Tabs defaultValue="overview" className="p-6 pt-4">
          <TabsList className="mb-4 bg-secondary rounded-xl w-full">
            <TabsTrigger value="overview" className="flex-1 rounded-lg text-xs">Overview</TabsTrigger>
            <TabsTrigger value="details" className="flex-1 rounded-lg text-xs">Details</TabsTrigger>
            <TabsTrigger value="company" className="flex-1 rounded-lg text-xs">Company</TabsTrigger>
            <TabsTrigger value="ai-tools" className="flex-1 rounded-lg text-xs gap-1"><Zap className="w-3 h-3" />AI Tools</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-5 mt-0">
            {job.what_employer_seeks && (
              <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl">
                <h4 className="text-sm font-semibold flex items-center gap-2 mb-2"><Star className="w-4 h-4 text-primary" /> What the Employer is Looking For</h4>
                <p className="text-sm text-foreground/80 leading-relaxed">{job.what_employer_seeks}</p>
              </div>
            )}
            {job.responsibilities?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-2">Key Responsibilities</h4>
                <ul className="space-y-1.5">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                      <ChevronRight className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" /> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {job.skills?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-2">Required Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {job.skills.map(s => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="details" className="space-y-5 mt-0">
            {job.required_qualifications?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-2">Required Qualifications</h4>
                <ul className="space-y-1.5">
                  {job.required_qualifications.map((q, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" /> {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {job.preferred_qualifications?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-2">Preferred Qualifications</h4>
                <ul className="space-y-1.5">
                  {job.preferred_qualifications.map((q, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                      <Star className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" /> {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {job.benefits?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-2">Benefits & Perks</h4>
                <div className="flex flex-wrap gap-1.5">
                  {job.benefits.map((b, i) => (
                    <Badge key={i} variant="outline" className="text-xs gap-1"><Heart className="w-2.5 h-2.5 text-rose-400" /> {b}</Badge>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="company" className="space-y-5 mt-0">
            {job.company_description && (
              <div>
                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><Building2 className="w-4 h-4" /> About {job.company_name}</h4>
                <p className="text-sm text-foreground/80 leading-relaxed">{job.company_description}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              {job.industry && (
                <div className="p-3 bg-secondary rounded-xl">
                  <p className="text-xs text-muted-foreground">Industry</p>
                  <p className="text-sm font-medium mt-0.5">{job.industry}</p>
                </div>
              )}
              {job.company_size && (
                <div className="p-3 bg-secondary rounded-xl">
                  <p className="text-xs text-muted-foreground">Company Size</p>
                  <p className="text-sm font-medium mt-0.5">{job.company_size} employees</p>
                </div>
              )}
            </div>
            {job.company_culture && (
              <div>
                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><Heart className="w-4 h-4 text-rose-400" /> Culture</h4>
                <p className="text-sm text-foreground/80 leading-relaxed">{job.company_culture}</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="ai-tools" className="space-y-5 mt-0">
            {/* Tailored Resume */}
            <div className="p-4 border border-border rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-semibold flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> AI Resume Tailor</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Customize your resume for this specific job</p>
                </div>
                <Button size="sm" variant="outline" onClick={generateTailoredResume} disabled={generatingResume} className="gap-1.5 flex-shrink-0">
                  {generatingResume ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  Tailor
                </Button>
              </div>
              {tailoredResume && (
                <div className="space-y-4 mt-3 p-3 bg-secondary/50 rounded-lg">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Tailored Summary</p>
                    <p className="text-sm leading-relaxed">{tailoredResume.summary}</p>
                  </div>
                  {tailoredResume.bullet_points?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Achievement Bullets</p>
                      <ul className="space-y-1">
                        {tailoredResume.bullet_points.map((b, i) => (
                          <li key={i} className="text-xs flex items-start gap-1.5"><ChevronRight className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {tailoredResume.ats_keywords?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">ATS Keywords to Include</p>
                      <div className="flex flex-wrap gap-1">
                        {tailoredResume.ats_keywords.map(k => <Badge key={k} variant="outline" className="text-xs">{k}</Badge>)}
                      </div>
                    </div>
                  )}
                  {tailoredResume.key_emphasis && (
                    <div className="p-2.5 bg-primary/5 rounded-lg border border-primary/10">
                      <p className="text-xs font-semibold text-primary mb-1">Key Emphasis</p>
                      <p className="text-xs">{tailoredResume.key_emphasis}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cover Letter */}
            <div className="p-4 border border-border rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-semibold flex items-center gap-2"><Sparkles className="w-4 h-4 text-violet-500" /> AI Cover Letter</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Personalized for this exact role</p>
                </div>
                <Button size="sm" variant="outline" onClick={generateCoverLetter} disabled={generatingCL} className="gap-1.5 flex-shrink-0">
                  {generatingCL ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  Generate
                </Button>
              </div>
              {coverLetter && (
                <Textarea value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={8} className="mt-2 text-sm" />
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Apply Dialog */}
      <Dialog open={showApply} onOpenChange={setShowApply}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Apply to {job.title} at {job.company_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Cover Letter</label>
              <Button variant="outline" size="sm" onClick={generateCoverLetter} disabled={generatingCL} className="gap-1.5">
                {generatingCL ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                AI Generate
              </Button>
            </div>
            <Textarea placeholder="Write or generate a cover letter..." value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={8} />
            <div className="flex gap-2">
              {job.application_url && (
                <a href={job.application_url} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button variant="outline" className="w-full rounded-xl gap-1.5">
                    <ExternalLink className="w-4 h-4" /> Apply on Site
                  </Button>
                </a>
              )}
              <Button className="flex-1 rounded-xl" onClick={submitApplication}>
                <Send className="w-4 h-4 mr-2" /> Track Application
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}