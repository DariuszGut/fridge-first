import { useLocalSearchParams } from 'expo-router';
import { ItemDetails } from '@/screens/item';

export default function ItemDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ItemDetails id={id} />;
}
