import { useState } from 'react';
import { Link } from 'react-router-dom';

// --- Reusable contact form component ---
// Used in both Home (CTA section) and Contact page
export default function ContactForm({ compact = false }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (key) => (e) => {
    setFormData({ ...formData, [key]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSubmitted(true);
    } catch (err) {
      alert('Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center">
        <h2 className="text-xl md:text-2xl font-bold text-accent mb-3">
          Message <span className="text-accent">Sent!</span>
        </h2>
        <p className="text-gray-600 mb-6 text-sm md:text-base">
          Thank you for contacting us. We'll get back to you shortly.
        </p>
        <Link
          to="/"
          className="px-8 py-3 bg-dark text-white font-medium rounded-lg hover:bg-gray-800 transition-colors inline-block"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const inputClass =
    'w-full px-4 py-2 text-white rounded-lg border border-accent-300 bg-accent-100 focus:outline-none focus:ring-2 focus:ring-accent transition-colors';
  const textareaRows = compact ? 2 : 3;

  return (
    <form onSubmit={handleSubmit} className="space-y-2 max-w-md mx-auto">
      <input
        type="text"
        name="fullName"
        placeholder="Full Name"
        value={formData.name}
        onChange={handleChange('name')}
        required
        className={inputClass}
      />
      <input
        type="email"
        name="email"
        placeholder="Email Address"
        value={formData.email}
        onChange={handleChange('email')}
        required
        className={inputClass}
      />
      <input
        type="tel"
        name="phone"
        placeholder="Phone Number"
        value={formData.phone}
        onChange={handleChange('phone')}
        className={inputClass}
      />
      <textarea
        name="message"
        placeholder="How can we help you?"
        rows={textareaRows}
        value={formData.message}
        onChange={handleChange('message')}
        required
        className={inputClass}
      />
      <button
        type="submit"
        disabled={submitting}
        className="w-full px-8 py-3 bg-dark text-white font-bold rounded-xl text-base hover:bg-gray-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {submitting ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}