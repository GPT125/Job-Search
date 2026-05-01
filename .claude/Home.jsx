import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Search, Sparkles, Briefcase, Zap, FileText, MessageSquare,
  ArrowRight, Building2, TrendingUp, Users, Shield, Star,
  Globe, Brain, CheckCircle2, ChevronRight, Rocket, Target,
  BarChart3, Clock, Award
} from "lucide-react";

const CATEGORIES = [
  { name: "Technology", icon: Zap, count: "12,400+", color: "from-blue-500/10 to-blue-600/5 border-blue-200/50 text-blue-600" },
  { name: "Design", icon: Star, count: "5,200+", color: "from-violet-500/10 to-violet-600/5 border-violet-200/50 text-violet-600" },
  { name: "Marketing", icon: TrendingUp, count: "8,100+", color: "from-orange-500/10 to-orange-600/5 border-orange-200/50 text-orange-600" },
  { name: "Engineering", icon: Building2, count: "9,800+", color: "from-emerald-500/10 to-emerald-600/5 border-emerald-200/50 text-emerald-600" },
  { name: "Sales", icon: Users, count: "7,300+", color: "from-rose-500/10 to-rose-600/5 border-rose-200/50 text-rose-600" },
  { name: "Finance", icon: Shield, count: "4,600+", color: "from-amber-500/10 to-amber-600/5 border-amber-200/50 text-amber-600" },
];

const STATS = [
  { value: "50K+", label: "Active Jobs", icon: Briefcase },
  { value: "2M+", label: "Candidates", icon: Users },
  { value: "10K+", label: "Companies", icon: Building2 },
  { value: "94%", label: "Match Rate", icon: Target },
];

const FEATURES = [
  {
    icon: Brain,
    title: "AI Job Matching",
    desc: "Upload your resume and get matched with jobs that fit your exact experience level, salary expectations, and career goals.",
    color: "text-primary",
    bg: "bg-primary/10",
    badge: "Core Feature",
  },
  {
    icon: Globe,
    title: "Internet-Wide Search",
    desc: "Search every job posted anywhere on the internet in real-time. No more platform lock-in — one search to rule them all.",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    badge: "Powered by AI",
  },
  {
    icon: FileText,
    title: "AI Cover Letters",
    desc: "Generate hyper-personalized cover letters tailored to each specific job description and company culture in seconds.",
    color: "text-violet-600",
    bg: "bg-violet-50",
    badge: "1-Click",
  },
  {
    icon: MessageSquare,
    title: "Interview Coach",
    desc: "Practice with an AI coach that simulates real interviews, gives instant feedback, and prepares you for tough questions.",
    color: "text-rose-600",
    bg: "bg-rose-50",
    badge: "Interactive",
  },
  {
    icon: Award,
    title: "Resume Tailor",
    desc: "Automatically rewrite your resume bullets and summary to match the keywords and requirements of any specific job.",
    color: "text-amber-600",
    bg: "bg-amber-50",
    badge: "ATS Optimized",
  },
  {
    icon: BarChart3,
    title: "Career Analytics",
    desc: "Track your application pipeline, spot patterns in your job search, and get AI advice on how to improve your success rate.",
    color: "text-sky-600",
    bg: "bg-sky-50",
    badge: "Insights",
  },
];

