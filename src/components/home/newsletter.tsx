"use client";

import { Mail, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Newsletter sign-up design. As required by the assignment there is no
 * backend for it: the form validates the address and confirms in a toast,
 * without storing anything.
 */
export function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!z.email().safeParse(email.trim()).success) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setEmail("");
    toast.success("Thank you for your interest!", {
      description: "The Kindred newsletter is launching soon. Until then, explore upcoming events.",
    });
  }

  return (
    <section className="container-page py-20 sm:py-24" aria-labelledby="newsletter-heading">
      <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-14 text-primary-foreground sm:px-12 lg:px-16">
        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-coral/30 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 -left-10 size-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-white/15">
              <Mail className="size-5" />
            </span>
            <h2 id="newsletter-heading" className="mt-5 text-3xl font-semibold sm:text-4xl">
              Good news, once a month.
            </h2>
            <p className="mt-3 max-w-md leading-relaxed opacity-85">
              Stories from the field, new events in your city and simple ways to help - delivered to your inbox.
            </p>
          </div>
          <form onSubmit={handleSubmit} noValidate className="w-full">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="newsletter-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "newsletter-error" : undefined}
                className="h-12 border-white/25 bg-white/10 text-base text-primary-foreground placeholder:text-primary-foreground/60 dark:bg-black/10"
              />
              <Button type="submit" size="lg" variant="coral" className="h-12">
                Subscribe <Send data-icon="inline-end" />
              </Button>
            </div>
            {error ? (
              <p id="newsletter-error" role="alert" className="mt-2 text-sm font-medium">
                {error}
              </p>
            ) : (
              <p className="mt-2 text-xs opacity-70">No spam. Unsubscribe any time.</p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
