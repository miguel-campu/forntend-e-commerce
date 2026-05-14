import { describe, it, expect, beforeEach } from 'vitest'
import { useCartStore } from '@/store/cartStore'

const mockProduct = {
  id: '1',
  name: 'Product 1',
  price: 100,
  description: 'Desc 1',
  stock: 10,
  category: 'Cat 1',
  imageUrl: 'img1.jpg',
}

describe('cartStore', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart()
  })

  it('starts with an empty cart', () => {
    const state = useCartStore.getState()
    expect(state.items).toEqual([])
    expect(state.total).toBe(0)
  })

  it('adds a product to the cart', () => {
    useCartStore.getState().addItem(mockProduct)
    const state = useCartStore.getState()
    expect(state.items).toHaveLength(1)
    expect(state.items[0]).toEqual({ ...mockProduct, quantity: 1 })
    expect(state.total).toBe(100)
  })

  it('increments quantity if adding the same product', () => {
    useCartStore.getState().addItem(mockProduct)
    useCartStore.getState().addItem(mockProduct)
    const state = useCartStore.getState()
    expect(state.items).toHaveLength(1)
    expect(state.items[0].quantity).toBe(2)
    expect(state.total).toBe(200)
  })

  it('removes a product from the cart', () => {
    useCartStore.getState().addItem(mockProduct)
    useCartStore.getState().removeItem(mockProduct.id)
    const state = useCartStore.getState()
    expect(state.items).toHaveLength(0)
    expect(state.total).toBe(0)
  })

  it('updates quantity of a product', () => {
    useCartStore.getState().addItem(mockProduct)
    useCartStore.getState().updateQuantity(mockProduct.id, 5)
    const state = useCartStore.getState()
    expect(state.items[0].quantity).toBe(5)
    expect(state.total).toBe(500)
  })

  it('ensures quantity is at least 1', () => {
    useCartStore.getState().addItem(mockProduct)
    useCartStore.getState().updateQuantity(mockProduct.id, 0)
    const state = useCartStore.getState()
    expect(state.items[0].quantity).toBe(1)
    expect(state.total).toBe(100)
  })

  it('clears the cart', () => {
    useCartStore.getState().addItem(mockProduct)
    useCartStore.getState().clearCart()
    const state = useCartStore.getState()
    expect(state.items).toHaveLength(0)
    expect(state.total).toBe(0)
  })
})
