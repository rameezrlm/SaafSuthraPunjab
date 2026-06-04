import React, { useState } from 'react';
import { Building2, Sparkles, Send, Check, BarChart3, HeartHandshake, Leaf, ShieldCheck, Mail, Phone } from 'lucide-react';
import { useToast } from '../contexts/ToastContext.jsx';

const STATS = [
  { value: "15K+", label: "Items Reused/Recycled" },
  { value: "120+", label: "Partnered Corporations" },
  { value: "35%", label: "Average Carbon Reduction" },
  { value: "450+", label: "Verified NGO Networks" }
];

const OFFERINGS = [
  {
    icon: Leaf,
    title: "Smart Bin Corporate Sponsorship",
    description: "Sponsor IoT-enabled smart recycling bins in commercial or public areas. Promote your brand while directly contributing to localized waste monitoring and clean cities."
  },
  {
    icon: HeartHandshake,
    title: "CSR Asset Donation Routing",
    description: "Decommissioning office spaces? Easily route retired laptops, monitors, office chairs, and desks to verified educational and welfare NGOs across Pakistan."
  },
  {
    icon: Building2,
    title: "Employee Green Campaigns",
    description: "Host internal collection drives. Engage employees in recycling competitions and environmental awareness campaigns facilitated by Relife logistics partners."
  },
  {
    icon: BarChart3,
    title: "Corporate Carbon Audits",
    description: "Receive detailed monthly ESG (Environmental, Social, and Governance) impact reports, detailing weight diverted from landfills and saved carbon equivalents."
  }
];

const PACKAGES = [
  {
    name: "Green Partner",
    price: "Free",
    description: "Ideal for small businesses initiating their green footprint.",
    features: [
      "Basic asset donation listing tools",
      "Standard charity connection matches",
      "Relife digital partnership badge",
      "Email-only support"
    ],
    cta: "Join as Partner",
    popular: false
  },
  {
    name: "CSR Champion",
    price: "₨ 45,000 /mo",
    description: "Comprehensive package for medium-sized firms with active campaigns.",
    features: [
      "1 Sponsored Smart Bin with corporate branding",
      "Monthly audited CSR impact report",
      "Dedicated corporate donation manager",
      "Priority door-to-door collection pickup",
      "Featured listing badge in marketplace"
    ],
    cta: "Become a Champion",
    popular: true
  },
  {
    name: "Eco Enterprise",
    price: "Custom Pricing",
    description: "Custom environmental solution for large enterprises and conglomerates.",
    features: [
      "Multiple branded Smart Bins across offices",
      "Custom annual CSR campaigns & PR kits",
      "Comprehensive carbon footprint audits",
      "API integration for employee portals",
      "24/7 priority SLA support & logistics team"
    ],
    cta: "Contact Enterprise",
    popular: false
  }
];

