import { Star, Phone } from "lucide-react";
import Icon from "./Icon";
import type { HospitalContent } from "@/types";

interface DoctorCardProps {
  doctor: HospitalContent["doctors"][0];
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  return (
    <div className="card text-center group h-full hover:border-primary transition-all duration-300 hover:-translate-y-1">
      <div className="w-24 h-24 bg-primary-light rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary transition-colors">
        <span className="text-3xl font-bold text-primary group-hover:text-white">
          {doctor.name.split(" ").pop()?.[0]}
        </span>
      </div>
      <h3 className="font-bold text-lg">{doctor.name}</h3>
      <p className="text-primary text-sm font-medium">{doctor.specialization}</p>
      <p className="text-muted text-sm mt-1">{doctor.qualification}</p>
      <p className="text-muted text-sm">{doctor.experience} Experience</p>
      <a href="tel:7010096929" className="btn-primary text-sm mt-4 w-full justify-center">
        <Phone className="w-4 h-4" />
        Call Us
      </a>
    </div>
  );
}

interface DepartmentCardProps {
  department: HospitalContent["departments"][0];
}

export function DepartmentCard({ department }: DepartmentCardProps) {
  return (
    <div className="card group hover:border-primary h-full transition-all duration-300 hover:-translate-y-1">
      <div className="w-14 h-14 bg-primary-light rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary transition-colors">
        <Icon name={department.icon} className="w-7 h-7 text-primary group-hover:text-white" />
      </div>
      <h3 className="font-bold text-lg mb-2">{department.name}</h3>
      <p className="text-muted text-sm">{department.description}</p>
    </div>
  );
}

interface TestimonialCardProps {
  testimonial: HospitalContent["testimonials"][0];
}

export function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <div className="card h-full hover:border-primary/30 transition-all duration-300">
      <div className="flex gap-1 mb-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < testimonial.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
          />
        ))}
      </div>
      <p className="text-muted italic mb-4">&ldquo;{testimonial.review}&rdquo;</p>
      <div className="flex items-center justify-between">
        <span className="font-semibold">{testimonial.patientName}</span>
        <span className="text-xs text-muted">{testimonial.date}</span>
      </div>
    </div>
  );
}
