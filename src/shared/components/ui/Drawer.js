"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

// Global drawer stack manager to ensure only one drawer is open at a time
let drawerStack = [];
const closeOtherDrawers = async (currentDrawerId) => {
  const otherDrawers = drawerStack.filter(d => d.id !== currentDrawerId);

  if (otherDrawers.length > 0) {
    // Close all other drawers
    otherDrawers.forEach((drawer) => {
      if (drawer.onClose) {
        drawer.onClose();
      }
    });

    // Wait for close animation to complete (300ms transition duration)
    await new Promise(resolve => setTimeout(resolve, 300));
  }
};

/**
 * Modern Drawer/Slide-over component
 * Slides in from the right side of the screen
 * Automatically closes other drawers when a new one opens
 */
export default function Drawer({
  isOpen,
  onClose,
  title,
  children,
  size = "md", // sm, md, lg, xl, 2xl, full
  closeOnBackdropClick = true,
  footer,
}) {
  const drawerIdRef = useRef(Math.random().toString(36).substring(7));
  const [shouldRender, setShouldRender] = useState(false);
  const [isAnimatingIn, setIsAnimatingIn] = useState(false);

  // Register/unregister drawer in global stack
  useEffect(() => {
    const drawerId = drawerIdRef.current;

    if (isOpen) {
      // Close all other drawers before opening this one (with animation)
      const openDrawer = async () => {
        await closeOtherDrawers(drawerId);

        // Add this drawer to the stack
        drawerStack = drawerStack.filter(d => d.id !== drawerId);
        drawerStack.push({ id: drawerId, onClose });

        // Render the drawer (but not visible yet)
        setShouldRender(true);
        setIsAnimatingIn(false);

        // Small delay before starting animation for smooth transition
        await new Promise(resolve => setTimeout(resolve, 50));

        // Now animate in
        setIsAnimatingIn(true);

        // Prevent body scroll when drawer is open
        document.body.style.overflow = "hidden";
      };

      openDrawer();
    } else {
      // Start closing animation
      setIsAnimatingIn(false);

      // Remove this drawer from the stack when closed
      drawerStack = drawerStack.filter(d => d.id !== drawerId);

      // Delay unmounting to allow close animation
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);

      // Only restore scroll if no other drawers are open
      if (drawerStack.length === 0) {
        document.body.style.overflow = "unset";
      }

      return () => clearTimeout(timer);
    }

    return () => {
      // Cleanup on unmount
      drawerStack = drawerStack.filter(d => d.id !== drawerId);
      if (drawerStack.length === 0) {
        document.body.style.overflow = "unset";
      }
    };
  }, [isOpen, onClose]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!shouldRender) return null;

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    full: "max-w-full",
  };

  const handleBackdropClick = (e) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop with fade animation */}
      <div
        className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-all duration-300 ease-in-out ${
          isAnimatingIn ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleBackdropClick}
        aria-hidden="true"
      />

      {/* Drawer Panel with slide + fade animation */}
      <div className="fixed inset-y-0 right-0 flex max-w-full">
        <div
          className={`relative w-screen ${sizeClasses[size]} transform transition-all duration-300 ease-in-out ${
            isAnimatingIn
              ? "translate-x-0 opacity-100"
              : "translate-x-full opacity-0"
          }`}
        >
          <div className="flex h-full flex-col bg-white shadow-2xl"
            style={{
              boxShadow: isAnimatingIn
                ? '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04), -10px 0 15px -3px rgba(0, 0, 0, 0.1)'
                : 'none'
            }}
          >
            {/* Header with slide animation */}
            <div
              className={`sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 transition-all duration-300 ease-out ${
                isAnimatingIn
                  ? "translate-y-0 opacity-100"
                  : "-translate-y-4 opacity-0"
              }`}
              style={{ transitionDelay: isAnimatingIn ? "100ms" : "0ms" }}
            >
              <h2 className="text-xl font-bold text-white">{title}</h2>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-white/80 transition-all hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content with fade-in animation */}
            <div
              className={`flex-1 overflow-y-auto px-6 py-6 transition-all duration-300 ease-out ${
                isAnimatingIn ? "opacity-100" : "opacity-0"
              }`}
              style={{ transitionDelay: isAnimatingIn ? "200ms" : "0ms" }}
            >
              {children}
            </div>

            {/* Footer (optional) with slide animation */}
            {footer && (
              <div
                className={`sticky bottom-0 border-t border-slate-200 bg-slate-50 px-6 py-4 transition-all duration-300 ease-out ${
                  isAnimatingIn
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
                }`}
                style={{ transitionDelay: isAnimatingIn ? "150ms" : "0ms" }}
              >
                {footer}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
