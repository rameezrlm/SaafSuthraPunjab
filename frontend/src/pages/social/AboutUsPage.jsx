import React from 'react';
import { Leaf, HandHeart, Recycle, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AboutUsPage() {
  return (
    <div className="space-y-10">
      <section className="text-center space-y-4 pt-10">
        <h1 className="text-4xl md:text-5xl font-bold text-[#002f34]">About Relife</h1>
        <p className="max-w-2xl mx-auto text-[#444] text-lg">
          We are on a mission to reduce waste, foster community collaboration, and build a sustainable 
          future through our green marketplace and donation ecosystem.
        </p>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        <div className="card p-6 flex flex-col items-center text-center transition transform hover:-translate-y-1">
          <div className="h-16 w-16 bg-white border border-[#e8e8e8] rounded-full flex items-center justify-center text-[#23b26d] mb-4 shadow-sm border border-[#d0ede0]">
            <Recycle className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-[#002f34]">Sustainability First</h3>
          <p className="mt-2 text-[#6e6e6e]">Promoting reuse of items to significantly cut down on landfill waste and carbon footprint.</p>
        </div>

        <div className="card p-6 flex flex-col items-center text-center transition transform hover:-translate-y-1">
          <div className="h-16 w-16 bg-white border border-[#e8e8e8] rounded-full flex items-center justify-center text-[#23b26d] mb-4 shadow-sm border border-[#d0ede0]">
            <HandHeart className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-[#002f34]">Donation Impact</h3>
          <p className="mt-2 text-[#6e6e6e]">Connecting donors directly with verified local NGOs to transform unused items into life-changing support.</p>
        </div>

        <div className="card p-6 flex flex-col items-center text-center transition transform hover:-translate-y-1">
          <div className="h-16 w-16 bg-white border border-[#e8e8e8] rounded-full flex items-center justify-center text-[#23b26d] mb-4 shadow-sm border border-[#d0ede0]">
            <Users className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-[#002f34]">Community Driven</h3>
          <p className="mt-2 text-[#6e6e6e]">Building a robust network of buyers, sellers, and charities forming an inclusive ecosystem.</p>
        </div>
      </section>

      <section className="card overflow-hidden relative p-8 md:p-12 text-center bg-[#f0fdf7]/60 mt-10">
        <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-emerald-400/30 blur-3xl" />
        <div className="absolute left-0 bottom-0 h-64 w-64 rounded-full bg-emerald-300/30 blur-3xl animate-pulse" />
        <Leaf className="h-12 w-12 text-[#23b26d] mx-auto mb-4 relative z-10" />
        <h2 className="text-3xl font-bold text-[#002f34] relative z-10">Join the green revolution.</h2>
        <p className="mt-3 max-w-xl mx-auto text-[#002f34] relative z-10 font-medium">
          Whether you want to declutter, find affordable items, or give back to the community, Relife is your platform.
        </p>
        <div className="mt-6 flex justify-center gap-4 relative z-10">
          <Link to="/register" className="bg-white border border-[#e8e8e8]-button bg-[#23b26d] text-white hover:bg-[#1a9058] px-6 py-3 rounded-md font-bold tracking-wide transition shadow-md">
            Sign Up Now
          </Link>
        </div>
      </section>
    </div>
  );
}
