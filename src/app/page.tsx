import { getContent } from "@/lib/data";
import { generateHomeMetadata, generateHospitalJsonLd } from "@/lib/seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import AnimateOnScroll from "@/components/AnimateOnScroll";
import StatsCounter from "@/components/home/StatsCounter";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import ActivitiesOffersHomeSection from "@/components/home/ActivitiesOffersHomeSection";
import TestimonialCarousel from "@/components/home/TestimonialCarousel";
import Link from "next/link";
import { Award, Target, Eye, Quote, Phone, Images } from "lucide-react";
import { DoctorCard, DepartmentCard } from "@/components/Cards";
import Icon from "@/components/Icon";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return generateHomeMetadata(content);
}

export default async function HomePage() {
  const content = await getContent();
  const jsonLd = generateHospitalJsonLd(content);

  const activitiesOffersSettings = content.activitiesOffers ?? {
    pageTitle: "Daily Activities & Offers",
    pageSubtitle:
      "Stay updated with our hospital programs, health camps, and special packages",
    activitiesHeading: "Daily Hospital Activities",
    offersHeading: "Special Offers & Health Packages",
  };
  const activeActivities = (content.dailyActivities ?? []).filter((a) => a.isActive);
  const activeOffers = (content.offers ?? []).filter((o) => o.isActive);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Header content={content.header} />

      <main>
        <Hero hero={content.hero} emergencyNumber={content.header.emergencyNumber} />

        {content.statistics?.length > 0 && (
          <StatsCounter stats={content.statistics} />
        )}

        {/* About Section */}
        <section className="py-14 sm:py-20 bg-white">
          <div className="site-container">
            <AnimateOnScroll className="text-center mb-10 sm:mb-12">
              <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-2">
                Who We Are
              </span>
              <h2 className="section-title">About Aadarshini Hospital</h2>
              <p className="section-subtitle">Your Trusted Healthcare Partner</p>
            </AnimateOnScroll>

            <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center">
              <AnimateOnScroll delay={100}>
                <p className="text-muted leading-relaxed mb-6 text-base sm:text-lg">
                  {content.about.introduction}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="card !p-4 sm:!p-5 hover:border-primary transition-colors">
                    <Eye className="w-8 h-8 text-primary mb-2" />
                    <h4 className="font-bold mb-1">Vision</h4>
                    <p className="text-sm text-muted">{content.about.vision}</p>
                  </div>
                  <div className="card !p-4 sm:!p-5 hover:border-primary transition-colors">
                    <Target className="w-8 h-8 text-primary mb-2" />
                    <h4 className="font-bold mb-1">Mission</h4>
                    <p className="text-sm text-muted">{content.about.mission}</p>
                  </div>
                </div>
              </AnimateOnScroll>

              <AnimateOnScroll delay={200}>
                <div className="card bg-primary-light !border-primary">
                  <Quote className="w-10 h-10 text-primary mb-4" />
                  <p className="italic text-muted mb-4 leading-relaxed">
                    {content.about.chairmanMessage}
                  </p>
                  <p className="font-bold text-primary-dark">
                    — {content.about.chairmanName}
                  </p>
                </div>
              </AnimateOnScroll>
            </div>

            <AnimateOnScroll delay={150} className="mt-10 sm:mt-12">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Award className="w-6 h-6 text-primary" /> Our Achievements
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {content.about.achievements.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-border hover:border-primary/40 transition-colors"
                  >
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 shrink-0" />
                    <span className="text-sm leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </AnimateOnScroll>
          </div>
        </section>

        {content.whyChooseUs?.length > 0 && (
          <WhyChooseUs items={content.whyChooseUs} />
        )}

        <ActivitiesOffersHomeSection
          settings={activitiesOffersSettings}
          activities={activeActivities}
          offers={activeOffers}
          phone={content.header.emergencyNumber}
        />

        {/* Departments */}
        <section className="py-14 sm:py-20 bg-slate-50">
          <div className="site-container">
            <AnimateOnScroll className="text-center mb-10 sm:mb-12">
              <h2 className="section-title">Our Departments</h2>
              <p className="section-subtitle">
                Comprehensive medical specialties under one roof
              </p>
            </AnimateOnScroll>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {content.departments.map((dept, i) => (
                <AnimateOnScroll key={dept.id} delay={i * 60}>
                  <DepartmentCard department={dept} />
                </AnimateOnScroll>
              ))}
            </div>
            <AnimateOnScroll className="text-center mt-8">
              <Link href="/departments" className="btn-outline">
                View All Departments
              </Link>
            </AnimateOnScroll>
          </div>
        </section>

        {/* Doctors */}
        <section className="py-14 sm:py-20 bg-white">
          <div className="site-container">
            <AnimateOnScroll className="text-center mb-10 sm:mb-12">
              <h2 className="section-title">Our Doctors</h2>
              <p className="section-subtitle">
                Experienced and compassionate medical professionals
              </p>
            </AnimateOnScroll>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {content.doctors.slice(0, 6).map((doctor, i) => (
                <AnimateOnScroll key={doctor.id} delay={i * 80}>
                  <DoctorCard doctor={doctor} />
                </AnimateOnScroll>
              ))}
            </div>
            <AnimateOnScroll className="text-center mt-8">
              <Link href="/gallery" className="btn-outline">
                <Images className="w-4 h-4" />
                Hospital Gallery Photos
              </Link>
            </AnimateOnScroll>
          </div>
        </section>

        {/* Facilities */}
        <section className="py-14 sm:py-20 bg-slate-50">
          <div className="site-container">
            <AnimateOnScroll className="text-center mb-10 sm:mb-12">
              <h2 className="section-title">Our Facilities</h2>
              <p className="section-subtitle">
                Modern infrastructure for quality healthcare
              </p>
            </AnimateOnScroll>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {content.facilities.map((facility, i) => (
                <AnimateOnScroll key={facility.id} delay={i * 60}>
                  <div className="card flex items-start gap-4 h-full hover:border-primary transition-all hover:-translate-y-0.5">
                    <div className="w-12 h-12 bg-primary-light rounded-xl flex items-center justify-center shrink-0">
                      <Icon name={facility.icon} className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold mb-1">{facility.name}</h3>
                      <p className="text-sm text-muted">{facility.description}</p>
                    </div>
                  </div>
                </AnimateOnScroll>
              ))}
            </div>
          </div>
        </section>

        {content.googleReviews && (
          <TestimonialCarousel
            testimonials={content.testimonials}
            googleReviews={content.googleReviews}
          />
        )}

        {/* Final CTA */}
        <section className="py-14 sm:py-20 bg-primary text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -top-20 -right-20 w-80 h-80 bg-white rounded-full" />
          </div>
          <div className="site-container text-center relative">
            <AnimateOnScroll>
              <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold mb-4">
                Need Medical Assistance?
              </h2>
              <p className="text-teal-100 mb-8 text-sm sm:text-lg max-w-xl mx-auto">
                Call us or visit the hospital for medical assistance
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4">
                <a
                  href={`tel:${content.header.emergencyNumber}`}
                  className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-red-700 px-6 py-3.5 rounded-xl font-semibold transition-all hover:scale-105 min-h-11 w-full sm:w-auto touch-manipulation"
                >
                  <Phone className="w-5 h-5" />
                  Call: {content.header.emergencyNumber}
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 border-2 border-white px-6 py-3.5 rounded-xl font-semibold hover:bg-white/10 transition-colors min-h-11 w-full sm:w-auto touch-manipulation"
                >
                  Contact Us
                </Link>
              </div>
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
