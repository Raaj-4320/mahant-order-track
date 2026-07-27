from __future__ import annotations

import csv
import json
from collections import defaultdict
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Any


BASE_DIR = Path(__file__).resolve().parent
REFERENCE_DIR = BASE_DIR.parent / "client-data"

SOURCE_FILE_MAP = {
    "orders.csv": "transformed_orders.csv",
    "products.csv": "transformed_products.csv",
    "payment_agents.csv": "transformed_payment_agents.csv",
    "customers.csv": "transformed_customers.csv",
}


def read_reference_csv(name: str) -> list[dict[str, str]]:
    path = REFERENCE_DIR / SOURCE_FILE_MAP[name]
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def write_csv(name: str, rows: list[dict[str, Any]], fieldnames: list[str]) -> None:
    path = BASE_DIR / name
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow({key: stringify(row.get(key, "")) for key in fieldnames})


def stringify(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, str):
        return value
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False)
    return str(value)


def parse_json(value: str) -> Any:
    value = (value or "").strip()
    if not value:
        return []
    try:
        return json.loads(value)
    except json.JSONDecodeError:
        return []


def split_multi(value: str) -> list[str]:
    value = (value or "").strip()
    if not value:
        return []
    return [part.strip() for part in value.split("|") if part.strip()]


def normalize_text(value: Any) -> str:
    return str(value or "").strip()


def money_string(value: Any) -> str:
    if value is None or value == "":
        return ""
    if isinstance(value, str):
        stripped = value.strip()
        if not stripped:
            return ""
        try:
            return format(Decimal(stripped), "f")
        except InvalidOperation:
            return stripped
    try:
        return format(Decimal(str(value)), "f")
    except InvalidOperation:
        return str(value)


def int_string(value: Any) -> str:
    if value is None or value == "":
        return ""
    try:
        decimal_value = Decimal(str(value))
        return format(decimal_value, "f")
    except InvalidOperation:
        return str(value)


def unique_dicts(items: list[dict[str, Any]], identity_keys: tuple[str, ...]) -> list[dict[str, Any]]:
    seen: set[tuple[str, ...]] = set()
    output: list[dict[str, Any]] = []
    for item in items:
        key = tuple(normalize_text(item.get(field, "")) for field in identity_keys)
        if key in seen:
            continue
        seen.add(key)
        output.append(item)
    return output


def build_product_ref(product_id: str, product_key: str) -> str:
    product_id = normalize_text(product_id)
    product_key = normalize_text(product_key)
    return product_id or product_key


def agent_identity(record: dict[str, Any]) -> str:
    return (
        normalize_text(record.get("paymentAgentId"))
        or normalize_text((record.get("paymentAgentSnapshot") or {}).get("id"))
        or normalize_text(record.get("paymentAgentName"))
        or normalize_text(record.get("paymentBy"))
    )


@dataclass
class Issue:
    source_file: str
    record_type: str
    record_id: str
    related_id: str
    issue_type: str
    field_name: str
    current_value: str
    notes: str


issues: list[Issue] = []


def add_issue(**kwargs: str) -> None:
    issues.append(Issue(**kwargs))


orders_source = read_reference_csv("orders.csv")
products_source = read_reference_csv("products.csv")
payment_agents_source = read_reference_csv("payment_agents.csv")
customers_source = read_reference_csv("customers.csv")

original_fields = {
    "orders.csv": list(orders_source[0].keys()) if orders_source else [],
    "products.csv": list(products_source[0].keys()) if products_source else [],
    "payment_agents.csv": list(payment_agents_source[0].keys()) if payment_agents_source else [],
    "customers.csv": list(customers_source[0].keys()) if customers_source else [],
}


# Products: collapse order-line copies into reusable product records.
product_records: dict[str, dict[str, str]] = {}
ambiguous_product_refs: set[str] = set()
line_id_to_product_ref: dict[str, str] = {}

