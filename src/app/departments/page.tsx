import { getContent } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DepartmentCard } from "@/components/Cards";
import { Phone } from "lucide-react";

export default async function DepartmentsPage() {
  const content = await getContent();

  return (
    <>
      <Header content={content.header} />
      <main className="py-12 sm:py-16">
        <div className="site-container">
          <div className="text-center mb-12">
            <h1 className="section-title">Our Departments</h1>
            <p className="section-subtitle">Specialty care for all your health needs</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.departments.map((dept) => (
              <DepartmentCard key={dept.id} department={dept} />
            ))}
          </div>
          <div className="text-center mt-12">
            <a href={`tel:${content.header.emergencyNumber}`} className="btn-primary">
              <Phone className="w-4 h-4" /> Call Us
            </a>
          </div>
        </div>
      </main>
      <Footer content={content.footer} contact={content.contact} departments={content.departments} hospitalName={content.header.hospitalName} />
    </>
  );
}
