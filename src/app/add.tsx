import { useLocalSearchParams } from 'expo-router';
import { AddProduct } from '@/screens/add';

export default function AddRoute() {
  const { q, place } = useLocalSearchParams<{ q?: string; place?: string }>();
  return <AddProduct query={q ?? ''} place={place === 'freezer' ? 'freezer' : 'fridge'} />;
}