for row in products_source:
    product_ref = build_product_ref(row.get("product_id", ""), row.get("product_key", ""))
    line_id = normalize_text(row.get("line_id", ""))
    core_record = {
        "product_ref": product_ref,
        "product_id": normalize_text(row.get("product_id", "")),
        "product_key": normalize_text(row.get("product_key", "")),
        "marka": normalize_text(row.get("marka", "")),
        "detail1": normalize_text(row.get("detail1", "")),
        "detail2": normalize_text(row.get("detail2", "")),
        "detail3": normalize_text(row.get("detail3", "")),
        "product_photo_url": normalize_text(row.get("product_photo_url", "")),
        "dimension_photo_url": normalize_text(row.get("dimension_photo_url", "")),
    }

    if not product_ref:
        add_issue(
            source_file="products.csv",
            record_type="product",
            record_id=line_id,
            related_id=normalize_text(row.get("order_id", "")),
            issue_type="unclear_product_match",
            field_name="product_id/product_key",
            current_value="",
            notes="Product line has neither product_id nor product_key, so it cannot be promoted into a reusable product record.",
        )
        continue

    if product_ref in product_records:
        existing = product_records[product_ref]
        conflicts = []
        for field in ("marka", "detail1", "detail2", "detail3", "product_photo_url", "dimension_photo_url"):
            current = core_record[field]
            previous = existing[field]
            if previous and current and previous != current:
                conflicts.append(field)
            if not previous and current:
                existing[field] = current
        if conflicts:
            ambiguous_product_refs.add(product_ref)
            add_issue(
                source_file="products.csv",
                record_type="product",
                record_id=product_ref,
                related_id=line_id,
                issue_type="unclear_product_match",
                field_name=", ".join(conflicts),
                current_value=json.dumps(core_record, ensure_ascii=False),
                notes="Same reusable product reference appears with conflicting descriptive fields.",
            )
    else:
        product_records[product_ref] = core_record

    if line_id:
        line_id_to_product_ref[line_id] = product_ref

for ambiguous_ref in list(ambiguous_product_refs):
    if ambiguous_ref in product_records:
        del product_records[ambiguous_ref]

final_products = sorted(product_records.values(), key=lambda item: (item["marka"], item["product_ref"]))


# Customers: keep only customer details.
customer_records: dict[str, dict[str, str]] = {}

for row in customers_source:
    customer_id = normalize_text(row.get("customer_id", ""))
    customer_key = normalize_text(row.get("customer_key", ""))
    identity = customer_id or customer_key
    if not identity:
        add_issue(
            source_file="customers.csv",
            record_type="customer",
            record_id="",
            related_id="",
            issue_type="other_unresolved",
            field_name="customer_id/customer_key",
            current_value="",
            notes="Customer record has no usable identity field.",
        )
        continue

    wechat_values = split_multi(row.get("wechat_ids", ""))
    if identity in customer_records:
        existing = customer_records[identity]
        if not existing["customer_id"] and customer_id:
            existing["customer_id"] = customer_id
        if not existing["customer_key"] and customer_key:
            existing["customer_key"] = customer_key
        if not existing["customer_name"] and normalize_text(row.get("customer_name", "")):
            existing["customer_name"] = normalize_text(row.get("customer_name", ""))

        merged_wechat = []
        for item in split_multi(existing["wechat_ids"]) + wechat_values:
            if item not in merged_wechat:
                merged_wechat.append(item)
        existing["wechat_ids"] = " | ".join(merged_wechat)
    else:
        customer_records[identity] = {
            "customer_id": customer_id,
            "customer_key": customer_key,
            "customer_name": normalize_text(row.get("customer_name", "")),
            "wechat_ids": " | ".join(dict.fromkeys(wechat_values)),
        }

final_customers = sorted(customer_records.values(), key=lambda item: (item["customer_name"], item["customer_key"], item["customer_id"]))

customer_id_set = {row["customer_id"] for row in final_customers if row["customer_id"]}
agent_id_set = {normalize_text(row.get("agent_id", "")) for row in payment_agents_source if normalize_text(row.get("agent_id", ""))}


