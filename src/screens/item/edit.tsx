import { useGoBack } from '@/components/screen';
import { useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { ProductForm } from '@/screens/add/form';
import { replace } from '@/state/actions';
import { useItems } from '@/state/store';
import { Missing } from './missing';

export function EditItem({ id }: { id: string }) {
  const t = useStrings();
  const today = useToday();
  const goBack = useGoBack();
  const item = useItems().find((i) => i.id === id);
  if (!item) return <Missing />;
  return (
    <ProductForm
      start={item}
      today={today}
      editing
      onCancel={goBack}
      onSave={(next) => {
        replace(next, t);
        goBack();
      }}
    />
  );
}
