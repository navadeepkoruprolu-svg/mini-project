
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';

import { SAMPLE_ITEMS } from '../data/sampleItems';
import {
  FIREBASE_MISSING_MSG,
  db,
  isFirebaseConfigured,
} from '../lib/firebase';

import type {
  ItemAvailability,
  ItemCategory,
  ItemCondition,
  ItemFilters,
  ItemImage,
  ListingType,
  MarketplaceItem,
  Profile,
} from '../types/marketplace';

export interface CreateItemInput {
  title: string;
  description: string;
  category: ItemCategory;
  condition: ItemCondition;
  listing_type: ListingType;
  price: number | null;
  exchange_preference: string | null;
  borrow_duration: string | null;
}

/**
 * Upload an image to Cloudinary and return its secure URL.
 */
async function uploadToCloudinary(file: File): Promise<string> {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      'Cloudinary configuration is missing. Please check your .env.local file.'
    );
  }

  const formData = new FormData();

  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.error?.message || 'Failed to upload image to Cloudinary.'
    );
  }

  const data = await response.json();

  if (!data.secure_url) {
    throw new Error('Cloudinary did not return a secure image URL.');
  }

  return data.secure_url;
}

/**
 * Filter and sort marketplace items locally.
 */
export function filterItemsLocally(
  items: MarketplaceItem[],
  filters?: Partial<ItemFilters>,
): MarketplaceItem[] {
  if (!filters) return items;

  const search = (filters.search ?? '').trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (search) {
      const hay =
        `${item.title} ${item.description} ${item.category}`.toLowerCase();

      if (!hay.includes(search)) return false;
    }

    if (
      filters.category &&
      filters.category !== 'All' &&
      item.category !== filters.category
    ) {
      return false;
    }

    if (
      filters.listingType &&
      filters.listingType !== 'All' &&
      item.listing_type !== filters.listingType
    ) {
      return false;
    }

    if (
      filters.condition &&
      filters.condition !== 'All' &&
      item.condition !== filters.condition
    ) {
      return false;
    }

    if (
      typeof filters.maxPrice === 'number' &&
      filters.maxPrice > 0 &&
      item.listing_type === 'Sell'
    ) {
      if ((item.price ?? 0) > filters.maxPrice) return false;
    }

    return true;
  });

  const sorted = [...filtered];

  if (filters.sortBy === 'price-asc') {
    sorted.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  } else if (filters.sortBy === 'price-desc') {
    sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  } else {
    sorted.sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    );
  }

  return sorted;
}

/**
 * Fetch all marketplace items.
 */
export async function fetchItems(
  filters?: Partial<ItemFilters>,
): Promise<{ items: MarketplaceItem[]; isDemo: boolean }> {
  if (!isFirebaseConfigured || !db) {
    return {
      items: filterItemsLocally(SAMPLE_ITEMS, filters),
      isDemo: true,
    };
  }

  const q = query(
    collection(db, 'items'),
    orderBy('created_at', 'desc')
  );

  const snap = await getDocs(q);

  const items = snap.docs.map(
    (d) => ({ id: d.id, ...d.data() }) as MarketplaceItem
  );

  return {
    items: filterItemsLocally(items, filters),
    isDemo: false,
  };
}

/**
 * Fetch a single marketplace item.
 */
export async function fetchItemById(
  id: string,
): Promise<{ item: MarketplaceItem | null; isDemo: boolean }> {
  if (!isFirebaseConfigured || !db) {
    const sample = SAMPLE_ITEMS.find((item) => item.id === id) ?? null;

    return {
      item: sample,
      isDemo: true,
    };
  }

  const snap = await getDoc(doc(db, 'items', id));

  if (!snap.exists()) {
    return {
      item: null,
      isDemo: false,
    };
  }

  return {
    item: {
      id: snap.id,
      ...snap.data(),
    } as MarketplaceItem,
    isDemo: false,
  };
}

/**
 * Fetch items belonging to a particular user.
 */
export async function fetchUserItems(
  userId: string,
): Promise<MarketplaceItem[]> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);

  const q = query(
    collection(db, 'items'),
    where('owner_id', '==', userId)
  );

  const snap = await getDocs(q);

  const list = snap.docs.map(
    (d) => ({ id: d.id, ...d.data() }) as MarketplaceItem
  );

  return list.sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
  );
}

/**
 * Create a marketplace listing and upload its images to Cloudinary.
 * Listing details and image URLs are stored in Firebase Firestore.
 */
export async function createItemWithImages(
  owner: Profile,
  input: CreateItemInput,
  files: File[],
): Promise<MarketplaceItem> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);

  const now = new Date().toISOString();

  const ownerSummary: Profile = {
    id: owner.id,
    full_name: owner.full_name,
    department: owner.department,
    academic_year: owner.academic_year,
    avatar_url: owner.avatar_url ?? null,
  };

  // Step 1: Create the listing in Firebase Firestore.
  const docRef = await addDoc(collection(db, 'items'), {
    owner_id: owner.id,
    owner: ownerSummary,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    condition: input.condition,
    listing_type: input.listing_type,

    price:
      input.listing_type === 'Sell'
        ? input.price
        : null,

    exchange_preference:
      input.listing_type === 'Exchange'
        ? input.exchange_preference?.trim() || null
        : null,

    borrow_duration:
      input.listing_type === 'Borrow'
        ? input.borrow_duration?.trim() || null
        : null,

    availability: 'Available',
    images: [],
    created_at: now,
  });

  // Step 2: Upload selected images to Cloudinary.
  const images: ItemImage[] = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];

    const imageUrl = await uploadToCloudinary(file);

    images.push({
      id: `${docRef.id}-${i}`,
      item_id: docRef.id,
      image_url: imageUrl,
      created_at: now,
    });
  }

  // Step 3: Save Cloudinary image URLs in Firebase Firestore.
  if (images.length > 0) {
    await updateDoc(docRef, {
      images,
    });
  }

  // Step 4: Fetch and return the newly created listing.
  const { item } = await fetchItemById(docRef.id);

  if (!item) {
    throw new Error('Listing created but could not be loaded.');
  }

  return item;
}

/**
 * Update marketplace listing details.
 */
export async function updateItemDetails(
  itemId: string,
  ownerId: string,
  updates: Partial<CreateItemInput> & {
    availability?: ItemAvailability;
  },
): Promise<void> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);

  const itemRef = doc(db, 'items', itemId);

  const snap = await getDoc(itemRef);

  if (!snap.exists() || snap.data().owner_id !== ownerId) {
    throw new Error(
      'You do not have permission to edit this listing.'
    );
  }

  await updateDoc(itemRef, updates);
}

/**
 * Delete a marketplace listing.
 */
export async function deleteItemListing(
  itemId: string,
  ownerId: string,
): Promise<void> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);

  const itemRef = doc(db, 'items', itemId);

  const snap = await getDoc(itemRef);

  if (!snap.exists() || snap.data().owner_id !== ownerId) {
    throw new Error(
      'You do not have permission to delete this listing.'
    );
  }

  await deleteDoc(itemRef);
}