# Payment agents: keep details and real payments only.
final_payment_agents: list[dict[str, Any]] = []

for row in payment_agents_source:
    ledger_rows = parse_json(row.get("confirmed_ledger_rows_json", ""))
    payments_made = []
    for ledger_row in ledger_rows:
        event_source = normalize_text(ledger_row.get("event_source", ""))
        event_type = normalize_text(ledger_row.get("event_type", ""))
        if event_source == "Payment Agent" or event_type in {"Opening Balance", "Manual Payment", "Payment History Import"}:
            payments_made.append(
                {
                    "event_date": normalize_text(ledger_row.get("event_date", "")),
                    "event_source": event_source,
                    "event_type": event_type,
                    "amount": money_string(ledger_row.get("amount", "")),
                    "note": normalize_text(ledger_row.get("note", "")),
                    "running_balance_after_entry": money_string(ledger_row.get("running_balance", "")),
                    "order_id": normalize_text(ledger_row.get("order_id", "")),
                    "order_number": normalize_text(ledger_row.get("order_number", "")),
                }
            )

    payments_made.sort(key=lambda item: (item["event_date"], item["event_type"], item["amount"]))

    final_payment_agents.append(
        {
            "agent_id": normalize_text(row.get("agent_id", "")),
            "agent_code": normalize_text(row.get("agent_code", "")),
            "agent_name": normalize_text(row.get("agent_name", "")),
            "status": normalize_text(row.get("status", "")),
            "wechat_id": normalize_text(row.get("wechat_id", "")),
            "phone": normalize_text(row.get("phone", "")),
            "city": normalize_text(row.get("city", "")),
            "country": normalize_text(row.get("country", "")),
            "notes": normalize_text(row.get("notes", "")),
            "initials": normalize_text(row.get("initials", "")),
            "created_at": normalize_text(row.get("created_at", "")),
            "updated_at": normalize_text(row.get("updated_at", "")),
            "payments_json": payments_made,
        }
    )

    if money_string(row.get("raw_credit_balance", "")) != money_string(row.get("confirmed_running_balance_last", "")):
        add_issue(
            source_file="payment_agents.csv",
            record_type="payment_agent",
            record_id=normalize_text(row.get("agent_id", "")),
            related_id="",
            issue_type="balance_difference",
            field_name="raw_credit_balance vs confirmed_running_balance_last",
            current_value=f"{money_string(row.get('raw_credit_balance', ''))} vs {money_string(row.get('confirmed_running_balance_last', ''))}",
            notes="Raw payment-agent balance does not match the confirmed ledger running balance.",
        )

    if money_string(row.get("raw_total_used_amount", "")) != money_string(row.get("confirmed_credit_used_total", "")):
        add_issue(
            source_file="payment_agents.csv",
            record_type="payment_agent",
            record_id=normalize_text(row.get("agent_id", "")),
            related_id="",
            issue_type="balance_difference",
            field_name="raw_total_used_amount vs confirmed_credit_used_total",
            current_value=f"{money_string(row.get('raw_total_used_amount', ''))} vs {money_string(row.get('confirmed_credit_used_total', ''))}",
            notes="Raw used amount does not match the confirmed ledger credit-used total.",
        )

    raw_orders_paid = normalize_text(row.get("raw_total_orders_paid", ""))
    confirmed_linked = normalize_text(row.get("confirmed_linked_order_count", ""))
    if raw_orders_paid and confirmed_linked and raw_orders_paid != confirmed_linked:
        add_issue(
            source_file="payment_agents.csv",
            record_type="payment_agent",
            record_id=normalize_text(row.get("agent_id", "")),
            related_id="",
            issue_type="balance_difference",
            field_name="raw_total_orders_paid vs confirmed_linked_order_count",
            current_value=f"{raw_orders_paid} vs {confirmed_linked}",
            notes="Raw order count does not match the confirmed ledger linked-order count.",
        )

