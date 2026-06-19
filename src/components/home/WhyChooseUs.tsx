import Icon from "@/components/Icon";
import AnimateOnScroll from "@/components/AnimateOnScroll";
import type { WhyChooseItem } from "@/types";

interface WhyChooseUsProps {
  items: WhyChooseItem[];
}

export default function WhyChooseUs({ items }: WhyChooseUsProps) {
  return (
    <section className="py-14 sm:py-20 bg-white">
      <div className="site-container">
        <AnimateOnScroll className="text-center mb-10 sm:mb-14">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-2">
            Our Strengths
          </span>
          <h2 className="section-title">Why Choose Aadarshini Hospital</h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Trusted healthcare with compassion, expertise, and modern facilities
          </p>
        </AnimateOnScroll>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {items.map((item, i) => (
            <AnimateOnScroll key={item.id} delay={i * 80}>
              <div className="group h-full p-5 sm:p-6 rounded-2xl border-2 border-border bg-slate-50/50 hover:bg-white hover:border-primary hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-14 h-14 bg-primary-light rounded-2xl flex items-center justify-center mb-4 group-hover:bg-primary transition-colors duration-300">
                  <Icon
                    name={item.icon}
                    className="w-7 h-7 text-primary group-hover:text-white transition-colors duration-300"
                  />
                </div>
                <h3 className="font-bold text-lg mb-2 text-foreground">{item.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{item.description}</p>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
