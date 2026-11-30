"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthShell, Divider, Notice } from "@/components/AuthShell";
import { GoogleButton } from "@/components/GoogleButton";
import { PasswordField } from "@/components/PasswordField";
import { PasswordRules } from "@/components/PasswordRules";
import { useAuth } from "@/hooks/useAuth";
import { describeError } from "@/lib/errors";
import Link from "next/link";
import React, { useState } from "react";

const Page = () => {
  const { register, googleLogin } = useAuth();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const mismatch = formData.confirm.length > 0 && formData.confirm !== formData.password;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (formData.password !== formData.confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await register(formData.name, formData.email, formData.password);
      if (res.verificationRequired) setSent(true);
    } catch (err) {
      const p = describeError(err, "Failed to create account. Please try again.");
      setError(p.fields?.length ? p.fields.map((f) => f.message).join(". ") : p.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async (credential: string) => {
    setError("");
    setSubmitting(true);
    try {
      await googleLogin(credential);
    } catch (err) {
      setError(describeError(err, "Google sign-up failed. Please try again.").message);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <AuthShell
        title="Check your inbox"
        footer={
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Back to sign in
          </Link>
        }
      >
        <Notice kind="success">
          If <strong>{formData.email}</strong> can be registered, we&apos;ve sent a verification link. Open it to activate your account, then sign in.
        </Notice>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start practising realistic interviews in minutes"
      footer={
        <>
          <span className="text-muted-foreground">Already have an account? </span>
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {error && <Notice kind="error">{error}</Notice>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-semibold text-foreground">
            Full name
          </label>
          <Input type="text" id="name" name="name" autoComplete="name" minLength={2} maxLength={100} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Your full name" required className="h-11 rounded-lg text-base" />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold text-foreground">
            Email address
          </label>
          <Input type="email" id="email" name="email" autoComplete="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="you@example.com" required className="h-11 rounded-lg text-base" />
        </div>
        <div>
          <PasswordField id="password" label="Password" autoComplete="new-password" describedBy="pw-rules" value={formData.password} onChange={(v) => setFormData({ ...formData, password: v })} />
          <div id="pw-rules">
            <PasswordRules password={formData.password} />
          </div>
        </div>
        <div>
          <PasswordField id="confirm" label="Confirm password" autoComplete="new-password" describedBy="confirm-msg" invalid={mismatch} value={formData.confirm} onChange={(v) => setFormData({ ...formData, confirm: v })} />
          <p id="confirm-msg" role="status" className={`mt-2 min-h-4 text-xs ${mismatch ? "text-destructive" : "text-muted-foreground"}`}>
            {mismatch ? "Passwords do not match yet." : formData.confirm && "Passwords match."}
          </p>
        </div>
        <Button type="submit" disabled={submitting || mismatch} className="mt-2 h-11 w-full rounded-full bg-gradient-to-r from-primary to-accent font-semibold text-primary-foreground hover:opacity-90">
          {submitting ? "Creating account..." : "Create account"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">By signing up you agree that interview data is processed as described in the privacy notice shown before each interview.</p>
      </form>
      <Divider>or</Divider>
      <GoogleButton onCredential={handleGoogle} text="signup_with" disabled={submitting} />
    </AuthShell>
  );
};

export default Page;
