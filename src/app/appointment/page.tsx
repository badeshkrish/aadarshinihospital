import { getContent } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AppointmentBooking from "@/components/AppointmentBooking";

export default async function AppointmentPage() {
  const content = await getContent();

  return (
    <>
      <Header content={content.header} />
      <main className="py-12 sm:py-16">
        <div className="site-container">
          <div className="text-center mb-12">
            <h1 className="section-title">Book Appointment</h1>
            <p className="section-subtitle">
              Book online or use WhatsApp automation for instant appointment requests
            </p>
          </div>
          <AppointmentBooking content={content} />
        </div>
      </main>
      <Footer content={content.footer} contact={content.contact} departments={content.departments} hospitalName={content.header.hospitalName} />
    </>
  );
}
