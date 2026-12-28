// #region Catalog Entity Types
export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface CategoryCount extends Category {
  productCount: number;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  brand: string;
  price: number;
  priceMinor: number;
  currency: string;
  stock: number;
  rating: number;
  available: boolean;
  category: Category;
  imageUrl: string;
}
// #endregion

// #region Catalog Form Value Types
export interface SearchFormValues {
  query: string;
}

export interface PriceFilterValues {
  minPrice: string;
  maxPrice: string;
}
// #endregion
