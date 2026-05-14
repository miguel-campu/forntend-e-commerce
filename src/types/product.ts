export interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  category: string
  imageUrl?: string
  sku: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductFilters {
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  isActive?: boolean
  page?: number
  limit?: number
}

export type CreateProductDto = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateProductDto = Partial<CreateProductDto>
