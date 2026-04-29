"use client";

import Link from "next/link";
import Button from "./Button";
import { TransitionLink } from "./PageTransition";

export default function LandingNavbar() {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 px-10 pt-5">
      <nav className="glass-nav flex items-center justify-between px-5 py-4 rounded-2xl">
        {/* Logo */}
        <Link href="/">
          <img src="/assets/Logo.svg" alt="Bubble" />
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <TransitionLink href="/login">
            <Button variant="secondary" size="sm">
              Log In
            </Button>
          </TransitionLink>
          <TransitionLink href="/register">
            <Button variant="primary" size="sm">
              Get started
            </Button>
          </TransitionLink>
        </div>
      </nav>
    </div>
  );
}
