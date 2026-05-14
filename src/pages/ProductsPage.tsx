import {
  Box,
  Button,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Tooltip,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
} from '@mui/material'
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid'
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import InventoryIcon from '@mui/icons-material/Inventory'
import { useState, type ReactElement, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { useProducts, useDeleteProduct, useCreateProduct, useUpdateProduct } from '@/hooks/useProducts'
import { formatCurrency } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'
import type { Product, CreateProductDto } from '@/types/product'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'

const buildColumns = (t: any, onDelete: (id: string) => void, onEdit: (product: Product) => void): GridColDef<Product>[] => [
  {
    field: 'imageUrl',
    headerName: t('Imagen') || 'Imagen',
    width: 80,
    renderCell: ({ value }: GridRenderCellParams<Product, string>) => (
      <Avatar
        src={value}
        variant="rounded"
        sx={{ width: 40, height: 40, border: '1px solid', borderColor: 'divider' }}
      >
        <InventoryIcon sx={{ fontSize: '1.2rem', color: 'text.disabled' }} />
      </Avatar>
    ),
  },
  {
    field: 'name',
    headerName: t('products'),
    flex: 1,
    minWidth: 200,
    renderCell: (params: GridRenderCellParams<Product, string>) => (
      <Tooltip title={params.row.description || 'Sin descripción'} arrow placement="top">
        <Typography variant="body2" fontWeight={600} sx={{ cursor: 'help' }}>
          {params.value}
        </Typography>
      </Tooltip>
    ),
  },
  { field: 'sku', headerName: 'SKU', width: 110 },
  { field: 'category', headerName: 'Categoría', width: 140 },
  {
    field: 'price',
    headerName: 'Precio',
    width: 120,
    renderCell: ({ value }: GridRenderCellParams<Product, number>): string =>
      formatCurrency(value ?? 0),
  },
  {
    field: 'stock',
    headerName: 'Stock',
    width: 100,
    renderCell: ({ value }: GridRenderCellParams<Product, number>) => (
      <Chip
        label={value}
        color={(value ?? 0) < 10 ? 'error' : 'default'}
        size="small"
        sx={{ fontWeight: 600 }}
      />
    ),
  },
  {
    field: 'actions',
    headerName: 'Acciones',
    width: 100,
    sortable: false,
    renderCell: ({ row }: GridRenderCellParams<Product>) => (
      <Box>
        <Tooltip title="Editar">
          <IconButton
            size="small"
            color="primary"
            onClick={(): void => { onEdit(row) }}
          >
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Eliminar">
          <IconButton
            size="small"
            color="error"
            onClick={(): void => { onDelete(row.id) }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    ),
  },
]

export function ProductsPage(): ReactElement {
  const { t } = useTranslation()
  const [search, setSearch] = useState<string>('')
  const [open, setOpen] = useState<boolean>(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState<CreateProductDto>({
    name: '',
    description: '',
    price: 0,
    stock: 0,
    category: '',
    sku: '',
    imageUrl: '',
  })

  const user = useAuthStore((state) => state.user)
  const { addItem } = useCartStore()
  const isAdmin = user?.role === 'admin'

  const { data, isLoading } = useProducts({ search: search || undefined })
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()
  const deleteProduct = useDeleteProduct()

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setSearch(e.target.value)
  }

  const handleOpen = (product?: Product): void => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        category: product.category,
        sku: product.sku,
        imageUrl: product.imageUrl,
      })
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        description: '',
        price: 0,
        stock: 0,
        category: '',
        sku: '',
        imageUrl: '',
      })
    }
    setOpen(true)
  }

  const handleClose = () => setOpen(false)

  const handleSave = () => {
    const mutation = editingProduct ? updateProduct : createProduct
    mutation.mutate(
      editingProduct ? { id: editingProduct.id, data: { ...formData, isActive: true } } : { ...formData, isActive: true },
      {
        onSuccess: () => {
          handleClose()
          alert(editingProduct ? 'Producto actualizado' : 'Producto creado')
        },
        onError: (error: any) => {
          const message = error.response?.data?.error || 'Error desconocido al guardar'
          alert(`Error al guardar el producto: ${message}`)
        }
      }
    )
  }

  const handleDelete = (id: string): void => {
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      deleteProduct.mutate(id)
    }
  }

  return (
    <Box>
      <PageHeader
        title={t('products')}
        subtitle="Gestiona el inventario de tu tienda"
        breadcrumbs={[
          { label: t('dashboard'), href: APP_ROUTES.DASHBOARD },
          { label: t('products') },
        ]}
        action={
          isAdmin && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={(): void => { handleOpen() }}
            >
              Nuevo Producto
            </Button>
          )
        }
      />

      <Box sx={{ mb: 4 }}>
        <TextField
          placeholder={t('search')}
          value={search}
          onChange={handleSearchChange}
          size="small"
          sx={{ width: 320 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {isAdmin ? (
        <DataGrid
          rows={data?.data ?? []}
          columns={buildColumns(t, handleDelete, handleOpen)}
          loading={isLoading}
          autoHeight
          disableRowSelectionOnClick
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            '& .MuiDataGrid-cell': { borderColor: 'divider' },
            bgcolor: 'background.paper',
          }}
        />
      ) : (
        <Grid container spacing={3}>
          {(data?.data ?? []).map((product) => (
            <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Card 
                elevation={0} 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 3,
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={product.imageUrl || 'https://via.placeholder.com/200?text=No+Image'}
                  alt={product.name}
                  sx={{ bgcolor: 'action.hover' }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Tooltip title={product.description || 'Sin descripción'} arrow placement="top">
                    <Typography gutterBottom variant="h6" component="h2" fontWeight={700} sx={{ cursor: 'help' }}>
                      {product.name}
                    </Typography>
                  </Tooltip>
                  <Typography variant="body2" color="text.secondary" sx={{ 
                    mb: 2, 
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {product.description}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" color="primary.main" fontWeight={800}>
                      {formatCurrency(product.price)}
                    </Typography>
                    <Chip 
                      label={`${product.stock} in stock`} 
                      size="small" 
                      color={product.stock < 10 ? 'warning' : 'default'}
                    />
                  </Box>
                </CardContent>
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button 
                    fullWidth 
                    variant="contained" 
                    onClick={() => addItem({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      imageUrl: product.imageUrl || ''
                    })}
                  >
                    Agregar al carrito
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Nombre del Producto"
                fullWidth
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Descripción"
                fullWidth
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Precio"
                type="number"
                fullWidth
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Stock"
                type="number"
                fullWidth
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Categoría"
                fullWidth
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="SKU"
                fullWidth
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="URL de la Imagen"
                fullWidth
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button onClick={handleSave} variant="contained" color="primary">
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
