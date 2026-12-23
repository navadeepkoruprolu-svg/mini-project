export type ItemCategory =
  | 'Textbooks'
  | 'Calculators'
  | 'Lab Equipment'
  | 'Stationery'
  | 'Laptops'
  | 'Headphones'
  | 'Backpacks & Dorm'
  | 'Other';

export type ItemCondition = 'Brand New' | 'Like New' | 'Good' | 'Fair';

export type ListingType = 'Sell' | 'Exchange' | 'Borrow';

export type ItemAvailability =
  | 'Available'
  | 'Reserved'
  | 'Sold'
  | 'Exchanged'
  | 'Lent Out'
  | 'Unavailable';

export type RequestType = 'Buy' | 'Exchange' | 'Borrow';

export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

export interface Profile {
  id: string;
  full_name: string;
  college_email?: string;
  department: string;
  academic_year: string;
  avatar_url?: string | null;
  created_at?: string;
}

export interface ItemImage {
  id: string;
  item_id: string;
  image_url: string;
  created_at?: string;
}

export interface MarketplaceItem {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  category: ItemCategory;
  condition: ItemCondition;
  listing_type: ListingType;
  price: number | null;
  exchange_preference: string | null;
  borrow_duration?: string | null;
  availability: ItemAvailability;
  created_at: string;
  images: ItemImage[];
  owner?: Profile;
  is_demo?: boolean;
}

export interface ExchangeRequest {
  id: string;
  item_id: string;
  requester_id: string;
  owner_id: string;
  request_type: RequestType;
  message: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  item?: MarketplaceItem;
  requester?: Profile;
  owner?: Profile;
}

export interface ItemFilters {
  search: string;
  category: ItemCategory | 'All';
  listingType: ListingType | 'All';
  condition: ItemCondition | 'All';
  maxPrice: number;
  sortBy: 'newest' | 'price-asc' | 'price-desc';
}
