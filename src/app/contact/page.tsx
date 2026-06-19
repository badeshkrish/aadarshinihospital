import { getContent } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";

export default async function ContactPage() {
  const content = await getContent();

  return (
    <>
      <Header content={content.header} />
      <main className="py-12 sm:py-16">
        <div className="site-container">
          <div className="text-center mb-12">
            <h1 className="section-title">Contact Us</h1>
            <p className="section-subtitle">We are here to help you with all your healthcare needs</p>
          </div>
          <ContactForm contact={content.contact} />
        </div>
      </main>
      <Footer content={content.footer} contact={content.contact} departments={content.departments} hospitalName={content.header.hospitalName} />
    </>
  );
}
