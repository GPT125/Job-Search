import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Briefcase, Send, Clock, CheckCircle2, XCircle, Eye,
  Sparkles, FileText, TrendingUp, Globe, Brain, Zap,
  Target, BarChart3, ChevronRight, Loader2, MessageSquare,
  BookOpen, Award, ArrowUpRight, RefreshCw
} from "lucide-react";
import JobCard from "@/components/jobs/JobCard";
import { toast } from "sonner";

const statusConfig = {
  applied: { label: "Applied", icon: Send, color: "bg-blue-50 text-blue-700 border-blue-200" },
  reviewing: { label: "Reviewing", icon: Eye, color: "bg-amber-50 text-amber-700 border-amber-200" },
  interview: { label: "Interview", icon: Clock, color: "bg-violet-50 text-violet-700 border-violet-200" },
  offered: { label: "Offered", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  rejected: { label: "Rejected", icon: XCircle, color: "bg-red-50 text-red-700 border-red-200" },
  withdrawn: { label: "Withdrawn", icon: XCircle, color: "bg-gray-50 text-gray-500 border-gray-200" },
};

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    base44.auth.me().then(async (u) => {
      setUser(u);
      const profiles = await base44.entities.CandidateProfile.filter({ created_by: u.email });
      if (profiles.length > 0) setProfile(profiles[0]);
    }).catch(() => {});
  }, []);

  const { data: applications = [], isLoading: loadingApps } = useQuery({
    queryKey: ["my-applications"],
    queryFn: () => base44.entities.Application.filter({ created_by: user?.email }, "-created_date", 50),
    enabled: !!user,
  });

  const { data: jobs = [], isLoading: loadingJobs } = useQuery({
    queryKey: ["recommended-jobs"],
    queryFn: () => base44.entities.Job.list("-created_date", 6),
  });

  const { data: savedJobs = [] } = useQuery({
    queryKey: ["saved-jobs"],
    queryFn: () => base44.entities.SavedJob.filter({ created_by: user?.email }, "-created_date", 10),
    enabled: !!user,
  });

  const generateInsights = async () => {
    if (!applications.length) { toast.info("Apply to some jobs first!"); return; }
    setLoadingInsights(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Analyze this job seeker's application data and give actionable career advice:

Applications: ${applications.length} total
Status breakdown: ${Object.entries(
  applications.reduce((acc, a) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc; }, {})
).map(([k, v]) => `${k}: ${v}`).join(", ")}
Companies applied to: ${[...new Set(applications.map(a => a.company_name))].slice(0, 5).join(", ")}
Profile headline: ${profile?.headline || "Not set"}
Skills: ${(profile?.skills || []).slice(0, 8).join(", ") || "Not set"}

Give:
1. A short 1-sentence assessment of their job search health
2. Three specific, actionable tips to improve their success rate
3. One thing they're doing well
4. An estimated time to offer if they keep this pace`,
      response_json_schema: {
        type: "object",
        properties: {
          assessment: { type: "string" },
          tips: { type: "array", items: { type: "string" } },
          strength: { type: "string" },
          time_estimate: { type: "string" }
        }
      }
    });
    setAiInsights(result);
    setLoadingInsights(false);
  };

  const stats = [
    { label: "Total Applied", value: applications.length, icon: Send, color: "text-primary", bg: "bg-primary/10" },
    { label: "In Review", value: applications.filter(a => ["reviewing", "interview"].includes(a.status)).length, icon: Eye, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Interviews", value: applications.filter(a => a.status === "interview").length, icon: Clock, color: "text-violet-600", bg: "bg-violet-50" },
    { label: "Offers", value: applications.filter(a => a.status === "offered").length, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  const successRate = applications.length > 0
    ? Math.round((applications.filter(a => ["interview", "offered"].includes(a.status)).length / applications.length) * 100)
    : 0;

  const profileStrength = profile
    ? Math.min(100, [
        profile.headline, profile.summary, profile.avatar_url,
        profile.skills?.length > 0, profile.work_history?.length > 0,
        profile.education_history?.length > 0, profile.resume_url
      ].filter(Boolean).length * 14)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""} 👋
          </h1>
          <p className="text-muted-foreground mt-1">Here's your career command center</p>
        </div>
        <div className="flex gap-2">
          <Link to="/job-search">
            <Button className="rounded-full gap-2" size="sm">
              <Globe className="w-4 h-4" /> Find Jobs
            </Button>
          </Link>
          <Link to="/interview-prep">
            <Button variant="outline" className="rounded-full gap-2" size="sm">
              <MessageSquare className="w-4 h-4" /> Interview Prep
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-border">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center flex-shrink-0`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="applications">
            <TabsList className="bg-secondary rounded-xl w-full">
              <TabsTrigger value="applications" className="flex-1 rounded-lg gap-2 text-xs sm:text-sm">
                <Briefcase className="w-4 h-4" /> Applications
              </TabsTrigger>
              <TabsTrigger value="recommended" className="flex-1 rounded-lg gap-2 text-xs sm:text-sm">
                <Sparkles className="w-4 h-4" /> Recommended
              </TabsTrigger>
              <TabsTrigger value="saved" className="flex-1 rounded-lg gap-2 text-xs sm:text-sm">
                <BookOpen className="w-4 h-4" /> Saved
              </TabsTrigger>
            </TabsList>

            <TabsContent value="applications" className="mt-4">
              {loadingApps ? (
                <div className="space-y-3">{Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
              ) : applications.length === 0 ? (
                <Card className="border-dashed border-2">
                  <CardContent className="p-12 text-center">
                    <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold">No applications yet</h3>
                    <p className="text-muted-foreground mt-1 text-sm">Start applying to jobs to track them here</p>
                    <Link to="/job-search"><Button className="mt-4 rounded-full gap-2"><Globe className="w-4 h-4" /> Find Jobs</Button></Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => {
                    const config = statusConfig[app.status] || statusConfig.applied;
                    return (
                      <Card key={app.id} className="border-border hover:shadow-md transition-all hover:-translate-y-0.5">
                        <CardContent className="p-5">
                          <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold truncate">{app.job_title}</h3>
                              <p className="text-sm text-muted-foreground">{app.company_name}</p>
                            </div>
                            <div className="flex items-center gap-2 ml-3">
                              {app.ai_match_score && (
                                <Badge variant="outline" className="gap-1 text-xs">
                                  <Zap className="w-2.5 h-2.5 text-amber-500" /> {app.ai_match_score}%
                                </Badge>
                              )}
                              <Badge className={`${config.color} border gap-1 text-xs`}>
                                <config.icon className="w-3 h-3" /> {config.label}
                              </Badge>
                            </div>
                          </div>
                          {app.status === "interview" && (
                            <div className="mt-3 pt-3 border-t border-border flex gap-2">
                              <Link to="/interview-prep">
                                <Button size="sm" variant="outline" className="rounded-full text-xs gap-1.5">
                                  <Brain className="w-3 h-3" /> Prep with AI
                                </Button>
                              </Link>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="recommended" className="mt-4">
              {loadingJobs ? (
                <div className="space-y-3">{Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
              ) : (
                <div className="space-y-3">
                  {jobs.map((job) => <JobCard key={job.id} job={job} />)}
                  {jobs.length === 0 && (
                    <Card className="border-dashed border-2">
                      <CardContent className="p-10 text-center">
                        <p className="text-muted-foreground text-sm">No internal jobs posted yet.</p>
                        <Link to="/job-search"><Button className="mt-3 rounded-full" size="sm">Search the web instead</Button></Link>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="saved" className="mt-4">
              {savedJobs.length === 0 ? (
                <Card className="border-dashed border-2">
                  <CardContent className="p-10 text-center">
                    <BookOpen className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">Save jobs from AI Search to see them here.</p>
                    <Link to="/job-search"><Button className="mt-3 rounded-full gap-2" size="sm"><Globe className="w-3 h-3" /> AI Search</Button></Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {savedJobs.map((sj) => (
                    <Card key={sj.id} className="border-border">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-sm">{sj.job_title}</h3>
                          <p className="text-xs text-muted-foreground">{sj.company_name}</p>
                          {sj.notes && <p className="text-xs text-muted-foreground mt-1 italic">{sj.notes}</p>}
                        </div>
                        <Badge variant="outline" className="text-xs capitalize">{sj.source}</Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Profile Strength */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" /> Profile Strength
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl font-bold">{profileStrength}%</span>
                <Badge variant="outline" className="text-xs">
                  {profileStrength < 50 ? "Beginner" : profileStrength < 80 ? "Intermediate" : "Strong"}
                </Badge>
              </div>
              <Progress value={profileStrength} className="h-2 mb-3" />
              <p className="text-xs text-muted-foreground mb-3">
                {profileStrength < 100 ? "Complete your profile to get more visibility from recruiters." : "Your profile is complete!"}
              </p>
              <Link to="/profile">
                <Button size="sm" variant="outline" className="w-full rounded-lg text-xs gap-1.5">
                  <ArrowUpRight className="w-3 h-3" /> Improve Profile
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Success Rate */}
          {applications.length > 0 && (
            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-primary" /> Pipeline Health
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                {Object.entries(statusConfig).map(([key, cfg]) => {
                  const count = applications.filter(a => a.status === key).length;
                  if (count === 0) return null;
                  return (
                    <div key={key} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <cfg.icon className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs">{cfg.label}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">{count}</Badge>
                    </div>
                  );
                })}
                <div className="pt-2 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Interview rate</span>
                    <span className="text-xs font-bold text-primary">{successRate}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* AI Career Advisor */}
          <Card className="border-primary/20 bg-primary/[0.02]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Brain className="w-4 h-4 text-primary" /> AI Career Advisor
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {!aiInsights ? (
                <>
                  <p className="text-xs text-muted-foreground mb-3">
                    Get personalized AI analysis of your job search strategy and actionable tips to improve your success rate.
                  </p>
                  <Button
                    size="sm"
                    className="w-full rounded-lg gap-1.5 text-xs"
                    onClick={generateInsights}
                    disabled={loadingInsights}
                  >
                    {loadingInsights ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    {loadingInsights ? "Analyzing..." : "Analyze My Job Search"}
                  </Button>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 bg-primary/5 rounded-xl">
                    <p className="text-xs leading-relaxed">{aiInsights.assessment}</p>
                  </div>
                  {aiInsights.strength && (
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-foreground/80">{aiInsights.strength}</p>
                    </div>
                  )}
                  {aiInsights.tips?.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <ChevronRight className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-foreground/80">{tip}</p>
                    </div>
                  ))}
                  {aiInsights.time_estimate && (
                    <div className="flex items-center gap-2 pt-2 border-t border-border">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">{aiInsights.time_estimate}</p>
                    </div>
                  )}
                  <button onClick={() => setAiInsights(null)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    <RefreshCw className="w-3 h-3" /> Refresh
                  </button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              {[
                { to: "/job-search", icon: Globe, label: "Search jobs with AI" },
                { to: "/interview-prep", icon: MessageSquare, label: "Practice interviews" },
                { to: "/profile", icon: Award, label: "Update your profile" },
                { to: "/feed", icon: TrendingUp, label: "Browse network feed" },
              ].map((action) => (
                <Link key={action.to} to={action.to}>
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary transition-colors text-left">
                    <action.icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">{action.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground ml-auto" />
                  </button>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}