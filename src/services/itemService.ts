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
import {getDownloadURL, ref, uploadBytes} from 'firebase/storage';
import {SAMPLE_ITEMS} from '../data/sampleItems';
import {FIREBASE_MISSING_MSG, db, isFirebaseConfigured, storage} from '../lib/firebase';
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

export function filterItemsLocally(
  items: MarketplaceItem[],
  filters?: Partial<ItemFilters>,
): MarketplaceItem[] {
  if (!filters) return items;
  const search = (filters.search ?? '').trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (search) {
      const hay = `${item.title} ${item.description} ${item.category}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (filters.category && filters.category !== 'All' && item.category !== filters.category) {
      return false;
    }
    if (
      filters.listingType &&
      filters.listingType !== 'All' &&
      item.listing_type !== filters.listingType
    ) {
      return false;
    }
    if (filters.condition && filters.condition !== 'All' && item.condition !== filters.condition) {
      return false;
    }
    if (typeof filters.maxPrice === 'number' && filters.maxPrice > 0 && item.listing_type === 'Sell') {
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
    sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }
  return sorted;
}

export async function fetchItems(
  filters?: Partial<ItemFilters>,
): Promise<{items: MarketplaceItem[]; isDemo: boolean}> {
  if (!isFirebaseConfigured || !db) {
    return {items: filterItemsLocally(SAMPLE_ITEMS, filters), isDemo: true};
  }

  const q = query(collection(db, 'items'), orderBy('created_at', 'desc'));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({id: d.id, ...d.data()}) as MarketplaceItem);

  return {items: filterItemsLocally(items, filters), isDemo: false};
}

export async function fetchItemById(
  id: string,
): Promise<{item: MarketplaceItem | null; isDemo: boolean}> {
  if (!isFirebaseConfigured || !db) {
    const sample = SAMPLE_ITEMS.find((item) => item.id === id) ?? null;
    return {item: sample, isDemo: true};
  }

  const snap = await getDoc(doc(db, 'items', id));
  if (!snap.exists()) {
    return {item: null, isDemo: false};
  }
  return {item: {id: snap.id, ...snap.data()} as MarketplaceItem, isDemo: false};
}

export async function fetchUserItems(userId: string): Promise<MarketplaceItem[]> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);
  const q = query(collection(db, 'items'), where('owner_id', '==', userId));
  const snap = await getDocs(q);
  const list = snap.docs.map((d) => ({id: d.id, ...d.data()}) as MarketplaceItem);
  return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function createItemWithImages(
  owner: Profile,
  input: CreateItemInput,
  files: File[],
): Promise<MarketplaceItem> {
  if (!db || !storage) throw new Error(FIREBASE_MISSING_MSG);

  const now = new Date().toISOString();
  const ownerSummary: Profile = {
    id: owner.id,
    full_name: owner.full_name,
    department: owner.department,
    academic_year: owner.academic_year,
    avatar_url: owner.avatar_url ?? null,
  };

  const docRef = await addDoc(collection(db, 'items'), {
    owner_id: owner.id,
    owner: ownerSummary,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    condition: input.condition,
    listing_type: input.listing_type,
    price: input.listing_type === 'Sell' ? input.price : null,
    exchange_preference:
      input.listing_type === 'Exchange' ? input.exchange_preference?.trim() || null : null,
    borrow_duration: input.listing_type === 'Borrow' ? input.borrow_duration?.trim() || null : null,
    availability: 'Available',
    images: [],
    created_at: now,
  });

  const images: ItemImage[] = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const fileRef = ref(storage, `item-images/${owner.id}/${docRef.id}/${Date.now()}-${i}.${ext}`);
    await uploadBytes(fileRef, file);
    const url = await getDownloadURL(fileRef);
    images.push({
      id: `${docRef.id}-${i}`,
      item_id: docRef.id,
      image_url: url,
      created_at: now,
    });
  }

  if (images.length > 0) {
    await updateDoc(docRef, {images});
  }

  const {item} = await fetchItemById(docRef.id);
  if (!item) throw new Error('Listing created but could not be loaded.');
  return item;
}

export async function updateItemDetails(
  itemId: string,
  ownerId: string,
  updates: Partial<CreateItemInput> & {availability?: ItemAvailability},
): Promise<void> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);
  const itemRef = doc(db, 'items', itemId);
  const snap = await getDoc(itemRef);
  if (!snap.exists() || snap.data().owner_id !== ownerId) {
    throw new Error('You do not have permission to edit this listing.');
  }
  await updateDoc(itemRef, updates);
}

export async function deleteItemListing(itemId: string, ownerId: string): Promise<void> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);
  const itemRef = doc(db, 'items', itemId);
  const snap = await getDoc(itemRef);
  if (!snap.exists() || snap.data().owner_id !== ownerId) {
    throw new Error('You do not have permission to delete this listing.');
  }
  await deleteDoc(itemRef);
}
