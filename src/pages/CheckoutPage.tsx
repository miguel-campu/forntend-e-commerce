import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Stack,
  Divider,
  Grid,
  CircularProgress,
  IconButton,
  Tabs,
  Tab,
  alpha,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import SecurityIcon from '@mui/icons-material/Security'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import { useState, type ReactElement } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { useOrder, usePayOrder } from '@/hooks/useOrders'
import { formatCurrency } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'
import { LoadingState } from '@/components/common/LoadingState'

export function CheckoutPage(): ReactElement {
  const navigate = useNavigate()
  const location = useLocation()
  const queryParams = new URLSearchParams(location.search)
  const orderId = queryParams.get('orderId')

  const user = useAuthStore((state) => state.user)
  const payOrder = usePayOrder()

  // Fetch the real order from the database
  const { data: order, isLoading: orderLoading } = useOrder(orderId || '')

  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState(false)
  const [tabValue, setTabValue] = useState(0)

  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
  })

  const [paypalData, setPaypalData] = useState({
    email: user?.email || '',
  })

  // Redirect if no order is found or provided
  if (!orderId) {
    navigate(APP_ROUTES.PRODUCTS)
  }

  if (orderLoading) return <LoadingState />

  // Safety: If for some reason the total in DB is 0, calculate it from items
  let displayTotal = order?.total || 0
  const displayItems = order?.items || []

  if (displayTotal === 0 && displayItems.length > 0) {
    displayTotal = displayItems.reduce((acc: number, item: any) => 
      acc + (item.unitPrice * item.quantity), 0
    )
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderId) return

    setProcessing(true)

    // Simulamos el tiempo de procesamiento
    setTimeout(() => {
      payOrder.mutate(orderId, {
        onSuccess: () => {
          setProcessing(false)
          setSuccess(true)
        },
        onError: () => {
          setProcessing(false)
          alert('Hubo un error al procesar el pago.')
        }
      })
    }, 2500)
  }

  if (success) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center' }}>
        <Box sx={{ width: 80, height: 80, bgcolor: alpha('#00AB55', 0.1), borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
          <SecurityIcon sx={{ fontSize: 40, color: '#00AB55' }} />
        </Box>
        <Typography variant="h3" color="primary" fontWeight={800} gutterBottom>¡Pago Confirmado!</Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4, maxWidth: 500 }}>
          Tu transacción se ha completado con éxito a través de {tabValue === 0 ? 'Tarjeta' : 'PayPal'}. 
          Recibirás un correo con los detalles en breve.
        </Typography>
        <Button variant="contained" size="large" sx={{ px: 4, borderRadius: 2 }} onClick={() => navigate(APP_ROUTES.ORDERS)}>
          Ir a mis Órdenes
        </Button>
      </Box>
    )
  }

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', p: { xs: 2, md: 4 } }}>
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton onClick={() => navigate(-1)}><ArrowBackIcon /></IconButton>
        <Typography variant="h4" fontWeight={800}>Finalizar Compra</Typography>
      </Box>

      <Grid container spacing={4}>
        <Grid item xs={12} md={7}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4, overflow: 'hidden' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.neutral' }}>
              <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} variant="fullWidth">
                <Tab icon={<CreditCardIcon />} label="Tarjeta" sx={{ py: 2 }} />
                <Tab icon={<AccountBalanceWalletIcon />} label="PayPal" sx={{ py: 2 }} />
              </Tabs>
            </Box>

            <CardContent sx={{ p: 4 }}>
              <form onSubmit={handlePayment}>
                {tabValue === 0 ? (
                  /* Formulario de Tarjeta */
                  <Stack spacing={3}>
                    <TextField
                      label="Número de Tarjeta"
                      placeholder="0000 0000 0000 0000"
                      fullWidth
                      required
                      value={cardData.number}
                      onChange={(e) => setCardData({ ...cardData, number: e.target.value.replace(/\D/g, '').slice(0, 16) })}
                    />
                    <TextField
                      label="Nombre en la Tarjeta"
                      fullWidth
                      required
                      value={cardData.name}
                      onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                    />
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <TextField
                        label="Exp."
                        placeholder="MM/YY"
                        required
                        sx={{ flex: 1 }}
                        value={cardData.expiry}
                        onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                      />
                      <TextField
                        label="CVV"
                        type="password"
                        placeholder="123"
                        required
                        sx={{ flex: 1 }}
                        value={cardData.cvv}
                        onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                      />
                    </Box>
                  </Stack>
                ) : (
                  /* Formulario PayPal */
                  <Stack spacing={3}>
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <Box 
                        component="img" 
                        src="https://www.paypalobjects.com/webstatic/mktg/logo/pp_cc_mark_111x69.jpg" 
                        sx={{ height: 60, mb: 2 }} 
                      />
                      <Typography variant="body2" color="text.secondary">
                        Inicia sesión con tu cuenta de PayPal para completar el pago de forma segura.
                      </Typography>
                    </Box>
                    <TextField
                      label="Correo de PayPal"
                      type="email"
                      fullWidth
                      required
                      value={paypalData.email}
                      onChange={(e) => setPaypalData({ ...paypalData, email: e.target.value })}
                    />
                    <Typography variant="caption" color="text.disabled" sx={{ textAlign: 'center' }}>
                      Al hacer clic en pagar, serás redirigido a la ventana segura de PayPal.
                    </Typography>
                  </Stack>
                )}

                <Box sx={{ mt: 4, bgcolor: 'action.hover', p: 2, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                  <SecurityIcon color="success" fontSize="small" />
                  <Typography variant="caption" color="text.secondary">
                    Transacción protegida. No almacenamos tus datos bancarios por motivos de seguridad.
                  </Typography>
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={processing}
                  sx={{ 
                    mt: 3, 
                    py: 2, 
                    borderRadius: 3, 
                    fontSize: '1.1rem', 
                    fontWeight: 700,
                    bgcolor: tabValue === 1 ? '#0070ba' : 'primary.main',
                    '&:hover': {
                      bgcolor: tabValue === 1 ? '#005ea6' : 'primary.dark',
                    }
                  }}
                >
                  {processing ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    tabValue === 0 ? `Pagar ${formatCurrency(displayTotal)}` : `Pagar con PayPal`
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4, bgcolor: 'background.neutral' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Tu Pedido</Typography>
              <Divider sx={{ my: 2 }} />
              
              <Stack spacing={2} sx={{ mb: 3, maxHeight: 300, overflowY: 'auto' }}>
                {displayItems.map((item: any, idx: number) => (
                  <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>{item.productName || 'Producto'}</Typography>
                      <Typography variant="caption" color="text.secondary">Cant: {item.quantity}</Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={600}>{formatCurrency(item.unitPrice * item.quantity)}</Typography>
                  </Box>
                ))}
              </Stack>

              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                <Typography variant="body2">{formatCurrency(displayTotal)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="text.secondary">Impuestos (Incl.)</Typography>
                <Typography variant="body2">{formatCurrency(0)}</Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 2, bgcolor: alpha('#00AB55', 0.08), borderRadius: 2 }}>
                <Typography variant="h6" fontWeight={800}>Total</Typography>
                <Typography variant="h6" fontWeight={800} color="primary.main">{formatCurrency(displayTotal)}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
