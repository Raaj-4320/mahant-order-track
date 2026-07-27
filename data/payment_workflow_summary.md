# Payment Workflow Summary

Built only from the original legacy Firestore orders export.

## Unique Workflows

- `canonical_splits_events`: 84 orders
  First: `LLL-1` on `2026-06-17`
  Last: `SS-54` on `2026-07-17`
- `canonical_splits_events_with_order_snapshot`: 36 orders
  First: `VD-1` on `2026-06-11`
  Last: `SS-38` on `2026-07-03`
- `top_level_payment_fields_only`: 19 orders
  First: `SS-18` on `2026-06-17`
  Last: `LLL-5` on `2026-07-15`
- `split_settlement_without_events`: 15 orders
  First: `VD-19` on `2026-06-15`
  Last: `VD-63` on `2026-06-23`
- `legacy_top_level_assignment_with_order_snapshot`: 10 orders
  First: `VD-12` on `2026-06-12`
  Last: `VD-53` on `2026-06-22`
- `legacy_order_snapshot_only`: 3 orders
  First: `SS-4` on `2026-06-12`
  Last: `VD-15` on `2026-06-15`
- `events_only`: 3 orders
  First: `SS-22` on `2026-07-06`
  Last: `SS-51` on `2026-07-16`
- `no_payment_workflow_detected`: 2 orders
  First: `SS-46` on `2026-07-14`
  Last: `SS-50` on `2026-07-15`
- `split_only`: 1 orders
  First: `PNT-3016` on `2026-07-12`
  Last: `PNT-3016` on `2026-07-12`

## Mixed Workflow Orders

