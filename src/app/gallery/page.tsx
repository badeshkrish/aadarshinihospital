import { getContent } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { TestimonialCard } from "@/components/Cards";
import { Star } from "lucide-react";

export default async function GalleryPage() {
  const content = await getContent();
  const categories = ["all", "hospital", "doctors", "events", "videos"] as const;

  return (
    <>
      <Header content={content.header} />
      <main className="py-12 sm:py-16">
        <div className="site-container">
          <div className="text-center mb-12">
            <h1 className="section-title">Gallery</h1>
            <p className="section-subtitle">Glimpses of our hospital, team, and events</p>
          </div>

          {categories.filter(c => c !== "all").map((category) => {
            const items = content.gallery.filter((g) => g.category === category);
            if (items.length === 0) return null;
            return (
              <div key={category} className="mb-12">
                <h2 className="text-2xl font-bold mb-6 capitalize">{category} {category === "events" ? "& Camps" : category === "doctors" ? "Images" : "Images"}</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => (
                    <div key={item.id} className="card !p-0 overflow-hidden group">
                      <div className="h-48 bg-gradient-to-br from-primary-light to-primary flex items-center justify-center">
                        <span className="text-4xl font-bold text-white/50">{item.title[0]}</span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold">{item.title}</h3>
                        <span className="text-xs text-muted capitalize">{item.category}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="mt-16">
            <h2 className="text-2xl font-bold mb-6 text-center">Patient Reviews</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {content.testimonials.map((t) => (
                <TestimonialCard key={t.id} testimonial={t} />
              ))}
            </div>
            <div className="card text-center bg-primary-light">
              <div className="flex justify-center gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <h3 className="text-xl font-bold mb-2">Google Reviews</h3>
              <p className="text-muted">Rated 4.8/5 by our patients on Google. Share your experience with us!</p>
            </div>
          </div>
        </div>
      </main>
      <Footer content={content.footer} contact={content.contact} departments={content.departments} hospitalName={content.header.hospitalName} />
    </>
  );
}
