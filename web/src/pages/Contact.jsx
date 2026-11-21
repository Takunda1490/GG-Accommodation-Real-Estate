import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import contactBg from '../assets/contact-bg.png';

export default function Contact() {
  // --- Form state ---
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // --- Handler factory for input changes ---
  const handleChange = (key) => (e) => {
    setFormData({ ...formData, [key]: e.target.value });
  };

  // --- Form submit handler (simulated async submission) ---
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

  // --- Success state: show confirmation instead of form ---
  if (submitted) {
    return (
      <section className="min-h-screen flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${contactBg})` }} />
        <div className="relative z-10 max-w-md w-full px-6 bg-accent-light backdrop-blur p-8 rounded-3xl border border-accent-light shadow-2xl text-center">
          <h2 className="text-2xl font-bold text-accent mb-4">
            Message <span className="text-accent">Sent!</span>
          </h2>
          <p className="text-gray-600 mb-8">
            Thank you for contacting us. We'll get back to you shortly.
          </p>
          <Link
            to="/"
            className="px-8 py-3 bg-dark text-white font-medium rounded-lg hover:bg-gray-800 transition-colors inline-block"
          >
            Back to Home
          </Link>
        </div>
      </section>
    );
  }

  // --- Default state: contact form ---
  return (
    <section className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${contactBg})` }} />
      <div className="relative z-10 max-w-md w-full px-6 bg-accent-light backdrop-blur p-8 rounded-3xl border border-accent-light shadow-2xl mt-20 mb-20">
        <h2 className="text-2xl font-bold text-accent mb-8">
          Request <span className="text-accent">A call Back</span>
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange('name')}
              required
              className="w-full px-4 py-3 rounded-lg border border-accent-light bg-accent-light focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
          </div>
          <div>
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange('email')}
              required
              className="w-full px-4 py-3 rounded-lg border border-accent-light bg-accent-light focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
          </div>
          <div>
            <input
              type="tel"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange('phone')}
              className="w-full px-4 py-3 rounded-lg border border-accent-light bg-accent-light focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
          </div>
          <div>
            <textarea
              placeholder="Message"
              rows="5"
              value={formData.message}
              onChange={handleChange('message')}
              required
              className="w-full px-4 py-3 rounded-lg border border-accent-light bg-accent-light focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-dark text-white font-bold rounded-lg text-lg hover:bg-gray-800 disabled:opacity-70 transition-colors disabled:cursor-not-allowed"
          >
            {submitting ? 'Sending...' : 'SEND'}
          </button>
        </form>
      </div>
    </section>
  );
}
