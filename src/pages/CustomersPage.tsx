import { Box, TextField, InputAdornment } from '@mui/material'
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid'
import SearchIcon from '@mui/icons-material/Search'
import { useState, type ReactElement, type ChangeEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/common/PageHeader'
import { customerService } from '@/services/customerService'
import { formatCurrency, formatDate } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'
import type { Customer } from '@/types/customer'

const columns: GridColDef<Customer>[] = [
  { field: 'name', headerName: 'Nombre', flex: 1, minWidth: 180 },
  { field: 'email', headerName: 'Email', flex: 1, minWidth: 220 },
  { field: 'phone', headerName: 'Teléfono', width: 150 },
  { field: 'totalOrders', headerName: 'Órdenes', width: 100, type: 'number' },
  {
    field: 'totalSpent',
    headerName: 'Total Gastado',
    width: 150,
    renderCell: ({ value }: GridRenderCellParams<Customer, number>): string =>
      formatCurrency(value ?? 0),
  },
  {
    field: 'lastOrderDate',
    headerName: 'Última Orden',
    width: 160,
    renderCell: ({ value }: GridRenderCellParams<Customer, string>): string =>
      value ? formatDate(value) : '—',
  },
]

export function CustomersPage(): ReactElement {
  const [search, setSearch] = useState<string>('')
  const [page, setPage] = useState<number>(0)
  const [pageSize, setPageSize] = useState<number>(10)

  const { data, isLoading } = useQuery({
    queryKey: ['customers', { search, page: page + 1, limit: pageSize }],
    queryFn: (): ReturnType<typeof customerService.getAll> =>
      customerService.getAll({
        search: search || undefined,
        page: page + 1,
        limit: pageSize,
      }),
  })

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setSearch(e.target.value)
  }

  return (
    <Box>
      <PageHeader
        title="Clientes"
        subtitle="Base de datos de clientes registrados"
        breadcrumbs={[
          { label: 'Dashboard', href: APP_ROUTES.DASHBOARD },
          { label: 'Clientes' },
        ]}
      />

      <Box sx={{ mb: 2 }}>
        <TextField
          placeholder="Buscar clientes..."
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
      </Box>

      <DataGrid
        rows={data?.data ?? []}
        columns={columns}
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
        }}
      />
    </Box>
  )
}
