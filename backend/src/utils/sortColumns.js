const PRODUCT_SORT = {
  id: 'id',
  name: 'name',
  category: 'category',
  price: 'price',
  quantity: 'quantity',
  destinationCountry: 'destination_country',
};

const SHIPMENT_SORT = {
  id: 'id',
  productId: 'product_id',
  clientId: 'client_id',
  shipmentDate: 'shipment_date',
  status: 'status',
};

export function resolveProductSort(sortParam) {
  const parts = String(sortParam || 'id,asc').split(',');
  const key = parts[0]?.trim() || 'id';
  const direction = parts[1]?.trim().toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  const column = PRODUCT_SORT[key] || 'id';
  return { column, direction };
}

export function resolveShipmentSort(sortParam) {
  const parts = String(sortParam || 'id,asc').split(',');
  const key = parts[0]?.trim() || 'id';
  const direction = parts[1]?.trim().toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  const column = SHIPMENT_SORT[key] || 'id';
  return { column, direction };
}
