import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatDateTime(value: string | Date, pattern = "dd 'de' MMMM 'de' yyyy — HH:mm") {
  const date = typeof value === 'string' ? new Date(value) : value;
  return format(date, pattern, { locale: ptBR });
}

export function formatDistance(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  return formatDistanceToNow(date, { addSuffix: true, locale: ptBR });
}
