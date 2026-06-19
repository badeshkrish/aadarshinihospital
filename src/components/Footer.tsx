import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import HospitalLogo from "@/components/HospitalLogo";
import HospitalBrandName from "@/components/HospitalBrandName";
import type { HospitalContent } from "@/types";

interface FooterProps {
  content: HospitalContent["footer"];
  contact: HospitalContent["contact"];
  departments: HospitalContent["departments"];
  hospitalName?: string;
}

export default function Footer({ content, contact, departments, hospitalName = "Aadarshini Hospital" }: FooterProps) {
  return (
    <footer className="bg-slate-900 text-white mt-auto">
      <div className="site-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <HospitalLogo size={44} />
              <HospitalBrandName
                name={hospitalName}
                as="h3"
                size="xs"
                variant="light"
              />
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Providing compassionate healthcare services to our community with excellence and dedication.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary-light">Quick Links</h4>
            <ul className="space-y-2">
              {content.quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-slate-400 hover:text-white text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary-light">Departments</h4>
            <ul className="space-y-2">
              {departments.slice(0, 6).map((dept) => (
                <li key={dept.id}>
                  <Link href="/departments" className="text-slate-400 hover:text-white text-sm transition-colors">
                    {dept.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary-light">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2 text-slate-400">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                {contact.address}
              </li>
              <li>
                <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-slate-400 hover:text-white">
                  <Phone className="w-4 h-4" />
                  {contact.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`} className="flex items-center gap-2 text-slate-400 hover:text-white">
                  <Mail className="w-4 h-4" />
                  {contact.email}
                </a>
              </li>
            </ul>
            <div className="flex gap-3 mt-4">
              {content.socialMedia.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center text-xs hover:bg-primary transition-colors"
                >
                  {social.platform[0]}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400 text-sm">
          <p>{content.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
