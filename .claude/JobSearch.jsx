import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search, Sparkles, MapPin, DollarSign, Clock, Building2,
  ExternalLink, Bookmark, BookmarkCheck, Briefcase, Filter,
  Globe, Zap
} from "lucide-react";
import { toast } from "sonner";
import ExternalJobDetail from "@/components/jobs/ExternalJobDetail";

const QUICK_SEARCHES = ["Software Engineer", "Product Manager", "Data Scientist", "UX Designer", "Marketing Manager", "Sales Director", "DevOps Engineer", "Cybersecurity Analyst"];

export default function JobSearch() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("any");
  const [experience, setExperience] = useState("any");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const searchJobs = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    setResults([]);

    const prompt = `Find 12 real, currently active job listings for: "${query}"${location ? ` in ${location}` : ""}${jobType !== "any" ? `, ${jobType}` : ""}${experience !== "any" ? `, ${experience} level` : ""}.

Return a JSON object with a "jobs" array. Each job must have these fields (keep values concise):
- id: unique string
- title, company_name, industry, company_size (e.g. "500-1000")
- company_description: 1-2 sentences
- location, location_type (remote/hybrid/onsite)
- salary_range (e.g. "$120k-$160k"), job_type, experience_level
- posted_date (e.g. "3 days ago")
- skills: array of 5-6 strings
- responsibilities: array of 4 strings
- required_qualifications: array of 4 strings
- preferred_qualifications: array of 3 strings
- benefits: array of 4 strings
- what_employer_seeks: 1-2 sentences
- company_culture: 1 sentence
- application_url: realistic URL`;

    const data = await base44.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: true,
      model: "gemini_3_flash",
      response_json_schema: {
        type: "object",
        properties: {
          jobs: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                title: { type: "string" },
                company_name: { type: "string" },
                company_description: { type: "string" },
                company_size: { type: "string" },
                company_culture: { type: "string" },
                industry: { type: "string" },
                location: { type: "string" },
                location_type: { type: "string" },
                salary_range: { type: "string" },
                job_type: { type: "string" },
                experience_level: { type: "string" },
                posted_date: { type: "string" },
                responsibilities: { type: "array", items: { type: "string" } },
                required_qualifications: { type: "array", items: { type: "string" } },
                preferred_qualifications: { type: "array", items: { type: "string" } },
                benefits: { type: "array", items: { type: "string" } },
                skills: { type: "array", items: { type: "string" } },
                what_employer_seeks: { type: "string" },
                application_url: { type: "string" }
              }
            }
          }
        }
      }
    });

    setResults(data.jobs || []);
    setLoading(false);
  };

  const saveJob = async (job) => {
    if (!user) { base44.auth.redirectToLogin(); return; }
    await base44.entities.SavedJob.create({
      job_id: job.id || "",
      job_title: job.title,
      company_name: job.company_name,
      job_data: JSON.stringify(job),
      source: "external"
    });
    setSavedIds(prev => new Set([...prev, job.id || job.title]));
    toast.success("Job saved!");
  };

  const locationTypeColors = {
    remote: "bg-emerald-50 text-emerald-700 border-emerald-200",
    hybrid: "bg-amber-50 text-amber-700 border-amber-200",
    onsite: "bg-blue-50 text-blue-700 border-blue-200",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Globe className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium text-primary">AI-Powered Internet Job Search</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Search Every Job on the Internet</h1>
        <p className="text-muted-foreground mt-1">Our AI searches the entire web in real-time to find you the most relevant opportunities</p>
      </div>

      {/* Search Bar */}
      <Card className="mb-6 border-primary/20 shadow-lg shadow-primary/5">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Job title, skill, or keyword..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchJobs()}
                className="pl-10 h-12 text-base rounded-xl"
              />
            </div>
            <div className="relative w-full md:w-56">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
              <Input
                placeholder="Location (or leave blank)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-10 h-12 rounded-xl"
              />
            </div>
            <Select value={jobType} onValueChange={setJobType}>
              <SelectTrigger className="w-full md:w-40 h-12 rounded-xl"><SelectValue placeholder="Job Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Type</SelectItem>
                <SelectItem value="full-time">Full-time</SelectItem>
                <SelectItem value="part-time">Part-time</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
                <SelectItem value="internship">Internship</SelectItem>
              </SelectContent>
            </Select>
            <Select value={experience} onValueChange={setExperience}>
              <SelectTrigger className="w-full md:w-40 h-12 rounded-xl"><SelectValue placeholder="Experience" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Level</SelectItem>
                <SelectItem value="entry">Entry Level</SelectItem>
                <SelectItem value="mid">Mid Level</SelectItem>
                <SelectItem value="senior">Senior</SelectItem>
                <SelectItem value="executive">Executive</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={searchJobs} disabled={loading || !query.trim()} size="lg" className="h-12 px-8 rounded-xl gap-2 flex-shrink-0">
              {loading ? <><Sparkles className="w-4 h-4 animate-pulse" /> Searching...</> : <><Search className="w-4 h-4" /> Search</>}
            </Button>
          </div>

          {/* Quick searches */}
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-xs text-muted-foreground flex items-center gap-1"><Zap className="w-3 h-3" /> Quick:</span>
            {QUICK_SEARCHES.map(q => (
              <button key={q} onClick={() => { setQuery(q); }} className="text-xs px-3 py-1 rounded-full bg-secondary hover:bg-primary/10 hover:text-primary transition-colors">
                {q}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-sm text-muted-foreground mb-6">
            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
            <span>Searching across the internet for <strong>"{query}"</strong> jobs...</span>
          </div>
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      )}

      {/* Results */}
      {!loading && searched && (
        <div className="flex gap-6">
          {/* Job List */}
          <div className={`${selectedJob ? "hidden md:block md:w-2/5 lg:w-2/5" : "w-full"} space-y-3`}>
            <p className="text-sm text-muted-foreground mb-2">{results.length} jobs found</p>
            {results.map((job, i) => {
              const isSaved = savedIds.has(job.id || job.title);
              const locKey = (job.location_type || "").toLowerCase();
              return (
                <Card
                  key={i}
                  onClick={() => setSelectedJob(job)}
                  className={`cursor-pointer transition-all hover:shadow-md hover:border-primary/20 ${selectedJob?.title === job.title && selectedJob?.company_name === job.company_name ? "border-primary shadow-md" : ""}`}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground truncate">{job.title}</h3>
                        <p className="text-sm text-muted-foreground">{job.company_name}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {job.location && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" /> {job.location}
                            </span>
                          )}
                          {job.location_type && (
                            <Badge variant="outline" className={`text-xs ${locationTypeColors[locKey] || ""}`}>
                              {job.location_type}
                            </Badge>
                          )}
                          {job.salary_range && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <DollarSign className="w-3 h-3" /> {job.salary_range}
                            </span>
                          )}
                        </div>
                        {job.posted_date && (
                          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {job.posted_date}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); saveJob(job); }}
                        className="flex-shrink-0 p-1.5 rounded-lg hover:bg-secondary transition-colors"
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4 text-primary" /> : <Bookmark className="w-4 h-4 text-muted-foreground" />}
                      </button>
                    </div>
                    {job.skills && job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {job.skills.slice(0, 3).map(s => (
                          <Badge key={s} variant="secondary" className="text-xs font-normal">{s}</Badge>
                        ))}
                        {job.skills.length > 3 && <Badge variant="secondary" className="text-xs font-normal">+{job.skills.length - 3}</Badge>}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Job Detail Panel */}
          {selectedJob && (
            <div className="flex-1 min-w-0">
              <ExternalJobDetail job={selectedJob} onClose={() => setSelectedJob(null)} user={user} onSave={() => saveJob(selectedJob)} isSaved={savedIds.has(selectedJob.id || selectedJob.title)} />
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!loading && !searched && (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Globe className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-xl font-semibold">Search the entire job market</h3>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">Our AI scans millions of job listings across the web in real-time, giving you the freshest opportunities.</p>
        </div>
      )}
    </div>
  );
}