final_payment_agents.sort(key=lambda item: (item["agent_name"], item["agent_id"]))


# Orders: keep order fields, order product lines, customer refs, and one allocation structure.
final_orders: list[dict[str, Any]] = []

for row in orders_source:
    lines = parse_json(row.get("lines_json", ""))
    splits = parse_json(row.get("payment_agent_splits_json", ""))
    events = parse_json(row.get("payment_agent_events_json", ""))

    order_products = []
    customer_refs = []
    customer_seen: set[tuple[str, str]] = set()
    product_refs: list[str] = []

    for line in lines:
        line_id = normalize_text(line.get("lineId", line.get("id", "")))
        product_ref = line_id_to_product_ref.get(line_id, "")
        if product_ref in ambiguous_product_refs:
            product_ref = ""
        if not product_ref:
            candidate_product_id = normalize_text(line.get("productId", ""))
            if candidate_product_id and candidate_product_id not in ambiguous_product_refs:
                product_ref = candidate_product_id
            else:
                add_issue(
                    source_file="orders.csv",
                    record_type="order",
                    record_id=normalize_text(row.get("order_id", "")),
                    related_id=line_id,
                    issue_type="unclear_product_match",
                    field_name="order_products_json.product_ref",
                    current_value=normalize_text(line.get("marka", "")),
                    notes="Order line could not be linked to a reusable product record.",
                )

        if product_ref and product_ref not in product_refs:
            product_refs.append(product_ref)

        line_customer_id = normalize_text(line.get("customerId", ""))
        line_customer_name = normalize_text(line.get("customerName", ""))
        customer_key = (line_customer_id, line_customer_name)
        if customer_key not in customer_seen and (line_customer_id or line_customer_name):
            customer_refs.append({"customer_id": line_customer_id, "customer_name": line_customer_name})
            customer_seen.add(customer_key)

        order_products.append(
            {
                "line_number": int_string(line.get("lineNumber", "")),
                "line_id": line_id,
                "product_ref": product_ref,
                "customer_id": line_customer_id,
                "customer_name": line_customer_name,
                "marka": normalize_text(line.get("marka", "")),
                "detail1": normalize_text(line.get("detail1", "")),
                "detail2": normalize_text(line.get("detail2", "")),
                "detail3": normalize_text(line.get("detail3", "")),
                "ctns": money_string(line.get("totalCtns", "")),
                "pcs_per_ctn": money_string(line.get("pcsPerCtn", "")),
                "total_pcs": money_string(line.get("totalPcs", "")),
                "rate_per_pcs": money_string(line.get("rmbPerPcs", "")),
                "line_amount": money_string(line.get("totalAmount", "")),
                "product_loading_date": normalize_text(line.get("loadingDate", "")),
                "master_loading_date": normalize_text(row.get("master_loading_date", "")),
                "product_photo_url": normalize_text(line.get("productPhotoUrl", "")),
                "dimension_photo_url": normalize_text(line.get("photoUrl", "")),
            }
        )

    order_level_customer_ids = split_multi(row.get("customer_ids", ""))
    order_level_customer_names = split_multi(row.get("customer_names", ""))
    max_customer_refs = max(len(order_level_customer_ids), len(order_level_customer_names))
    for idx in range(max_customer_refs):
        customer_id = order_level_customer_ids[idx] if idx < len(order_level_customer_ids) else ""
        customer_name = order_level_customer_names[idx] if idx < len(order_level_customer_names) else ""
        customer_key = (customer_id, customer_name)
        if customer_key not in customer_seen and (customer_id or customer_name):
            customer_refs.append({"customer_id": customer_id, "customer_name": customer_name})
            customer_seen.add(customer_key)

    event_groups: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for event in events:
        group_key = agent_identity(event) or f"event::{len(event_groups)}"
        event_groups[group_key].append(
            {
                "event_id": normalize_text(event.get("id", "")),
                "payment_agent_id": normalize_text(event.get("paymentAgentId", "")),
                "payment_agent_name": normalize_text(event.get("paymentAgentName", "")) or normalize_text((event.get("paymentAgentSnapshot") or {}).get("name", "")),
                "payment_by": normalize_text(event.get("paymentBy", "")),
                "amount": money_string(event.get("amount", "")),
                "note": normalize_text(event.get("note", "")),
            }
        )

    allocations = []
    used_event_groups: set[str] = set()

    for split in splits:
        group_key = agent_identity(split)
        settlement = split.get("settlementSnapshot") or {}
        matched_events = event_groups.get(group_key, [])
        if matched_events:
            used_event_groups.add(group_key)

        allocations.append(
            {
                "allocation_id": normalize_text(split.get("id", "")),
                "source": "split",
                "payment_agent_id": normalize_text(split.get("paymentAgentId", "")),
                "payment_agent_name": normalize_text(split.get("paymentAgentName", "")) or normalize_text((split.get("paymentAgentSnapshot") or {}).get("name", "")),
                "payment_by": normalize_text(split.get("paymentBy", "")),
                "assigned_amount": money_string(split.get("assignedAmount", "")),
                "paid_now": money_string(split.get("paidNow", "")),
                "note": normalize_text(split.get("note", "")),
                "existing_credit": money_string(settlement.get("existingCredit", "")),
                "credit_used": money_string(settlement.get("creditUsed", "")),
                "new_credit_created": money_string(settlement.get("newCreditCreated", "")),
                "payable_after_credit": money_string(settlement.get("payableAfterCredit", "")),
                "remaining_payable": money_string(settlement.get("remainingPayable", "")),
                "resulting_credit_balance": money_string(settlement.get("resultingCreditBalance", "")),
                "settlement_status": normalize_text(settlement.get("settlementStatus", "")),
                "events": matched_events,
            }
        )

    for group_key, grouped_events in event_groups.items():
        if group_key in used_event_groups:
            continue
        representative = grouped_events[0] if grouped_events else {}
        allocations.append(
            {
                "allocation_id": normalize_text(representative.get("event_id", "")),
                "source": "payment_event_only",
                "payment_agent_id": normalize_text(representative.get("payment_agent_id", "")),
                "payment_agent_name": normalize_text(representative.get("payment_agent_name", "")),
                "payment_by": normalize_text(representative.get("payment_by", "")),
                "assigned_amount": "",
                "paid_now": "",
                "note": "",
                "existing_credit": "",
                "credit_used": "",
                "new_credit_created": "",
                "payable_after_credit": "",
                "remaining_payable": "",
                "resulting_credit_balance": "",
                "settlement_status": "",
                "events": grouped_events,
            }
        )

    if not allocations and (normalize_text(row.get("order_payment_agent_id", "")) or normalize_text(row.get("order_payment_agent_name", ""))):
        allocations.append(
            {
                "allocation_id": "",
                "source": "order_level_reference",
                "payment_agent_id": normalize_text(row.get("order_payment_agent_id", "")),
                "payment_agent_name": normalize_text(row.get("order_payment_agent_name", "")),
                "payment_by": "",
                "assigned_amount": "",
                "paid_now": "",
                "note": "",
                "existing_credit": "",
                "credit_used": "",
                "new_credit_created": "",
                "payable_after_credit": "",
                "remaining_payable": "",
                "resulting_credit_balance": "",
                "settlement_status": "",
                "events": [],
            }
        )

    for allocation in allocations:
        agent_id = normalize_text(allocation.get("payment_agent_id", ""))
        if agent_id and agent_id not in agent_id_set:
            add_issue(
                source_file="orders.csv",
                record_type="order",
                record_id=normalize_text(row.get("order_id", "")),
                related_id=agent_id,
                issue_type="missing_agent_link",
                field_name="payment_agent_allocations_json.payment_agent_id",
                current_value=agent_id,
                notes="Order allocation references a payment agent id not present in final payment_agents.csv.",
            )

    final_orders.append(
        {
            "order_id": normalize_text(row.get("order_id", "")),
            "order_number": normalize_text(row.get("order_number", "")),
            "order_date": normalize_text(row.get("order_date", "")),
            "created_at": normalize_text(row.get("created_at", "")),
            "updated_at": normalize_text(row.get("updated_at", "")),
            "saved_at": normalize_text(row.get("saved_at", "")),
            "status": normalize_text(row.get("status", "")),
            "payment_status": normalize_text(row.get("payment_status", "")),
            "wechat_id": normalize_text(row.get("wechat_id", "")),
            "order_prefix": normalize_text(row.get("order_prefix", "")),
            "order_sequence_number": normalize_text(row.get("order_sequence_number", "")),
            "master_loading_date": normalize_text(row.get("master_loading_date", "")),
            "shipping_price": money_string(row.get("shipping_price", "")),
            "subtotal": money_string(row.get("subtotal", "")),
            "grand_total": money_string(row.get("grand_total", "")),
            "paid_amount": money_string(row.get("paid_amount", "")),
            "due_amount": money_string(row.get("due_amount", "")),
            "line_count": int_string(row.get("line_count", "")),
            "total_ctns": money_string(row.get("total_ctns", "")),
            "total_pcs": money_string(row.get("total_pcs", "")),
            "source_path": normalize_text(row.get("source_path", "")),
            "customer_refs_json": unique_dicts(customer_refs, ("customer_id", "customer_name")),
            "product_refs_json": product_refs,
            "order_products_json": order_products,
            "payment_agent_allocations_json": allocations,
        }
    )

