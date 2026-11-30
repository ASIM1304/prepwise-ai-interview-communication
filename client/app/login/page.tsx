"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthShell, Divider, Notice } from "@/components/AuthShell";
import { GoogleButton } from "@/components/GoogleButton";
import { PasswordField } from "@/components/PasswordField";
import { useAuth } from "@/hooks/useAuth";
import { describeError } from "@/lib/errors";
import Link from "next/link";
import React, { useEffect, useState } from "react";

const Page = () => {
  const { login, googleLogin } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get("reason");
    if (reason === "expired") setInfo("Your session expired. Please sign in again.");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(formData.email, formData.password);
    } catch (err) {
      setError(describeError(err, "Sign-in failed. Please try again.").message);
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
      setError(describeError(err, "Google sign-in failed. Please try again.").message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your interview practice"
      footer={
        <>
          <span className="text-muted-foreground">Don&apos;t have an account? </span>
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Create one
          </Link>
        </>
      }
    >
      {info && <Notice kind="info">{info}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold text-foreground">
            Email address
          </label>
          <Input type="email" id="email" name="email" autoComplete="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="you@example.com" required className="h-11 rounded-lg text-base" />
        </div>
        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          value={formData.password}
          onChange={(v) => setFormData({ ...formData, password: v })}
          labelAside={
            <Link href="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
              Forgot password?
            </Link>
          }
        />
        <Button type="submit" disabled={submitting} className="mt-2 h-11 w-full rounded-full bg-gradient-to-r from-primary to-accent font-semibold text-primary-foreground hover:opacity-90">
          {submitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      <Divider>or</Divider>
      <GoogleButton onCredential={handleGoogle} text="signin_with" disabled={submitting} />
    </AuthShell>
  );
};

export default Page;
