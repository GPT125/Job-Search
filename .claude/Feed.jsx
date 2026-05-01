import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Link } from "react-router-dom";
import {
  Sparkles, Send, Briefcase, TrendingUp, Users, Loader2,
  Globe, MessageSquare, Image, Zap, ChevronRight, Hash, Bot
} from "lucide-react";
import { toast } from "sonner";
import PostCard from "@/components/feed/PostCard";

const POST_TYPES = [
  { value: "update", label: "Update", Icon: TrendingUp, color: "text-blue-600" },
  { value: "article", label: "Article", Icon: Sparkles, color: "text-violet-600" },
  { value: "job_share", label: "Job", Icon: Briefcase, color: "text-amber-600" },
  { value: "milestone", label: "Milestone", Icon: Zap, color: "text-emerald-600" },
];

const AI_PROMPTS = [
  "I just learned something surprising about...",
  "Here's a career tip that changed how I work:",
  "The biggest mistake I made early in my career was...",
  "What I wish I knew before my first big interview:",
  "Hot take on the job market in 2026:",
];

export default function Feed() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [postContent, setPostContent] = useState("");
  const [postType, setPostType] = useState("update");
  const [posting, setPosting] = useState(false);
  const [profile, setProfile] = useState(null);
  const [generatingPost, setGeneratingPost] = useState(false);
  const [expandCompose, setExpandCompose] = useState(false);

  useEffect(() => {
    base44.auth.me().then(async (u) => {
      setUser(u);
      const profiles = await base44.entities.CandidateProfile.filter({ created_by: u.email });
      if (profiles.length > 0) setProfile(profiles[0]);
    }).catch(() => {});
  }, []);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["feed-posts"],
    queryFn: () => base44.entities.Post.list("-created_date", 30),
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["recent-jobs"],
    queryFn: () => base44.entities.Job.list("-created_date", 5),
  });

  const createPost = async () => {
    if (!postContent.trim()) return;
    setPosting(true);
    await base44.entities.Post.create({
      content: postContent,
      author_name: user?.full_name || "Anonymous",
      author_headline: profile?.headline || "",
      author_avatar: profile?.avatar_url || "",
      post_type: postType,
      likes: 0,
      liked_by: [],
    });
    setPostContent("");
    setExpandCompose(false);
    queryClient.invalidateQueries({ queryKey: ["feed-posts"] });
    setPosting(false);
    toast.success("Post published!");
  };

  const generateAIPost = async (prompt) => {
    setGeneratingPost(true);
    setExpandCompose(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Write an engaging LinkedIn-style professional post (150-200 words) starting with or inspired by: "${prompt}"

The post should be:
- Authentic and conversational, not corporate
- Include a personal insight or story
- End with a question to spark engagement
- Use line breaks for readability (not bullet points)
- Relevant to careers, job searching, or professional growth

Just write the post text, no meta commentary.`,
    });
    setPostContent(result);
    setGeneratingPost(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar */}
        <div className="hidden lg:block space-y-4">
          {/* Profile Card */}
          <Card className="overflow-hidden">
            <div className="h-14 bg-gradient-to-br from-primary via-blue-500 to-violet-500" />
            <CardContent className="pt-0 pb-4 px-4">
              <div className="-mt-7 mb-3">
                <Avatar className="w-14 h-14 border-[3px] border-card shadow-md">
                  <AvatarImage src={profile?.avatar_url} />
                  <AvatarFallback className="bg-primary/10 text-primary text-lg font-bold">
                    {user?.full_name?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
              </div>
              <h3 className="font-bold text-sm leading-tight">{user?.full_name || "Your Name"}</h3>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{profile?.headline || "Add a professional headline"}</p>
              {profile?.is_actively_looking && (
                <Badge className="mt-2 bg-emerald-50 text-emerald-700 border-0 text-xs">#OpenToWork</Badge>
              )}
              <Separator className="my-3" />
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Profile views</span>
                  <span className="font-semibold">{profile?.profile_views || 0}</span>
                </div>
              </div>
              <Link to="/profile" className="mt-3 block">
                <Button variant="outline" size="sm" className="w-full rounded-lg text-xs">View Profile</Button>
              </Link>
            </CardContent>
          </Card>

          {/* AI Tools shortcuts */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2"><Bot className="w-4 h-4 text-primary" /> AI Tools</h4>
              <div className="space-y-1">
                {[
                  { to: "/job-search", icon: Globe, label: "Search all jobs" },
                  { to: "/interview-prep", icon: MessageSquare, label: "Interview prep" },
                  { to: "/dashboard", icon: Briefcase, label: "My dashboard" },
                ].map((item) => (
                  <Link key={item.to} to={item.to}>
                    <button className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-secondary transition-colors text-left text-xs">
                      <item.icon className="w-3.5 h-3.5 text-muted-foreground" />
                      <span>{item.label}</span>
                      <ChevronRight className="w-3 h-3 text-muted-foreground ml-auto" />
                    </button>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Jobs */}
          {jobs.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold text-sm mb-3">Jobs You May Like</h4>
                <div className="space-y-3">
                  {jobs.slice(0, 4).map(job => (
                    <Link key={job.id} to={`/jobs/${job.id}`} className="block group">
                      <p className="text-xs font-medium group-hover:text-primary transition-colors leading-tight">{job.title}</p>
                      <p className="text-[10px] text-muted-foreground">{job.company_name}</p>
                    </Link>
                  ))}
                </div>
                <Link to="/job-search">
                  <Button variant="ghost" size="sm" className="w-full mt-3 text-xs text-primary h-7">Search more →</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-4">
          {/* Create Post */}
          {user && (
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10 flex-shrink-0">
                    <AvatarImage src={profile?.avatar_url} />
                    <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                      {user?.full_name?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    {!expandCompose ? (
                      <button
                        onClick={() => setExpandCompose(true)}
                        className="w-full text-left px-4 py-3 rounded-2xl border border-border bg-secondary/50 text-muted-foreground text-sm hover:bg-secondary hover:border-primary/20 transition-all"
                      >
                        Share an update, insight, or milestone...
                      </button>
                    ) : (
                      <>
                        <Textarea
                          autoFocus
                          placeholder="What's on your mind? Share a career insight, milestone, or job tip..."
                          value={postContent}
                          onChange={(e) => setPostContent(e.target.value)}
                          rows={4}
                          className="resize-none border-0 bg-secondary/50 rounded-xl text-sm focus-visible:ring-1 w-full"
                        />
                        <div className="flex flex-wrap items-center gap-1.5 mt-3">
                          {POST_TYPES.map(({ value, label, Icon, color }) => (
                            <button
                              key={value}
                              onClick={() => setPostType(value)}
                              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-colors ${postType === value ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-secondary"}`}
                            >
                              <Icon className={`w-3 h-3 ${postType === value ? "text-primary" : color}`} /> {label}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <button
                            onClick={() => setExpandCompose(false)}
                            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Cancel
                          </button>
                          <Button size="sm" onClick={createPost} disabled={posting || !postContent.trim()} className="rounded-full gap-1.5 h-8">
                            {posting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                            Post
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Posts */}
          {isLoading ? (
            <div className="space-y-4">
              {Array(3).fill(0).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><div className="animate-pulse space-y-3"><div className="flex gap-3"><div className="w-10 h-10 rounded-full bg-secondary" /><div className="flex-1 space-y-2"><div className="h-3 bg-secondary rounded w-1/3" /><div className="h-2 bg-secondary rounded w-1/4" /></div></div><div className="space-y-2"><div className="h-3 bg-secondary rounded" /><div className="h-3 bg-secondary rounded w-5/6" /></div></div></CardContent></Card>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-semibold">No posts yet</h3>
                <p className="text-sm text-muted-foreground mt-1">Be the first to share something!</p>
              </CardContent>
            </Card>
          ) : (
            posts.map((post) => <PostCard key={post.id} post={post} user={user} />)
          )}
        </div>

        {/* Right Sidebar — AI Post Ideas */}
        <div className="hidden lg:block space-y-4">
          <Card className="border-primary/20 bg-primary/[0.01]">
            <CardContent className="p-4">
              <h4 className="font-bold text-sm mb-1 flex items-center gap-2">
                <Bot className="w-4 h-4 text-primary" /> AI Post Starter
              </h4>
              <p className="text-xs text-muted-foreground mb-3">Click a prompt to generate a post with AI</p>
              <div className="space-y-2">
                {AI_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => generateAIPost(prompt)}
                    disabled={generatingPost}
                    className="w-full text-left p-2.5 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition-all text-xs leading-snug text-foreground/80 group"
                  >
                    <span className="flex items-start gap-1.5">
                      <Sparkles className="w-3 h-3 text-primary/50 group-hover:text-primary mt-0.5 flex-shrink-0 transition-colors" />
                      {prompt}
                    </span>
                  </button>
                ))}
              </div>
              {generatingPost && (
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="w-3 h-3 animate-spin" /> Generating post...
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <Hash className="w-4 h-4 text-primary" /> Trending Topics
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {["#AI", "#hiring", "#remotework", "#tech", "#career", "#product", "#startup", "#opentowork"].map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors">{tag}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}