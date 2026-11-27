import contactBg from '../../assets/contact-bg.jpg';
import ContactForm from '../../shared/components/ContactForm';

export default function Contact() {
  return (
    <section className="min-h-screen flex items-center justify-center relative overflow-hidden py-6 md:py-8 px-4">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${contactBg})` }} />
      <div className="relative z-10 w-full max-w-3xl mx-auto bg-accent-50/95 backdrop-blur-sm p-5 md:p-8 rounded-3xl border border-accent-200 shadow-2xl text-center">
        <h2 className="text-xl md:text-2xl font-bold text-dark mb-3">
          Request <span className="text-accent">A Call Back</span>
        </h2>
        <p className="text-dark mb-4 text-sm md:text-base">
          Fill out the form below and we'll get back to you as soon as possible.
        </p>
        <ContactForm compact={false} />
      </div>
    </section>
  );
}