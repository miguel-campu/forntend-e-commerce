import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CartDrawer } from '@/components/common/CartDrawer'
import { renderWithProviders } from '@/test/utils/renderWithProviders'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { useCreateOrder } from '@/hooks/useOrders'

vi.mock('@/store/cartStore', () => ({
  useCartStore: vi.fn(),
}))

vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('@/hooks/useOrders', () => ({
  useCreateOrder: vi.fn(),
}))

const mockItems = [
  { id: '1', name: 'Product 1', price: 100, quantity: 2, imageUrl: 'img1.jpg' },
]

describe('CartDrawer', () => {
  const onClose = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useCartStore).mockReturnValue({
      items: mockItems,
      total: 200,
      removeItem: vi.fn(),
      updateQuantity: vi.fn(),
      clearCart: vi.fn(),
    } as any)
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({
      user: { id: '1', name: 'John Doe' },
    }))
    vi.mocked(useCreateOrder).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as any)
  })

  it('renders correctly when open', () => {
    renderWithProviders(<CartDrawer open={true} onClose={onClose} />)
    expect(screen.getByText(/mi carrito/i)).toBeInTheDocument()
    expect(screen.getByText('Product 1')).toBeInTheDocument()
    expect(screen.getByText('$200.00')).toBeInTheDocument()
  })

  it('shows empty message when cart is empty', () => {
    vi.mocked(useCartStore).mockReturnValue({
      items: [],
      total: 0,
      removeItem: vi.fn(),
      updateQuantity: vi.fn(),
      clearCart: vi.fn(),
    } as any)

    renderWithProviders(<CartDrawer open={true} onClose={onClose} />)
    expect(screen.getByText(/tu carrito está vacío/i)).toBeInTheDocument()
  })

  it('calls removeItem when delete icon is clicked', async () => {
    const removeItem = vi.fn()
    vi.mocked(useCartStore).mockReturnValue({
      items: mockItems,
      total: 200,
      removeItem,
      updateQuantity: vi.fn(),
      clearCart: vi.fn(),
    } as any)

    renderWithProviders(<CartDrawer open={true} onClose={onClose} />)
    const deleteButton = screen.getByTestId('DeleteOutlineIcon').closest('button')!
    await userEvent.click(deleteButton)
    expect(removeItem).toHaveBeenCalledWith('1')
  })

  it('calls updateQuantity when plus/minus icons are clicked', async () => {
    const updateQuantity = vi.fn()
    vi.mocked(useCartStore).mockReturnValue({
      items: mockItems,
      total: 200,
      removeItem: vi.fn(),
      updateQuantity,
      clearCart: vi.fn(),
    } as any)

    renderWithProviders(<CartDrawer open={true} onClose={onClose} />)
    
    const plusButton = screen.getByTestId('AddIcon').closest('button')!
    await userEvent.click(plusButton)
    expect(updateQuantity).toHaveBeenCalledWith('1', 3)

    const minusButton = screen.getByTestId('RemoveIcon').closest('button')!
    await userEvent.click(minusButton)
    expect(updateQuantity).toHaveBeenCalledWith('1', 1)
  })

  it('calls clearCart when empty cart button is clicked', async () => {
    const clearCart = vi.fn()
    vi.mocked(useCartStore).mockReturnValue({
      items: mockItems,
      total: 200,
      removeItem: vi.fn(),
      updateQuantity: vi.fn(),
      clearCart,
    } as any)

    renderWithProviders(<CartDrawer open={true} onClose={onClose} />)
    await userEvent.click(screen.getByText(/vaciar carrito/i))
    expect(clearCart).toHaveBeenCalled()
  })

  it('requires login for checkout', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    vi.mocked(useAuthStore).mockImplementation((selector: any) => selector({
      user: null,
    }))

    renderWithProviders(<CartDrawer open={true} onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: /finalizar compra/i }))
    
    expect(alertSpy).toHaveBeenCalledWith('Debes iniciar sesión para realizar una compra')
    alertSpy.mockRestore()
  })

  it('creates order and navigates to checkout on success', async () => {
    const mutate = vi.fn((data, { onSuccess }) => onSuccess({ id: 'order-123' }))
    vi.mocked(useCreateOrder).mockReturnValue({
      mutate,
      isPending: false,
    } as any)

    renderWithProviders(<CartDrawer open={true} onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: /finalizar compra/i }))
    
    expect(mutate).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })

  it('shows error if order creation fails', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    const mutate = vi.fn((data, { onError }) => onError())
    vi.mocked(useCreateOrder).mockReturnValue({
      mutate,
      isPending: false,
    } as any)

    renderWithProviders(<CartDrawer open={true} onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: /finalizar compra/i }))
    
    expect(alertSpy).toHaveBeenCalledWith('Hubo un error al iniciar el proceso de compra.')
    alertSpy.mockRestore()
  })
})