order_number_groups: dict[str, list[dict[str, Any]]] = defaultdict(list)
for row in final_orders:
    order_number_groups[row["order_number"]].append(row)

for order_number, grouped_rows in order_number_groups.items():
    if order_number and len(grouped_rows) > 1:
        for record in grouped_rows:
            add_issue(
                source_file="orders.csv",
                record_type="order",
                record_id=record["order_id"],
                related_id=order_number,
                issue_type="duplicate_order_number",
                field_name="order_number",
                current_value=order_number,
                notes="Multiple orders still share the same order number and require review.",
            )

final_orders.sort(key=lambda item: (item["order_date"], item["order_number"], item["order_id"]))


final_field_map = {
    "orders.csv": [
        "order_id",
        "order_number",
        "order_date",
        "created_at",
        "updated_at",
        "saved_at",
        "status",
        "payment_status",
        "wechat_id",
        "order_prefix",
        "order_sequence_number",
        "master_loading_date",
        "shipping_price",
        "subtotal",
        "grand_total",
        "paid_amount",
        "due_amount",
        "line_count",
        "total_ctns",
        "total_pcs",
        "source_path",
        "customer_refs_json",
        "product_refs_json",
        "order_products_json",
        "payment_agent_allocations_json",
    ],
    "products.csv": [
        "product_ref",
        "product_id",
        "product_key",
        "marka",
        "detail1",
        "detail2",
        "detail3",
        "product_photo_url",
        "dimension_photo_url",
    ],
    "payment_agents.csv": [
        "agent_id",
        "agent_code",
        "agent_name",
        "status",
        "wechat_id",
        "phone",
        "city",
        "country",
        "notes",
        "initials",
        "created_at",
        "updated_at",
        "payments_json",
    ],
    "customers.csv": [
        "customer_id",
        "customer_key",
        "customer_name",
        "wechat_ids",
    ],
}

