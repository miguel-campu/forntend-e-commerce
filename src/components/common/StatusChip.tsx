import { Chip } from '@mui/material'
import type { OrderStatus } from '@/types/order'

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: 'default' | 'warning' | 'info' | 'success' | 'error' }> = {
  pending: { label: 'Pendiente', color: 'warning' },
  processing: { label: 'Procesando', color: 'info' },
  shipped: { label: 'Enviado', color: 'info' },
  delivered: { label: 'Entregado', color: 'success' },
  cancelled: { label: 'Cancelado', color: 'error' },
}

interface Props {
  status: OrderStatus
}

export function StatusChip({ status }: Props) {
  const config = STATUS_CONFIG[status]
  return <Chip label={config.label} color={config.color} size="small" variant="outlined" />
}
