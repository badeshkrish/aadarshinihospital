import { getContent } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnimateOnScroll from "@/components/AnimateOnScroll";
import Icon from "@/components/Icon";
import Link from "next/link";
import {
  CalendarDays,
  Tag,
  Clock,
  Phone,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import type { ActivitiesOffersSettings } from "@/types";
import type { Metadata } from "next";

const defaultSettings: ActivitiesOffersSettings = {
  pageTitle: "Daily Activities & Offers",
  pageSubtitle: "Stay updated with our hospital programs and special health packages",
  activitiesHeading: "Daily Hospital Activities",
  offersHeading: "Special Offers & Health Packages",
};

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const settings = content.activitiesOffers ?? defaultSettings;
  return {
    title: settings.pageTitle,
    description: settings.pageSubtitle,
  };
}

export default async function ActivitiesPage() {
  const content = await getContent();
  const settings = content.activitiesOffers ?? defaultSettings;
  const activities = (content.dailyActivities ?? []).filter((a) => a.isActive);
  const offers = (content.offers ?? []).filter((o) => o.isActive);
  const featuredOffers = offers.filter((o) => o.featured);
  const standardOffers = offers.filter((o) => !o.featured);

  return (
    <>
      <Header content={content.header} />

      <section className="relative overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-teal-600 text-white py-16 sm:py-20">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute -top-16 -right-16 w-72 h-72 border border-white/40 rounded-full" />
          <div className="absolute bottom-0 left-10 w-48 h-48 border border-white/25 rounded-full" />
        </div>
        <div className="site-container relative text-center">
          <AnimateOnScroll>
            <span className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              What&apos;s Happening at Aadarshini Hospital
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              {settings.pageTitle}
            </h1>
            <p className="text-teal-100 text-base sm:text-lg max-w-2xl mx-auto">
              {settings.pageSubtitle}
            </p>
          </AnimateOnScroll>
        </div>
      </section>

      <main>
        <section className="py-14 sm:py-20 bg-white">
          <div className="site-container">
            <AnimateOnScroll className="text-center mb-10 sm:mb-12">
              <span className="inline-flex items-center gap-2 text-primary font-semibold text-sm uppercase tracking-wider mb-2">
                <CalendarDays className="w-4 h-4" />
                Schedule
              </span>
              <h2 className="section-title">{settings.activitiesHeading}</h2>
              <p className="section-subtitle">
                Regular programs and services available at our hospital
              </p>
            </AnimateOnScroll>

            {activities.length === 0 ? (
              <div className="card text-center py-12 text-muted">
                No daily activities listed at the moment. Please check back soon.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {activities.map((activity, i) => (
                  <AnimateOnScroll key={activity.id} delay={i * 60}>
                    <article className="card h-full hover:border-primary transition-all duration-300 hover:-translate-y-1 group">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-14 h-14 bg-primary-light rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-primary transition-colors">
                          <Icon
                            name={activity.icon}
                            className="w-7 h-7 text-primary group-hover:text-white transition-colors"
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-lg leading-snug">
                            {activity.title}
                          </h3>
                          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary mt-2 bg-blue-50 px-2.5 py-1 rounded-full">
                            <Clock className="w-3.5 h-3.5" />
                            {activity.schedule}
                          </p>
                        </div>
                      </div>
                      <p className="text-muted text-sm leading-relaxed">
                        {activity.description}
                      </p>
                    </article>
                  </AnimateOnScroll>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="py-14 sm:py-20 bg-slate-50">
          <div className="site-container">
            <AnimateOnScroll className="text-center mb-10 sm:mb-12">
              <span className="inline-flex items-center gap-2 text-secondary font-semibold text-sm uppercase tracking-wider mb-2">
                <Tag className="w-4 h-4" />
                Savings
              </span>
              <h2 className="section-title">{settings.offersHeading}</h2>
              <p className="section-subtitle">
                Exclusive packages and limited-time health benefits
              </p>
            </AnimateOnScroll>

            {offers.length === 0 ? (
              <div className="card text-center py-12 text-muted">
                No special offers available right now. Visit us or call for current
                packages.
              </div>
            ) : (
              <div className="space-y-8">
                {featuredOffers.length > 0 && (
                  <div className="grid md:grid-cols-2 gap-5 sm:gap-6">
                    {featuredOffers.map((offer, i) => (
                      <AnimateOnScroll key={offer.id} delay={i * 80}>
                        <article className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-secondary via-blue-700 to-primary-dark text-white p-6 sm:p-8 shadow-lg h-full">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                          <span className="inline-block bg-accent text-white text-sm font-bold px-3 py-1 rounded-lg mb-4">
                            {offer.discountLabel}
                          </span>
                          <h3 className="text-xl sm:text-2xl font-bold mb-3">
                            {offer.title}
                          </h3>
                          <p className="text-blue-100 text-sm sm:text-base leading-relaxed mb-4">
                            {offer.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-teal-100 mb-4">
                            <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full">
                              <CalendarDays className="w-4 h-4" />
                              Valid: {offer.validUntil}
                            </span>
                          </div>
                          {offer.terms && (
                            <p className="text-xs text-blue-200/90 border-t border-white/20 pt-3">
                              * {offer.terms}
                            </p>
                          )}
                        </article>
                      </AnimateOnScroll>
                    ))}
                  </div>
                )}

                {standardOffers.length > 0 && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    {standardOffers.map((offer, i) => (
                      <AnimateOnScroll key={offer.id} delay={i * 60}>
                        <article className="card h-full hover:border-secondary transition-all duration-300 hover:-translate-y-1">
                          <span className="inline-block bg-secondary text-white text-xs font-bold px-2.5 py-1 rounded-md mb-3">
                            {offer.discountLabel}
                          </span>
                          <h3 className="font-bold text-lg mb-2">{offer.title}</h3>
                          <p className="text-muted text-sm leading-relaxed mb-4">
                            {offer.description}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted mb-3">
                            <CalendarDays className="w-4 h-4 text-primary" />
                            Valid until {offer.validUntil}
                          </div>
                          {offer.terms && (
                            <p className="text-xs text-muted bg-slate-50 rounded-lg p-3 border border-border">
                              {offer.terms}
                            </p>
                          )}
                        </article>
                      </AnimateOnScroll>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="py-14 sm:py-16 bg-primary text-white">
          <div className="site-container">
            <AnimateOnScroll className="card !bg-white/10 !border-white/20 backdrop-blur-sm text-center max-w-3xl mx-auto">
              <CheckCircle2 className="w-12 h-12 text-teal-200 mx-auto mb-4" />
              <h2 className="text-2xl sm:text-3xl font-bold mb-3">
                Interested in an offer or activity?
              </h2>
              <p className="text-teal-100 mb-6">
                Call us or visit Aadarshini Hospital to avail these services and
                packages. Our team will guide you with full details.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3">
                <a
                  href={`tel:${content.header.emergencyNumber}`}
                  className="inline-flex items-center justify-center gap-2 bg-white text-primary-dark px-6 py-3 rounded-xl font-semibold hover:bg-teal-50 transition-colors"
                >
                  <Phone className="w-5 h-5" />
                  Call {content.header.emergencyNumber}
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 border-2 border-white/60 px-6 py-3 rounded-xl font-semibold hover:bg-white/10 transition-colors"
                >
                  Contact Us
                </Link>
              </div>
              <p className="text-xs text-teal-200/80 mt-4">
                Working hours: {content.contact.workingHours}
              </p>
            </AnimateOnScroll>
          </div>
        </section>
      </main>

      <Footer
        content={content.footer}
        contact={content.contact}
        departments={content.departments}
        hospitalName={content.header.hospitalName}
      />
    </>
  );
}
