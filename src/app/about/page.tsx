import { getContent } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Award, Target, Eye, Quote } from "lucide-react";

export default async function AboutPage() {
  const content = await getContent();

  return (
    <>
      <Header content={content.header} />
      <main className="py-12 sm:py-16">
        <div className="site-container">
          <div className="text-center mb-12">
            <h1 className="section-title">About Aadarshini Hospital</h1>
            <p className="section-subtitle">Committed to Excellence in Healthcare</p>
          </div>

          <div className="card mb-8">
            <h2 className="text-2xl font-bold mb-4">Hospital Introduction</h2>
            <p className="text-muted leading-relaxed">{content.about.introduction}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="card">
              <Eye className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-3">Our Vision</h3>
              <p className="text-muted">{content.about.vision}</p>
            </div>
            <div className="card">
              <Target className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-3">Our Mission</h3>
              <p className="text-muted">{content.about.mission}</p>
            </div>
          </div>

          <div className="card bg-primary-light mb-8">
            <Quote className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-xl font-bold mb-3">Message from {content.about.chairmanName}</h3>
            <p className="text-muted italic leading-relaxed mb-4">{content.about.chairmanMessage}</p>
            <p className="font-bold text-primary-dark">— {content.about.chairmanName}, Chairman/Founder</p>
          </div>

          <div className="card">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Award className="w-6 h-6 text-primary" /> Hospital Achievements
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {content.about.achievements.map((item, i) => (
                <div key={item} className="flex items-start gap-3 p-4 bg-white rounded-lg border">
                  <span className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                    {i + 1}
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer content={content.footer} contact={content.contact} departments={content.departments} hospitalName={content.header.hospitalName} />
    </>
  );
}
