import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  MapPin, DollarSign, Building2, Clock, Briefcase, ArrowLeft,
  Sparkles, Send, Loader2, BookOpen, CheckCircle2
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import ReactMarkdown from "react-markdown";

export default function JobDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const jobId = window.location.pathname.split("/jobs/")[1];
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [generatingCL, setGeneratingCL] = useState(false);
  const [applied, setApplied] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", jobId],
    queryFn: async () => {
      const jobs = await base44.entities.Job.list();
      return jobs.find((j) => j.id === jobId);
    },
    enabled: !!jobId,
  });

  const applyMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.Application.create({
        job_id: job.id,
        job_title: job.title,
        company_name: job.company_name,
        cover_letter: coverLetter,
        status: "applied",
      });
    },
    onSuccess: () => {
      setApplied(true);
      setShowApply(false);
    },
  });

  const generateCoverLetter = async () => {
    setGeneratingCL(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Write a compelling, concise cover letter (max 200 words) for this job:
      
Job Title: ${job.title}
Company: ${job.company_name}
Description: ${job.description?.substring(0, 500)}
Requirements: ${job.requirements?.substring(0, 300) || "Not specified"}

Write in first person, be professional but personable. Start with a strong hook, not "I am writing to apply...". Highlight relevant skills.`,
    });
    setCoverLetter(result);
    setGeneratingCL(false);
  };

  const formatSalary = (min, max) => {
    if (!min && !max) return null;
    const fmt = (n) => `$${(n / 1000).toFixed(0)}k`;
    if (min && max) return `${fmt(min)} – ${fmt(max)}/yr`;
    if (min) return `From ${fmt(min)}/yr`;
    return `Up to ${fmt(max)}/yr`;
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold">Job not found</h2>
        <Link to="/jobs"><Button variant="outline" className="mt-4">Back to Jobs</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </Link>

      <div className="bg-card border border-border rounded-2xl p-8">
        <div className="flex items-start gap-5">
          {job.company_logo ? (
            <img src={job.company_logo} alt={job.company_name} className="w-16 h-16 rounded-xl object-cover border border-border" />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="w-7 h-7 text-primary" />
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{job.title}</h1>
            <p className="text-lg text-muted-foreground mt-1">{job.company_name}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-6">
          {job.location && (
            <Badge variant="outline" className="gap-1 px-3 py-1.5">
              <MapPin className="w-3 h-3" /> {job.location}
            </Badge>
          )}
          {job.location_type && (
            <Badge variant="outline" className="gap-1 px-3 py-1.5 capitalize">
              {job.location_type}
            </Badge>
          )}
          {formatSalary(job.salary_min, job.salary_max) && (
            <Badge variant="outline" className="gap-1 px-3 py-1.5">
              <DollarSign className="w-3 h-3" /> {formatSalary(job.salary_min, job.salary_max)}
            </Badge>
          )}
          {job.job_type && (
            <Badge variant="outline" className="gap-1 px-3 py-1.5 capitalize">
              <Briefcase className="w-3 h-3" /> {job.job_type}
            </Badge>
          )}
          {job.experience_level && (
            <Badge variant="outline" className="gap-1 px-3 py-1.5 capitalize">
              <BookOpen className="w-3 h-3" /> {job.experience_level}
            </Badge>
          )}
          {job.created_date && (
            <Badge variant="outline" className="gap-1 px-3 py-1.5">
              <Clock className="w-3 h-3" /> {formatDistanceToNow(new Date(job.created_date), { addSuffix: true })}
            </Badge>
          )}
        </div>

        {job.skills && job.skills.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="text-sm">{skill}</Badge>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 mt-8">
          {applied ? (
            <Button size="lg" className="rounded-xl" disabled>
              <CheckCircle2 className="w-4 h-4 mr-2" /> Applied
            </Button>
          ) : (
            <Button size="lg" className="rounded-xl" onClick={() => {
              if (!user) { base44.auth.redirectToLogin(); return; }
              setShowApply(true);
            }}>
              <Send className="w-4 h-4 mr-2" /> Apply Now
            </Button>
          )}
        </div>
      </div>

      <div className="mt-8 bg-card border border-border rounded-2xl p-8">
        <h2 className="text-xl font-bold mb-4">Job Description</h2>
        <div className="prose prose-sm max-w-none text-foreground/80 leading-relaxed">
          <ReactMarkdown>{job.description || ""}</ReactMarkdown>
        </div>
        {job.requirements && (
          <>
            <h2 className="text-xl font-bold mt-8 mb-4">Requirements</h2>
            <div className="prose prose-sm max-w-none text-foreground/80 leading-relaxed">
              <ReactMarkdown>{job.requirements}</ReactMarkdown>
            </div>
          </>
        )}
      </div>

      <Dialog open={showApply} onOpenChange={setShowApply}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Apply to {job.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Cover Letter</label>
              <Button variant="outline" size="sm" onClick={generateCoverLetter} disabled={generatingCL} className="gap-1.5">
                {generatingCL ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                AI Generate
              </Button>
            </div>
            <Textarea
              placeholder="Write your cover letter or use AI to generate one..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={8}
            />
            <Button
              className="w-full rounded-xl"
              onClick={() => applyMutation.mutate()}
              disabled={applyMutation.isPending}
            >
              {applyMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
              Submit Application
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}