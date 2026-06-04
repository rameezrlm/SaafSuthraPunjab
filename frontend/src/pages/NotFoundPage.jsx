import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';

export function NotFoundPage() {
  return (
    <section className="rounded-md border border-[#e8e8e8] bg-white shadow-sm p-8 sm:p-10">
      <div className="max-w-xl">
        <div className="text-sm font-semibold text-[#23b26d]">404</div>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#002f34]">Page not found</h1>
        <p className="mt-3 text-[#6e6e6e]">
          The page you’re looking for doesn’t exist. Try searching listings or go back home.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button as={Link} to="/" variant="secondary">
            <ArrowLeft className="h-4 w-4" />
            Back home
          </Button>
          <Button as={Link} to="/search">
            <Search className="h-4 w-4" />
            Browse listings
          </Button>
        </div>
      </div>
    </section>
  );
}

