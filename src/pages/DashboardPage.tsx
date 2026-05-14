import Grid from '@mui/material/Grid2'
import {
  Card,
  CardContent,
  Box,
  Typography,
  Button,
  Stack,
  alpha,
  Avatar,
  Divider,
} from '@mui/material'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag'
import PeopleIcon from '@mui/icons-material/People'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { useState, type ReactElement, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/store/authStore'
import { useDashboardMetrics, useCategorySales } from '@/hooks/useAnalytics'
import { useProducts } from '@/hooks/useProducts'
import { useOrders } from '@/hooks/useOrders'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingState } from '@/components/common/LoadingState'
import { ErrorState } from '@/components/common/ErrorState'
import { MetricCard } from '@/components/common/MetricCard'
import { formatCurrency, formatDateTime } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'

const PRIMARY_GREEN = '#00AB55'

export function DashboardPage(): ReactElement {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [currentTime, setCurrentTime] = useState(new Date())

  // Data fetching
  const { 
    data: metrics, 
    isLoading: metricsLoading, 
    isError: metricsError,
    refetch: metricsRefetch 
  } = useDashboardMetrics()
  const { data: categoryDataResponse } = useCategorySales()
  const { data: productsData } = useProducts({ limit: 8 })
  const { data: ordersData } = useOrders({ limit: 5 })

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (user?.role !== 'admin') {
    return <Box sx={{ p: 3 }}><Typography>Redirigiendo...</Typography></Box>
  }

  if (metricsLoading) return <LoadingState />
  if (metricsError) return <ErrorState onRetry={() => metricsRefetch()} />

  const topProducts = categoryDataResponse?.topProducts ?? []
  const recentOrders = ordersData?.data ?? []
  const featuredProducts = productsData?.data ?? []

  return (
    <Box>
      <PageHeader
        title={t('dashboard')}
        subtitle={`${t('welcome_back')}, ${user?.name}`}
      />

      <Grid container spacing={3}>
        {/* ── Welcome Banner ──────────────────────────────────────── */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card
            elevation={0}
            sx={{
              p: 5,
              display: 'flex',
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 4,
              height: '100%',
              background: `linear-gradient(135deg, ${alpha(PRIMARY_GREEN, 0.9)} 0%, ${alpha('#007B55', 1)} 100%)`,
              color: '#fff',
            }}
          >
            <Box sx={{ flexGrow: 1, zIndex: 1 }}>
              <Typography variant="h3" fontWeight={800} gutterBottom>
                ¡Felicidades, {user?.name.split(' ')[0]}! ✨
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.8, mb: 4, maxWidth: 360 }}>
                Hoy es un gran día para tu negocio. Tienes {metrics?.totalOrders} pedidos totales y tus ingresos siguen creciendo.
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate(APP_ROUTES.ORDERS)}
                sx={{
                  bgcolor: '#FFAB00',
                  color: '#1C252E',
                  fontWeight: 800,
                  px: 3,
                  '&:hover': { bgcolor: '#FFD666' }
                }}
              >
                {t('management')}
              </Button>
            </Box>
            
            <Box sx={{ 
              display: { xs: 'none', sm: 'flex' }, 
              flexDirection: 'column', 
              alignItems: 'flex-end',
              justifyContent: 'center',
              zIndex: 1 
            }}>
               <Typography variant="h2" fontWeight={900}>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Typography>
               <Typography variant="subtitle1" sx={{ opacity: 0.7 }}>{formatDateTime(new Date().toISOString())}</Typography>
            </Box>

            {/* Decorative Icon */}
            <Box sx={{
              position: 'absolute',
              right: -40,
              bottom: -40,
              opacity: 0.1,
              transform: 'rotate(-15deg)'
            }}>
              <TrendingUpIcon sx={{ fontSize: 320 }} />
            </Box>
          </Card>
        </Grid>

        {/* ── Featured Products Carousel ──────────────────────────── */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4, height: '100%' }}>
            <Box sx={{ p: 3, pb: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight={700}>Catálogo Destacado</Typography>
              <Button size="small" onClick={() => navigate(APP_ROUTES.PRODUCTS)} endIcon={<ArrowForwardIcon />}>{t('view_all')}</Button>
            </Box>
            <CardContent>
              <Stack direction="row" spacing={2} sx={{ overflowX: 'auto', pb: 2, '&::-webkit-scrollbar': { height: 6 }, '&::-webkit-scrollbar-thumb': { bgcolor: alpha(PRIMARY_GREEN, 0.2), borderRadius: 3 } }}>
                {featuredProducts.map((product) => (
                  <Box key={product.id} sx={{ flexShrink: 0, width: 120, textAlign: 'center' }}>
                    <Avatar
                      src={product.imageUrl}
                      variant="rounded"
                      sx={{ width: 120, height: 120, mb: 1, border: '1px solid', borderColor: 'divider' }}
                    />
                    <Typography variant="caption" fontWeight={700} noWrap display="block">{product.name}</Typography>
                    <Typography variant="caption" color="primary.main" fontWeight={800}>{formatCurrency(product.price)}</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* ── Key Performance Metrics ─────────────────────────────── */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            title={t('total_revenue')}
            value={formatCurrency(metrics?.totalRevenue ?? 0)}
            icon={<AttachMoneyIcon />}
            iconColor={PRIMARY_GREEN}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            title={t('active_orders')}
            value={metrics?.totalOrders ?? 0}
            icon={<ShoppingBagIcon />}
            iconColor="#3366FF"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            title={t('customers')}
            value={metrics?.totalCustomers ?? 0}
            icon={<PeopleIcon />}
            iconColor="#FFAB00"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            title={t('avg_ticket')}
            value={formatCurrency(metrics?.avgTicket ?? 0)}
            icon={<TrendingUpIcon />}
            iconColor="#FF5630"
          />
        </Grid>

        {/* ── Recent Activity ─────────────────────────────────────── */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4 }}>
            <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h6" fontWeight={700}>{t('recent_activity')}</Typography>
            </Box>
            <CardContent sx={{ p: 0 }}>
              <Stack divider={<Divider flexItem />}>
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <Box key={order.id} sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2, '&:hover': { bgcolor: 'action.hover' } }}>
                      <Avatar sx={{ bgcolor: alpha(PRIMARY_GREEN, 0.1), color: PRIMARY_GREEN }}>
                        <ShoppingBagIcon fontSize="small" />
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="subtitle2" fontWeight={700}>Nueva orden {order.orderNumber}</Typography>
                        <Typography variant="caption" color="text.secondary">{t('customers')}: {order.customerName}</Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="subtitle2" fontWeight={800}>{formatCurrency(order.total)}</Typography>
                        <Typography variant="caption" sx={{ color: order.status === 'paid' ? 'success.main' : 'warning.main', fontWeight: 700 }}>
                          {order.status === 'paid' ? t('paid') : t('pending')}
                        </Typography>
                      </Box>
                    </Box>
                  ))
                ) : (
                  <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography color="text.secondary">No hay actividad reciente aún.</Typography>
                  </Box>
                )}
              </Stack>
            </CardContent>
            <Box sx={{ p: 2, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
              <Button endIcon={<ArrowForwardIcon />} onClick={() => navigate(APP_ROUTES.ORDERS)}>{t('view_all')}</Button>
            </Box>
          </Card>
        </Grid>

        {/* ── Top Selling Rankings ────────────────────────────────── */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4, bgcolor: '#1C252E', color: '#fff' }}>
             <Box sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700}>{t('top_products')}</Typography>
                <Typography variant="caption" sx={{ opacity: 0.6 }}>Los más vendidos de tu inventario</Typography>
             </Box>
             <CardContent>
                <Stack spacing={3}>
                   {topProducts.map((p: any, i: number) => (
                     <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="h4" fontWeight={900} sx={{ color: i === 0 ? PRIMARY_GREEN : 'rgba(255,255,255,0.1)', width: 32 }}>
                          {i + 1}
                        </Typography>
                        <Box sx={{ flexGrow: 1 }}>
                           <Typography variant="subtitle2" fontWeight={700} noWrap>{p.name}</Typography>
                           <Typography variant="caption" sx={{ opacity: 0.6 }}>{p.sales} unidades vendidas</Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                           <Typography variant="subtitle2" fontWeight={800} color="primary.main">
                              {formatCurrency(p.revenue || 0)}
                           </Typography>
                        </Box>
                     </Box>
                   ))}
                </Stack>
             </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