- `VD-1` on `2026-06-11` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-10` on `2026-06-12` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-11` on `2026-06-12` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-2` on `2026-06-12` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-3` on `2026-06-12` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-4` on `2026-06-12` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-6` on `2026-06-12` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-7` on `2026-06-12` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-8` on `2026-06-12` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-9` on `2026-06-12` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-14` on `2026-06-13` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-16` on `2026-06-15` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-17` on `2026-06-15` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-19` on `2026-06-15` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-20` on `2026-06-15` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-23` on `2026-06-17` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-24` on `2026-06-17` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-26` on `2026-06-17` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-29` on `2026-06-17` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-30` on `2026-06-17` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-31` on `2026-06-17` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `SS-19` on `2026-06-18` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-32` on `2026-06-18` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `RAJ TEST SERIES-201` on `2026-06-20` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `SS-31` on `2026-06-20` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-36` on `2026-06-20` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-37` on `2026-06-20` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-38` on `2026-06-20` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-40` on `2026-06-20` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-41` on `2026-06-20` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `SS-30` on `2026-06-21` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-44` on `2026-06-21` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-45` on `2026-06-21` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-46` on `2026-06-21` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-48` on `2026-06-21` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-51` on `2026-06-22` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-54` on `2026-06-22` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-55` on `2026-06-22` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `NVMC-1` on `2026-06-23` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-60` on `2026-06-23` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-61` on `2026-06-23` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-63` on `2026-06-23` -> `split_settlement_without_events` with signals: split_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-65` on `2026-06-23` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `NVMC-2` on `2026-06-24` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `NVMC-4` on `2026-06-24` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `NVMC-5` on `2026-06-24` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `NVMC-7` on `2026-06-25` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `NVMC-8` on `2026-06-26` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `TEST-1` on `2026-06-26` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `VD-70` on `2026-06-26` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle
- `SS-38` on `2026-07-03` -> `canonical_splits_events_with_order_snapshot` with signals: split_array, event_array, order_level_settlement_snapshot, top_level_payment_agent_fields, payment_agent_snapshot, split_level_settlement_snapshot, dependency_map, lifecycle

## Workflow Transitions By Date

- `2026-06-12`: `VD-1` (canonical_splits_events_with_order_snapshot) -> `SS-4` (legacy_order_snapshot_only)
- `2026-06-12`: `SS-4` (legacy_order_snapshot_only) -> `VD-10` (canonical_splits_events_with_order_snapshot)
- `2026-06-12`: `VD-11` (canonical_splits_events_with_order_snapshot) -> `VD-12` (legacy_top_level_assignment_with_order_snapshot)
- `2026-06-12`: `VD-12` (legacy_top_level_assignment_with_order_snapshot) -> `VD-13` (legacy_order_snapshot_only)
- `2026-06-12`: `VD-13` (legacy_order_snapshot_only) -> `VD-2` (canonical_splits_events_with_order_snapshot)
- `2026-06-15`: `VD-14` (canonical_splits_events_with_order_snapshot) -> `VD-15` (legacy_order_snapshot_only)
- `2026-06-15`: `VD-15` (legacy_order_snapshot_only) -> `VD-16` (canonical_splits_events_with_order_snapshot)
- `2026-06-15`: `VD-17` (canonical_splits_events_with_order_snapshot) -> `VD-18` (legacy_top_level_assignment_with_order_snapshot)
- `2026-06-15`: `VD-18` (legacy_top_level_assignment_with_order_snapshot) -> `VD-19` (split_settlement_without_events)
- `2026-06-15`: `VD-19` (split_settlement_without_events) -> `VD-20` (canonical_splits_events_with_order_snapshot)
- `2026-06-17`: `VD-20` (canonical_splits_events_with_order_snapshot) -> `LLL-1` (canonical_splits_events)
- `2026-06-17`: `LLL-1` (canonical_splits_events) -> `SS-18` (top_level_payment_fields_only)
- `2026-06-17`: `SS-18` (top_level_payment_fields_only) -> `VD-21` (legacy_top_level_assignment_with_order_snapshot)
- `2026-06-17`: `VD-22` (legacy_top_level_assignment_with_order_snapshot) -> `VD-23` (canonical_splits_events_with_order_snapshot)
- `2026-06-17`: `VD-23` (canonical_splits_events_with_order_snapshot) -> `VD-24` (split_settlement_without_events)
- `2026-06-17`: `VD-24` (split_settlement_without_events) -> `VD-25` (legacy_top_level_assignment_with_order_snapshot)
- `2026-06-17`: `VD-25` (legacy_top_level_assignment_with_order_snapshot) -> `VD-26` (canonical_splits_events_with_order_snapshot)
- `2026-06-17`: `VD-26` (canonical_splits_events_with_order_snapshot) -> `VD-27` (top_level_payment_fields_only)
- `2026-06-17`: `VD-27` (top_level_payment_fields_only) -> `VD-29` (canonical_splits_events_with_order_snapshot)
- `2026-06-17`: `VD-30` (canonical_splits_events_with_order_snapshot) -> `VD-31` (split_settlement_without_events)
- `2026-06-18`: `VD-31` (split_settlement_without_events) -> `SS-19` (canonical_splits_events_with_order_snapshot)
- `2026-06-20`: `VD-32` (canonical_splits_events_with_order_snapshot) -> `RAJ TEST SERIES-201` (split_settlement_without_events)
- `2026-06-20`: `RAJ TEST SERIES-201` (split_settlement_without_events) -> `SS-17` (canonical_splits_events)
- `2026-06-20`: `SS-17` (canonical_splits_events) -> `SS-31` (canonical_splits_events_with_order_snapshot)
- `2026-06-20`: `SS-31` (canonical_splits_events_with_order_snapshot) -> `VD-34` (legacy_top_level_assignment_with_order_snapshot)
- `2026-06-20`: `VD-34` (legacy_top_level_assignment_with_order_snapshot) -> `VD-36` (split_settlement_without_events)
- `2026-06-20`: `VD-36` (split_settlement_without_events) -> `VD-37` (canonical_splits_events_with_order_snapshot)
- `2026-06-20`: `VD-37` (canonical_splits_events_with_order_snapshot) -> `VD-38` (split_settlement_without_events)
- `2026-06-20`: `VD-38` (split_settlement_without_events) -> `VD-39` (legacy_top_level_assignment_with_order_snapshot)
- `2026-06-20`: `VD-39` (legacy_top_level_assignment_with_order_snapshot) -> `VD-40` (canonical_splits_events_with_order_snapshot)
- `2026-06-20`: `VD-40` (canonical_splits_events_with_order_snapshot) -> `VD-41` (split_settlement_without_events)
- `2026-06-20`: `VD-41` (split_settlement_without_events) -> `VD-42` (legacy_top_level_assignment_with_order_snapshot)
- `2026-06-21`: `VD-42` (legacy_top_level_assignment_with_order_snapshot) -> `SS-16` (top_level_payment_fields_only)
- `2026-06-21`: `SS-16` (top_level_payment_fields_only) -> `SS-30` (split_settlement_without_events)
- `2026-06-21`: `VD-48` (split_settlement_without_events) -> `VD-49` (legacy_top_level_assignment_with_order_snapshot)
- `2026-06-22`: `VD-49` (legacy_top_level_assignment_with_order_snapshot) -> `CVD-1` (top_level_payment_fields_only)
- `2026-06-22`: `SS-15` (top_level_payment_fields_only) -> `VD-51` (canonical_splits_events_with_order_snapshot)
- `2026-06-22`: `VD-51` (canonical_splits_events_with_order_snapshot) -> `VD-52` (canonical_splits_events)
- `2026-06-22`: `VD-52` (canonical_splits_events) -> `VD-53` (legacy_top_level_assignment_with_order_snapshot)
- `2026-06-22`: `VD-53` (legacy_top_level_assignment_with_order_snapshot) -> `VD-54` (split_settlement_without_events)
- `2026-06-22`: `VD-54` (split_settlement_without_events) -> `VD-55` (canonical_splits_events_with_order_snapshot)
- `2026-06-22`: `VD-55` (canonical_splits_events_with_order_snapshot) -> `VD-57` (canonical_splits_events)
- `2026-06-23`: `VD-57` (canonical_splits_events) -> `NVMC-1` (canonical_splits_events_with_order_snapshot)
- `2026-06-23`: `NVMC-1` (canonical_splits_events_with_order_snapshot) -> `SS-14` (top_level_payment_fields_only)
- `2026-06-23`: `SS-14` (top_level_payment_fields_only) -> `VD-59` (canonical_splits_events)
- `2026-06-23`: `VD-59` (canonical_splits_events) -> `VD-60` (split_settlement_without_events)
- `2026-06-23`: `VD-60` (split_settlement_without_events) -> `VD-61` (canonical_splits_events_with_order_snapshot)
- `2026-06-23`: `VD-61` (canonical_splits_events_with_order_snapshot) -> `VD-62` (top_level_payment_fields_only)
- `2026-06-23`: `VD-62` (top_level_payment_fields_only) -> `VD-63` (split_settlement_without_events)
- `2026-06-23`: `VD-63` (split_settlement_without_events) -> `VD-64` (canonical_splits_events)
- `2026-06-23`: `VD-64` (canonical_splits_events) -> `VD-65` (canonical_splits_events_with_order_snapshot)
- `2026-06-24`: `NVMC-5` (canonical_splits_events_with_order_snapshot) -> `NVMC-6` (canonical_splits_events)
- `2026-06-24`: `NVMC-6` (canonical_splits_events) -> `VD-67` (top_level_payment_fields_only)
- `2026-06-25`: `VD-67` (top_level_payment_fields_only) -> `NVMC-7` (canonical_splits_events_with_order_snapshot)
- `2026-06-25`: `NVMC-7` (canonical_splits_events_with_order_snapshot) -> `SS-28` (canonical_splits_events)
- `2026-06-26`: `SS-28` (canonical_splits_events) -> `NVMC-8` (canonical_splits_events_with_order_snapshot)
- `2026-06-26`: `TEST-1` (canonical_splits_events_with_order_snapshot) -> `VD-69` (canonical_splits_events)
- `2026-06-26`: `VD-69` (canonical_splits_events) -> `VD-70` (canonical_splits_events_with_order_snapshot)
- `2026-06-26`: `VD-70` (canonical_splits_events_with_order_snapshot) -> `VD-71` (canonical_splits_events)
- `2026-06-29`: `VD-72` (canonical_splits_events) -> `NVMC-10` (top_level_payment_fields_only)
- `2026-06-29`: `NVMC-10` (top_level_payment_fields_only) -> `NVMC-9` (canonical_splits_events)
- `2026-07-01`: `NVMC-13` (canonical_splits_events) -> `SS-12` (top_level_payment_fields_only)
- `2026-07-01`: `SS-12` (top_level_payment_fields_only) -> `VD-86` (canonical_splits_events)
- `2026-07-03`: `VD-91` (canonical_splits_events) -> `SS-11` (top_level_payment_fields_only)
- `2026-07-03`: `SS-11` (top_level_payment_fields_only) -> `SS-38` (canonical_splits_events_with_order_snapshot)
- `2026-07-03`: `SS-38` (canonical_splits_events_with_order_snapshot) -> `VD-94` (canonical_splits_events)
- `2026-07-06`: `SS-21` (canonical_splits_events) -> `SS-22` (events_only)
- `2026-07-06`: `SS-22` (events_only) -> `SS-23` (canonical_splits_events)
- `2026-07-07`: `SS-6` (canonical_splits_events) -> `SS-32` (top_level_payment_fields_only)
- `2026-07-08`: `SS-32` (top_level_payment_fields_only) -> `CVD-2` (canonical_splits_events)
- `2026-07-10`: `CVD-4` (canonical_splits_events) -> `LLL-2` (top_level_payment_fields_only)
- `2026-07-10`: `LLL-2` (top_level_payment_fields_only) -> `PNT-3013` (canonical_splits_events)
- `2026-07-10`: `PNT-3015` (canonical_splits_events) -> `SS-33` (top_level_payment_fields_only)
- `2026-07-10`: `SS-33` (top_level_payment_fields_only) -> `SS-34` (canonical_splits_events)
- `2026-07-10`: `SS-35` (canonical_splits_events) -> `SS-36` (top_level_payment_fields_only)
- `2026-07-10`: `SS-36` (top_level_payment_fields_only) -> `SS-37` (canonical_splits_events)
- `2026-07-12`: `SS-42` (canonical_splits_events) -> `PNT-3016` (split_only)
- `2026-07-13`: `PNT-3016` (split_only) -> `SS-43` (top_level_payment_fields_only)
- `2026-07-14`: `SS-44` (top_level_payment_fields_only) -> `SS-45` (canonical_splits_events)
- `2026-07-14`: `SS-45` (canonical_splits_events) -> `SS-46` (no_payment_workflow_detected)
- `2026-07-14`: `SS-46` (no_payment_workflow_detected) -> `SS-47` (canonical_splits_events)
- `2026-07-15`: `SS-48` (canonical_splits_events) -> `LLL-5` (top_level_payment_fields_only)
- `2026-07-15`: `LLL-5` (top_level_payment_fields_only) -> `SS-49` (events_only)
- `2026-07-15`: `SS-49` (events_only) -> `SS-50` (no_payment_workflow_detected)
- `2026-07-16`: `SS-50` (no_payment_workflow_detected) -> `PNT-3016` (canonical_splits_events)
- `2026-07-16`: `PNT-3016` (canonical_splits_events) -> `SS-51` (events_only)
- `2026-07-16`: `SS-51` (events_only) -> `SS-52` (canonical_splits_events)

## Consecutive Order Field Appearance Changes

- `2026-06-12`: `VD-1` -> `SS-4` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-12`: `SS-4` -> `VD-10` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-12`: `VD-11` -> `VD-12` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-12`: `VD-12` -> `VD-13` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-12`: `VD-13` -> `VD-2` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-12`: `VD-4` -> `VD-6` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-12`: `VD-6` -> `VD-7` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-13`: `VD-9` -> `VD-14` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-15`: `VD-14` -> `VD-15` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-15`: `VD-15` -> `VD-16` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-15`: `VD-17` -> `VD-18` changed fields: Split Count, Event Count
- `2026-06-15`: `VD-18` -> `VD-19` changed fields: Split Count
- `2026-06-15`: `VD-19` -> `VD-20` changed fields: Event Count
- `2026-06-17`: `VD-20` -> `LLL-1` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-17`: `LLL-1` -> `SS-18` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-17`: `SS-18` -> `VD-21` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-17`: `VD-22` -> `VD-23` changed fields: Split Count, Event Count
- `2026-06-17`: `VD-23` -> `VD-24` changed fields: Event Count
- `2026-06-17`: `VD-24` -> `VD-25` changed fields: Split Count
- `2026-06-17`: `VD-25` -> `VD-26` changed fields: Split Count, Event Count
- `2026-06-17`: `VD-26` -> `VD-27` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-17`: `VD-27` -> `VD-29` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-17`: `VD-30` -> `VD-31` changed fields: Event Count
- `2026-06-18`: `VD-31` -> `SS-19` changed fields: Split Count, Event Count
- `2026-06-18`: `SS-19` -> `VD-32` changed fields: Split Count, Event Count
- `2026-06-20`: `VD-32` -> `RAJ TEST SERIES-201` changed fields: Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-20`: `RAJ TEST SERIES-201` -> `SS-17` changed fields: Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-20`: `SS-17` -> `SS-31` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-20`: `SS-31` -> `VD-34` changed fields: Split Count, Event Count
- `2026-06-20`: `VD-34` -> `VD-36` changed fields: Split Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-20`: `VD-36` -> `VD-37` changed fields: Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-20`: `VD-37` -> `VD-38` changed fields: Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-20`: `VD-38` -> `VD-39` changed fields: Split Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-20`: `VD-39` -> `VD-40` changed fields: Split Count, Event Count
- `2026-06-20`: `VD-40` -> `VD-41` changed fields: Event Count
- `2026-06-20`: `VD-41` -> `VD-42` changed fields: Split Count
- `2026-06-21`: `VD-42` -> `SS-16` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-21`: `SS-16` -> `SS-30` changed fields: Split Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-21`: `SS-30` -> `VD-44` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-21`: `VD-44` -> `VD-45` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-21`: `VD-48` -> `VD-49` changed fields: Split Count
- `2026-06-22`: `VD-49` -> `CVD-1` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-22`: `SS-15` -> `VD-51` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-22`: `VD-51` -> `VD-52` changed fields: Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-22`: `VD-52` -> `VD-53` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-22`: `VD-53` -> `VD-54` changed fields: Split Count
- `2026-06-22`: `VD-54` -> `VD-55` changed fields: Event Count
- `2026-06-22`: `VD-55` -> `VD-57` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-23`: `VD-57` -> `NVMC-1` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-23`: `NVMC-1` -> `SS-14` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-23`: `SS-14` -> `VD-59` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-23`: `VD-59` -> `VD-60` changed fields: Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-23`: `VD-60` -> `VD-61` changed fields: Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-23`: `VD-61` -> `VD-62` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-23`: `VD-62` -> `VD-63` changed fields: Split Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-23`: `VD-63` -> `VD-64` changed fields: Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-23`: `VD-64` -> `VD-65` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-24`: `VD-65` -> `NVMC-2` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-24`: `NVMC-2` -> `NVMC-4` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-24`: `NVMC-5` -> `NVMC-6` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-24`: `NVMC-6` -> `VD-67` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-25`: `VD-67` -> `NVMC-7` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-25`: `NVMC-7` -> `SS-28` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-26`: `SS-28` -> `NVMC-8` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-26`: `NVMC-8` -> `TEST-1` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-26`: `TEST-1` -> `VD-69` changed fields: Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-26`: `VD-69` -> `VD-70` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-26`: `VD-70` -> `VD-71` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-06-28`: `VD-71` -> `SS-20` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-28`: `SS-20` -> `SS-29` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-29`: `VD-72` -> `NVMC-10` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-29`: `NVMC-10` -> `NVMC-9` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-06-29`: `NVMC-9` -> `SS-7` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-29`: `SS-7` -> `VD-76` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-29`: `VD-76` -> `VD-77` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-29`: `VD-77` -> `VD-78` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-30`: `NVMC-12` -> `SS-13` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-06-30`: `SS-13` -> `VD-79` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-01`: `NVMC-13` -> `SS-12` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-01`: `SS-12` -> `VD-86` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-02`: `VD-90` -> `NVMC-14` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-02`: `NVMC-14` -> `NVMC-15` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-02`: `NVMC-15` -> `SS-10` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-02`: `SS-10` -> `VD-91` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-03`: `VD-91` -> `SS-11` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-03`: `SS-11` -> `SS-38` changed fields: Split Count, Event Count, Settlement Snapshot Exists, paymentAgentId, paymentBy, paymentByName
- `2026-07-03`: `SS-38` -> `VD-94` changed fields: Settlement Snapshot Exists
- `2026-07-03`: `VD-94` -> `VD-95` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-04`: `VD-95` -> `SS-8` changed fields: Split Count, Event Count
- `2026-07-04`: `SS-8` -> `SS-9` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-06`: `VD-96` -> `SS-1` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-06`: `SS-21` -> `SS-22` changed fields: Split Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-06`: `SS-22` -> `SS-23` changed fields: Split Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-06`: `SS-23` -> `SS-24` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-07`: `SS-6` -> `SS-32` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-08`: `SS-32` -> `CVD-2` changed fields: Split Count, Event Count
- `2026-07-08`: `CVD-3` -> `PNT-3002` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-08`: `PNT-3002` -> `PNT-3003` changed fields: Split Count, Event Count
- `2026-07-08`: `PNT-3003` -> `PNT-3004` changed fields: Split Count, Event Count
- `2026-07-08`: `PNT-3004` -> `PNT-3005` changed fields: Split Count
- `2026-07-08`: `PNT-3006` -> `PNT-3007` changed fields: Split Count, Event Count
- `2026-07-08`: `PNT-3007` -> `PNT-3008` changed fields: Split Count
- `2026-07-09`: `PNT-3008` -> `PNT-3009` changed fields: Event Count
- `2026-07-09`: `PNT-3009` -> `PNT-3010` changed fields: Event Count
- `2026-07-10`: `PNT-3012` -> `CVD-4` changed fields: Split Count
- `2026-07-10`: `CVD-4` -> `LLL-2` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `LLL-2` -> `PNT-3013` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `PNT-3013` -> `PNT-3014` changed fields: Split Count, Event Count
- `2026-07-10`: `PNT-3015` -> `SS-33` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `SS-33` -> `SS-34` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `SS-34` -> `SS-35` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `SS-35` -> `SS-36` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `SS-36` -> `SS-37` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `SS-37` -> `SS-39` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `SS-39` -> `SS-40` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `SS-40` -> `SS-41` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-10`: `SS-41` -> `SS-42` changed fields: paymentAgentId, paymentBy, paymentByName
- `2026-07-12`: `SS-42` -> `PNT-3016` changed fields: Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-13`: `PNT-3016` -> `SS-43` changed fields: Split Count
- `2026-07-14`: `SS-44` -> `SS-45` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-14`: `SS-45` -> `SS-46` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-14`: `SS-46` -> `SS-47` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-15`: `SS-48` -> `LLL-5` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-15`: `LLL-5` -> `SS-49` changed fields: Event Count
- `2026-07-15`: `SS-49` -> `SS-50` changed fields: Event Count
- `2026-07-16`: `SS-50` -> `PNT-3016` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-16`: `PNT-3016` -> `SS-51` changed fields: Split Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-16`: `SS-51` -> `SS-52` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName
- `2026-07-16`: `SS-52` -> `SS-53` changed fields: Split Count, Event Count
- `2026-07-17`: `SS-53` -> `SS-54` changed fields: Split Count, Event Count, paymentAgentId, paymentBy, paymentByName

## Evidence Notes

- Workflows were discovered from actual field presence, not pre-labeled.
- `Totals Agree` is evidence-based and records only directly observable matches.
- Orders may include both canonical and legacy payment objects; those are flagged as mixed workflows.
