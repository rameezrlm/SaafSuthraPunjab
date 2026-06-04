import React, { useState, useMemo } from 'react';
import { Calendar, User, Clock, ArrowRight, BookOpen, Search, X, Mail } from 'lucide-react';
import { useToast } from '../contexts/ToastContext.jsx';

const BLOG_POSTS = [
  {
    id: 1,
    title: "Decluttering for a Cause: How to Donate to Pakistani NGOs this Ramzan",
    excerpt: "Ramzan is the perfect time to give back. Learn how you can route your gently used clothes, books, and household goods directly to verified local NGOs using Relife.",
    category: "NGO & Donations",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=800&h=500",
    author: "Ayesha Malik",
    role: "NGO Relations Lead",
    date: "May 12, 2026",
    readTime: "4 min read",
    content: `
      Ramzan represents a time of reflection, community support, and generosity across Pakistan. Historically, collecting and delivering physical donations to reliable charitable institutions has posed logistics and trust issues. 
      
      Relife solves this challenge by bridging the gap between urban households and verified local NGOs. Our platform facilitates direct donations of clothes, shoes, school textbooks, blankets, and small home appliances.
      
      ### Why Donate via Relife?
      1. **Verified Charity Database:** All recipient NGOs on Relife are thoroughly vetted, ensuring your donations reach legitimate, active, and impactful organizations.
      2. **Seamless Logistics Coordination:** Users can coordinate contactless drop-offs or arrange door-to-door pickups with NGO volunteers directly through the app's secure chat portal.
      3. **Real-time Status Updates:** Track when your donation is picked up, received, and distributed.
      
      This season, declutter your closets and put your pre-loved belongings to meaningful use. A small bundle of clothes or school books can make a significant difference to a family in Lahore, Karachi, or rural Punjab. Let's make circular donations the new standard for national welfare.
    `
  },
  {
    id: 2,
    title: "The Rise of Circular Economy in Pakistan's Major Cities",
    excerpt: "From Karachi to Lahore, urban citizens are embracing peer-to-peer recycling. Discover how circular economy is reducing landfills and driving sustainable community shopping.",
    category: "Eco & Recycling",
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800&h=500",
    author: "Dr. Kamran Qureshi",
    role: "Environmental Economist",
    date: "May 08, 2026",
    readTime: "6 min read",
    content: `
      Urban solid waste management remains one of the largest ecological hurdles facing Pakistani cities today. With municipal waste generation scaling exponentially, landfill sites in Karachi and Lahore are reaching critical capacity.
      
      Fortunately, a paradigm shift is underway. The "Circular Economy" model—which advocates keeping products and materials in use for as long as possible—is gaining rapid traction.
      
      ### The Circular Transformation
      By reselling, trading, or donating items instead of discarding them, Pakistani citizens are actively mitigating trash volumes. Relife provides the digital infrastructure to support this trend. 
      
      When you trade a pre-owned mobile phone, furniture piece, or outfit:
      - You extend the lifecycle of that product, conserving raw manufacturing materials.
      - You save energy that would otherwise be expended on producing, packaging, and shipping new goods.
      - You enable another community member to acquire quality goods at a fraction of retail prices, improving economic resilience.
      
      From electronic repair and resale to vintage fashion, circular marketplaces are transforming sustainability from a distant concept into a viable, daily practice across Pakistan.
    `
  },
  {
    id: 3,
    title: "Smart Bins: Sponsoring a Greener Future in Lahore and Karachi",
    excerpt: "Relife's IoT Smart Bins are transforming waste disposal. Find out how automated fill-level tracking is optimizing waste collection and recycling routes.",
    category: "Eco & Recycling",
    image: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=800&h=500",
    author: "Zainab Raza",
    role: "IoT Tech Lead",
    date: "April 29, 2026",
    readTime: "5 min read",
    content: `
      Traditional waste collection systems rely on fixed, scheduled routes, leading to bins overflowing or garbage trucks visiting empty bins—resulting in excessive fuel burn and unsanitary neighborhoods.
      
      Relife's IoT-enabled Smart Bins represent a major step forward for urban sanitation. By leveraging ultrasonic sensors, solar power cells, and real-time connectivity, these bins dynamically report their current volume status.
      
      ### How It Works:
      1. **Ultrasonic Monitoring:** Sensors inside the bin measure waste height and update the Relife database every hour.
      2. **Smart Route Planning:** The admin dashboard visualizes fill percentages. Collection vehicles are only dispatched when bins reach 80% capacity, cutting carbon emissions from truck transit by up to 35%.
      3. **Corporate Sponsorships:** Businesses can sponsor bins in commercial areas, receiving front-facing branding while contributing directly to localized environmental sustainability.
      
      Currently deployed across key points in Lahore and Karachi, this tech-backed recycling initiative is laying the groundwork for cleaner, greener, and smarter Pakistani cities.
    `
  },
  {
    id: 4,
    title: "Fostering Eco-Friendly Living: A Guide to Trading Second-Hand Goods",
    excerpt: "Buying second-hand is no longer just about saving money—it's a lifestyle statement. Read our guidelines to trading safely and sustainably on Relife.",
    category: "Marketplace",
    image: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&q=80&w=800&h=500",
    author: "Haris Jamil",
    role: "Product Manager",
    date: "April 20, 2026",
    readTime: "3 min read",
    content: `
      Peer-to-peer trading is one of the fastest, most effective ways to lower your ecological footprint. However, starting out on classifieds platforms can sometimes feel daunting.
      
      To ensure you have a safe, successful, and eco-friendly transaction on Relife, we have compiled our top trading guidelines.
      
      ### Tips for Sellers:
      - **Provide Detailed Descriptions:** Clearly list any cosmetic or functional wear on your items. Transparency builds buyer trust.
      - **Take Bright, Real Photos:** Avoid stock images. Show your item from multiple angles in natural light.
      - **Fair Pricing:** Research active listings to set a fair, competitive price that values both the item and the community.
      
      ### Tips for Buyers:
      - **Use Internal Messaging:** Communicate only through Relife's built-in chat system to keep a record of your communication and protect your contact information.
      - **Public Meetups:** When exchanging high-value items, choose secure, highly visible public spaces like shopping malls or standard drop-off spots.
      - **Inspect Before Paying:** Always verify the item's physical condition and functionality prior to finalizing payment.
      
      Embrace sustainable shopping. By choosing pre-loved items, you contribute to a circular economy while discovering unique finds at affordable rates.
    `
  },
  {
    id: 5,
    title: "Empowering Rural Communities Through Relife's Donation Hub",
    excerpt: "Relife connects rural welfare centers with urban donors. Learn how clothing and textbook donations are supporting kids in remote districts.",
    category: "NGO & Donations",
    image: "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=800&h=500",
    author: "Fatima Noor",
    role: "Community coordinator",
    date: "April 15, 2026",
    readTime: "5 min read",
    content: `
      A large disparity exists between resources available in major cities like Karachi or Islamabad and schools or community centers located in rural areas of Sindh, Balochistan, and southern Punjab. 
      
      Often, urban residents throw away valuable items like children's textbooks, unused calculators, and winter clothing, unaware that these are highly needed in rural classrooms.
      
      ### Bridging the Divide
      Relife's NGO Donation Portal acts as an online bridge. We work with registered national charities that have logistics networks reaching rural schools.
      
      Through these collaborations, a single donation of 10 schoolbooks can travel from a household in Lahore straight into the hands of eager students in rural regions. 
      
      We ensure that:
      - **Direct Resource Requests:** Rural centers post exactly what they need, minimizing useless clutter.
      - **Impact Validation:** NGOs upload pictures of the children receiving materials, closing the feedback loop for donors.
      
      By utilizing Relife's donation hub, you are helping distribute resources equitably and giving rural students the tools they need to build their futures.
    `
  },
  {
    id: 6,
    title: "Securing Your Transactions: Anti-Fraud Best Practices on P2P Marketplaces",
    excerpt: "Your safety is our priority. Read our updated security checklist to prevent online scams, verified payment advice, and user report guides.",
    category: "Marketplace",
    image: "https://images.unsplash.com/photo-1563013544-824ae1d704d3?auto=format&fit=crop&q=80&w=800&h=500",
    author: "Sohail Ahmed",
    role: "Trust & Safety Specialist",
    date: "April 02, 2026",
    readTime: "4 min read",
    content: `
      As online communities grow, maintaining trust and safety becomes crucial. While Relife implements extensive security measures to verify NGOs and users, being vigilant is your best defense against online scams.
      
      Here is our updated Trust & Safety Checklist to keep your transactions secure:
      
      ### Red Flags to Avoid:
      1. **Immediate Off-Platform Communication:** Be cautious if a buyer or seller tries to move the conversation to external chat channels immediately. Keeping your logs on Relife allows us to assist you if issues arise.
      2. **Pre-Payment Requests for Trading:** In peer-to-peer trading, never pay in advance for shipping, reservation fees, or product holds. Exchange money only upon physical verification of the item.
      3. **Deals That Look Too Good to Be True:** Highly discounted flagship smartphones or luxury items are often signs of counterfeit items or potential scams.
      
      ### What to Do If You Spot a Scam:
      Use our built-in report button on listings and profiles. Our dedicated safety team operates 24/7 to review reported behavior, suspend fraudulent accounts, and maintain a safe trading ecosystem for all Pakistani citizens.
    `
  }
];

