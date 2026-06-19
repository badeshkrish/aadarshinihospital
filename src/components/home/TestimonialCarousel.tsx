"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { GoogleReview, Testimonial } from "@/types";

interface TestimonialCarouselProps {
  testimonials: Testimonial[];
  googleReviews: GoogleReview;
}

function GoogleIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function formatReviewDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
}

function avatarColor(name: string) {
  const colors = ["#0d9488", "#1d4ed8", "#c2410c", "#7c3aed", "#0891b2"];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

export default function TestimonialCarousel({
  testimonials,
  googleReviews,
}: TestimonialCarouselProps) {
  const items = testimonials.filter((t) => t.review.trim());
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (items.length === 0) return;
      setCurrent(((index % items.length) + items.length) % items.length);
    },
    [items.length]
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    if (items.length <= 1 || paused) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % items.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [items.length, paused]);

  if (items.length === 0) return null;

  const active = items[current];

  return (
    <section className="testimonials">
      <div className="container">
        <h2>⭐ Google Reviews &amp; Patient Testimonials</h2>
        <p>Rated highly by our patients for compassionate care and medical excellence.</p>

        <div className="testimonials-rating-badge">
          <div className="testimonials-rating-text">
            <strong>
              ⭐ {googleReviews.rating}/5 Patient Satisfaction Rating
            </strong>
            <span>
              Trusted by {googleReviews.totalReviews}+ Families Across
              Marandahalli &amp; Nearby Areas 🏥💚
            </span>
          </div>
        </div>

        <div
          className="testimonial-carousel"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setPaused(false);
            }
          }}
        >
          {items.length > 1 && (
            <button
              type="button"
              className="testimonial-carousel-arrow testimonial-carousel-arrow-prev"
              onClick={prev}
              aria-label="Previous review"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>
          )}

          <div className="testimonial-carousel-viewport">
            <article
              key={active.id}
              className="testimonial-google-card testimonial-slide"
            >
              <div className="testimonial-google-header">
                <div
                  className="testimonial-avatar"
                  style={{ backgroundColor: avatarColor(active.patientName) }}
                  aria-hidden="true"
                >
                  {active.patientName.charAt(0).toUpperCase()}
                </div>
                <div className="testimonial-google-meta">
                  <div className="testimonial-google-name-row">
                    <h4>{active.patientName}</h4>
                    <GoogleIcon className="w-4 h-4 shrink-0" />
                  </div>
                  <time dateTime={active.date}>{formatReviewDate(active.date)}</time>
                </div>
              </div>

              <div className="testimonial-google-stars" aria-label={`${active.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < active.rating
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-gray-300"
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <p className="testimonial-google-review">{active.review}</p>
              <span className="testimonial-google-label">Google Review</span>
            </article>
          </div>

          {items.length > 1 && (
            <button
              type="button"
              className="testimonial-carousel-arrow testimonial-carousel-arrow-next"
              onClick={next}
              aria-label="Next review"
            >
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>
          )}
        </div>

        {items.length > 1 && (
          <div className="testimonial-carousel-dots" role="tablist" aria-label="Review slides">
            {items.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={index === current}
                aria-label={`Go to review ${index + 1}`}
                className={`testimonial-carousel-dot${
                  index === current ? " active" : ""
                }`}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        )}

        <a
          href={googleReviews.placeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="testimonials-google-link"
        >
          View all reviews on Google →
        </a>
      </div>
    </section>
  );
}
