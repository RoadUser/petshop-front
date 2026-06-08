import ContractService from './contract-service';
import type {
  Pet, PetFilter, Pagination, AddPetInput, PetUpdateInput,
  OrderRow, OrderWithItems, LedgerBalanceResponse, ContractResponse
} from '@/types';

export default class ApiService {
  private static instance: ApiService;
  private contract: ContractService;

  private constructor() { this.contract = ContractService.getInstance(); }
  static getInstance(): ApiService { if (!ApiService.instance) ApiService.instance = new ApiService(); return ApiService.instance; }

  // --------------- PET ---------------
  async listPets(filter?: PetFilter, pagination?: Pagination): Promise<ContractResponse<Pet[]>> {
    try {
      return await this.contract.submitContractReadRequest({ service: 'Pet', Action: 'ListPets', data: { filter: filter || {}, pagination: pagination || {} } });
    } catch (e: any) { return { error: { message: e?.message || 'ListPets failed' } }; }
  }

  async getPetById(petId: number): Promise<ContractResponse<Pet>> {
    try { return await this.contract.submitContractReadRequest({ service: 'Pet', Action: 'GetPetById', data: { petId } });
    } catch (e: any) { return { error: { message: e?.message || 'GetPetById failed' } }; }
  }

  async addPet(input: AddPetInput): Promise<ContractResponse<{ id: number }>> {
    try { return await this.contract.submitInputToContract({ service: 'Pet', Action: 'AddPet', data: input });
    } catch (e: any) { return { error: { message: e?.message || 'AddPet failed' } }; }
  }

  async updatePet(petId: number, updates: PetUpdateInput): Promise<ContractResponse<{ changes: number }>> {
    try { return await this.contract.submitInputToContract({ service: 'Pet', Action: 'UpdatePet', data: { petId, updates } });
    } catch (e: any) { return { error: { message: e?.message || 'UpdatePet failed' } }; }
  }

  async setPetActive(petId: number, active: boolean): Promise<ContractResponse<{ changes: number }>> {
    try { return await this.contract.submitInputToContract({ service: 'Pet', Action: 'SetPetActive', data: { petId, active } });
    } catch (e: any) { return { error: { message: e?.message || 'SetPetActive failed' } }; }
  }

  async setPetPrice(petId: number, newPrice: number): Promise<ContractResponse<{ changes: number }>> {
    try { return await this.contract.submitInputToContract({ service: 'Pet', Action: 'SetPetPrice', data: { petId, newPrice } });
    } catch (e: any) { return { error: { message: e?.message || 'SetPetPrice failed' } }; }
  }

  async adjustPetQuantity(petId: number, delta: number): Promise<ContractResponse<{ changes: number }>> {
    try { return await this.contract.submitInputToContract({ service: 'Pet', Action: 'AdjustPetQuantity', data: { petId, delta } });
    } catch (e: any) { return { error: { message: e?.message || 'AdjustPetQuantity failed' } }; }
  }

  async seedPets(): Promise<ContractResponse<boolean>> {
    try { return await this.contract.submitInputToContract({ service: 'Pet', Action: 'SeedPets', data: {} });
    } catch (e: any) { return { error: { message: e?.message || 'SeedPets failed' } }; }
  }

  // --------------- ORDER ---------------
  async createOrder(items: { petId: number; quantity: number }[]): Promise<ContractResponse<{ orderId: number }>> {
    try { return await this.contract.submitInputToContract({ service: 'Order', Action: 'CreateOrder', data: { items } });
    } catch (e: any) { return { error: { message: e?.message || 'CreateOrder failed' } }; }
  }

  async payForOrder(orderId: number): Promise<ContractResponse<boolean>> {
    try { return await this.contract.submitInputToContract({ service: 'Order', Action: 'PayForOrder', data: { orderId } });
    } catch (e: any) { return { error: { message: e?.message || 'PayForOrder failed' } }; }
  }

  async fulfillOrder(orderId: number): Promise<ContractResponse<boolean>> {
    try { return await this.contract.submitInputToContract({ service: 'Order', Action: 'FulfillOrder', data: { orderId } });
    } catch (e: any) { return { error: { message: e?.message || 'FulfillOrder failed' } }; }
  }

  async cancelOrder(orderId: number): Promise<ContractResponse<boolean>> {
    try { return await this.contract.submitInputToContract({ service: 'Order', Action: 'CancelOrder', data: { orderId } });
    } catch (e: any) { return { error: { message: e?.message || 'CancelOrder failed' } }; }
  }

  async releaseUnpaidReservations(orderIds: number[]): Promise<ContractResponse<boolean>> {
    try { return await this.contract.submitInputToContract({ service: 'Order', Action: 'ReleaseUnpaidReservations', data: { orderIds } });
    } catch (e: any) { return { error: { message: e?.message || 'ReleaseUnpaidReservations failed' } }; }
  }

  async getOrderById(orderId: number): Promise<ContractResponse<OrderWithItems>> {
    try { return await this.contract.submitContractReadRequest({ service: 'Order', Action: 'GetOrderById', data: { orderId } });
    } catch (e: any) { return { error: { message: e?.message || 'GetOrderById failed' } }; }
  }

  async getOrdersByBuyer(buyer?: string, pagination?: Pagination): Promise<ContractResponse<OrderRow[]>> {
    try { return await this.contract.submitContractReadRequest({ service: 'Order', Action: 'GetOrdersByBuyer', data: { buyer, pagination: pagination || {} } });
    } catch (e: any) { return { error: { message: e?.message || 'GetOrdersByBuyer failed' } }; }
  }

  // --------------- LEDGER ---------------
  async deposit(amount: number, owner?: string): Promise<ContractResponse<LedgerBalanceResponse>> {
    try { return await this.contract.submitInputToContract({ service: 'Ledger', Action: 'Deposit', data: { amount, owner } });
    } catch (e: any) { return { error: { message: e?.message || 'Deposit failed' } }; }
  }

  async withdraw(amount: number, owner?: string): Promise<ContractResponse<LedgerBalanceResponse>> {
    try { return await this.contract.submitInputToContract({ service: 'Ledger', Action: 'Withdraw', data: { amount, owner } });
    } catch (e: any) { return { error: { message: e?.message || 'Withdraw failed' } }; }
  }

  async getBalance(owner?: string): Promise<ContractResponse<LedgerBalanceResponse>> {
    try { return await this.contract.submitContractReadRequest({ service: 'Ledger', Action: 'GetBalance', data: { owner } });
    } catch (e: any) { return { error: { message: e?.message || 'GetBalance failed' } }; }
  }
}
