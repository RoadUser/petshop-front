import * as bson from 'bson';

// HotPocket client is loaded from CDN and attached to window
const HotPocket: any = (window as any).HotPocket;

type HPClient = {
  connect: () => Promise<boolean>;
  submitContractInput: (payload: Uint8Array | string) => Promise<{ submissionStatus: Promise<{ status: string; reason?: string }> }>; // write
  submitContractReadRequest: (payload: Uint8Array | string) => Promise<Uint8Array | string>; // read
  on: (event: string, handler: (result: any) => void) => void;
};

type RequestMessage = { service: string; Action: string; data?: unknown };

type PromiseEntry = {
  resolve: (val: unknown) => void;
  reject: (err: unknown) => void;
};

export default class ContractService {
  private static instance: ContractService;
  private client: HPClient | null = null;
  private userKeyPair: any = null;
  private servers: string[] = [];
  private promiseMap = new Map<string, PromiseEntry>();
  private mockMode = false;

  private constructor() {}

  static getInstance(): ContractService {
    if (!ContractService.instance) ContractService.instance = new ContractService();
    return ContractService.instance;
  }

  private hasHotPocket(): boolean {
    return !!HotPocket && typeof HotPocket.createClient === 'function';
  }

  private getServersFromEnv(): string[] {
    const raw = import.meta.env.VITE_CONTRACT_URLS || '';
    return raw.split(',').map(s => s.trim()).filter(Boolean);
  }

