import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';

const iconMap = {
  cpu: Icons.Cpu,
  sofa: Icons.Sofa,
  car: Icons.Car,
  shirt: Icons.Shirt,
  book: Icons.Book,
  briefcase: Icons.Briefcase,
  home: Icons.Home,
  dumbbell: Icons.Dumbbell,
};

export function CategoryGrid({ categories, isExpanded = false }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
      {categories.map((c, idx) => {
        let Icon = iconMap[c.icon];
        if (!Icon && c.icon) {
          const normalized = c.icon.charAt(0).toUpperCase() + c.icon.slice(1);
          Icon = Icons[normalized] || Icons[c.icon];
        }
        if (!Icon) Icon = Icons.Cpu;
        const visibilityClass = isExpanded
          ? "flex"
          : idx < 2
          ? "flex"
          : idx < 4
          ? "hidden sm:flex"
          : idx < 8
          ? "hidden lg:flex"
          : "hidden";

        return (
          <Link
            key={c.id}
            to={`/search?cat=${encodeURIComponent(c.id)}`}
            className={`group flex flex-col items-center justify-center text-center h-16 px-1 rounded-lg border border-[#e8e8e8] bg-white hover:border-[#23b26d] hover:bg-[#f0fdf7] transition-all duration-150 shadow-sm hover:shadow ${visibilityClass}`}
          >
            <div className="w-full flex items-center justify-center text-[#444] group-hover:text-[#23b26d] transition-colors mb-0.5">
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            </div>
            <div className="text-[10px] font-bold text-[#444] group-hover:text-[#002f34] leading-tight break-words max-w-full px-1">
              {c.label}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

CategoryGrid.propTypes = {
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      icon: PropTypes.string,
    }),
  ).isRequired,
  isExpanded: PropTypes.bool,
};
