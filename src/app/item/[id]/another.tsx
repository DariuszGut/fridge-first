import { useLocalSearchParams } from 'expo-router';
import { AnotherPackage } from '@/screens/item/another';

export default function AnotherPackageRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AnotherPackage id={id} />;
}
