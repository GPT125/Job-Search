import React from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-foreground text-background/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-background">HireAI</span>
            </div>
            <p className="text-sm leading-relaxed">
              AI-powered job matching that connects talent with opportunity in seconds.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-background mb-4 text-sm">For Candidates</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/jobs" className="hover:text-background transition-colors">Browse Jobs</Link></li>
              <li><Link to="/profile" className="hover:text-background transition-colors">AI Resume Builder</Link></li>
              <li><Link to="/dashboard" className="hover:text-background transition-colors">My Applications</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-background mb-4 text-sm">For Employers</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/post-job" className="hover:text-background transition-colors">Post a Job</Link></li>
              <li><Link to="/employer" className="hover:text-background transition-colors">Employer Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-background mb-4 text-sm">Company</h4>
            <ul className="space-y-2.5 text-sm">
              <li><span className="cursor-default">About</span></li>
              <li><span className="cursor-default">Privacy Policy</span></li>
              <li><span className="cursor-default">Terms of Service</span></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-background/10 mt-12 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} HireAI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}