write_csv("orders.csv", final_orders, final_field_map["orders.csv"])
write_csv("products.csv", final_products, final_field_map["products.csv"])
write_csv("payment_agents.csv", final_payment_agents, final_field_map["payment_agents.csv"])
write_csv("customers.csv", final_customers, final_field_map["customers.csv"])


unresolved_rows = [
    {
        "source_file": issue.source_file,
        "record_type": issue.record_type,
        "record_id": issue.record_id,
        "related_id": issue.related_id,
        "issue_type": issue.issue_type,
        "field_name": issue.field_name,
        "current_value": issue.current_value,
        "notes": issue.notes,
    }
    for issue in sorted(
        issues,
        key=lambda item: (
            item.source_file,
            item.issue_type,
            item.record_type,
            item.record_id,
            item.related_id,
            item.field_name,
        ),
    )
]

write_csv(
    "unresolved_records.csv",
    unresolved_rows,
    [
        "source_file",
        "record_type",
        "record_id",
        "related_id",
        "issue_type",
        "field_name",
        "current_value",
        "notes",
    ],
)


rename_map = {
    "orders.csv": {
        "lines_json": "order_products_json",
        "customer_ids + customer_names": "customer_refs_json",
        "payment_agent_splits_json + payment_agent_events_json": "payment_agent_allocations_json",
        "product_ids": "product_refs_json",
    },
    "products.csv": {
        "product_id/product_key": "product_ref",
    },
    "payment_agents.csv": {
        "confirmed_ledger_rows_json": "payments_json",
    },
}

