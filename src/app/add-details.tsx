import { useLocalSearchParams } from 'expo-router';
import { productById } from '@/data/catalog';
import { AddDetails } from '@/screens/add/details';

export default function AddDetailsRoute() {
  const { product, name, place } = useLocalSearchParams<{ product?: string; name?: string; place?: string }>();
  const known = productById(product);
  return <AddDetails productId={known?.id ?? null} name={known ? null : name?.trim() || '?'} place={place === 'freezer' ? 'freezer' : 'fridge'} />;
}
