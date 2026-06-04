import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, Plus, Minus, CheckCircle, Info } from 'lucide-react';
import { useToast } from '../contexts/ToastContext.jsx';

const FAQS = [
  {
    question: "How does peer-to-peer trading work on Relife?",
    answer: "You can create listings for items you want to sell, swap, or buy. Interested local buyers will message you directly using our built-in real-time chat. We recommend scheduling exchanges at secure, well-lit public places."
  },
  {
    question: "Are the NGOs on Relife verified?",
    answer: "Yes, absolutely. Relife maintains a strict vetting protocol. Every NGO registering with us must submit official regulatory documents (e.g., ECP/PCP certificates) and verified banking details. Only approved organizations can post donation requests or receive goods."
  },
  {
    question: "How do I report a listing or fraudulent user?",
    answer: "If you encounter spam, fraudulent listings, or abusive behavior, click the 'Report' button located on the listing details card or the user's public profile page. Our safety team reviews all flags within 24 hours."
  },
  {
    question: "How can our business run a CSR drive on Relife?",
    answer: "We support corporate partnerships! Your business can run recycling campaigns, donate bulk office assets (like laptops or furniture) directly to NGOs, or sponsor local Smart Recycling Bins. Please check our 'Relife for Businesses' page for detail."
  }
];

const OFFICE_LOCATIONS = [
  {
    id: "lahore",
    city: "Lahore Head Office",
    address: "32-CCA, Phase 5, DHA, Lahore, Punjab",
    phone: "+92 (42) 3574-8891",
    hours: "Monday - Friday, 9:00 AM - 6:00 PM",
    mapCoords: "31.4697° N, 74.4079° E"
  },
  {
    id: "karachi",
    city: "Karachi Regional Hub",
    address: "Block 4, Clifton, Karachi, Sindh",
    phone: "+92 (21) 3587-2244",
    hours: "Monday - Friday, 9:00 AM - 6:00 PM",
    mapCoords: "24.8138° N, 67.0312° E"
  }
];

