import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { base44 } from "@/api/base44Client";
import {
  Briefcase, Search, User, Menu, X, Sparkles, LogOut,
  Globe, Users, Bell, Home, MessageSquare
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    base44.auth.me().then(async (u) => {
      setUser(u);
      const profiles = await base44.entities.CandidateProfile.filter({ created_by: u.email });
      if (profiles.length > 0) setProfile(profiles[0]);
    }).catch(() => setUser(null));
  }, []);

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + "/");

  const navLinks = [
    { to: "/", icon: Home, label: "Home", exact: true },
    { to: "/feed", icon: Users, label: "Network" },
    { to: "/jobs", icon: Search, label: "Jobs" },
    { to: "/job-search", icon: Globe, label: "AI Search" },
    { to: "/interview-prep", icon: MessageSquare, label: "Prep", authRequired: false },
    { to: "/dashboard", icon: Briefcase, label: "Dashboard", authRequired: true },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">HireAI</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map((link) => {
              if (link.authRequired && !user) return null;
              const active = link.exact ? location.pathname === link.to : isActive(link.to);
              return (
                <Link key={link.to} to={link.to}>
                  <div className={`flex flex-col items-center px-4 py-2 rounded-lg cursor-pointer transition-colors group ${active ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                    <link.icon className={`w-5 h-5 ${active ? "text-primary" : "group-hover:text-foreground"}`} />
                    <span className="text-[10px] mt-0.5 font-medium">{link.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link to="/post-job">
                  <Button size="sm" className="rounded-full px-4">Post a Job</Button>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="relative">
                      <Avatar className="w-9 h-9 border-2 border-border hover:border-primary transition-colors cursor-pointer">
                        <AvatarImage src={profile?.avatar_url} />
                        <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                          {user.full_name?.[0] || "U"}
                        </AvatarFallback>
                      </Avatar>
                      {profile?.open_to_work && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2">
                      <p className="font-semibold text-sm">{user.full_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      {profile?.headline && <p className="text-xs text-muted-foreground truncate mt-0.5">{profile.headline}</p>}
                    </div>
                    <DropdownMenuSeparator />
                    <Link to="/profile"><DropdownMenuItem className="gap-2 cursor-pointer"><User className="w-4 h-4" /> View Profile</DropdownMenuItem></Link>
                    <Link to="/dashboard"><DropdownMenuItem className="gap-2 cursor-pointer"><Briefcase className="w-4 h-4" /> My Dashboard</DropdownMenuItem></Link>
                    <Link to="/employer"><DropdownMenuItem className="gap-2 cursor-pointer"><Globe className="w-4 h-4" /> Employer Hub</DropdownMenuItem></Link>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="gap-2 text-destructive cursor-pointer" onClick={() => base44.auth.logout()}>
                      <LogOut className="w-4 h-4" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button size="sm" className="rounded-full px-6" onClick={() => base44.auth.redirectToLogin()}>
                Sign In / Get Started
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2 rounded-lg hover:bg-secondary" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-white/95 backdrop-blur-xl px-4 py-4 space-y-1">
          {navLinks.map((link) => {
            if (link.authRequired && !user) return null;
            return (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start gap-3">
                  <link.icon className="w-4 h-4" /> {link.label}
                </Button>
              </Link>
            );
          })}
          <div className="pt-2 border-t border-border mt-2">
            {user ? (
              <>
                <Link to="/post-job" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full rounded-full mb-2">Post a Job</Button>
                </Link>
                <Button variant="outline" className="w-full rounded-full gap-2" onClick={() => base44.auth.logout()}>
                  <LogOut className="w-4 h-4" /> Sign Out
                </Button>
              </>
            ) : (
              <Button className="w-full rounded-full" onClick={() => base44.auth.redirectToLogin()}>
                Sign In / Get Started
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}