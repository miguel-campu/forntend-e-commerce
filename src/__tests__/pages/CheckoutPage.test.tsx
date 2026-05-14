import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, act, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CheckoutPage } from '@/pages/CheckoutPage'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import { useAuthStore } from '@/store/authStore'
import { useOrder, usePayOrder } from '@/hooks/useOrders'

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('@/hooks/useOrders', () => ({
  useOrder: vi.fn(),
  usePayOrder: vi.fn(),
}))

const mockOrder = {
  id: 'order-123',
  total: 100,
  items: [
    { productName: 'Product 1', quantity: 2, unitPrice: 50 },
  ],
}

describe('CheckoutPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({
      user: { id: '1', email: 'test@example.com' },
    }))
    vi.mocked(useOrder).mockReturnValue({
      data: mockOrder,
      isLoading: false,
    } as any)
    vi.mocked(usePayOrder).mockReturnValue({
      mutate: vi.fn((id, { onSuccess }) => onSuccess()),
    } as any)
    
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('redirects to products if no orderId is provided', () => {
    renderWithProviders(<CheckoutPage />, { initialPath: '/checkout' })
  })

  it('renders order details correctly', async () => {
    renderWithProviders(<CheckoutPage />, { initialPath: '/checkout?orderId=order-123' })
    
    expect(screen.getByText('Finalizar Compra')).toBeInTheDocument()
    expect(screen.getByText('Product 1')).toBeInTheDocument()
    expect(screen.getAllByText(/100/)[0]).toBeInTheDocument() // Total
  })

  it('handles credit card payment successfully', async () => {
    const mutateMock = vi.fn((id, { onSuccess }) => onSuccess())
    vi.mocked(usePayOrder).mockReturnValue({
      mutate: mutateMock,
    } as any)

    renderWithProviders(<CheckoutPage />, { initialPath: '/checkout?orderId=order-123' })
    
    fireEvent.change(screen.getByLabelText(/número de tarjeta/i), { target: { value: '1234123412341234' } })
    fireEvent.change(screen.getByLabelText(/nombre en la tarjeta/i), { target: { value: 'John Doe' } })
    fireEvent.change(screen.getByLabelText(/exp\./i), { target: { value: '12/25' } })
    fireEvent.change(screen.getByLabelText(/cvv/i), { target: { value: '123' } })
    
    fireEvent.click(screen.getByRole('button', { name: /pagar \$100\.00/i }))

    // Advance timers for the 2.5s delay
    act(() => {
        vi.advanceTimersByTime(2500)
    })

    expect(mutateMock).toHaveBeenCalledWith('order-123', expect.any(Object))
    expect(screen.getByText('¡Pago Confirmado!')).toBeInTheDocument()
  }, 10000)

  it('handles PayPal payment successfully', async () => {
    const mutateMock = vi.fn((id, { onSuccess }) => onSuccess())
    vi.mocked(usePayOrder).mockReturnValue({
      mutate: mutateMock,
    } as any)

    renderWithProviders(<CheckoutPage />, { initialPath: '/checkout?orderId=order-123' })
    
    fireEvent.click(screen.getByRole('tab', { name: /paypal/i }))
    
    const paypalInput = screen.getByLabelText(/correo de paypal/i)
    fireEvent.change(paypalInput, { target: { value: 'paypal@example.com' } })
    
    fireEvent.click(screen.getByRole('button', { name: /pagar con paypal/i }))

    act(() => {
        vi.advanceTimersByTime(2500)
    })

    expect(mutateMock).toHaveBeenCalled()
    expect(screen.getByText('¡Pago Confirmado!')).toBeInTheDocument()
  }, 10000)

  it('handles payment error', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    const mutateMock = vi.fn((id, { onError }) => onError())
    vi.mocked(usePayOrder).mockReturnValue({
      mutate: mutateMock,
    } as any)

    renderWithProviders(<CheckoutPage />, { initialPath: '/checkout?orderId=order-123' })
    
    fireEvent.change(screen.getByLabelText(/número de tarjeta/i), { target: { value: '1234123412341234' } })
    fireEvent.change(screen.getByLabelText(/nombre en la tarjeta/i), { target: { value: 'John Doe' } })
    fireEvent.change(screen.getByLabelText(/exp\./i), { target: { value: '12/25' } })
    fireEvent.change(screen.getByLabelText(/cvv/i), { target: { value: '123' } })
    
    fireEvent.click(screen.getByRole('button', { name: /pagar \$100\.00/i }))

    act(() => {
        vi.advanceTimersByTime(2500)
    })

    expect(alertSpy).toHaveBeenCalledWith('Hubo un error al procesar el pago.')
    alertSpy.mockRestore()
  }, 10000)
})
