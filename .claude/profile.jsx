import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Upload, Sparkles, Loader2, X, Plus, Save, FileText,
  Link as LinkIcon, Github, Linkedin, Globe, Twitter,
  Briefcase, GraduationCap, Award, Languages, MapPin,
  Phone, Camera, Edit2, CheckCircle2, TrendingUp
} from "lucide-react";

export default function Profile() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [newLanguage, setNewLanguage] = useState("");
  const [editingWork, setEditingWork] = useState(null);
  const [editingEdu, setEditingEdu] = useState(null);
  const [editingCert, setEditingCert] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [form, setForm] = useState({
    headline: "", summary: "", avatar_url: "", cover_image_url: "",
    location: "", website: "", linkedin_url: "", github_url: "", twitter_url: "",
    phone: "", skills: [], experience_years: 0, education: "",
    work_history: [], education_history: [], certifications: [], languages: [],
    desired_role: "", desired_salary_min: 0, desired_salary_max: 0,
    preferred_location_type: "any", is_actively_looking: true,
    open_to_work: false, resume_url: "",
  });

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => base44.entities.CandidateProfile.filter({ created_by: user?.email }),
    enabled: !!user,
  });

  useEffect(() => {
    if (profiles.length > 0) {
      const p = profiles[0];
      setForm(prev => ({
        ...prev,
        headline: p.headline || "",
        summary: p.summary || "",
        avatar_url: p.avatar_url || "",
        cover_image_url: p.cover_image_url || "",
        location: p.location || "",
        website: p.website || "",
        linkedin_url: p.linkedin_url || "",
        github_url: p.github_url || "",
        twitter_url: p.twitter_url || "",
        phone: p.phone || "",
        skills: p.skills || [],
        experience_years: p.experience_years || 0,
        education: p.education || "",
        work_history: p.work_history || [],
        education_history: p.education_history || [],
        certifications: p.certifications || [],
        languages: p.languages || [],
        desired_role: p.desired_role || "",
        desired_salary_min: p.desired_salary_min || 0,
        desired_salary_max: p.desired_salary_max || 0,
        preferred_location_type: p.preferred_location_type || "any",
        is_actively_looking: p.is_actively_looking !== false,
        open_to_work: p.open_to_work || false,
        resume_url: p.resume_url || "",
      }));
    }
  }, [profiles]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (profiles.length > 0) {
        await base44.entities.CandidateProfile.update(profiles[0].id, form);
      } else {
        await base44.entities.CandidateProfile.create(form);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-profile"] });
      toast.success("Profile saved!");
    },
  });

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm((prev) => ({ ...prev, resume_url: file_url }));
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Parse this resume and extract all structured data possible.`,
      file_urls: [file_url],
      response_json_schema: {
        type: "object",
        properties: {
          headline: { type: "string" },
          summary: { type: "string" },
          skills: { type: "array", items: { type: "string" } },
          experience_years: { type: "number" },
          education: { type: "string" },
          desired_role: { type: "string" },
          location: { type: "string" },
          phone: { type: "string" },
          languages: { type: "array", items: { type: "string" } },
          work_history: {
            type: "array",
            items: {
              type: "object",
              properties: {
                company: { type: "string" }, title: { type: "string" },
                start_date: { type: "string" }, end_date: { type: "string" },
                current: { type: "boolean" }, description: { type: "string" }
              }
            }
          },
          education_history: {
            type: "array",
            items: {
              type: "object",
              properties: {
                institution: { type: "string" }, degree: { type: "string" },
                field: { type: "string" }, start_year: { type: "number" }, end_year: { type: "number" }
              }
            }
          },
          certifications: {
            type: "array",
            items: {
              type: "object",
              properties: { name: { type: "string" }, issuer: { type: "string" }, year: { type: "number" } }
            }
          }
        },
      },
    });
    setForm((prev) => ({
      ...prev,
      headline: result.headline || prev.headline,
      summary: result.summary || prev.summary,
      skills: result.skills?.length ? result.skills : prev.skills,
      experience_years: result.experience_years || prev.experience_years,
      education: result.education || prev.education,
      desired_role: result.desired_role || prev.desired_role,
      location: result.location || prev.location,
      phone: result.phone || prev.phone,
      languages: result.languages?.length ? result.languages : prev.languages,
      work_history: result.work_history?.length ? result.work_history : prev.work_history,
      education_history: result.education_history?.length ? result.education_history : prev.education_history,
      certifications: result.certifications?.length ? result.certifications : prev.certifications,
    }));
    setParsing(false);
    toast.success("Resume parsed!", { description: "Your full profile has been auto-filled." });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(prev => ({ ...prev, avatar_url: file_url }));
    setUploadingAvatar(false);
    toast.success("Photo updated!");
  };

  const addSkill = () => {
    if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill("");
    }
  };

  const addLanguage = () => {
    if (newLanguage.trim() && !form.languages.includes(newLanguage.trim())) {
      setForm((prev) => ({ ...prev, languages: [...prev.languages, newLanguage.trim()] }));
      setNewLanguage("");
    }
  };

  const generateAISummary = async () => {
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Write a compelling 3-sentence professional summary for someone with:
Headline: ${form.headline}
Skills: ${form.skills.join(", ")}
Experience: ${form.experience_years} years
Education: ${form.education}
Desired Role: ${form.desired_role}
Work History: ${form.work_history.map(w => `${w.title} at ${w.company}`).join(", ")}

Make it powerful, achievement-focused, and ATS-friendly. First person.`
    });
    setForm(prev => ({ ...prev, summary: result }));
    toast.success("AI summary generated!");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Your Profile</h1>
          <p className="text-muted-foreground mt-1">Your professional identity — make it shine</p>
        </div>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="rounded-full gap-2">
          {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Profile
        </Button>
      </div>

      {/* Profile Header Card */}
      <Card className="mb-6 overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-primary via-primary/80 to-primary/40 relative">
          <label className="absolute top-2 right-2 cursor-pointer">
            <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const { file_url } = await base44.integrations.Core.UploadFile({ file });
              setForm(prev => ({ ...prev, cover_image_url: file_url }));
            }} />
            <div className="bg-black/30 p-1.5 rounded-lg hover:bg-black/50 transition-colors">
              <Camera className="w-4 h-4 text-white" />
            </div>
          </label>
          {form.cover_image_url && <img src={form.cover_image_url} alt="Cover" className="absolute inset-0 w-full h-full object-cover" />}
        </div>
        <CardContent className="pt-0 pb-6 px-6">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="relative">
              <Avatar className="w-20 h-20 border-4 border-card">
                <AvatarImage src={form.avatar_url} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                  {user?.full_name?.[0] || "?"}
                </AvatarFallback>
              </Avatar>
              <label className="absolute bottom-0 right-0 cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center border-2 border-card hover:bg-primary/90 transition-colors">
                  {uploadingAvatar ? <Loader2 className="w-3 h-3 text-white animate-spin" /> : <Camera className="w-3 h-3 text-white" />}
                </div>
              </label>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Switch checked={form.open_to_work} onCheckedChange={(v) => setForm(prev => ({ ...prev, open_to_work: v }))} />
              <span className="text-sm font-medium text-emerald-600">#OpenToWork</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input placeholder="Professional Headline" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} className="font-medium" />
              <Input placeholder="Location (City, Country)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <Input placeholder="Website URL" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="text-xs" />
              <Input placeholder="LinkedIn URL" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} className="text-xs" />
              <Input placeholder="GitHub URL" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} className="text-xs" />
              <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="text-xs" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resume Upload */}
      <Card className="mb-6 border-dashed border-2 border-primary/30 bg-primary/[0.02]">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                {parsing ? <Loader2 className="w-6 h-6 text-primary animate-spin" /> : <Sparkles className="w-6 h-6 text-primary" />}
              </div>
              <div>
                <h3 className="font-semibold">{parsing ? "Parsing resume with AI..." : "AI Resume Import"}</h3>
                <p className="text-sm text-muted-foreground">{parsing ? "Extracting your complete profile" : "Upload PDF/DOC to auto-fill your entire profile"}</p>
              </div>
            </div>
            <div className="flex gap-2">
              {!parsing && (
                <label>
                  <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} />
                  <Button variant="outline" className="rounded-full gap-2 cursor-pointer" asChild>
                    <span><Upload className="w-4 h-4" /> Upload Resume</span>
                  </Button>
                </label>
              )}
              {form.resume_url && (
                <a href={form.resume_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="sm" className="gap-1.5"><FileText className="w-4 h-4" /> View</Button>
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="about" className="space-y-4">
        <TabsList className="bg-secondary rounded-xl grid grid-cols-5 w-full">
          <TabsTrigger value="about" className="rounded-lg text-xs">About</TabsTrigger>
          <TabsTrigger value="experience" className="rounded-lg text-xs">Experience</TabsTrigger>
          <TabsTrigger value="education" className="rounded-lg text-xs">Education</TabsTrigger>
          <TabsTrigger value="skills" className="rounded-lg text-xs">Skills</TabsTrigger>
          <TabsTrigger value="preferences" className="rounded-lg text-xs">Preferences</TabsTrigger>
        </TabsList>

        {/* ABOUT TAB */}
        <TabsContent value="about" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Professional Summary</CardTitle>
                <Button variant="outline" size="sm" onClick={generateAISummary} className="gap-1.5 rounded-full">
                  <Sparkles className="w-3 h-3" /> AI Generate
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea placeholder="Write a compelling professional summary..." value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} rows={5} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* EXPERIENCE TAB */}
        <TabsContent value="experience" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><Briefcase className="w-4 h-4" /> Work Experience</CardTitle>
                <Button size="sm" variant="outline" onClick={() => setEditingWork({ company: "", title: "", start_date: "", end_date: "", current: false, description: "" })} className="gap-1.5 rounded-full">
                  <Plus className="w-3 h-3" /> Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {form.work_history.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">No work experience added yet. Upload your resume or add manually.</p>
              )}
              {form.work_history.map((work, i) => (
                <div key={i} className="p-4 border border-border rounded-xl relative group">
                  <button onClick={() => setForm(prev => ({ ...prev, work_history: prev.work_history.filter((_, idx) => idx !== i) }))} className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-secondary">
                    <X className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                      <Briefcase className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{work.title}</p>
                      <p className="text-sm text-muted-foreground">{work.company}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{work.start_date} – {work.current ? "Present" : work.end_date}</p>
                      {work.description && <p className="text-xs text-foreground/70 mt-2 leading-relaxed">{work.description}</p>}
                    </div>
                  </div>
                </div>
              ))}
              {editingWork && (
                <div className="p-4 border border-primary/30 rounded-xl bg-primary/[0.02] space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="Job Title" value={editingWork.title} onChange={(e) => setEditingWork(prev => ({ ...prev, title: e.target.value }))} />
                    <Input placeholder="Company" value={editingWork.company} onChange={(e) => setEditingWork(prev => ({ ...prev, company: e.target.value }))} />
                    <Input placeholder="Start Date (e.g. Jan 2022)" value={editingWork.start_date} onChange={(e) => setEditingWork(prev => ({ ...prev, start_date: e.target.value }))} />
                    <Input placeholder="End Date" value={editingWork.end_date} onChange={(e) => setEditingWork(prev => ({ ...prev, end_date: e.target.value }))} disabled={editingWork.current} />
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={editingWork.current} onCheckedChange={(v) => setEditingWork(prev => ({ ...prev, current: v }))} />
                    <span className="text-sm">Currently working here</span>
                  </div>
                  <Textarea placeholder="Description of your role and achievements..." value={editingWork.description} onChange={(e) => setEditingWork(prev => ({ ...prev, description: e.target.value }))} rows={3} />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => { setForm(prev => ({ ...prev, work_history: [...prev.work_history, editingWork] })); setEditingWork(null); }} className="rounded-full">Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingWork(null)}>Cancel</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* EDUCATION TAB */}
        <TabsContent value="education" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><GraduationCap className="w-4 h-4" /> Education</CardTitle>
                <Button size="sm" variant="outline" onClick={() => setEditingEdu({ institution: "", degree: "", field: "", start_year: "", end_year: "" })} className="gap-1.5 rounded-full">
                  <Plus className="w-3 h-3" /> Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {form.education_history.map((edu, i) => (
                <div key={i} className="p-4 border border-border rounded-xl relative group">
                  <button onClick={() => setForm(prev => ({ ...prev, education_history: prev.education_history.filter((_, idx) => idx !== i) }))} className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-secondary">
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                      <GraduationCap className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{edu.institution}</p>
                      <p className="text-sm text-muted-foreground">{edu.degree} {edu.field && `in ${edu.field}`}</p>
                      <p className="text-xs text-muted-foreground">{edu.start_year} – {edu.end_year}</p>
                    </div>
                  </div>
                </div>
              ))}
              {editingEdu && (
                <div className="p-4 border border-primary/30 rounded-xl bg-primary/[0.02] space-y-3">
                  <Input placeholder="Institution" value={editingEdu.institution} onChange={(e) => setEditingEdu(prev => ({ ...prev, institution: e.target.value }))} />
                  <div className="grid grid-cols-3 gap-3">
                    <Input placeholder="Degree (e.g. B.S.)" value={editingEdu.degree} onChange={(e) => setEditingEdu(prev => ({ ...prev, degree: e.target.value }))} />
                    <Input placeholder="Field of Study" value={editingEdu.field} onChange={(e) => setEditingEdu(prev => ({ ...prev, field: e.target.value }))} />
                    <div className="grid grid-cols-2 gap-2">
                      <Input placeholder="Start" type="number" value={editingEdu.start_year} onChange={(e) => setEditingEdu(prev => ({ ...prev, start_year: parseInt(e.target.value) }))} />
                      <Input placeholder="End" type="number" value={editingEdu.end_year} onChange={(e) => setEditingEdu(prev => ({ ...prev, end_year: parseInt(e.target.value) }))} />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => { setForm(prev => ({ ...prev, education_history: [...prev.education_history, editingEdu] })); setEditingEdu(null); }} className="rounded-full">Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingEdu(null)}>Cancel</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Certifications */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><Award className="w-4 h-4" /> Certifications</CardTitle>
                <Button size="sm" variant="outline" onClick={() => setEditingCert({ name: "", issuer: "", year: "", url: "" })} className="gap-1.5 rounded-full">
                  <Plus className="w-3 h-3" /> Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {form.certifications.map((cert, i) => (
                <div key={i} className="flex items-center justify-between p-3 border border-border rounded-xl group">
                  <div className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-amber-500 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium">{cert.name}</p>
                      <p className="text-xs text-muted-foreground">{cert.issuer} · {cert.year}</p>
                    </div>
                  </div>
                  <button onClick={() => setForm(prev => ({ ...prev, certifications: prev.certifications.filter((_, idx) => idx !== i) }))} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-secondary">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {editingCert && (
                <div className="p-4 border border-primary/30 rounded-xl bg-primary/[0.02] space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="Certification Name" value={editingCert.name} onChange={(e) => setEditingCert(prev => ({ ...prev, name: e.target.value }))} />
                    <Input placeholder="Issuing Organization" value={editingCert.issuer} onChange={(e) => setEditingCert(prev => ({ ...prev, issuer: e.target.value }))} />
                    <Input placeholder="Year" type="number" value={editingCert.year} onChange={(e) => setEditingCert(prev => ({ ...prev, year: parseInt(e.target.value) }))} />
                    <Input placeholder="Certificate URL (optional)" value={editingCert.url} onChange={(e) => setEditingCert(prev => ({ ...prev, url: e.target.value }))} />
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => { setForm(prev => ({ ...prev, certifications: [...prev.certifications, editingCert] })); setEditingCert(null); }} className="rounded-full">Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingCert(null)}>Cancel</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SKILLS TAB */}
        <TabsContent value="skills" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Skills</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4 min-h-12">
                {form.skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1 pr-1.5 py-1">
                    {skill}
                    <button onClick={() => setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }))} className="ml-1 hover:text-destructive">
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input placeholder="Add a skill (e.g. React, Python, Leadership)..." value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())} />
                <Button variant="outline" size="icon" onClick={addSkill}><Plus className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Languages className="w-4 h-4" /> Languages</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {form.languages.map((lang) => (
                  <Badge key={lang} variant="outline" className="gap-1 pr-1.5 py-1">
                    {lang}
                    <button onClick={() => setForm((prev) => ({ ...prev, languages: prev.languages.filter((l) => l !== lang) }))} className="ml-1 hover:text-destructive">
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input placeholder="Add a language (e.g. English, Spanish)..." value={newLanguage} onChange={(e) => setNewLanguage(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLanguage())} />
                <Button variant="outline" size="icon" onClick={addLanguage}><Plus className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PREFERENCES TAB */}
        <TabsContent value="preferences" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Job Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Desired Role</label>
                <Input placeholder="e.g. Senior Software Engineer" value={form.desired_role} onChange={(e) => setForm({ ...form, desired_role: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Years of Experience</label>
                <Input type="number" min={0} value={form.experience_years} onChange={(e) => setForm({ ...form, experience_years: parseInt(e.target.value) || 0 })} className="w-32" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Preferred Work Arrangement</label>
                <Select value={form.preferred_location_type} onValueChange={(v) => setForm({ ...form, preferred_location_type: v })}>
                  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                    <SelectItem value="onsite">On-site</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Min Salary ($/year)</label>
                  <Input type="number" value={form.desired_salary_min} onChange={(e) => setForm({ ...form, desired_salary_min: parseInt(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Max Salary ($/year)</label>
                  <Input type="number" value={form.desired_salary_max} onChange={(e) => setForm({ ...form, desired_salary_max: parseInt(e.target.value) || 0 })} />
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-secondary rounded-xl">
                <Switch checked={form.is_actively_looking} onCheckedChange={(v) => setForm({ ...form, is_actively_looking: v })} />
                <div>
                  <p className="text-sm font-medium">Actively Looking for Work</p>
                  <p className="text-xs text-muted-foreground">Employers can see you're open to opportunities</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                <Switch checked={form.open_to_work} onCheckedChange={(v) => setForm({ ...form, open_to_work: v })} />
                <div>
                  <p className="text-sm font-medium text-emerald-800">#OpenToWork Frame</p>
                  <p className="text-xs text-emerald-700">Show the green "Open to Work" frame on your profile</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button at bottom */}
      <div className="mt-6 flex justify-end">
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} size="lg" className="rounded-full gap-2 px-8">
          {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save All Changes
        </Button>
      </div>
    </div>
  );
}