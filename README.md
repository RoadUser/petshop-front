# Pet Shop Frontend (Evernode / HotPocket)\
\
A modern React + Tailwind CSS frontend for the Pet Shop HotPocket smart contract.\
\
## Features\
- Explore pets with filters (species, breed, price range, active only) and pagination\
- Pet details with gallery, quantity selector, add to order\
- Checkout flow: review items, create order, pay for order\
- My Orders: list and order details with statuses; pay when pending\
- Admin Dashboard (config-gated): CRUD pets, manage orders (fulfill, cancel, release reservations)\
- Ledger: deposit and withdraw with balance display\
- Mock mode for development without HotPocket servers\
\
## Setup\
\
1. Install dependencies:\
\
```bash\
npm install\
```\
\
2. Configure environment:\
\
Copy `.env.example` to `.env` and adjust as needed:\
\
```bash\
VITE_MOCK_MODE=true\
VITE_CONTRACT_URLS=wss://localhost:8081\
VITE_ADMIN_MODE=false\
VITE_APP_NAME=Pet Shop\
```\
\
- Set `VITE_MOCK_MODE=false` and provide real `VITE_CONTRACT_URLS` when servers are available.\
- Set `VITE_ADMIN_MODE=true` to reveal Admin Dashboard (contract still enforces admin via pubKey).\
\
3. Run in dev:\
\
```bash\
npm run dev\
```\
\
4. Build for production:\
\
```bash\
npm run build\
```\
\
## HotPocket Integration\
- Client loaded via CDN in `index.html` and accessed as `window.HotPocket`\
- ContractService uses BSON protocol and supports mock mode\
- For WRITE calls, the client submits an input and then issues a read request with the same payload to retrieve the response, matching the contract's testing pattern\
\
## UI → Contract Method Mapping\
\
- Explore Pets\
  - Action: `Pet.ListPets`\
  - Request:\
    ```json\
    { "service": "Pet", "Action": "ListPets", "data": { "filter": {"species":"Dog","activeOnly":true}, "pagination": {"offset":0, "limit":12} } }\
    ```\
  - Response: `{ "success": Pet[] }`\
\
- Pet Detail\
  - Action: `Pet.GetPetById`\
  - Request: `{ "service":"Pet", "Action":"GetPetById", "data": { "petId": 1 } }`\
  - Response: `{ "success": Pet }`\
\
- Checkout (Create + Pay)\
  - CreateOrder:\
    - Request: `{ "service":"Order", "Action":"CreateOrder", "data": { "items": [{"petId":1,"quantity":1}] } }`\
    - Response: `{ "success": { "orderId": number } }`\
  - PayForOrder:\
    - Request: `{ "service":"Order", "Action":"PayForOrder", "data": { "orderId": 10 } }`\
    - Response: `{ "success": true }`\
\
- My Orders\
  - List: `Order.GetOrdersByBuyer`\
  - Detail: `Order.GetOrderById`\
\
- Admin: Pets\
  - Add: `Pet.AddPet` (admin)\
  - Update: `Pet.UpdatePet` (admin)\
  - Activate/Deactivate: `Pet.SetPetActive` (admin)\
  - Set Price: `Pet.SetPetPrice` (admin)\
  - Adjust Quantity: `Pet.AdjustPetQuantity` (admin)\
\
- Admin: Orders\
  - Fulfill: `Order.FulfillOrder` (admin)\
  - Cancel: `Order.CancelOrder` (admin)\
  - Release Unpaid Reservations: `Order.ReleaseUnpaidReservations` (admin)\
\
- Ledger\
  - Deposit: `Ledger.Deposit`\
  - Withdraw: `Ledger.Withdraw`\
  - Balance: `Ledger.GetBalance`\
\
## Types (mirroring backend DB columns)\
See `src/types.ts`. Field names match DB column casing exactly (e.g., `Id`, `Name`, `Price`, `QuantityAvailable`).\
\
## Tests (Basic, Mock Mode)\
See `src/tests/basic-flows.ts` for basic flows in mock mode: listing, purchasing, and admin updates.\
\
## Notes\
- Admin UI visibility is gated by `VITE_ADMIN_MODE`, but contract still enforces admin via `ADMIN_PUBKEY`.\
- Errors from the backend are surfaced via toast notifications.\
