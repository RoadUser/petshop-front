export type IntBool = 0 | 1;

// Mirrors DB columns from Pets table exactly
export interface Pet {
  Id: number;
  Name: string;
  Species: string;
  Breed?: string | null;
  Sex?: string | null;
  AgeMonths?: number | null;
  Description?: string | null;
  Price: number;
  QuantityAvailable: number;
  ImageURI?: string | null;
  IsActive: IntBool;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface PetFilter {
  species?: string;
  breed?: string;
  activeOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
}

export interface Pagination {
  offset?: number;
  limit?: number;
}

export interface AddPetInput {
  name: string;
  species: string;
  breed?: string;
  sex?: string;
  ageMonths?: number;
  description?: string;
  price: number;
  quantityAvailable: number;
  imageURI?: string;
}

export type PetUpdateInput = Partial<{
  Name: string;
  Species: string;
  Breed: string | null;
  Sex: string | null;
  AgeMonths: number | null;
  Description: string | null;
  ImageURI: string | null;
}>;

// Orders
export type OrderStatus = 'CREATED' | 'PAID' | 'FULFILLED' | 'CANCELLED';

export interface OrderRow {
  Id: number;
  Buyer: string;
  TotalPrice: number;
  Status: OrderStatus;
  ReservedUntil?: string | null;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface OrderItemRow {
  Id: number;
  OrderId: number;
  PetId: number;
  Quantity: number;
  UnitPrice: number;
}

export interface OrderWithItems {
  order: OrderRow;
  items: OrderItemRow[];
}

// Ledger
export interface LedgerBalanceResponse {
  balance: number;
}

// Contract response shape
export type ContractSuccess<T> = { success: T };
export type ContractError = { error: { code?: number; message?: string; details?: unknown } };
export type ContractResponse<T> = ContractSuccess<T> | ContractError;

export function isError<T>(res: ContractResponse<T>): res is ContractError {
  return (res as ContractError).error !== undefined;
}