move_map = {
    "products.csv -> orders.csv": [
        "ctns",
        "pcs_per_ctn",
        "total_pcs",
        "rate_per_pcs",
        "line_amount",
        "customer_id",
        "customer_name",
        "product_loading_date",
        "master_loading_date",
        "line_id",
        "line_number",
    ],
}

removed_fields = {
    file_name: [field for field in original_fields[file_name] if field not in final_field_map[file_name]]
    for file_name in final_field_map
}

row_counts = {
    "orders.csv": len(final_orders),
    "products.csv": len(final_products),
    "payment_agents.csv": len(final_payment_agents),
    "customers.csv": len(final_customers),
    "unresolved_records.csv": len(unresolved_rows),
}

issue_summary = defaultdict(int)
for issue in unresolved_rows:
    issue_summary[issue["issue_type"]] += 1

report_lines = [
    "# Changes Report",
    "",
    "## Files Created / Updated",
    "- `new_data/orders.csv`",
    "- `new_data/products.csv`",
    "- `new_data/payment_agents.csv`",
    "- `new_data/customers.csv`",
    "- `new_data/unresolved_records.csv`",
    "- `new_data/changes_report.md`",
    "",
    "## Fields Removed",
]

for file_name in ("orders.csv", "products.csv", "payment_agents.csv", "customers.csv"):
    report_lines.append(f"### {file_name}")
    if removed_fields[file_name]:
        for field in removed_fields[file_name]:
            report_lines.append(f"- `{field}`")
    else:
        report_lines.append("- None")
    report_lines.append("")

report_lines.append("## Fields Renamed")
for file_name, mappings in rename_map.items():
    report_lines.append(f"### {file_name}")
    for old_name, new_name in mappings.items():
        report_lines.append(f"- `{old_name}` -> `{new_name}`")
    report_lines.append("")

report_lines.append("## Fields Moved")
for destination, fields in move_map.items():
    report_lines.append(f"### {destination}")
    for field in fields:
        report_lines.append(f"- `{field}`")
    report_lines.append("")

report_lines.append("## Unresolved Issues")
for issue_type in sorted(issue_summary):
    report_lines.append(f"- `{issue_type}`: {issue_summary[issue_type]}")
if not issue_summary:
    report_lines.append("- None")
report_lines.append("")

report_lines.append("## Row Counts")
for file_name in ("orders.csv", "products.csv", "payment_agents.csv", "customers.csv", "unresolved_records.csv"):
    report_lines.append(f"- `{file_name}`: {row_counts[file_name]}")
report_lines.append("")

report_lines.append("## Notes")
report_lines.append("- Original source files outside `new_data` were not changed.")
report_lines.append("- Money values were preserved as decimal strings in the final CSVs.")
report_lines.append("- Balance differences, unclear product matches, duplicate order numbers, and missing agent links remain unresolved for review.")

(BASE_DIR / "changes_report.md").write_text("\n".join(report_lines), encoding="utf-8")

print("Updated final structure in new_data/")
