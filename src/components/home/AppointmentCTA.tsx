import Link from "next/link";
import { Calendar, Clock, UserPlus, ArrowRight } from "lucide-react";
import AnimateOnScroll from "@/components/AnimateOnScroll";
import WhatsAppBookButton from "@/components/WhatsAppBookButton";

export default function AppointmentCTA() {
  return (
    <section className="py-14 sm:py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-secondary via-blue-700 to-primary-dark" />
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 right-10 w-64 h-64 border border-white/30 rounded-full" />
        <div className="absolute bottom-10 left-10 w-48 h-48 border border-white/20 rounded-full" />
      </div>

      <div className="site-container relative">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <AnimateOnScroll>
            <span className="inline-block text-teal-200 font-semibold text-sm uppercase tracking-wider mb-3">
              Easy Booking
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
              Book Your Appointment Online
            </h2>
            <p className="text-blue-100 text-base sm:text-lg mb-6 leading-relaxed">
              Schedule a visit with our expert doctors in just 3 simple steps.
              Register, choose your department, and pick a convenient time slot.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
              <WhatsAppBookButton className="shadow-lg" />
              <Link
                href="/appointment"
                className="inline-flex items-center justify-center gap-2 bg-white text-secondary px-6 py-3.5 rounded-xl font-bold hover:bg-teal-50 transition-all hover:scale-105 shadow-lg"
              >
                <Calendar className="w-5 h-5" />
                Online Booking
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/portal"
                className="inline-flex items-center justify-center gap-2 border-2 border-white/60 text-white px-6 py-3.5 rounded-xl font-semibold hover:bg-white/10 transition-all"
              >
                <UserPlus className="w-5 h-5" />
                Patient Portal
              </Link>
            </div>
          </AnimateOnScroll>

          <AnimateOnScroll delay={150}>
            <div className="grid gap-4">
              {[
                { step: "01", title: "Patient Registration", desc: "Enter your details securely", icon: UserPlus },
                { step: "02", title: "Select Doctor", desc: "Choose department & specialist", icon: Calendar },
                { step: "03", title: "Pick Date & Time", desc: "Confirm your appointment", icon: Clock },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex items-center gap-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4 sm:p-5 hover:bg-white/15 transition-colors"
                >
                  <span className="text-2xl sm:text-3xl font-bold text-white/40">{item.step}</span>
                  <div className="w-11 h-11 bg-white/20 rounded-lg flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{item.title}</h3>
                    <p className="text-blue-200 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </section>
  );
}
