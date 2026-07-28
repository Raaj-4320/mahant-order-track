type PrototypeValue = string | number | null;
export type PrototypeLoadingAllocation = {
  loading_id?: PrototypeValue;
  ctns?: PrototypeValue;
  loading_date?: PrototypeValue;
  note?: PrototypeValue;
};

export type PrototypeOrderProduct = {
  line_number?: PrototypeValue;
  line_id?: PrototypeValue;
  product_ref?: PrototypeValue;
  customer_id?: PrototypeValue;
  customer_name?: PrototypeValue;
  marka?: PrototypeValue;
  detail1?: PrototypeValue;
  detail2?: PrototypeValue;
  detail3?: PrototypeValue;
  ctns?: PrototypeValue;
  pcs_per_ctn?: PrototypeValue;
  total_pcs?: PrototypeValue;
  rate_per_pcs?: PrototypeValue;
  line_amount?: PrototypeValue;
  product_loading_date?: PrototypeValue;
  master_loading_date?: PrototypeValue;
  loading_allocations?: PrototypeLoadingAllocation[] | null;
  product_photo_url?: PrototypeValue;
  dimension_photo_url?: PrototypeValue;
};

export type PrototypeOrderAllocationEvent = {
  event_id?: PrototypeValue;
  payment_agent_id?: PrototypeValue;
  payment_agent_name?: PrototypeValue;
  payment_by?: PrototypeValue;
  amount?: PrototypeValue;
  note?: string;
};

export type PrototypeOrderAllocation = {
  allocation_id?: string;
  source?: string;
  payment_agent_id?: PrototypeValue;
  payment_agent_name?: PrototypeValue;
  payment_by?: PrototypeValue;
  assigned_amount?: PrototypeValue;
  paid_now?: PrototypeValue;
  note?: string;
  existing_credit?: PrototypeValue;
  credit_used?: PrototypeValue;
  new_credit_created?: PrototypeValue;
  payable_after_credit?: PrototypeValue;
  remaining_payable?: PrototypeValue;
  resulting_credit_balance?: PrototypeValue;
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
  notes?: PrototypeValue;
  status: string;
  payment_status: string;
  wechat_id?: PrototypeValue;
  order_prefix?: string;
  order_sequence_number?: PrototypeValue;
  master_loading_date?: PrototypeValue;
  shipping_price?: PrototypeValue;
  discount?: PrototypeValue;
  subtotal?: PrototypeValue;
  grand_total?: PrototypeValue;
  paid_amount?: PrototypeValue;
  due_amount?: PrototypeValue;
  line_count?: PrototypeValue;
  total_ctns?: PrototypeValue;
  total_pcs?: PrototypeValue;
  source_path?: PrototypeValue;
  customer_refs_json?: Array<{ customer_id?: PrototypeValue; customer_name?: PrototypeValue }>;
  product_refs_json?: PrototypeValue[];
  order_products_json?: PrototypeOrderProduct[];
  payment_agent_allocations_json?: PrototypeOrderAllocation[];
};

export type PrototypePaymentAgentPayment = {
  payment_record_id?: string;
  agent_id?: string;
  payment_record_type?: string;
  event_date?: string;
  event_source?: string;
  event_type?: string;
  amount?: PrototypeValue;
  note?: string;
  running_balance_after_entry?: PrototypeValue;
  order_id?: PrototypeValue;
  order_number?: PrototypeValue;
};

export type PrototypePaymentAgent = {
  agent_id: string;
  agent_code?: PrototypeValue;
  agent_name: string;
  status?: string;
  wechat_id?: PrototypeValue;
  phone?: PrototypeValue;
  city?: PrototypeValue;
  country?: PrototypeValue;
  notes?: PrototypeValue;
  initials?: PrototypeValue;
  created_at?: string;
  updated_at?: string;
  payments_json?: PrototypePaymentAgentPayment[];
};

export type PrototypeCustomer = {
  customer_id: string;
  customer_key: string;
  customer_name: string;
  wechat_ids?: string[] | string | null;
};

export type PrototypeProduct = {
  product_ref: string;
  product_id?: PrototypeValue;
  product_key?: PrototypeValue;
  marka?: PrototypeValue;
  detail1?: PrototypeValue;
  detail2?: PrototypeValue;
  detail3?: PrototypeValue;
  product_photo_url?: PrototypeValue;
  dimension_photo_url?: PrototypeValue;
};

export const attachPaymentAgentPayments = (
  agents: PrototypePaymentAgent[],
  payments: PrototypePaymentAgentPayment[] = [],
) =>
  agents.map((agent) => ({
    ...agent,
    payments_json: payments.filter((payment) => payment.agent_id === agent.agent_id),
  }));
