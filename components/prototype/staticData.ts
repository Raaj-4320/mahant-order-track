import ordersRaw from "@/new_data/orders.json";
import productsRaw from "@/new_data/products.json";
import paymentAgentsRaw from "@/new_data/payment_agents.json";
import customersRaw from "@/new_data/customers.json";

export type PrototypeOrderProduct = {
  line_number?: string;
  line_id?: string;
  product_ref?: string;
  customer_id?: string;
  customer_name?: string;
  marka?: string;
  detail1?: string;
  detail2?: string;
  detail3?: string;
  ctns?: string;
  pcs_per_ctn?: string;
  total_pcs?: string;
  rate_per_pcs?: string;
  line_amount?: string;
  product_loading_date?: string;
  master_loading_date?: string;
  product_photo_url?: string;
  dimension_photo_url?: string;
};

export type PrototypeOrderAllocationEvent = {
  event_id?: string;
  payment_agent_id?: string;
  payment_agent_name?: string;
  payment_by?: string;
  amount?: string;
  note?: string;
};

export type PrototypeOrderAllocation = {
  allocation_id?: string;
  source?: string;
  payment_agent_id?: string;
  payment_agent_name?: string;
  payment_by?: string;
  assigned_amount?: string;
  paid_now?: string;
  note?: string;
  existing_credit?: string;
  credit_used?: string;
  new_credit_created?: string;
  payable_after_credit?: string;
  remaining_payable?: string;
  resulting_credit_balance?: string;
  settlement_status?: string;
  events?: PrototypeOrderAllocationEvent[];
};

export type PrototypeOrder = {
  order_id: string;
  order_number: string;
  order_date: string;
  created_at?: string;
  updated_at?: string;
  saved_at?: string;
  status: string;
  payment_status: string;
  wechat_id?: string;
  order_prefix?: string;
  order_sequence_number?: string;
  master_loading_date?: string;
  shipping_price?: string;
  subtotal?: string;
  grand_total?: string;
  paid_amount?: string;
  due_amount?: string;
  line_count?: string;
  total_ctns?: string;
  total_pcs?: string;
  source_path?: string;
  customer_refs_json?: Array<{ customer_id?: string; customer_name?: string }>;
  product_refs_json?: string[];
  order_products_json?: PrototypeOrderProduct[];
  payment_agent_allocations_json?: PrototypeOrderAllocation[];
};

export type PrototypePaymentAgentPayment = {
  event_date?: string;
  event_source?: string;
  event_type?: string;
  amount?: string;
  note?: string;
  running_balance_after_entry?: string;
  order_id?: string;
  order_number?: string;
};

export type PrototypePaymentAgent = {
  agent_id: string;
  agent_code?: string;
  agent_name: string;
  status?: string;
  wechat_id?: string;
  phone?: string;
  city?: string;
  country?: string;
  notes?: string;
  initials?: string;
  created_at?: string;
  updated_at?: string;
  payments_json?: PrototypePaymentAgentPayment[];
};

export type PrototypeCustomer = {
  customer_id: string;
  customer_key: string;
  customer_name: string;
  wechat_ids?: string;
};

export type PrototypeProduct = {
  product_ref: string;
  product_id?: string;
  product_key?: string;
  marka?: string;
  detail1?: string;
  detail2?: string;
  detail3?: string;
  product_photo_url?: string;
  dimension_photo_url?: string;
};

export const prototypeOrders = ordersRaw as PrototypeOrder[];
export const prototypeProducts = productsRaw as PrototypeProduct[];
export const prototypePaymentAgents = paymentAgentsRaw as PrototypePaymentAgent[];
export const prototypeCustomers = customersRaw as PrototypeCustomer[];