const TESTIMONIALS = [
  { name: "Sarah Chen", role: "SWE @ Google", text: "HireAI helped me prep for every Google interview round. The AI coach knew exactly what questions to ask.", avatar: "SC" },
  { name: "Marcus Williams", role: "PM @ Stripe", text: "I went from 0 callbacks to 5 interviews in 2 weeks just by using the AI resume tailor. Game changer.", avatar: "MW" },
  { name: "Priya Patel", role: "ML Engineer @ OpenAI", text: "The internet-wide job search found opportunities I'd never have discovered on LinkedIn alone.", avatar: "PP" },
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/job-search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/jobs");
    }
  };

  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-primary/20">
        {/* Background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:40px_40px]" />
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center max-w-5xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/90 border border-white/10 rounded-full px-4 py-2 text-sm font-medium mb-8"
            >
              <Sparkles className="w-4 h-4 text-primary" />
              The AI-native career platform for 2026
              <Badge className="bg-primary/30 text-primary border-0 text-xs ml-1">New</Badge>
            </motion.div>

            <h1 className="text-5xl sm:text-6xl md:text-8xl font-extrabold tracking-tight text-white leading-[1.05]">
              Your career,
              <br />
              <span className="bg-gradient-to-r from-primary via-blue-400 to-violet-400 bg-clip-text text-transparent">
                supercharged by AI.
              </span>
            </h1>

            <p className="mt-8 text-lg md:text-xl text-white/60 max-w-2xl mx-auto leading-relaxed">
              Search every job on the internet, get AI-tailored applications, practice with an AI interview coach — all in one platform.
            </p>

            <form onSubmit={handleSearch} className="mt-10 max-w-2xl mx-auto">
              <div className="flex items-center bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-2 focus-within:border-primary/50 transition-colors shadow-2xl">
                <Search className="w-5 h-5 text-white/40 ml-4 flex-shrink-0" />
                <Input
                  type="text"
                  placeholder="Software engineer, product manager, data scientist..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border-0 shadow-none focus-visible:ring-0 text-base bg-transparent text-white placeholder:text-white/30"
                />
                <Button type="submit" size="lg" className="rounded-xl px-6 flex-shrink-0 gap-2">
                  <Sparkles className="w-4 h-4" /> AI Search
                </Button>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {["Remote React Engineer", "Senior PM", "Data Scientist AI", "UX Lead"].map((q) => (
                <button
                  key={q}
                  onClick={() => navigate(`/job-search?q=${encodeURIComponent(q)}`)}
                  className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-sm hover:bg-white/10 hover:text-white transition-all"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
              <Link to="/job-search">
                <Button size="lg" className="rounded-full px-8 h-12 gap-2">
                  <Globe className="w-4 h-4" /> Search All Jobs
                </Button>
              </Link>
              <Link to="/profile">
                <Button size="lg" variant="outline" className="rounded-full px-8 h-12 gap-2 border-white/20 text-white hover:bg-white/10 bg-transparent">
                  <Rocket className="w-4 h-4" /> Build AI Profile
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center flex flex-col items-center gap-2"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28">
        <div className="text-center mb-20">
          <Badge variant="outline" className="mb-4 text-primary border-primary/30">Platform Features</Badge>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Everything you need,
            <br />
            <span className="text-muted-foreground">nothing you don't.</span>
          </h2>
          <p className="mt-5 text-lg text-muted-foreground max-w-2xl mx-auto">
            Six AI-powered tools working together to get you hired faster.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group bg-card border border-border rounded-2xl p-7 hover:shadow-xl hover:border-primary/20 hover:-translate-y-1 transition-all duration-300 cursor-default"
            >
              <div className="flex items-start justify-between mb-5">
                <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <Badge variant="outline" className="text-xs text-muted-foreground">{feature.badge}</Badge>
              </div>
              <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-secondary/30 py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 text-primary border-primary/30">How it works</Badge>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">From profile to offer in 4 steps</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Build your AI profile", desc: "Upload your resume. AI extracts everything and builds a rich profile.", icon: FileText },
              { step: "02", title: "Search the web", desc: "AI searches every job board, company site, and platform simultaneously.", icon: Globe },
              { step: "03", title: "Apply with AI", desc: "Tailored resume + cover letter for each job, generated in one click.", icon: Sparkles },
              { step: "04", title: "Ace the interview", desc: "Practice with an AI coach before your real interview.", icon: MessageSquare },
            ].map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative text-center"
              >
                {i < 3 && <div className="hidden md:block absolute top-8 left-[60%] w-full h-px bg-border" />}
                <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center mx-auto mb-5 relative z-10">
                  <step.icon className="w-7 h-7 text-primary" />
                </div>
                <div className="text-xs font-bold text-primary/60 mb-2 tracking-widest">{step.step}</div>
                <h3 className="font-bold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-primary border-primary/30">Success Stories</Badge>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">From job seekers like you</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-card border border-border rounded-2xl p-7"
            >
              <div className="flex mb-4 gap-0.5">
                {Array(5).fill(0).map((_, j) => <Star key={j} className="w-4 h-4 text-amber-400 fill-current" />)}
              </div>
              <p className="text-foreground/80 leading-relaxed mb-6">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">{t.avatar}</div>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-secondary/30 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Browse by category</h2>
            <p className="mt-4 text-lg text-muted-foreground">Explore opportunities across industries</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
              >
                <Link
                  to={`/job-search?q=${encodeURIComponent(cat.name)}`}
                  className={`block bg-gradient-to-br ${cat.color} border rounded-2xl p-6 hover:shadow-lg transition-all group`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <cat.icon className="w-8 h-8" />
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="font-bold text-lg">{cat.name}</h3>
                  <p className="text-sm opacity-70 mt-1">{cat.count} jobs</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-blue-600 rounded-3xl p-12 md:p-20 text-center">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px]" />
          <div className="relative">
            <Sparkles className="w-12 h-12 text-white/30 mx-auto mb-6" />
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Ready to land your
              <br />dream role?
            </h2>
            <p className="mt-5 text-lg text-white/70 max-w-xl mx-auto">
              Join 2M+ professionals using AI to get hired faster, smarter, and at higher salaries.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
              <Link to="/job-search">
                <Button size="lg" className="rounded-full px-10 h-13 text-base gap-2 bg-white text-primary hover:bg-white/90">
                  <Globe className="w-5 h-5" /> Start Searching Free
                </Button>
              </Link>
              <Link to="/post-job">
                <Button size="lg" variant="outline" className="rounded-full px-10 h-13 text-base gap-2 border-white/30 text-white hover:bg-white/10 bg-transparent">
                  Post a Job <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}