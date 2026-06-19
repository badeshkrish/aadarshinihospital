import { getContent } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Icon from "@/components/Icon";

export default async function FacilitiesPage() {
  const content = await getContent();

  return (
    <>
      <Header content={content.header} />
      <main className="py-12 sm:py-16">
        <div className="site-container">
          <div className="text-center mb-12">
            <h1 className="section-title">Our Facilities</h1>
            <p className="section-subtitle">State-of-the-art infrastructure for quality care</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {content.facilities.map((facility) => (
              <div key={facility.id} className="card text-center">
                <div className="w-16 h-16 bg-primary-light rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon name={facility.icon} className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-bold text-xl mb-3">{facility.name}</h3>
                <p className="text-muted">{facility.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer content={content.footer} contact={content.contact} departments={content.departments} hospitalName={content.header.hospitalName} />
    </>
  );
}
