import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "B.Tech Computer Science",
    content:
      "Note Oasis saved me hours of note-making. I just typed my topic and got perfectly structured notes with key points highlighted. Absolute game changer!",
    rating: 5,
  },
  {
    name: "Arjun Patel",
    role: "MBA Student",
    content:
      "The flashcard generator is amazing. I converted my entire management notes into flashcards and revised 3x faster than before. Loved the flip-card UI.",
    rating: 5,
  },
  {
    name: "Sara Khan",
    role: "NEET Aspirant",
    content:
      "The AI chatbot is like having a personal tutor available 24/7. It explains complex biology concepts in simple language. Highly recommended!",
    rating: 5,
  },
];

const TestimonialsSection = () => {
  return (
    <section id="testimonials" className="py-24 bg-muted/50">
      <div className="container mx-auto px-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 bg-amber-light text-accent px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Star className="w-4 h-4" />
            Student Reviews
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Loved by Students{" "}
            <span className="text-gradient-hero">Everywhere</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Hear from students who transformed their study habits with Note Oasis.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              className="bg-card rounded-xl p-6 border border-border shadow-card hover:shadow-card-hover transition-all duration-300"
            >
              <Quote className="w-8 h-8 text-oasis-light mb-4" />
              <p className="text-foreground mb-6 leading-relaxed font-sans">
                "{testimonial.content}"
              </p>
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-accent text-accent"
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-oasis flex items-center justify-center text-primary-foreground font-bold text-sm">
                  {testimonial.name[0]}
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
