import Image from "next/image";
import { Phone } from "lucide-react";
import Icon from "./Icon";
import type { HospitalContent } from "@/types";

interface HeroProps {
  hero: HospitalContent["hero"];
  emergencyNumber: string;
}

export default function Hero({ hero, emergencyNumber }: HeroProps) {
  return (
    <section>
      <div className="relative w-full bg-white overflow-hidden">
        <Image
          src={hero.bannerImage}
          alt="Aadarshini Hospital - Your Health, Our Priority"
          width={1920}
          height={1279}
          className="w-full h-auto object-contain"
          priority
          sizes="100vw"
        />
      </div>

      <div className="bg-primary text-white">
        <div className="site-container py-4 sm:py-6 flex flex-wrap justify-center gap-3 sm:gap-4">
          <a
            href={`tel:${emergencyNumber}`}
            className="w-full sm:w-auto bg-accent hover:bg-red-700 px-6 py-3.5 rounded-lg font-semibold inline-flex items-center justify-center gap-2 transition-colors min-h-11 touch-manipulation"
          >
            <Phone className="w-5 h-5" />
            Call: {emergencyNumber}
          </a>
        </div>
      </div>

      <div className="bg-slate-50 py-5 sm:py-8">
        <div className="site-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            {hero.quickServices.map((service, i) => (
              <div
                key={service.title || `service-${i}`}
                className="card !p-3 sm:!p-6 text-center hover:border-primary transition-all duration-300 hover:-translate-y-0.5"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-light rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <Icon name={service.icon} className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-[0.7rem] leading-tight sm:text-sm md:text-base">
                  {service.title || "Service"}
                </h3>
                <p className="text-muted text-xs md:text-sm mt-1 hidden sm:block">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
