/*
  Basic flow tests (intended for mock mode). Invoke these functions in dev console if needed.
*/
import ApiService from '@/services/api-service';

export async function testListing() {
  const api = ApiService.getInstance();
  const res = await api.listPets({ activeOnly: true }, { offset: 0, limit: 5 });
  console.log('ListPets:', res);
}

export async function testPurchase() {
  const api = ApiService.getInstance();
  const created = await api.createOrder([{ petId: 1, quantity: 1 }]);
  console.log('CreateOrder:', created);
  const orderId = (created as any)?.success?.orderId;
  if (orderId) {
    const pay = await api.payForOrder(orderId);
    console.log('PayForOrder:', pay);
    const chk = await api.getOrderById(orderId);
    console.log('GetOrderById:', chk);
  }
}

export async function testAdmin() {
  const api = ApiService.getInstance();
  const add = await api.addPet({ name: 'Test', species: 'Cat', price: 1000, quantityAvailable: 2 });
  console.log('AddPet:', add);
}
