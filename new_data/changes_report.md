# Changes Report

## Files Created / Updated
- `new_data/orders.csv`
- `new_data/products.csv`
- `new_data/payment_agents.csv`
- `new_data/customers.csv`
- `new_data/unresolved_records.csv`
- `new_data/changes_report.md`

## Fields Removed
### orders.csv
- `customer_ids`
- `customer_names`
- `product_ids`
- `product_markas`
- `order_payment_agent_id`
- `order_payment_agent_name`
- `confirmed_payment_agent_ids`
- `confirmed_payment_agent_names`
- `confirmed_ledger_row_count`
- `confirmed_positive_amount_total`
- `confirmed_negative_amount_total`
- `confirmed_net_amount_total`
- `confirmed_paid`
- `lines_json`
- `payment_agent_splits_json`
- `payment_agent_events_json`
- `confirmed_ledger_rows_json`
- `raw_order_json`

### products.csv
- `order_id`
- `order_number`
- `order_date`
- `order_status`
- `payment_status`
- `wechat_id`
- `line_number`
- `line_id`
- `customer_id`
- `customer_name`
- `ctns`
- `pcs_per_ctn`
- `total_pcs`
- `rate_per_pcs`
- `line_amount`
- `product_loading_date`
- `master_loading_date`
- `confirmed_payment_agent_ids`
- `confirmed_payment_agent_names`
- `confirmed_paid`
- `source_path`
- `raw_line_json`
- `confirmed_ledger_rows_json`

### payment_agents.csv
- `raw_opening_credit_balance`
- `raw_credit_balance`
- `raw_current_payable`
- `raw_current_due_payable`
- `raw_total_payable_amount`
- `raw_total_used_amount`
- `raw_total_order_amount`
- `raw_total_orders_paid`
- `raw_total_paid_amount`
- `confirmed_ledger_row_count`
- `confirmed_linked_order_count`
- `confirmed_linked_order_numbers`
- `confirmed_opening_balance_total`
- `confirmed_manual_payment_total`
- `confirmed_credit_used_total`
- `confirmed_credit_returned_total`
- `confirmed_order_payment_total`
- `confirmed_running_balance_last`
- `source_path`
- `confirmed_ledger_rows_json`
- `raw_payment_agent_json`

### customers.csv
- `order_count`
- `line_count`
- `total_ctns`
- `total_pcs`
- `total_line_amount`
- `loading_date_count`
- `confirmed_payment_agent_ids`
- `confirmed_payment_agent_names`
- `order_numbers`
- `orders_json`
- `product_lines_json`

## Fields Renamed
### orders.csv
- `lines_json` -> `order_products_json`
- `customer_ids + customer_names` -> `customer_refs_json`
- `payment_agent_splits_json + payment_agent_events_json` -> `payment_agent_allocations_json`
- `product_ids` -> `product_refs_json`

### products.csv
- `product_id/product_key` -> `product_ref`

### payment_agents.csv
- `confirmed_ledger_rows_json` -> `payments_json`

## Fields Moved
### products.csv -> orders.csv
- `ctns`
- `pcs_per_ctn`
- `total_pcs`
- `rate_per_pcs`
- `line_amount`
- `customer_id`
- `customer_name`
- `product_loading_date`
- `master_loading_date`
- `line_id`
- `line_number`

## Unresolved Issues
- `balance_difference`: 20
- `duplicate_order_number`: 2
- `missing_agent_link`: 2
- `unclear_product_match`: 3

## Row Counts
- `orders.csv`: 171
- `products.csv`: 252
- `payment_agents.csv`: 8
- `customers.csv`: 18
- `unresolved_records.csv`: 27

## Notes
- Original source files outside `new_data` were not changed.
- Money values were preserved as decimal strings in the final CSVs.
- Balance differences, unclear product matches, duplicate order numbers, and missing agent links remain unresolved for review.