  private getUniqueId(): string {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async init(): Promise<boolean> {
    this.mockMode = (import.meta.env.VITE_MOCK_MODE || 'true') === 'true';
    if (this.mockMode) {
      console.warn('\ud83d\udd28 Running in MOCK MODE - using simulated data');
      return true;
    }

    if (!this.hasHotPocket()) {
      throw new Error('HotPocket client not found. Ensure CDN script is loaded (index.html) or enable VITE_MOCK_MODE=true.');
    }

    this.servers = this.getServersFromEnv();
    if (!this.servers.length || this.servers.some(s => /example|your-server|placeholder/.test(s))) {
      throw new Error('Please configure valid HotPocket server URLs in .env file (VITE_CONTRACT_URLS) or enable VITE_MOCK_MODE=true.');
    }

    if (!this.userKeyPair) this.userKeyPair = await HotPocket.generateKeys();

    this.client = await HotPocket.createClient(this.servers, this.userKeyPair, { protocol: HotPocket.protocols?.bson || 'bson' });
    if (!this.client || typeof this.client.on !== 'function') {
      throw new Error('HotPocket client created but missing required methods. Check server availability or enable mock mode.');
    }

    // Events
    this.client.on(HotPocket.events.disconnect, () => {
      console.warn('HotPocket disconnected.');
    });
    this.client.on(HotPocket.events.connectionChange, (e: any) => {
      console.log('Connection changed:', e);
    });
    this.client.on(HotPocket.events.healthEvent, (e: any) => {
      console.log('Health event:', e);
    });
    this.client.on(HotPocket.events.contractOutput, (result: any) => {
      try {
        (result?.outputs || []).forEach((o: Uint8Array | string) => {
          let out: any = null;
          try { out = typeof o === 'string' ? JSON.parse(o) : bson.deserialize(o); } catch {
            try { out = JSON.parse(String(o)); } catch { out = null; }
          }
          if (!out) return;
          const pid = out.promiseId;
          if (pid && this.promiseMap.has(pid)) {
            const entry = this.promiseMap.get(pid)!;
            this.promiseMap.delete(pid);
            if (out.error) entry.reject(out.error); else entry.resolve(out.success ?? out);
          }
        });
      } catch (e) { console.error('contractOutput handler error:', e); }
    });

    const ok = await this.client.connect();
    if (!ok) throw new Error('Failed to connect to HotPocket servers. Verify URLs or enable mock mode.');
    return true;
  }

  getPublicKeyHex(): string | null {
    try {
      const pk: Uint8Array | undefined = this.userKeyPair?.publicKey;
      if (!pk) return null;
      return Array.from(new Uint8Array(pk)).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch { return null; }
  }

  // READ operations - fast query
  async submitContractReadRequest<T = unknown>(message: RequestMessage): Promise<T> {
    if (this.mockMode) return this.mockRead<T>(message);
    if (!this.client) throw new Error('Client not initialized. Call init() first.');

    const buf = bson.serialize(message);
    const ro = await this.client.submitContractReadRequest(buf);
    let parsed: any = null;
    try { parsed = typeof ro === 'string' ? JSON.parse(ro) : bson.deserialize(ro as Uint8Array); } catch { parsed = ro; }
    return parsed as T;
  }

  // WRITE operations - submit input and then read same request for response
  async submitInputToContract<T = unknown>(message: RequestMessage): Promise<T> {
    if (this.mockMode) return this.mockWrite<T>(message);
    if (!this.client) throw new Error('Client not initialized. Call init() first.');
    const buf = bson.serialize(message);
    const submission = await this.client.submitContractInput(buf);
    const status = await submission.submissionStatus;
    if (status?.status !== 'accepted') {
      throw new Error(`Ledger rejection: ${status?.reason || 'Unknown reason'}`);
    }
    // Immediately fetch the response via read request (pattern used in tests)
    return this.submitContractReadRequest<T>(message);
  }

  // ---------------- Mock Mode ----------------
  private async mockDelay(ms = 120) { return new Promise(res => setTimeout(res, ms)); }

  private async mockRead<T = unknown>(msg: RequestMessage): Promise<T> {
    await this.mockDelay();
    const { service, Action, data } = msg;

    // PET
    if (service === 'Pet' && Action === 'ListPets') {
      const now = new Date().toISOString();
      const list = [
        { Id: 1, Name: 'Bella', Species: 'Dog', Breed: 'Labrador', Sex: 'F', AgeMonths: 12, Description: 'Friendly', Price: 150000, QuantityAvailable: 3, ImageURI: '', IsActive: 1, CreatedAt: now, UpdatedAt: now },
        { Id: 2, Name: 'Milo', Species: 'Cat', Breed: 'Siamese', Sex: 'M', AgeMonths: 8, Description: 'Curious', Price: 90000, QuantityAvailable: 5, ImageURI: '', IsActive: 1, CreatedAt: now, UpdatedAt: now }
      ];
      return { success: list } as T;
    }
    if (service === 'Pet' && Action === 'GetPetById') {
      const id = (data as any)?.petId ?? 1;
      const now = new Date().toISOString();
      const pet = { Id: id, Name: 'Bella', Species: 'Dog', Breed: 'Labrador', Sex: 'F', AgeMonths: 12, Description: 'Friendly', Price: 150000, QuantityAvailable: 3, ImageURI: '', IsActive: 1, CreatedAt: now, UpdatedAt: now };
      return { success: pet } as T;
    }

    // ORDER
    if (service === 'Order' && Action === 'GetOrdersByBuyer') {
      const now = new Date().toISOString();
      const orders = [ { Id: 101, Buyer: 'mock-buyer', TotalPrice: 150000, Status: 'CREATED', ReservedUntil: now, CreatedAt: now, UpdatedAt: now } ];
      return { success: orders } as T;
    }
    if (service === 'Order' && Action === 'GetOrderById') {
      const oid = (data as any)?.orderId ?? 101;
      const now = new Date().toISOString();
      return { success: { order: { Id: oid, Buyer: 'mock-buyer', TotalPrice: 150000, Status: 'CREATED', ReservedUntil: now, CreatedAt: now, UpdatedAt: now }, items: [ { Id: 1, OrderId: oid, PetId: 1, Quantity: 1, UnitPrice: 150000 } ] } } as T;
    }

    // LEDGER
    if (service === 'Ledger' && Action === 'GetBalance') {
      return { success: { balance: 200000 } } as T;
    }

    return { success: null } as T;
  }

  private async mockWrite<T = unknown>(msg: RequestMessage): Promise<T> {
    await this.mockDelay();
    const { service, Action, data } = msg;

    // PET writes
    if (service === 'Pet' && Action === 'AddPet') return { success: { id: Math.floor(Math.random() * 1000) } } as T;
    if (service === 'Pet' && Action === 'UpdatePet') return { success: { changes: 1 } } as T;
    if (service === 'Pet' && Action === 'SetPetActive') return { success: { changes: 1 } } as T;
    if (service === 'Pet' && Action === 'SetPetPrice') return { success: { changes: 1 } } as T;
    if (service === 'Pet' && Action === 'AdjustPetQuantity') return { success: { changes: 1 } } as T;
    if (service === 'Pet' && Action === 'SeedPets') return { success: true } as T;

    // ORDER writes
    if (service === 'Order' && Action === 'CreateOrder') return { success: { orderId: Math.floor(Math.random() * 10000) } } as T;
    if (service === 'Order' && Action === 'PayForOrder') return { success: true } as T;
    if (service === 'Order' && Action === 'FulfillOrder') return { success: true } as T;
    if (service === 'Order' && Action === 'CancelOrder') return { success: true } as T;
    if (service === 'Order' && Action === 'ReleaseUnpaidReservations') return { success: true } as T;

    // LEDGER writes
    if (service === 'Ledger' && Action === 'Deposit') return { success: { balance: 200000 } } as T;
    if (service === 'Ledger' && Action === 'Withdraw') return { success: { balance: 180000 } } as T;

    return { success: null } as T;
  }
}
