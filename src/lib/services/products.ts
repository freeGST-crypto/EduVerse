// This service now uses real Firestore queries.
import {
  getFirestore,
  collection,
  query,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
  getDoc
} from 'firebase/firestore';
import { app } from '@/lib/firebase/client-app';
import type { Product, User } from '@/lib/types';
import { getUserProfile } from './users';

const db = getFirestore(app);
const productsCollection = collection(db, 'products');

export async function getProducts(): Promise<Product[]> {
    const q = query(productsCollection);
    const querySnapshot = await getDocs(q);
    const products = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const data = doc.data();
        const sellerSnap = await getDoc(data.sellerRef);
        const sellerData = sellerSnap.exists() ? sellerSnap.data() as User : null;
        
        return {
            id: doc.id,
            ...data,
            seller: {
                id: sellerSnap.id,
                name: sellerData?.name || 'Unknown Seller',
                sudoName: sellerData?.sudoName || 'unknown',
                avatar: sellerData?.avatar || ''
            },
            created_at: (data.created_at as Timestamp).toDate(),
            updated_at: (data.updated_at as Timestamp).toDate(),
        } as Product;
    }));
    return products;
}

export async function createProduct(productData: Omit<Product, 'id' | 'seller' | 'created_at' | 'updated_at' | 'image_url'>, user: User): Promise<Product> {
    const sellerRef = doc(db, 'users', user.id);
    const now = Timestamp.now();
    const newProductData = {
        ...productData,
        sellerRef,
        image_url: `https://picsum.photos/seed/new${Date.now()}/400/400`,
        created_at: now,
        updated_at: now,
        stock: 1, // Assume user sells one item at a time
    };
    const docRef = await addDoc(productsCollection, newProductData);

    return {
        id: docRef.id,
        ...productData,
        seller: {
            id: user.id,
            name: user.name,
            sudoName: user.sudoName,
            avatar: user.avatar,
        },
        image_url: newProductData.image_url,
        created_at: newProductData.created_at.toDate(),
        updated_at: newProductData.updated_at.toDate(),
        stock: newProductData.stock,
    } as Product;
}

export async function updateProduct(productId: string, productData: Partial<Omit<Product, 'id' | 'seller'>>): Promise<Product> {
    const productRef = doc(db, 'products', productId);
    const dataToUpdate = { ...productData, updated_at: Timestamp.now() };
    await updateDoc(productRef, dataToUpdate);

    const updatedSnap = await getDoc(productRef);
    const data = updatedSnap.data();
    if (!data) throw new Error("Product not found after update");

    const sellerSnap = await getDoc(data.sellerRef);
    const sellerData = sellerSnap.exists() ? sellerSnap.data() as User : null;

    return {
        id: updatedSnap.id,
        ...data,
        seller: {
            id: sellerSnap.id,
            name: sellerData?.name || 'Unknown Seller',
            sudoName: sellerData?.sudoName || 'unknown',
            avatar: sellerData?.avatar || ''
        },
        created_at: (data.created_at as Timestamp).toDate(),
        updated_at: (data.updated_at as Timestamp).toDate(),
    } as Product;
}

export async function deleteProduct(productId: string): Promise<void> {
    const productRef = doc(db, 'products', productId);
    await deleteDoc(productRef);
}

    