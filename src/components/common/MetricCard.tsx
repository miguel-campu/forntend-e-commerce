import { Card, CardContent, Box, Typography, Chip } from '@mui/material'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type MuiColor =
  | 'primary.main' | 'primary.light' | 'primary.dark'
  | 'secondary.main' | 'secondary.light' | 'secondary.dark'
  | 'error.main' | 'warning.main' | 'info.main' | 'success.main'
  | (string & {})

export interface SparklinePoint {
  readonly value: number
}

interface MetricCardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: ReactNode
  iconColor?: MuiColor
  sparklineData?: readonly SparklinePoint[]
  sparklineColor?: string
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  iconColor = 'primary.main',
  sparklineData,
  sparklineColor = '#00AB55',
}: MetricCardProps): ReactElement {
  const { t } = useTranslation()
  const isPositive = (change ?? 0) >= 0
  const label = changeLabel || t('la semana pasada') || 'la semana pasada'

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
      <CardContent sx={{ pb: '16px !important' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Box
            sx={{
              bgcolor: iconColor,
              borderRadius: 1.5,
              p: 1.2,
              display: 'flex',
              color: 'white',
            }}
          >
            {icon}
          </Box>
          {sparklineData !== undefined && sparklineData.length > 0 && (
            <Box sx={{ width: 80, height: 40 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparklineData as SparklinePoint[]}>
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={sparklineColor}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          )}
        </Box>

        <Typography variant="body2" color="text.secondary" gutterBottom>
          {title}
        </Typography>
        <Typography variant="h5" fontWeight={700}>
          {value}
        </Typography>

        {change !== undefined && (
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.75, gap: 0.5 }}>
            <Chip
              size="small"
              icon={isPositive ? <TrendingUpIcon /> : <TrendingDownIcon />}
              label={`${isPositive ? '+' : ''}${change.toFixed(1)}%`}
              color={isPositive ? 'success' : 'error'}
              variant="outlined"
              sx={{ fontSize: '0.7rem' }}
            />
            <Typography variant="caption" color="text.secondary">
              {label}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}
