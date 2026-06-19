import Link from "next/link";
import {
  CalendarDays,
  Tag,
  Clock,
  ArrowRight,
  Sparkles,
  Phone,
} from "lucide-react";
import AnimateOnScroll from "@/components/AnimateOnScroll";
import Icon from "@/components/Icon";
import type {
  ActivitiesOffersSettings,
  DailyActivity,
  HospitalOffer,
} from "@/types";

interface ActivitiesOffersHomeSectionProps {
  settings: ActivitiesOffersSettings;
  activities: DailyActivity[];
  offers: HospitalOffer[];
  phone: string;
}

export default function ActivitiesOffersHomeSection({
  settings,
  activities,
  offers,
  phone,
}: ActivitiesOffersHomeSectionProps) {
  const previewActivities = activities.slice(0, 3);
  const featuredOffers = offers.filter((o) => o.featured).slice(0, 2);
  const previewOffers =
    featuredOffers.length > 0 ? featuredOffers : offers.slice(0, 2);

  if (previewActivities.length === 0 && previewOffers.length === 0) {
    return null;
  }

  return (
    <section className="py-14 sm:py-20 bg-slate-50 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-secondary/5 rounded-full translate-y-1/2 -translate-x-1/3 pointer-events-none" />

      <div className="site-container relative">
        <AnimateOnScroll className="text-center mb-10 sm:mb-14">
          <span className="inline-flex items-center gap-2 bg-white border border-primary/20 text-primary font-semibold text-sm uppercase tracking-wider px-4 py-1.5 rounded-full mb-3 shadow-sm">
            <Sparkles className="w-4 h-4" />
            Today at Our Hospital
          </span>
          <h2 className="section-title">{settings.pageTitle}</h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            {settings.pageSubtitle}
          </p>
        </AnimateOnScroll>

        <div className="grid lg:grid-cols-5 gap-6 lg:gap-8">
          {previewActivities.length > 0 && (
            <div className="lg:col-span-3">
              <AnimateOnScroll>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
                      <CalendarDays className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="font-bold text-lg sm:text-xl">
                      {settings.activitiesHeading}
                    </h3>
                  </div>
                </div>
              </AnimateOnScroll>

              <div className="space-y-3 sm:space-y-4">
                {previewActivities.map((activity, i) => (
                  <AnimateOnScroll key={activity.id} delay={i * 70}>
                    <article className="group flex gap-4 p-4 sm:p-5 bg-white rounded-2xl border border-border hover:border-primary hover:shadow-lg transition-all duration-300">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 bg-primary-light rounded-xl flex items-center justify-center shrink-0 group-hover:bg-primary transition-colors">
                        <Icon
                          name={activity.icon}
                          className="w-6 h-6 sm:w-7 sm:h-7 text-primary group-hover:text-white transition-colors"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                          <h4 className="font-bold text-base sm:text-lg">
                            {activity.title}
                          </h4>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-secondary bg-blue-50 px-2.5 py-1 rounded-full shrink-0">
                            <Clock className="w-3 h-3" />
                            {activity.schedule}
                          </span>
                        </div>
                        <p className="text-muted text-sm leading-relaxed line-clamp-2">
                          {activity.description}
                        </p>
                      </div>
                    </article>
                  </AnimateOnScroll>
                ))}
              </div>
            </div>
          )}

          {previewOffers.length > 0 && (
            <div
              className={
                previewActivities.length > 0 ? "lg:col-span-2" : "lg:col-span-5"
              }
            >
              <AnimateOnScroll delay={100}>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-9 h-9 bg-secondary rounded-lg flex items-center justify-center">
                    <Tag className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-bold text-lg sm:text-xl">
                    {settings.offersHeading}
                  </h3>
                </div>
              </AnimateOnScroll>

              <div className="space-y-4 h-full">
                {previewOffers.map((offer, i) => (
                  <AnimateOnScroll key={offer.id} delay={120 + i * 80}>
                    <article className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-secondary via-blue-700 to-primary-dark text-white p-5 sm:p-6 shadow-lg hover:shadow-xl transition-shadow h-full">
                      <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full" />
                      <span className="inline-block bg-accent text-white text-xs font-bold px-2.5 py-1 rounded-md mb-3">
                        {offer.discountLabel}
                      </span>
                      <h4 className="font-bold text-lg mb-2 leading-snug">
                        {offer.title}
                      </h4>
                      <p className="text-blue-100 text-sm leading-relaxed mb-3 line-clamp-2">
                        {offer.description}
                      </p>
                      <p className="text-xs text-teal-100 flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5" />
                        Valid: {offer.validUntil}
                      </p>
                    </article>
                  </AnimateOnScroll>
                ))}

                <AnimateOnScroll delay={200}>
                  <a
                    href={`tel:${phone}`}
                    className="flex items-center justify-center gap-2 w-full bg-white border-2 border-primary/20 text-primary-dark px-4 py-3.5 rounded-xl font-semibold hover:bg-primary-light hover:border-primary transition-colors text-sm"
                  >
                    <Phone className="w-4 h-4" />
                    Call to avail offers
                  </a>
                </AnimateOnScroll>
              </div>
            </div>
          )}
        </div>

        <AnimateOnScroll className="text-center mt-10 sm:mt-12">
          <Link
            href="/activities"
            className="inline-flex items-center justify-center gap-2 btn-primary px-8 py-3.5 text-base shadow-lg hover:scale-105 transition-transform"
          >
            View All Activities &amp; Offers
            <ArrowRight className="w-5 h-5" />
          </Link>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
