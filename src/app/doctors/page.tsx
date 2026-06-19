import { getContent } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DoctorCard } from "@/components/Cards";

export default async function DoctorsPage() {
  const content = await getContent();

  return (
    <>
      <Header content={content.header} />
      <main className="py-12 sm:py-16">
        <div className="site-container">
          <div className="text-center mb-12">
            <h1 className="section-title">Our Doctors</h1>
            <p className="section-subtitle">Meet our experienced medical team</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        </div>
      </main>
      <Footer content={content.footer} contact={content.contact} departments={content.departments} hospitalName={content.header.hospitalName} />
    </>
  );
}
