import React from 'react';
import WishlistView from '../modules/wishlist/components/WishlistView';

export default function WishlistPage({ onOpenTiers }) {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 pb-24">
      <WishlistView onOpenTiers={onOpenTiers} />
    </div>
  );
}
