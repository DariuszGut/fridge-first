import { useLocalSearchParams } from 'expo-router';
import { EditItem } from '@/screens/item/edit';

export default function EditItemRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditItem id={id} />;
}
