import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, X, Sparkles, Send } from "lucide-react";

export default function PostJob() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [newSkill, setNewSkill] = useState("");
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({
    title: "", company_name: "", location: "", location_type: "remote",
    salary_min: 0, salary_max: 0, description: "", requirements: "",
    skills: [], experience_level: "mid", job_type: "full-time",
    category: "", is_active: true,
  });

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => base44.auth.redirectToLogin());
  }, []);

  const postMutation = useMutation({
    mutationFn: () => base44.entities.Job.create({ ...form, employer_email: user?.email }),
    onSuccess: () => navigate("/employer"),
  });

  const generateDescription = async () => {
    if (!form.title) return;
    setGenerating(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Write a professional job description for a ${form.title} role at ${form.company_name || "a company"}.
Location: ${form.location || "Not specified"}, Type: ${form.location_type}
Experience Level: ${form.experience_level}
Skills: ${form.skills.join(", ") || "Not specified"}

Write a compelling job description in markdown with sections: About the Role, Responsibilities, and Qualifications. Be concise but thorough. Max 400 words.`,
    });
    setForm((prev) => ({ ...prev, description: result }));
    setGenerating(false);
  };

  const addSkill = () => {
    if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill("");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Post a Job</h1>
        <p className="text-muted-foreground mt-1">Reach thousands of qualified candidates with AI matching</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Job Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Job Title *</label>
              <Input placeholder="e.g. Senior Software Engineer" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Company Name *</label>
              <Input placeholder="e.g. Acme Corp" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Location</label>
                <Input placeholder="e.g. San Francisco, CA" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Work Type</label>
                <Select value={form.location_type} onValueChange={(v) => setForm({ ...form, location_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                    <SelectItem value="onsite">On-site</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Experience Level</label>
                <Select value={form.experience_level} onValueChange={(v) => setForm({ ...form, experience_level: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entry">Entry</SelectItem>
                    <SelectItem value="mid">Mid</SelectItem>
                    <SelectItem value="senior">Senior</SelectItem>
                    <SelectItem value="lead">Lead</SelectItem>
                    <SelectItem value="executive">Executive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Job Type</label>
                <Select value={form.job_type} onValueChange={(v) => setForm({ ...form, job_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="freelance">Freelance</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Min Salary ($)</label>
                <Input type="number" value={form.salary_min} onChange={(e) => setForm({ ...form, salary_min: parseInt(e.target.value) || 0 })} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Max Salary ($)</label>
                <Input type="number" value={form.salary_max} onChange={(e) => setForm({ ...form, salary_max: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Category</label>
              <Input placeholder="e.g. Engineering, Marketing" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Skills</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              {form.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="gap-1 pr-1.5">
                  {skill}
                  <button onClick={() => setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }))}><X className="w-3 h-3" /></button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input placeholder="Add a required skill..." value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())} />
              <Button variant="outline" size="icon" onClick={addSkill}><Plus className="w-4 h-4" /></Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Description</CardTitle>
              <Button variant="outline" size="sm" onClick={generateDescription} disabled={generating || !form.title} className="gap-1.5">
                {generating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                AI Generate
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea placeholder="Job description (supports markdown)..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={12} />
            <div>
              <label className="text-sm font-medium mb-1.5 block">Requirements</label>
              <Textarea placeholder="Additional requirements..." value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} rows={6} />
            </div>
          </CardContent>
        </Card>

        <Button size="lg" className="w-full rounded-xl" onClick={() => postMutation.mutate()} disabled={postMutation.isPending || !form.title || !form.company_name}>
          {postMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
          Publish Job
        </Button>
      </div>
    </div>
  );
}