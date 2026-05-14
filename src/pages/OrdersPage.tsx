import {
  Box,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
  Button,
} from '@mui/material'
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid'
import SearchIcon from '@mui/icons-material/Search'
import { useState, type ReactElement, type ChangeEvent } from 'react'
import type { SelectChangeEvent } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { useOrders } from '@/hooks/useOrders'
import { formatCurrency, formatDateTime } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'
import type { Order, OrderStatus } from '@/types/order'
import { useAuthStore } from '@/store/authStore'

export function OrdersPage(): ReactElement {
  const { t } = useTranslation()
  const [search, setSearch] = useState<string>('')
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [page, setPage] = useState<number>(0)
  const [pageSize, setPageSize] = useState<number>(10)
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()

  const STATUS_OPTIONS = [
    { value: '', label: 'Todos los estados' },
    { value: 'pending', label: t('pending') },
    { value: 'paid', label: t('paid') },
  ] as const

  const buildColumns = (onPay: (id: string) => void): GridColDef<Order>[] => [
    { field: 'orderNumber', headerName: '# Orden', width: 130 },
    { field: 'customerName', headerName: t('customers'), flex: 1, minWidth: 180 },
    { field: 'customerEmail', headerName: t('email'), flex: 1, minWidth: 200 },
    {
      field: 'status',
      headerName: 'Estado',
      width: 200,
      renderCell: ({ value, row }: GridRenderCellParams<Order, OrderStatus>): ReactElement | null => {
        const isPaid = value === 'paid'
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, height: '100%' }}>
            <Chip
              label={isPaid ? t('paid') : t('pending')}
              color={isPaid ? 'success' : 'warning'}
              variant="filled"
              size="small"
              sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem' }}
            />
            {!isPaid && (
              <Button 
                size="small" 
                variant="outlined" 
                onClick={() => onPay(row.id)}
                sx={{ fontSize: '0.65rem', fontWeight: 800, py: 0 }}
              >
                {t('pay_now')}
              </Button>
            )}
          </Box>
        )
      },
    },
    {
      field: 'total',
      headerName: 'Total',
      width: 130,
      renderCell: ({ value }: GridRenderCellParams<Order, number>): string =>
        formatCurrency(value ?? 0),
    },
    {
      field: 'createdAt',
      headerName: 'Fecha',
      width: 180,
      renderCell: ({ value }: GridRenderCellParams<Order, string>): string =>
        value ? formatDateTime(value) : '',
    },
  ]

  const { data, isLoading } = useOrders({
    search: search || undefined,
    status: status || undefined,
    page: page + 1,
    limit: pageSize,
    customerId: user?.id,
    role: user?.role,
  })

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setSearch(e.target.value)
  }

  const handleStatusChange = (e: SelectChangeEvent<OrderStatus | ''>): void => {
    setStatus(e.target.value as OrderStatus | '')
  }

  const handleResumePayment = (id: string) => {
    navigate(`/checkout?orderId=${id}`)
  }

  return (
    <Box>
      <PageHeader
        title={t('orders')}
        subtitle="Seguimiento y gestión de pedidos"
        breadcrumbs={[
          { label: t('dashboard'), href: APP_ROUTES.DASHBOARD },
          { label: t('orders') },
        ]}
      />

      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField
          placeholder={t('search')}
          value={search}
          onChange={handleSearchChange}
          size="small"
          sx={{ width: 300 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Estado</InputLabel>
          <Select<OrderStatus | ''>
            value={status}
            onChange={handleStatusChange}
            label="Estado"
          >
            {STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <DataGrid
        rows={data?.data ?? []}
        columns={buildColumns(handleResumePayment)}
        rowCount={data?.total ?? 0}
        loading={isLoading}
        paginationMode="server"
        paginationModel={{ page, pageSize }}
        onPaginationModelChange={({ page: p, pageSize: ps }): void => {
          setPage(p)
          setPageSize(ps)
        }}
        pageSizeOptions={[10, 25, 50]}
        disableRowSelectionOnClick
        autoHeight
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
          '& .MuiDataGrid-cell': { borderColor: 'divider' },
          bgcolor: 'background.paper',
        }}
      />
    </Box>
  )
}
