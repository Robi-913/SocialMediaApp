import React from "react";
import LandingNavbar from "./components/Landingnavbar";
import Button from "./components/Button";
import Link from "next/link";
import { TransitionLink } from "./components/PageTransition";

const page = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <LandingNavbar />

      {/* Main */}
      <div className="flex-1 flex items-center px-10 md:px-20 py-32 md:py-0 mt-20 ">
        <div className="w-full flex flex-col lg:flex-row lg:justify-between lg:items-center gap-16 lg:gap-10">
          {/* Text */}
          <div className="flex flex-col gap-5 max-w-xl">
            <div>
              <h1 className="text-h1 tracking-wide">your world.</h1>
              <h1 className="text-h1 tracking-wide italic">in a bubble.</h1>
            </div>
            <p className="text-body-lg text-[var(--color-text-muted)]">
              connect, share, and float through the moments that matter.
            </p>
            <div className="flex gap-5 -ml-3">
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
          </div>

          {/* Shapes */}
          <div className="flex lg:flex-col flex-row justify-center lg:justify-start items-center gap-8 lg:gap-10 lg:mr-44">
            <img
              src="/assets/shape1.png"
              alt=""
              className="w-28 md:w-36 lg:w-auto"
            />
            <img
              src="/assets/shape2.png"
              alt=""
              className="w-28 md:w-36 lg:w-auto"
            />
            <img
              src="/assets/shape3.png"
              alt=""
              className="w-28 md:w-36 lg:w-auto"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-sm text-[var(--color-text-faint)] pb-2">
        ©2026 bubble
      </footer>
    </div>
  );
};

export default page;
