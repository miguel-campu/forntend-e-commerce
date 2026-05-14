import {
  Drawer,
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Button,
  Divider,
  Stack,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { useCreateOrder } from '@/hooks/useOrders'
import { formatCurrency } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'

interface Props {
  open: boolean
  onClose: () => void
}

export function CartDrawer({ open, onClose }: Props) {
  const { items, total, removeItem, updateQuantity, clearCart } = useCartStore()
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const createOrder = useCreateOrder()

  const handleCheckout = () => {
    if (!user) {
      alert('Debes iniciar sesión para realizar una compra')
      return
    }

    // Crear la orden como pendiente antes de ir al pago
    createOrder.mutate({
      customerId: user.id,
      total: total,
      status: 'pending',
      items: items.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        unitPrice: item.price
      }))
    }, {
      onSuccess: (createdOrder) => {
        clearCart()
        onClose()
        navigate(`/checkout?orderId=${createdOrder.id}`)
      },
      onError: () => {
        alert('Hubo un error al iniciar el proceso de compra.')
      }
    })
  }

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: { xs: '100%', sm: 400 } } }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" fontWeight={700}>
          Mi Carrito ({items.length})
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider />

      <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
        {items.length === 0 ? (
          <Box sx={{ textAlign: 'center', mt: 10 }}>
            <Typography color="text.secondary">Tu carrito está vacío</Typography>
            <Button sx={{ mt: 2 }} onClick={onClose}>
              Seguir comprando
            </Button>
          </Box>
        ) : (
          <List disablePadding>
            {items.map((item) => (
              <ListItem
                key={item.id}
                sx={{
                  px: 0,
                  py: 2,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
                secondaryAction={
                  <IconButton edge="end" onClick={() => removeItem(item.id)}>
                    <DeleteOutlineIcon color="error" />
                  </IconButton>
                }
              >
                <ListItemAvatar>
                  <Avatar
                    variant="rounded"
                    src={item.imageUrl}
                    sx={{ width: 64, height: 64, mr: 2 }}
                  />
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography variant="subtitle2" fontWeight={600}>
                      {item.name}
                    </Typography>
                  }
                  secondary={
                    <Stack spacing={1} sx={{ mt: 1 }}>
                      <Typography variant="body2" color="primary.main" fontWeight={700}>
                        {formatCurrency(item.price)}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <IconButton
                          size="small"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <RemoveIcon fontSize="small" />
                        </IconButton>
                        <Typography variant="body2">{item.quantity}</Typography>
                        <IconButton
                          size="small"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <AddIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Stack>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Box>

      {items.length > 0 && (
        <Box sx={{ p: 3, bgcolor: 'background.neutral' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              Total
            </Typography>
            <Typography variant="h6" fontWeight={800} color="primary.main">
              {formatCurrency(total)}
            </Typography>
          </Box>
          <Button
            fullWidth
            variant="contained"
            size="large"
            sx={{ py: 1.5, borderRadius: 2 }}
            onClick={handleCheckout}
            disabled={createOrder.isPending}
          >
            {createOrder.isPending ? 'Iniciando Pago...' : 'Finalizar Compra'}
          </Button>
          <Button fullWidth color="inherit" onClick={clearCart} sx={{ mt: 1 }}>
            Vaciar Carrito
          </Button>
        </Box>
      )}
    </Drawer>
  )
}
