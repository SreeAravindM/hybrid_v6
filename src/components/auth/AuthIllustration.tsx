import { Cloud, BarChart3, Lightbulb, DollarSign, TrendingUp, Bell, ShieldCheck, Zap, Bot, Cpu } from "lucide-react";

export default function AuthIllustration() {
  return (
    <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden bg-gradient-to-br from-primary/5 via-secondary/40 to-primary/10">
      {/* Decorative wave lines */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 800 600" fill="none">
          <path d="M-100 300 Q200 200 400 300 T900 300" stroke="hsl(var(--primary))" strokeWidth="1.5" opacity="0.5" />
          <path d="M-100 320 Q200 220 400 320 T900 320" stroke="hsl(var(--primary))" strokeWidth="1" opacity="0.3" />
          <path d="M-100 340 Q200 240 400 340 T900 340" stroke="hsl(var(--primary))" strokeWidth="0.8" opacity="0.2" />
          <path d="M-100 280 Q200 180 400 280 T900 280" stroke="hsl(var(--primary))" strokeWidth="1" opacity="0.3" />
        </svg>
      </div>

      {/* Circuit-style connectors */}
      <div className="absolute inset-0 opacity-[0.06]">
        <svg className="w-full h-full" viewBox="0 0 800 600" fill="none">
          <circle cx="200" cy="150" r="3" fill="hsl(var(--primary))" />
          <circle cx="600" cy="120" r="3" fill="hsl(var(--primary))" />
          <circle cx="150" cy="450" r="3" fill="hsl(var(--primary))" />
          <circle cx="650" cy="480" r="3" fill="hsl(var(--primary))" />
          <path d="M200 150 L300 200" stroke="hsl(var(--primary))" strokeWidth="1" strokeDasharray="4 4" />
          <path d="M600 120 L520 190" stroke="hsl(var(--primary))" strokeWidth="1" strokeDasharray="4 4" />
          <path d="M150 450 L280 400" stroke="hsl(var(--primary))" strokeWidth="1" strokeDasharray="4 4" />
          <path d="M650 480 L540 410" stroke="hsl(var(--primary))" strokeWidth="1" strokeDasharray="4 4" />
        </svg>
      </div>

      {/* Main Illustration */}
      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Cloud Cost icon at top */}
        <div className="flex flex-col items-center gap-2">
          <div className="w-16 h-16 rounded-full bg-card border-2 border-primary/30 flex items-center justify-center shadow-lg">
            <Cloud className="w-8 h-8 text-primary" />
          </div>
          <span className="text-sm font-semibold text-primary">Cloud Cost</span>
          <div className="w-px h-6 bg-primary/30" />
        </div>

        {/* 3D Cube */}
        <div className="relative w-72 h-72" style={{ perspective: "800px" }}>
          <div
            className="w-full h-full rounded-2xl bg-gradient-to-br from-navy to-primary shadow-2xl border border-primary/20 p-6 flex flex-col justify-between"
            style={{ transform: "rotateY(-8deg) rotateX(5deg)" }}
          >
            {/* Top section */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary-foreground/90">
                <Lightbulb className="w-5 h-5" />
                <span className="text-xs font-medium">Actionable Insights</span>
              </div>
              <div className="flex items-center gap-2 text-primary-foreground/90">
                <span className="text-xs font-medium">Resource Performance</span>
                <BarChart3 className="w-5 h-5" />
              </div>
            </div>

            {/* Center icons - updated with AI/Automation */}
            <div className="flex items-center justify-center gap-6">
              <div className="w-12 h-12 rounded-xl bg-primary-foreground/10 backdrop-blur flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-primary-foreground/80" />
              </div>
              <div className="w-14 h-14 rounded-xl bg-primary-foreground/15 backdrop-blur flex items-center justify-center border border-primary-foreground/20">
                <Bot className="w-7 h-7 text-primary-foreground" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary-foreground/10 backdrop-blur flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary-foreground/80" />
              </div>
            </div>

            {/* Bottom section */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary-foreground/90">
                <TrendingUp className="w-5 h-5" />
                <span className="text-xs font-medium">Budgeting / Forecast</span>
              </div>
              <div className="flex items-center gap-2 text-primary-foreground/90">
                <span className="text-xs font-medium">Spend Right</span>
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Decorative floating dots */}
          <div className="absolute -left-8 top-1/4 w-3 h-3 rounded-full bg-primary/40 animate-pulse" />
          <div className="absolute -right-6 top-1/3 w-2 h-2 rounded-full bg-primary/30 animate-pulse delay-300" />
          <div className="absolute -left-4 bottom-1/4 w-2 h-2 rounded-full bg-primary/50 animate-pulse delay-700" />
          <div className="absolute -right-8 bottom-1/3 w-3 h-3 rounded-full bg-primary/40 animate-pulse delay-500" />
        </div>

        {/* Bottom labels - AI + Automation focused */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5 text-primary">
            <Zap className="w-4 h-4" />
            <span className="text-sm font-medium">Automation</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-primary/40" />
          <div className="flex items-center gap-1.5 text-primary">
            <Cpu className="w-4 h-4" />
            <span className="text-sm font-medium">AI Agent</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-primary/40" />
          <div className="flex items-center gap-1.5 text-primary">
            <Bell className="w-4 h-4" />
            <span className="text-sm font-medium">Optimization</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground font-medium">
          AI-Powered Hybrid Cloud FinOps Platform
        </p>
      </div>
    </div>
  );
}
