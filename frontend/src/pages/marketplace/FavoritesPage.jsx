import React, { useEffect, useState } from 'react';
import { HeartOff, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppData } from '../../contexts/AppDataContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { ProductCard } from '../../components/marketplace/ProductCard.jsx';
import { Button } from '../../components/ui/Button.jsx';

export function FavoritesPage() {
  const { favorites, catalog } = useAppData();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(favorites.items || []);
    setLoading(false);
  }, [favorites.items]);

  if (!favorites.ids.length && !loading) {
    return (
      <section className="rounded-lg border border-[#e8e8e8] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-10 text-center">
        <div className="mx-auto h-14 w-14 rounded-lg bg-[#f0fdf7] text-[#23b26d] flex items-center justify-center">
          <HeartOff className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">No favorites yet</h1>
        <p className="mt-2 text-[#6e6e6e]">Save listings you like to compare later.</p>
        <div className="mt-6">
          <Button as={Link} to="/search">
            <Search className="h-4 w-4" />
            Browse listings
          </Button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Favorites</h1>
          <p className="text-sm text-[#6e6e6e]">Your saved items.</p>
        </div>
        <button
          type="button"
          onClick={() => favorites.clear()}
          className="text-sm font-semibold text-rose-700 hover:underline"
        >
          Clear all
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {(loading ? Array.from({ length: 6 }) : items).map((p, i) =>
          loading ? <Skeleton key={i} className="h-72 w-full" /> : <ProductCard key={p.id} product={p} />,
        )}
      </div>
    </div>
  );
}