export function BusinessesPage() {
  const { pushToast } = useToast();
  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    service: "sponsorship",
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
    if (!formData.companyName.trim() || !formData.contactPerson.trim() || !formData.email.trim() || !formData.message.trim()) {
      pushToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fill in all required corporate fields.'
      });
      return;
    }

    if (!formData.email.includes('@')) {
      pushToast({
        type: 'error',
        title: 'Invalid Email',
        message: 'Please enter a valid company email address.'
      });
      return;
    }

    setIsSubmitting(true);

    // Simulate sending API request
    setTimeout(() => {
      pushToast({
        type: 'success',
        title: 'Inquiry Submitted!',
        message: 'Thank you. Our B2B relationship manager will contact you within 1 business day.'
      });
      setFormData({
        companyName: "",
        contactPerson: "",
        email: "",
        phone: "",
        service: "sponsorship",
        message: ""
      });
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <div className="space-y-16">
      {/* Premium B2B Hero */}
      <section className="relative rounded-md overflow-hidden bg-[#002f34] text-white p-8 md:p-12 border border-[#002f34]">
        <div className="relative z-10 max-w-4xl space-y-6">
          <span className="bg-white/10 text-white border border-white/20 px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" /> Corporate Sustainability
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
            Empowering Green Partnerships & CSR in Pakistan
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-3xl leading-relaxed">
            Partner with Relife to execute verified corporate social responsibility (CSR) drives, sponsor IoT-enabled smart recycling bins, route decommissioned business assets to registered NGOs, and audit your organization's ecological impact.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <a href="#inquiry" className="bg-[#23b26d] hover:bg-[#1e965c] text-white font-bold text-sm px-6 h-10 rounded-md transition duration-200 flex items-center justify-center cursor-pointer">
              Get Corporate Proposal
            </a>
            <a href="#services" className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-sm px-6 h-10 rounded-md transition duration-200 flex items-center justify-center cursor-pointer">
              Explore Offerings
            </a>
          </div>
        </div>
      </section>

      {/* Impact Statistics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {STATS.map((stat, i) => (
          <div key={i} className="card p-6 text-center space-y-1 shadow-sm">
            <div className="text-3xl sm:text-4xl font-bold text-[#23b26d] tracking-tight">{stat.value}</div>
            <div className="text-xs sm:text-sm text-[#6e6e6e] font-semibold">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* Offerings Section */}
      <section id="services" className="space-y-8 scroll-mt-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-[#002f34]">Our B2B Offerings</h2>
          <p className="text-sm text-[#6e6e6e] font-medium">
            Discover how Relife integrates technology, circular logistics, and charity networks to support corporate ESG targets.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {OFFERINGS.map((off, index) => {
            const Icon = off.icon;
            return (
              <div key={index} className="card p-6 md:p-8 flex gap-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-md bg-[#f0fdf7] text-[#23b26d] border border-[#e8e8e8] flex items-center justify-center shrink-0">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-base sm:text-lg text-[#002f34]">{off.title}</h3>
                  <p className="text-xs sm:text-sm text-[#6e6e6e] leading-relaxed font-medium">
                    {off.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Corporate Packages */}
      <section className="space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-[#002f34]">Partnership Tiers</h2>
          <p className="text-sm text-[#6e6e6e] font-medium">
            Select a package that best aligns with your organization's CSR resources and waste goals.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {PACKAGES.map((pkg, i) => (
            <div
              key={i}
              className={`card p-6 md:p-8 flex flex-col justify-between relative transition-all ${
                pkg.popular
                  ? 'border-2 border-[#23b26d] shadow-md'
                  : 'shadow-sm'
              }`}
            >
              {pkg.popular && (
                <span className="absolute -top-3 right-6 bg-[#23b26d] text-white text-[10px] font-bold px-3 py-1 rounded-md uppercase tracking-wider shadow-sm flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Most Popular
                </span>
              )}
              <div className="space-y-6">
                <div>
                  <h3 className="font-bold text-lg text-[#002f34]">{pkg.name}</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#002f34]">{pkg.price}</span>
                  </div>
                  <p className="text-xs text-[#999] mt-2 font-medium leading-relaxed">
                    {pkg.description}
                  </p>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-[#6e6e6e] font-medium border-t border-[#e8e8e8] pt-4">
                  {pkg.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[#23b26d] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-6 border-t border-[#e8e8e8] mt-6 shrink-0">
                <a
                  href="#inquiry"
                  className={`w-full h-10 rounded-md font-bold text-xs sm:text-sm tracking-wide transition-colors flex items-center justify-center text-center cursor-pointer ${
                    pkg.popular
                      ? 'bg-[#23b26d] hover:bg-[#1e965c] text-white shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 text-[#002f34] border border-[#e8e8e8]'
                  }`}
                >
                  {pkg.cta}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Inquiry Form */}
      <section id="inquiry" className="grid lg:grid-cols-12 gap-8 items-center border-t border-[#e8e8e8] pt-16 scroll-mt-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-[#002f34]">Let's Partner Up</h2>
            <p className="text-sm text-[#6e6e6e] font-medium leading-relaxed">
              Ready to pioneer zero-waste CSR campaigns or sponsor Smart Bins? Complete the B2B inquiry form, and our sustainability partnerships lead will guide you.
            </p>
          </div>

          <div className="space-y-4 font-medium text-xs sm:text-sm text-[#6e6e6e]">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-md bg-[#f0fdf7] border border-[#e8e8e8] text-[#23b26d] flex items-center justify-center shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span>Strict compliance with national ESG reporting frameworks</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-md bg-[#f0fdf7] border border-[#e8e8e8] text-[#23b26d] flex items-center justify-center shrink-0">
                <Building2 className="h-4 w-4" />
              </div>
              <span>Trusted by 120+ leading enterprises in Pakistan</span>
            </div>
          </div>
        </div>

        {/* Corporate Form Card */}
        <div className="lg:col-span-7 bg-white border border-[#e8e8e8] rounded-md p-6 sm:p-8 shadow-sm space-y-6">
          <h3 className="font-bold text-lg text-[#002f34] border-b border-[#e8e8e8] pb-3 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#23b26d]" /> B2B Inquiry Form
          </h3>
          
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="companyName" className="text-xs font-bold text-[#6e6e6e]">Company Name <span className="text-red-500">*</span></label>
                <input
                  id="companyName"
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  placeholder="e.g. EcoVest Industries"
                  className="w-full h-10 bg-white border border-[#e8e8e8] rounded px-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
                  required
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="contactPerson" className="text-xs font-bold text-[#6e6e6e]">Contact Person <span className="text-red-500">*</span></label>
                <input
                  id="contactPerson"
                  type="text"
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                  placeholder="e.g. Haris Khan"
                  className="w-full h-10 bg-white border border-[#e8e8e8] rounded px-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
                  required
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="email" className="text-xs font-bold text-[#6e6e6e]">Corporate Email <span className="text-red-500">*</span></label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="e.g. sustainability@ecovest.pk"
                  className="w-full h-10 bg-white border border-[#e8e8e8] rounded px-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
                  required
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="phone" className="text-xs font-bold text-[#6e6e6e]">Phone Number</label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="e.g. +923219876543"
                  className="w-full h-10 bg-white border border-[#e8e8e8] rounded px-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="service" className="text-xs font-bold text-[#6e6e6e]">Service of Interest</label>
              <select
                id="service"
                name="service"
                value={formData.service}
                onChange={handleInputChange}
                className="w-full h-10 bg-white border border-[#e8e8e8] rounded px-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
              >
                <option value="sponsorship">Smart Bin Sponsorship</option>
                <option value="donations">CSR Asset Donations</option>
                <option value="campaigns">Employee Green Campaigns</option>
                <option value="audit">Carbon Auditing & Reporting</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="message" className="text-xs font-bold text-[#6e6e6e]">Brief Requirements Description <span className="text-red-500">*</span></label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Let us know about your corporate sustainability targets or asset volumes..."
                rows={3}
                className="w-full bg-white border border-[#e8e8e8] rounded px-4 py-2 text-sm focus:outline-none focus:border-[#23b26d] transition-colors resize-none"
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
                  <span>Submitting Inquiry...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Submit Inquiry</span>
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
