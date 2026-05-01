import React from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, DollarSign, Building2, Zap } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function JobCard({ job, compact = false }) {
  const formatSalary = (min, max) => {
    if (!min && !max) return null;
    const fmt = (n) => `$${(n / 1000).toFixed(0)}k`;
    if (min && max) return `${fmt(min)} – ${fmt(max)}`;
    if (min) return `From ${fmt(min)}`;
    return `Up to ${fmt(max)}`;
  };

  const locationTypeColors = {
    remote: "bg-emerald-50 text-emerald-700 border-emerald-200",
    hybrid: "bg-amber-50 text-amber-700 border-amber-200",
    onsite: "bg-blue-50 text-blue-700 border-blue-200",
  };

  return (
    <Link to={`/jobs/${job.id}`} className="block group">
      <div className="bg-card rounded-xl border border-border p-5 hover:shadow-lg hover:border-primary/20 transition-all duration-300 group-hover:-translate-y-0.5">
        <div className="flex items-start gap-4">
          {job.company_logo ? (
            <img src={job.company_logo} alt={job.company_name} className="w-12 h-12 rounded-lg object-cover border border-border flex-shrink-0" />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
              {job.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">{job.company_name}</p>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              {job.location && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3" /> {job.location}
                </span>
              )}
              {job.location_type && (
                <Badge variant="outline" className={`text-xs font-medium ${locationTypeColors[job.location_type] || ""}`}>
                  {job.location_type}
                </Badge>
              )}
              {formatSalary(job.salary_min, job.salary_max) && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <DollarSign className="w-3 h-3" /> {formatSalary(job.salary_min, job.salary_max)}
                </span>
              )}
            </div>
            {!compact && job.skills && job.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {job.skills.slice(0, 4).map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-xs font-normal">
                    {skill}
                  </Badge>
                ))}
                {job.skills.length > 4 && (
                  <Badge variant="secondary" className="text-xs font-normal">+{job.skills.length - 4}</Badge>
                )}
              </div>
            )}
          </div>
          {job.ai_match_score && (
            <div className="flex-shrink-0 flex items-center gap-1 bg-primary/10 text-primary rounded-full px-2.5 py-1">
              <Zap className="w-3 h-3" />
              <span className="text-xs font-semibold">{job.ai_match_score}%</span>
            </div>
          )}
        </div>
        {job.created_date && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-3 pt-3 border-t border-border/50">
            <Clock className="w-3 h-3" />
            {formatDistanceToNow(new Date(job.created_date), { addSuffix: true })}
          </div>
        )}
      </div>
    </Link>
  );
}