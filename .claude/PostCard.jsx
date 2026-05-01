import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import { Heart, MessageCircle, Share2, Send, Briefcase, TrendingUp, Sparkles, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

const POST_TYPE_CONFIG = {
  update: { label: "Update", color: "bg-blue-50 text-blue-700", icon: TrendingUp },
  article: { label: "Article", color: "bg-violet-50 text-violet-700", icon: Sparkles },
  job_share: { label: "Job", color: "bg-amber-50 text-amber-700", icon: Briefcase },
  milestone: { label: "Milestone", color: "bg-emerald-50 text-emerald-700", icon: Users },
};

export default function PostCard({ post, user }) {
  const queryClient = useQueryClient();
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const likedByUser = user && (post.liked_by || []).includes(user.email);

  const { data: comments = [] } = useQuery({
    queryKey: ["comments", post.id],
    queryFn: () => base44.entities.Comment.filter({ post_id: post.id }, "created_date"),
    enabled: showComments,
  });

  const toggleLike = async () => {
    if (!user) { base44.auth.redirectToLogin(); return; }
    const liked_by = post.liked_by || [];
    const newLikedBy = likedByUser ? liked_by.filter(e => e !== user.email) : [...liked_by, user.email];
    await base44.entities.Post.update(post.id, { liked_by: newLikedBy, likes: newLikedBy.length });
    queryClient.invalidateQueries({ queryKey: ["feed-posts"] });
  };

  const submitComment = async () => {
    if (!comment.trim() || !user) return;
    setSubmitting(true);
    await base44.entities.Comment.create({
      post_id: post.id,
      content: comment,
      author_name: user.full_name || "Anonymous",
      author_avatar: "",
    });
    setComment("");
    queryClient.invalidateQueries({ queryKey: ["comments", post.id] });
    setSubmitting(false);
  };

  const config = POST_TYPE_CONFIG[post.post_type] || POST_TYPE_CONFIG.update;
  const Icon = config.icon;

  return (
    <Card className="hover:shadow-sm transition-shadow">
      <CardContent className="p-5">
        {/* Author */}
        <div className="flex items-start gap-3 mb-4">
          <Avatar className="w-10 h-10 flex-shrink-0">
            <AvatarImage src={post.author_avatar} />
            <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
              {post.author_name?.[0] || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-sm">{post.author_name}</p>
              <Badge variant="outline" className={`text-xs border-0 gap-1 ${config.color}`}>
                <Icon className="w-2.5 h-2.5" /> {config.label}
              </Badge>
            </div>
            {post.author_headline && <p className="text-xs text-muted-foreground truncate">{post.author_headline}</p>}
            {post.created_date && (
              <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(post.created_date), { addSuffix: true })}</p>
            )}
          </div>
        </div>

        {/* Content */}
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{post.content}</p>

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {post.tags.map(tag => <Badge key={tag} variant="secondary" className="text-xs">#{tag}</Badge>)}
          </div>
        )}

        <Separator className="my-3" />

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={toggleLike}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${likedByUser ? "text-rose-500 bg-rose-50" : "text-muted-foreground hover:bg-secondary"}`}
          >
            <Heart className={`w-4 h-4 ${likedByUser ? "fill-current" : ""}`} />
            <span>{post.likes || 0}</span>
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:bg-secondary transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Comment</span>
          </button>
          <button
            onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:bg-secondary transition-colors"
          >
            <Share2 className="w-4 h-4" /> Share
          </button>
        </div>

        {/* Comments */}
        {showComments && (
          <div className="mt-4 space-y-3">
            <Separator />
            {comments.map((c) => (
              <div key={c.id} className="flex items-start gap-2.5">
                <Avatar className="w-7 h-7 flex-shrink-0">
                  <AvatarImage src={c.author_avatar} />
                  <AvatarFallback className="bg-secondary text-xs">{c.author_name?.[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 bg-secondary rounded-xl px-3 py-2">
                  <p className="text-xs font-medium">{c.author_name}</p>
                  <p className="text-xs text-foreground/80 mt-0.5">{c.content}</p>
                </div>
              </div>
            ))}
            {user && (
              <div className="flex items-center gap-2">
                <Avatar className="w-7 h-7 flex-shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">{user.full_name?.[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 flex gap-2">
                  <Input
                    placeholder="Write a comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && submitComment()}
                    className="h-8 text-xs rounded-full"
                  />
                  <Button size="icon" className="h-8 w-8 rounded-full flex-shrink-0" onClick={submitComment} disabled={submitting || !comment.trim()}>
                    <Send className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}