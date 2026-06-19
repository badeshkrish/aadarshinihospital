import { getContent } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { Phone, Clock } from "lucide-react";
import Icon from "@/components/Icon";

export default async function ServicesPage() {
  const content = await getContent();
  const services = content.services ?? [];

  return (
    <>
      <Header content={content.header} />
      <main className="py-12 sm:py-16">
        <div className="site-container">
          <div className="text-center mb-12">
            <h1 className="section-title">Our Services</h1>
            <p className="section-subtitle">
              Comprehensive healthcare services for you and your family
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <Link
                key={service.id}
                href={service.href}
                className="card hover:border-primary group"
              >
                <div className="w-12 h-12 bg-primary-light rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary transition-colors">
                  <Icon
                    name={service.icon}
                    className="w-6 h-6 text-primary group-hover:text-white"
                  />
                </div>
                <h3 className="font-bold text-lg mb-2 group-hover:text-primary">
                  {service.title}
                </h3>
                <p className="text-muted text-sm">{service.description}</p>
              </Link>
            ))}
          </div>
          <div className="mt-12 card bg-primary-light text-center">
            <Clock className="w-10 h-10 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Working Hours</h3>
            <p className="text-muted">{content.contact.workingHours}</p>
            <div className="flex flex-wrap justify-center gap-4 mt-6">
              <a href={`tel:${content.header.emergencyNumber}`} className="btn-accent">
                <Phone className="w-4 h-4" /> Call Us
              </a>
            </div>
          </div>
        </div>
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
