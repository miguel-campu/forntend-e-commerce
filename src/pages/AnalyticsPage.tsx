import Grid from '@mui/material/Grid2'
import { Card, CardContent, CardHeader, Box, Typography, alpha, Stack, Tab, Tabs } from '@mui/material'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, AreaChart, Area,
} from 'recharts'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import PeopleIcon from '@mui/icons-material/People'
import ReceiptIcon from '@mui/icons-material/Receipt'
import { useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingState } from '@/components/common/LoadingState'
import { MetricCard } from '@/components/common/MetricCard'
import { useDashboardMetrics, useRevenueChart, useCategorySales, useTopProducts } from '@/hooks/useAnalytics'
import { formatCurrency, formatCurrencyCompact } from '@/utils/format'
import { APP_ROUTES } from '@/types/routes'
import type { TopProduct, ChartPeriod } from '@/types/analytics'

const PRIMARY_GREEN = '#00AB55'

export function AnalyticsPage(): ReactElement {
  const { t } = useTranslation()
  const [period, setPeriod] = useState<ChartPeriod>('30d')
  
  const { data: metrics, isLoading: metricsLoading } = useDashboardMetrics()
  const { data: revenueData, isLoading: revenueLoading } = useRevenueChart(period)
  const { data: categoryDataResponse, isLoading: categoryLoading } = useCategorySales()
  const { data: topProducts, isLoading: topLoading } = useTopProducts()

  const categoryData = categoryDataResponse?.categories ?? []
  const sortedRevenueData = [...(revenueData ?? [])].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  )

  if (metricsLoading || revenueLoading || categoryLoading || topLoading) {
    return <LoadingState />
  }

  return (
    <Box>
      <PageHeader
        title={t('analytics')}
        subtitle="Monitoreo inteligente de rendimiento y proyecciones"
        breadcrumbs={[
          { label: t('dashboard'), href: APP_ROUTES.DASHBOARD },
          { label: t('analytics') },
        ]}
      />

      {/* ── Banners de KPIs ─────────────────────────────────────── */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            title={t('total_revenue')}
            value={formatCurrency(metrics?.totalRevenue ?? 0)}
            change={metrics?.revenueChange}
            icon={<AttachMoneyIcon />}
            iconColor={PRIMARY_GREEN}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            title={t('active_orders')}
            value={metrics?.totalOrders ?? 0}
            change={metrics?.ordersChange}
            icon={<ShoppingCartIcon />}
            iconColor="#3366FF"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            title={t('avg_ticket')}
            value={formatCurrency(metrics?.avgTicket ?? 0)}
            change={2.4}
            icon={<ReceiptIcon />}
            iconColor="#FFAB00"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            title={t('customers')}
            value={metrics?.totalCustomers ?? 0}
            change={metrics?.customersChange}
            icon={<PeopleIcon />}
            iconColor="#FF5630"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4 }}>
            <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight={700}>Tendencia de Ingresos</Typography>
              <Tabs value={period} onChange={(_, v) => setPeriod(v)}>
                <Tab label="7D" value="7d" sx={{ minWidth: 60 }} />
                <Tab label="30D" value="30d" sx={{ minWidth: 60 }} />
                <Tab label="90D" value="90d" sx={{ minWidth: 60 }} />
              </Tabs>
            </Box>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={sortedRevenueData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={PRIMARY_GREEN} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={PRIMARY_GREEN} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(145,158,171,0.2)" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={formatCurrencyCompact} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Area type="monotone" dataKey="revenue" stroke={PRIMARY_GREEN} strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4, height: '100%' }}>
            <CardHeader title={<Typography variant="h6" fontWeight={700}>Inventario por Categoría</Typography>} />
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(145,158,171,0.2)" />
                  <YAxis type="category" dataKey="category" width={100} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="sales" fill="#3366FF" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4, height: '100%' }}>
            <CardHeader title={<Typography variant="h6" fontWeight={700}>{t('top_products')}</Typography>} />
            <CardContent>
              <Stack spacing={2}>
                {(topProducts ?? []).map((product: TopProduct, index: number) => (
                  <Box key={product.id} sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 2, bgcolor: index === 0 ? alpha(PRIMARY_GREEN, 0.05) : 'transparent' }}>
                    <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : alpha('#919EAB', 0.12), color: index <= 2 ? '#000' : 'text.secondary', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, mr: 2 }}>
                      {index + 1}
                    </Box>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="subtitle2" fontWeight={700}>{product.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{product.sales} unidades vendidas</Typography>
                    </Box>
                    <Typography variant="h6" fontWeight={800} color={index === 0 ? 'primary.main' : 'text.primary'}>
                      {formatCurrency(product.revenue)}
                    </Typography>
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
