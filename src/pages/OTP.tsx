import { useState, useEffect } from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthIllustration from "@/components/auth/AuthIllustration";
import { ArrowLeft, MailCheck } from "lucide-react";

export default function OTPPage() {
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(45);
  const navigate = useNavigate();

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return;
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="space-y-1 mb-10">
            <h1 className="text-3xl font-bold tracking-tight">
              <span className="text-primary">Cloud</span>
              <span className="text-foreground font-light">CADI</span>
            </h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <span className="text-primary">↗</span> Amadis
            </p>
          </div>

          {/* OTP Card */}
          <form onSubmit={handleVerify} className="rounded-xl border border-border bg-card p-8 shadow-sm space-y-7">
            {/* Icon + heading */}
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <MailCheck className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Verify your email</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Please enter the OTP sent to
                </p>
                <p className="text-sm font-semibold text-primary mt-0.5">
                  cloudadmin@amadisglobal.com
                </p>
              </div>
            </div>

            {/* OTP Input */}
            <div className="flex justify-center">
              <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                <InputOTPGroup className="gap-3">
                  <InputOTPSlot index={0} className="w-11 h-12 text-lg font-semibold rounded-xl border-cloud-border bg-muted/40 shadow-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30" />
                  <InputOTPSlot index={1} className="w-11 h-12 text-lg font-semibold rounded-xl border-cloud-border bg-muted/40 shadow-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30" />
                  <InputOTPSlot index={2} className="w-11 h-12 text-lg font-semibold rounded-xl border-cloud-border bg-muted/40 shadow-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30" />
                  <InputOTPSlot index={3} className="w-11 h-12 text-lg font-semibold rounded-xl border-cloud-border bg-muted/40 shadow-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30" />
                  <InputOTPSlot index={4} className="w-11 h-12 text-lg font-semibold rounded-xl border-cloud-border bg-muted/40 shadow-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30" />
                  <InputOTPSlot index={5} className="w-11 h-12 text-lg font-semibold rounded-xl border-cloud-border bg-muted/40 shadow-sm focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30" />
                </InputOTPGroup>
              </InputOTP>
            </div>

            {/* Verify Button */}
            <Button
              type="submit"
              disabled={otp.length < 6}
              className="w-full h-11 font-semibold text-base"
            >
              Verify
            </Button>

            {/* Resend */}
            <p className="text-center text-sm text-muted-foreground">
              {countdown > 0 ? (
                <>Resend code in <span className="font-medium text-foreground">{countdown}s</span></>
              ) : (
                <button
                  onClick={() => setCountdown(45)}
                  className="text-primary font-medium hover:underline"
                >
                  Resend Code
                </button>
              )}
            </p>
          </form>

          {/* Back to login */}
          <Link
            to="/login"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mt-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Link>
        </div>
      </div>

      {/* Right - Illustration */}
      <AuthIllustration />
    </div>
  );
}