export function ContactPage() {
  const { pushToast } = useToast();
  const [activeOffice, setActiveOffice] = useState("lahore");
  const [openFaq, setOpenFaq] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    // Basic Validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.message.trim()) {
      pushToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fill in all required fields.'
      });
      return;
    }

    if (!formData.email.includes('@')) {
      pushToast({
        type: 'error',
        title: 'Invalid Email',
        message: 'Please enter a valid email address.'
      });
      return;
    }

    setIsSubmitting(true);

    // Simulate sending API request
    setTimeout(() => {
      pushToast({
        type: 'success',
        title: 'Message Sent!',
        message: 'Thank you for reaching out. A Relife support agent will contact you shortly.'
      });
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
      });
      setIsSubmitting(false);
    }, 1500);
  };

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const selectedOffice = OFFICE_LOCATIONS.find(loc => loc.id === activeOffice);

  return (
    <div className="space-y-12">
      {/* Page Header */}
      <section className="relative rounded-md overflow-hidden bg-[#002f34] text-white p-8 md:p-12 border border-[#002f34]">
        <div className="relative z-10 max-w-3xl space-y-4">
          <span className="bg-white/10 text-white border border-white/20 px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wider">
            Help & Support
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Contact Us
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-2xl leading-relaxed">
            Have questions about trading safety, NGO verification, or smart bins? The Relife support team is here to help you build a greener community.
          </p>
        </div>
      </section>

      {/* Two Column Layout */}
      <section className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Contact Details, FAQ, Office Info */}
        <div className="lg:col-span-7 space-y-8">
          {/* Quick Contact Cards */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="card p-5 flex items-start gap-4">
              <div className="h-10 w-10 rounded-md bg-[#f0fdf7] text-[#23b26d] border border-[#e8e8e8] flex items-center justify-center shrink-0">
                <Mail className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-[#002f34]">Email Support</h3>
                <p className="text-xs text-[#6e6e6e] font-medium">Available 24/7 for requests</p>
                <a href="mailto:support@relife.pk" className="text-sm font-bold text-[#23b26d] hover:underline block pt-1">
                  support@relife.pk
                </a>
              </div>
            </div>

            <div className="card p-5 flex items-start gap-4">
              <div className="h-10 w-10 rounded-md bg-[#f0fdf7] text-[#23b26d] border border-[#e8e8e8] flex items-center justify-center shrink-0">
                <Phone className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-[#002f34]">Support Helpline</h3>
                <p className="text-xs text-[#6e6e6e] font-medium">Mon - Fri, 9:00 AM - 6:00 PM</p>
                <a href="tel:+924235748891" className="text-sm font-bold text-[#23b26d] hover:underline block pt-1">
                  +92 (42) 3574-8891
                </a>
              </div>
            </div>
          </div>

          {/* Interactive Office Switcher */}
          <div className="card p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-bold text-base text-[#002f34] flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#23b26d]" /> Physical Offices
              </h3>
              <div className="flex bg-slate-100 p-1 rounded-md">
                {OFFICE_LOCATIONS.map((loc) => (
                  <button
                    key={loc.id}
                    onClick={() => setActiveOffice(loc.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                      activeOffice === loc.id
                        ? 'bg-white text-[#002f34] shadow-sm'
                        : 'text-[#6e6e6e] hover:text-[#002f34]'
                    }`}
                  >
                    {loc.id === 'lahore' ? 'Lahore' : 'Karachi'}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Office Info */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-[#002f34]">{selectedOffice.city}</h4>
                <p className="text-xs text-[#6e6e6e] font-medium leading-relaxed">
                  {selectedOffice.address}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-[#6e6e6e] font-medium">
                  <Phone className="h-3.5 w-3.5 text-[#23b26d]" />
                  <span>{selectedOffice.phone}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#6e6e6e] font-medium">
                  <Clock className="h-3.5 w-3.5 text-[#23b26d]" />
                  <span>{selectedOffice.hours}</span>
                </div>
              </div>

              {/* Visual Map Mock Card */}
              <div className="relative rounded-md overflow-hidden bg-slate-50 border border-[#e8e8e8] p-4 flex flex-col justify-center items-center text-center h-32 sm:h-auto">
                <MapPin className="h-8 w-8 text-[#23b26d] animate-bounce" />
                <span className="text-xs font-bold text-[#002f34] mt-2 block">Map Location View</span>
                <span className="text-[10px] text-[#6e6e6e] mt-0.5 block">{selectedOffice.mapCoords}</span>
              </div>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="space-y-4">
            <h3 className="font-bold text-base text-[#002f34] flex items-center gap-2">
              <Info className="h-5 w-5 text-[#23b26d]" /> Frequently Asked Questions
            </h3>
            <div className="space-y-2">
              {FAQS.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={index} className="bg-white border border-[#e8e8e8] rounded-md overflow-hidden shadow-sm">
                    <button
                      onClick={() => toggleFaq(index)}
                      className="w-full px-5 py-4 text-left flex justify-between items-center hover:bg-slate-50 transition cursor-pointer"
                    >
                      <span className="font-bold text-sm text-[#002f34] leading-snug">
                        {faq.question}
                      </span>
                      {isOpen ? (
                        <Minus className="h-4 w-4 text-[#23b26d] shrink-0" />
                      ) : (
                        <Plus className="h-4 w-4 text-[#6e6e6e] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-[#6e6e6e] text-xs sm:text-sm leading-relaxed border-t border-[#e8e8e8] pt-3 bg-slate-50/40">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Contact Form */}
        <div className="lg:col-span-5 bg-white border border-[#e8e8e8] rounded-md p-6 shadow-sm space-y-6">
          <div>
            <h3 className="font-bold text-lg text-[#002f34]">Send us a Message</h3>
            <p className="text-xs text-[#999] mt-1">
              Have specific queries? Complete the form below and we'll reply within 24 hours.
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="name" className="text-xs font-bold text-[#6e6e6e]">Full Name <span className="text-red-500">*</span></label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g. Muhammad Ahmed"
                className="w-full h-10 bg-white border border-[#e8e8e8] rounded px-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="email" className="text-xs font-bold text-[#6e6e6e]">Email Address <span className="text-red-500">*</span></label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="e.g. ahmed@gmail.com"
                  className="w-full h-10 bg-white border border-[#e8e8e8] rounded px-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
                  required
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="phone" className="text-xs font-bold text-[#6e6e6e]">Phone (Optional)</label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="e.g. +923001234567"
                  className="w-full h-10 bg-white border border-[#e8e8e8] rounded px-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="subject" className="text-xs font-bold text-[#6e6e6e]">Subject <span className="text-red-500">*</span></label>
              <input
                id="subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="How can we assist you?"
                className="w-full h-10 bg-white border border-[#e8e8e8] rounded px-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
                required
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="message" className="text-xs font-bold text-[#6e6e6e]">Your Message <span className="text-red-500">*</span></label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Write your query here..."
                rows={4}
                className="w-full bg-white border border-[#e8e8e8] rounded px-4 py-2.5 text-sm focus:outline-none focus:border-[#23b26d] transition-colors resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full h-10 rounded-md text-white font-bold text-sm tracking-wide transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                isSubmitting
                  ? 'bg-slate-300 cursor-not-allowed'
                  : 'bg-[#23b26d] hover:bg-[#1e965c]'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Sending Message...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
