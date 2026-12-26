import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  where,
} from 'firebase/firestore';
import {FIREBASE_MISSING_MSG, db} from '../lib/firebase';
import type {
  ExchangeRequest,
  MarketplaceItem,
  Profile,
  RequestStatus,
  RequestType,
} from '../types/marketplace';

export async function fetchUserRequests(userId: string): Promise<{
  incoming: ExchangeRequest[];
  outgoing: ExchangeRequest[];
}> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);

  const [inSnap, outSnap] = await Promise.all([
    getDocs(query(collection(db, 'requests'), where('owner_id', '==', userId))),
    getDocs(query(collection(db, 'requests'), where('requester_id', '==', userId))),
  ]);

  const byNewest = (a: ExchangeRequest, b: ExchangeRequest) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime();

  const incoming = inSnap.docs
    .map((d) => ({id: d.id, ...d.data()}) as ExchangeRequest)
    .sort(byNewest);
  const outgoing = outSnap.docs
    .map((d) => ({id: d.id, ...d.data()}) as ExchangeRequest)
    .sort(byNewest);

  return {incoming, outgoing};
}

export async function createExchangeRequest(params: {
  item: MarketplaceItem;
  requester: Profile;
  requestType: RequestType;
  message: string;
}): Promise<ExchangeRequest> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);

  const {item, requester, requestType, message} = params;
  if (requester.id === item.owner_id) {
    throw new Error('You cannot request your own listing.');
  }
  if (item.availability !== 'Available') {
    throw new Error('This item is no longer available.');
  }

  // Prevent duplicate active requests
  const existingQ = query(
    collection(db, 'requests'),
    where('item_id', '==', item.id),
    where('requester_id', '==', requester.id),
  );
  const existingSnap = await getDocs(existingQ);
  const hasActive = existingSnap.docs.some((d) => {
    const status = d.data().status;
    return status === 'pending' || status === 'accepted';
  });
  if (hasActive) {
    throw new Error('You already have an active request for this item.');
  }

  const now = new Date().toISOString();
  const payload = {
    item_id: item.id,
    requester_id: requester.id,
    owner_id: item.owner_id,
    request_type: requestType,
    message: message.trim(),
    status: 'pending' as RequestStatus,
    created_at: now,
    updated_at: now,
    item: {
      id: item.id,
      title: item.title,
      category: item.category,
      listing_type: item.listing_type,
      price: item.price,
      availability: item.availability,
      images: item.images ?? [],
    },
    requester: {
      id: requester.id,
      full_name: requester.full_name,
      department: requester.department,
      academic_year: requester.academic_year,
    },
    owner: item.owner ?? {
      id: item.owner_id,
      full_name: 'Campus Student',
      department: 'Campus',
      academic_year: 'Student',
    },
  };

  const created = await addDoc(collection(db, 'requests'), payload);
  return {id: created.id, ...payload} as unknown as ExchangeRequest;
}

export async function updateRequestStatus(
  requestId: string,
  nextStatus: Extract<RequestStatus, 'accepted' | 'rejected' | 'cancelled'>,
): Promise<void> {
  if (!db) throw new Error(FIREBASE_MISSING_MSG);
  const fbDb = db;

  await runTransaction(fbDb, async (tx) => {
    const reqRef = doc(fbDb, 'requests', requestId);
    const reqSnap = await tx.get(reqRef);
    if (!reqSnap.exists()) {
      throw new Error('Request no longer exists.');
    }

    const reqData = reqSnap.data() as ExchangeRequest;
    if (reqData.status !== 'pending') {
      throw new Error('Only pending requests can change status.');
    }

    // Firestore rule: do all reads BEFORE any writes
    let itemRef = null;
    let itemSnap = null;
    if (nextStatus === 'accepted') {
      itemRef = doc(fbDb, 'items', reqData.item_id);
      itemSnap = await tx.get(itemRef);
    }

    // Writes
    const now = new Date().toISOString();
    tx.update(reqRef, {status: nextStatus, updated_at: now});

    if (itemRef && itemSnap?.exists()) {
      const listingType = itemSnap.data().listing_type;
      tx.update(itemRef, {
        availability: listingType === 'Borrow' ? 'Lent Out' : 'Reserved',
      });
    }
  });
}