const CATEGORIES = ["All", "Eco & Recycling", "Marketplace", "NGO & Donations"];

export function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);
  const [email, setEmail] = useState("");
  const { pushToast } = useToast();

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter(post => {
      const matchesCategory = selectedCategory === "All" || post.category === selectedCategory;
      const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            post.author.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      pushToast({
        type: 'error',
        title: 'Subscription Failed',
        message: 'Please enter a valid email address.'
      });
      return;
    }
    pushToast({
      type: 'success',
      title: 'Subscribed Successfully!',
      message: 'Thank you for subscribing to the Relife newsletter.'
    });
    setEmail("");
  };

  return (
    <div className="space-y-12">
      {/* Blog Hero Header */}
      <section className="relative rounded-md overflow-hidden bg-[#002f34] text-white p-8 md:p-12 border border-[#002f34]">
        <div className="relative z-10 max-w-3xl space-y-4">
          <span className="bg-white/10 text-white border border-white/20 px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wider">
            Relife Knowledge Hub
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Relife Blog & Green Insights
          </h1>
          <p className="text-slate-200 text-base md:text-lg max-w-2xl leading-relaxed">
            Stay updated with local sustainability tips, verified donation stories, smart recycling initiatives, and guides for secure marketplace trading in Pakistan.
          </p>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="flex flex-col md:flex-row gap-4 items-center justify-between border-b border-[#e8e8e8] pb-6">
        {/* Categories */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-md text-sm font-semibold tracking-wide transition-colors border cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#23b26d] border-[#23b26d] text-white'
                  : 'bg-white border-[#e8e8e8] text-[#6e6e6e] hover:bg-slate-50 hover:text-[#002f34]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search articles, author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 bg-white border border-[#e8e8e8] rounded pl-10 pr-4 text-sm focus:outline-none focus:border-[#23b26d] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Blog Cards Grid */}
      <section>
        {filteredPosts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-md border border-[#e8e8e8] shadow-sm space-y-4">
            <BookOpen className="h-12 w-12 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-[#002f34]">No Articles Found</h3>
            <p className="text-sm text-[#6e6e6e] max-w-sm mx-auto">
              We couldn't find any articles matching your filters. Try clearing search or choosing another category.
            </p>
            <button
              onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}
              className="bg-[#23b26d] hover:bg-[#1e965c] text-white text-xs font-semibold px-4 h-9 rounded-md transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="group bg-white rounded-md border border-[#e8e8e8] overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full cursor-pointer"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 shrink-0">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <span className="absolute top-3 left-3 bg-[#f0fdf7]/90 border border-[#e8e8e8] text-[#23b26d] text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm">
                    {post.category}
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 text-[#999] text-xs mb-3 font-medium">
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{post.date}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{post.readTime}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#002f34] group-hover:text-[#23b26d] transition leading-snug mb-3">
                    {post.title}
                  </h3>
                  <p className="text-[#6e6e6e] text-sm leading-relaxed mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>
                  <div className="mt-auto pt-4 border-t border-[#e8e8e8] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full bg-[#f0fdf7] text-[#23b26d] border border-[#e8e8e8] flex items-center justify-center font-bold text-xs">
                        {post.author[0]}
                      </div>
                      <div className="text-[12px]">
                        <div className="font-semibold text-[#002f34] leading-tight">{post.author}</div>
                        <div className="text-[10px] text-[#6e6e6e] leading-tight">{post.role}</div>
                      </div>
                    </div>
                    <span className="text-[#23b26d] group-hover:text-[#1e965c] font-bold text-xs flex items-center gap-1">
                      Read <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Newsletter Signup */}
      <section className="bg-white border border-[#e8e8e8] rounded-md p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden shadow-sm">
        <div className="space-y-2 max-w-md relative z-10">
          <h2 className="text-2xl font-bold text-[#002f34] flex items-center gap-2">
            <Mail className="h-6 w-6 text-[#23b26d]" /> Join Our Green Newsletter
          </h2>
          <p className="text-sm text-[#6e6e6e] font-medium leading-relaxed">
            Get eco-friendly guides, verified donation report highlights, and local recycling initiatives sent directly to your inbox.
          </p>
        </div>
        <form onSubmit={handleSubscribe} className="flex gap-3 w-full md:w-auto relative z-10 shrink-0">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-white border border-[#e8e8e8] rounded px-4 h-10 focus:outline-none focus:border-[#23b26d] w-full sm:w-72 shadow-sm"
            required
          />
          <button
            type="submit"
            className="bg-[#23b26d] hover:bg-[#1e965c] text-white font-bold px-6 h-10 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            Subscribe
          </button>
        </form>
      </section>

      {/* Blog Post Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-scaleUp border border-[#e8e8e8]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#e8e8e8] flex items-center justify-between bg-slate-50 shrink-0">
              <span className="bg-[#f0fdf7] text-[#23b26d] text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider border border-[#e8e8e8]">
                {selectedPost.category}
              </span>
              <button
                onClick={() => setSelectedPost(null)}
                className="h-8 w-8 rounded bg-transparent flex items-center justify-center text-slate-500 hover:text-slate-800 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            {/* Modal Scroll Content */}
            <div className="p-6 md:p-8 overflow-y-auto space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl md:text-3xl font-bold text-[#002f34] leading-snug">
                  {selectedPost.title}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#6e6e6e] font-medium">
                  <span className="flex items-center gap-1"><User className="h-3.5 w-3.5 text-[#23b26d]" />{selectedPost.author} ({selectedPost.role})</span>
                  <span className="hidden sm:inline">•</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{selectedPost.date}</span>
                  <span className="hidden sm:inline">•</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{selectedPost.readTime}</span>
                </div>
              </div>

              <div className="aspect-[16/9] w-full rounded-md overflow-hidden bg-slate-100 shadow-inner">
                <img src={selectedPost.image} alt={selectedPost.title} className="w-full h-full object-cover" />
              </div>

              <div className="text-[#6e6e6e] text-sm md:text-base leading-relaxed space-y-4 whitespace-pre-line font-normal">
                {selectedPost.content}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[#e8e8e8] bg-slate-50 flex justify-end shrink-0">
              <button
                onClick={() => setSelectedPost(null)}
                className="bg-[#23b26d] hover:bg-[#1e965c] text-white font-bold px-6 h-10 rounded-md transition-colors cursor-pointer"
              >
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
