from __future__ import annotations

import csv
import json
import re
import shutil
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
REFERENCE_HTML = BASE_DIR.parent / "client-data" / "client-transformed-collections-standalone.html"
BACKUP_DIR = BASE_DIR / "safe-before-update-files"
CSV_NAMES = ["orders.csv", "products.csv", "payment_agents.csv", "customers.csv"]
JSON_MAP = {
    "orders.csv": "orders.json",
    "products.csv": "products.json",
    "payment_agents.csv": "payment_agents.json",
    "customers.csv": "customers.json",
}
OUTPUT_HTML = BASE_DIR / "client-transformed-collections-new-data.html"


def parse_json_fields(row: dict[str, str]) -> dict[str, object]:
    parsed: dict[str, object] = {}
    for key, value in row.items():
        if key.endswith("_json"):
            raw = (value or "").strip()
            if not raw:
                parsed[key] = [] if key != "source_path" else ""
                continue
            try:
                parsed[key] = json.loads(raw)
            except json.JSONDecodeError:
                parsed[key] = raw
        else:
            parsed[key] = value
    return parsed


def backup_csvs() -> None:
    BACKUP_DIR.mkdir(exist_ok=True)
    for name in CSV_NAMES:
        source = BASE_DIR / name
        backup = BACKUP_DIR / name
        if not source.exists():
            continue
        if backup.exists():
            backup.unlink()
        shutil.move(str(source), str(backup))
        shutil.copy2(str(backup), str(source))


def write_json_mirrors() -> None:
    for csv_name, json_name in JSON_MAP.items():
        csv_path = BASE_DIR / csv_name
        json_path = BASE_DIR / json_name
        with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
            rows = [parse_json_fields(row) for row in csv.DictReader(handle)]
        json_path.write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")


SCRIPT = r"""
  <script>
    const DATA_FILES = {
      orders: { key: "orders", label: "Orders", path: "./orders.json" },
      products: { key: "products", label: "Products", path: "./products.json" },
      paymentAgents: { key: "paymentAgents", label: "Payment Agents", path: "./payment_agents.json" },
      customers: { key: "customers", label: "Customers", path: "./customers.json" },
    };

    const state = {
      activeTab: "orders",
      search: "",
      orderCategory: "all",
      sortMode: "newest",
      datasets: {
        orders: [],
        products: [],
        paymentAgents: [],
        customers: [],
      },
      selectedKeys: {},
      previewOpen: false,
      indexes: {
        paymentAgentById: new Map(),
        paymentAgentByName: new Map(),
        customerById: new Map(),
        customerByKey: new Map(),
        productByRef: new Map(),
      },
    };

    function normalizeText(value) {
      return String(value ?? "").trim().toLowerCase();
    }

    function escapeHtml(value) {
      return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function formatMoney(value) {
      const numeric = Number(value);
      if (!Number.isFinite(numeric)) return "0";
      return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(numeric);
    }

    function formatCount(value) {
      const numeric = Number(value);
      if (!Number.isFinite(numeric)) return "0";
      return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(numeric);
    }

    function formatDate(value) {
      const raw = String(value ?? "").trim();
      if (!raw) return "-";
      const date = new Date(raw);
      if (Number.isNaN(date.getTime())) return raw;
      return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: raw.includes("T") ? "short" : undefined }).format(date);
    }

    function formatSigned(value) {
      const numeric = Number(value);
      if (!Number.isFinite(numeric)) return "0";
      const absolute = formatMoney(Math.abs(numeric));
      if (numeric > 0) return `+${absolute}`;
      if (numeric < 0) return `-${absolute}`;
      return absolute;
    }

    function parseJsonBlock(value) {
      if (value == null) return null;
      if (typeof value === "object") return value;
      const raw = String(value).trim();
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch {
        return raw;
      }
    }

    function getTabIcon(tab) {
      return tab === "orders" ? "◨" : tab === "products" ? "⬡" : tab === "paymentAgents" ? "◉" : "⌁";
    }

    function getOrderRowsBase() {
      const rows = state.datasets.orders || [];
      const query = normalizeText(state.search);
      return rows.filter((row) => {
        if (state.orderCategory !== "all" && deriveOrderCategory(row) !== state.orderCategory) return false;
        return !query || getSearchText("orders", row).includes(query);
      });
    }

    function deriveOrderCategory(row) {
      const prefix = String(row.order_prefix || "").trim().replace(/-+$/g, "");
      if (prefix) return prefix;
      const orderNo = String(row.order_number || "").trim();
      const match = orderNo.match(/^[A-Za-z]+/);
      return match ? match[0].toUpperCase() : "Other";
    }

    function sortRows(rows, tab) {
      const list = [...rows];
      if (tab === "orders") {
        list.sort((left, right) => {
          const leftDate = new Date(left.order_date || left.created_at || 0).getTime();
          const rightDate = new Date(right.order_date || right.created_at || 0).getTime();
          if (state.sortMode === "oldest") return leftDate - rightDate;
          return rightDate - leftDate;
        });
        return list;
      }
      if (tab === "paymentAgents") {
        list.sort((left, right) => String(left.agent_name || "").localeCompare(String(right.agent_name || "")));
        return list;
      }
      return list;
    }

    function getVisibleRows(tab) {
      if (tab === "orders") return sortRows(getOrderRowsBase(), tab);
      const rows = state.datasets[tab] || [];
      const query = normalizeText(state.search);
      const filtered = !query ? rows : rows.filter((row) => getSearchText(tab, row).includes(query));
      return sortRows(filtered, tab);
    }

    function getRowKey(tab, row) {
      if (tab === "orders") return row.order_id || row.order_number;
      if (tab === "products") return row.product_ref || row.product_id || row.product_key || row.marka;
      if (tab === "paymentAgents") return row.agent_id || row.agent_code || row.agent_name;
      return row.customer_id || row.customer_key || row.customer_name;
    }

    function normalizeStaticUiGlyphs() {
      const sidebarIcon = document.querySelector(".sidebar-icon");
      if (sidebarIcon) sidebarIcon.textContent = "◨";
      const compactButton = document.querySelector(".toolbar-button.compact");
      if (compactButton) compactButton.textContent = "◔";
      const closeButton = document.getElementById("closePreviewButton");
      if (closeButton) closeButton.innerHTML = "&times;";
      const exportButtons = document.querySelectorAll(".preview-toolbar .toolbar-button");
      if (exportButtons[0]) exportButtons[0].innerHTML = "⇩ Export / Print";

      const navIcons = {
        dashboard: "⌘",
        orders: "◨",
        customers: "⌁",
        paymentAgents: "◉",
        products: "⬡",
        settings: "⚙",
        recycle: "⟳",
      };

      document.querySelectorAll("#tabs .side-link").forEach((button) => {
        const key = button.getAttribute("data-tab") || button.getAttribute("data-static-link") || "";
        const icon = button.querySelector(".side-link-icon");
        if (icon && navIcons[key]) icon.textContent = navIcons[key];
      });
    }

    function ensureArray(value) {
      if (Array.isArray(value)) return value;
      if (!value) return [];
      return Array.isArray(parseJsonBlock(value)) ? parseJsonBlock(value) : [];
    }

    function buildIndexes() {
      state.indexes.paymentAgentById = new Map();
      state.indexes.paymentAgentByName = new Map();
      state.indexes.customerById = new Map();
      state.indexes.customerByKey = new Map();
      state.indexes.productByRef = new Map();

      state.datasets.paymentAgents.forEach((row) => {
        if (row.agent_id) state.indexes.paymentAgentById.set(row.agent_id, row);
        if (row.agent_name) state.indexes.paymentAgentByName.set(row.agent_name, row);
      });

      state.datasets.customers.forEach((row) => {
        if (row.customer_id) state.indexes.customerById.set(row.customer_id, row);
        if (row.customer_key) state.indexes.customerByKey.set(row.customer_key, row);
      });

      state.datasets.products.forEach((row) => {
        if (row.product_ref) state.indexes.productByRef.set(row.product_ref, row);
      });
    }

    function getPaymentAgentByRef(agentId, agentName) {
      return state.indexes.paymentAgentById.get(agentId) || state.indexes.paymentAgentByName.get(agentName) || null;
    }

    function getCustomerByRef(customerId, customerName) {
      return state.indexes.customerById.get(customerId)
        || [...state.indexes.customerById.values()].find((row) => row.customer_name === customerName)
        || [...state.indexes.customerByKey.values()].find((row) => row.customer_name === customerName)
        || null;
    }

    function hydrateDatasets() {
      buildIndexes();

      state.datasets.orders = (state.datasets.orders || []).map((row) => {
        const orderProducts = ensureArray(row.order_products_json);
        const customerRefs = ensureArray(row.customer_refs_json);
        const allocations = ensureArray(row.payment_agent_allocations_json);
        const productRefs = ensureArray(row.product_refs_json);

        const enrichedCustomerRefs = customerRefs.map((entry) => {
          const customer = getCustomerByRef(entry.customer_id, entry.customer_name);
          return {
            ...entry,
            customer_name: entry.customer_name || customer?.customer_name || "",
            wechat_ids: customer?.wechat_ids || "",
          };
        });

        const enrichedProducts = orderProducts.map((line) => {
          const reusable = state.indexes.productByRef.get(line.product_ref) || null;
          return {
            ...line,
            resolved_product_name: reusable?.marka || line.marka || line.product_ref || "",
            resolved_customer_name: line.customer_name || getCustomerByRef(line.customer_id, line.customer_name)?.customer_name || "",
          };
        });

        const enrichedAllocations = allocations.map((allocation) => {
          const agent = getPaymentAgentByRef(allocation.payment_agent_id, allocation.payment_agent_name);
          const events = ensureArray(allocation.events);
          return {
            ...allocation,
            payment_agent_name: allocation.payment_agent_name || agent?.agent_name || allocation.payment_agent_id || "",
            payments_total: events.reduce((sum, entry) => sum + Number(entry.amount || 0), 0),
            events,
          };
        });

        const orderSearchNames = [
          ...enrichedCustomerRefs.map((entry) => entry.customer_name),
          ...enrichedAllocations.map((entry) => entry.payment_agent_name),
          ...enrichedProducts.map((entry) => entry.resolved_product_name),
        ].filter(Boolean).join(" | ");

        return {
          ...row,
          customer_refs_json: enrichedCustomerRefs,
          order_products_json: enrichedProducts,
          payment_agent_allocations_json: enrichedAllocations,
          product_refs_json: productRefs,
          linked_customer_names: enrichedCustomerRefs.map((entry) => entry.customer_name).filter(Boolean).join(", "),
          linked_payment_agent_names: enrichedAllocations.map((entry) => entry.payment_agent_name).filter(Boolean).join(", "),
          confirmed_paid: normalizeText(row.payment_status) === "paid" ? "yes" : "no",
          search_blob: orderSearchNames,
        };
      });

      const orderAllocations = state.datasets.orders.flatMap((order) =>
        ensureArray(order.payment_agent_allocations_json).map((allocation) => ({ order, allocation }))
      );

      state.datasets.paymentAgents = (state.datasets.paymentAgents || []).map((row) => {
        const payments = ensureArray(row.payments_json);
        const linked = orderAllocations.filter((entry) => entry.allocation.payment_agent_id === row.agent_id || entry.allocation.payment_agent_name === row.agent_name);
        const linkedOrders = linked.map((entry) => entry.order);
        const distinctOrders = Array.from(new Map(linkedOrders.map((order) => [order.order_id || order.order_number, order])).values());
        return {
          ...row,
          payments_json: payments,
          linked_orders: distinctOrders,
          linked_orders_count: distinctOrders.length,
          payments_total: payments.reduce((sum, entry) => sum + Number(entry.amount || 0), 0),
          last_payment_date: payments.map((entry) => entry.event_date).filter(Boolean).sort().slice(-1)[0] || "",
          allocated_total: linked.reduce((sum, entry) => sum + Number(entry.allocation.assigned_amount || 0), 0),
          paid_now_total: linked.reduce((sum, entry) => sum + Number(entry.allocation.paid_now || 0), 0),
        };
      });

      state.datasets.products = (state.datasets.products || []).map((row) => {
        const linkedOrders = state.datasets.orders.filter((order) => ensureArray(order.product_refs_json).includes(row.product_ref));
        return {
          ...row,
          linked_orders_count: linkedOrders.length,
          linked_order_numbers: linkedOrders.map((order) => order.order_number).join(", "),
        };
      });

      state.datasets.customers = (state.datasets.customers || []).map((row) => {
        const linkedOrders = state.datasets.orders.filter((order) =>
          ensureArray(order.customer_refs_json).some((entry) => entry.customer_id === row.customer_id || entry.customer_name === row.customer_name)
        );
        const linkedLines = linkedOrders.flatMap((order) => ensureArray(order.order_products_json).filter((line) => line.customer_id === row.customer_id || line.customer_name === row.customer_name));
        const linkedAgents = Array.from(new Set(linkedOrders.flatMap((order) => ensureArray(order.payment_agent_allocations_json).map((entry) => entry.payment_agent_name).filter(Boolean))));
        return {
          ...row,
          linked_orders_count: linkedOrders.length,
          linked_line_count: linkedLines.length,
          linked_order_numbers: linkedOrders.map((order) => order.order_number).join(", "),
          linked_payment_agent_names: linkedAgents.join(", "),
        };
      });
    }

    function getSearchText(tab, row) {
      if (tab === "orders") {
        return normalizeText([
          row.order_number,
          row.wechat_id,
          row.linked_customer_names,
          row.linked_payment_agent_names,
          row.search_blob,
          row.status,
          row.payment_status,
          row.order_date,
        ].join(" "));
      }
      if (tab === "paymentAgents") {
        return normalizeText([
          row.agent_name,
          row.agent_code,
          row.wechat_id,
          row.notes,
          row.linked_orders.map((order) => order.order_number).join(" "),
        ].join(" "));
      }
      if (tab === "products") {
        return normalizeText([row.marka, row.detail1, row.detail2, row.detail3, row.product_ref, row.linked_order_numbers].join(" "));
      }
      return normalizeText([row.customer_name, row.customer_id, row.wechat_ids, row.linked_order_numbers, row.linked_payment_agent_names].join(" "));
    }

    function getOrderPrimaryLine(row) {
      const lines = ensureArray(row.order_products_json);
      return { line: lines[0] || null, lines };
    }

    function getPrimaryPhoto(line) {
      return line?.product_photo_url || line?.dimension_photo_url || "";
    }

    function getLineDetails(line) {
      return [line?.detail1, line?.detail2, line?.detail3].map((value) => String(value || "").trim()).filter(Boolean).join(" | ");
    }

    function getAgentHealth(row) {
      const paymentTotal = Math.max(0, Number(row.payments_total || 0));
      const allocated = Math.max(0, Number(row.allocated_total || 0));
      if (paymentTotal <= 0) return { label: "No Payments", tone: "low", usedPct: 0 };
      const usedPct = allocated > 0 ? Math.min(100, (allocated / paymentTotal) * 100) : 0;
      if (usedPct >= 85) return { label: "High Usage", tone: "low", usedPct };
      if (usedPct >= 45) return { label: "Medium", tone: "medium", usedPct };
      return { label: "Healthy", tone: "healthy", usedPct };
    }

    function renderTabs() {
      const tabs = document.getElementById("tabs");
      tabs.querySelectorAll("[data-tab]").forEach((button) => {
        button.classList.toggle("active", button.getAttribute("data-tab") === state.activeTab);
      });
      tabs.querySelectorAll("[data-static-link]").forEach((button) => {
        button.classList.remove("active");
      });
      tabs.querySelectorAll("[data-tab]").forEach((button) => {
        button.onclick = () => {
          state.activeTab = button.getAttribute("data-tab") || "orders";
          state.orderCategory = "all";
          render();
        };
      });
    }

    function getTabMeta(tab, rows) {
      if (tab === "orders") {
        const confirmed = rows.filter((row) => normalizeText(row.payment_status) === "paid").length;
        const totalAmount = rows.reduce((sum, row) => sum + Number(row.grand_total || 0), 0);
        const loadingDates = rows.filter((row) => String(row.master_loading_date || "").trim()).length;
        return {
          title: "Order Booking",
          subtitle: "Final collection-shaped orders view loaded from the new_data exports.",
          listTitle: "Order History",
          listSubtitle: "Main order table from orders.json",
          cards: [
            ["Visible Orders", formatCount(rows.length), `${formatCount(rows.length)} orders in current view`],
            ["Paid Orders", formatCount(confirmed), "Orders where payment_status is paid"],
            ["Grand Total", formatMoney(totalAmount), "Sum of visible order totals"],
            ["Loading Dates", formatCount(loadingDates), "Orders with master loading date present"],
          ],
        };
      }
      if (tab === "paymentAgents") {
        return {
          title: "Payment Agents",
          subtitle: "Payment-agent summary roster using the final payment_agents collection plus linked orders from orders.",
          listTitle: "Payment Agent List",
          listSubtitle: "Agents loaded from payment_agents.json",
          cards: [
            ["Visible Agents", formatCount(rows.length), "Agents in current view"],
            ["Linked Orders", formatCount(rows.reduce((sum, row) => sum + Number(row.linked_orders_count || 0), 0)), "Orders linked through order allocations"],
            ["Payments Made", formatMoney(rows.reduce((sum, row) => sum + Number(row.payments_total || 0), 0)), "Total payments recorded on agents"],
            ["Allocated Total", formatMoney(rows.reduce((sum, row) => sum + Number(row.allocated_total || 0), 0)), "Order allocations linked to agents"],
          ],
        };
      }
      if (tab === "products") {
        return {
          title: "Products",
          subtitle: "Reusable product collection loaded from products.json.",
          listTitle: "Products",
          listSubtitle: "Reusable product rows only",
          cards: [
            ["Visible Products", formatCount(rows.length), "Reusable product rows in current view"],
            ["Linked Orders", formatCount(rows.reduce((sum, row) => sum + Number(row.linked_orders_count || 0), 0)), "Orders referencing visible products"],
            ["Photo Coverage", formatCount(rows.filter((row) => row.product_photo_url).length), "Products with primary product photos"],
            ["Dimension Photos", formatCount(rows.filter((row) => row.dimension_photo_url).length), "Products with dimension/reference photos"],
          ],
        };
      }
      return {
        title: "Customers",
        subtitle: "Customer collection loaded from customers.json, enriched with linked orders from orders.",
        listTitle: "Customers",
        listSubtitle: "Customer detail rows only",
        cards: [
          ["Visible Customers", formatCount(rows.length), "Filtered customer rows"],
          ["Linked Orders", formatCount(rows.reduce((sum, row) => sum + Number(row.linked_orders_count || 0), 0)), "Orders linked by customer reference"],
          ["Linked Product Lines", formatCount(rows.reduce((sum, row) => sum + Number(row.linked_line_count || 0), 0)), "Order product lines linked to visible customers"],
          ["With WeChat", formatCount(rows.filter((row) => String(row.wechat_ids || "").trim()).length), "Customers with WeChat ids stored"],
        ],
      };
    }

    function renderGlobalSummary(meta) {
      document.getElementById("globalSummary").innerHTML = meta.cards.map(([label, value, note]) => `
        <div class="metric-card">
          <div class="summary-label">${escapeHtml(label)}</div>
          <div class="summary-value">${escapeHtml(String(value))}</div>
          <div class="summary-note">${escapeHtml(note)}</div>
        </div>
      `).join("");
    }

    function renderContextPicker(rows) {
      const picker = document.getElementById("contextPicker");
      const selectedKey = state.selectedKeys[state.activeTab];
      picker.innerHTML = rows.map((row) => {
        const key = getRowKey(state.activeTab, row);
        const label = state.activeTab === "orders"
          ? `Order ${row.order_number || key}`
          : state.activeTab === "paymentAgents"
            ? `${row.agent_name || key}`
            : state.activeTab === "products"
              ? `${row.marka || row.product_ref || key}`
              : `${row.customer_name || row.customer_id || key}`;
        return `<option value="${escapeHtml(key)}" ${key === selectedKey ? "selected" : ""}>${escapeHtml(label)}</option>`;
      }).join("");
      picker.onchange = () => {
        state.selectedKeys[state.activeTab] = picker.value;
        const selectedRow = rows.find((row) => getRowKey(state.activeTab, row) === picker.value);
        if (selectedRow) openPreview(state.activeTab, selectedRow);
      };
    }

    function renderToolbar(meta, rows) {
      document.getElementById("primaryActionButton").textContent = state.activeTab === "orders" ? "Add Order" : state.activeTab === "paymentAgents" ? "Add Payment Agent" : state.activeTab === "customers" ? "Add Customer" : "Add Product";
      document.getElementById("secondaryActionButton").textContent = state.activeTab === "orders" ? "Draft (0)" : "Export";
      document.getElementById("tertiaryActionButton").textContent = state.activeTab === "orders" ? "Cross Verify Payment Agent" : state.activeTab === "paymentAgents" ? "Repair Payment Agent Data" : "Collection Preview";
      renderContextPicker(rows);
    }

    function renderCategoryBar(rows) {
      const bar = document.getElementById("categoryBar");
      if (state.activeTab !== "orders") {
        bar.classList.add("hidden");
        bar.innerHTML = "";
        return;
      }
      const categories = Array.from(new Set((state.datasets.orders || []).map(deriveOrderCategory))).sort((left, right) => left.localeCompare(right));
      const counts = new Map(categories.map((category) => [category, getVisibleRows("orders").filter((row) => deriveOrderCategory(row) === category).length]));
      bar.classList.remove("hidden");
      bar.innerHTML = [
        `<button type="button" class="chip ${state.orderCategory === "all" ? "active" : ""}" data-category="all">All</button>`,
        ...categories.map((category) => `<button type="button" class="chip ${state.orderCategory === category ? "active" : ""}" data-category="${escapeHtml(category)}">${escapeHtml(category)}${counts.get(category) ? ` (${formatCount(counts.get(category))})` : ""}</button>`),
      ].join("");
      bar.querySelectorAll("[data-category]").forEach((button) => {
        button.addEventListener("click", () => {
          state.orderCategory = button.getAttribute("data-category") || "all";
          render();
        });
      });
    }

    function renderLoadingPill(value) {
      const raw = String(value || "").trim();
      if (!raw) return '<span class="loading-pill">Not set</span>';
      return `<span class="loading-pill active">${escapeHtml(raw)}</span>`;
    }

    function renderOrderRows(rows) {
      const body = rows.map((row) => {
        const { line, lines } = getOrderPrimaryLine(row);
        const photo = getPrimaryPhoto(line);
        const details = getLineDetails(line);
        const lineCountLabel = lines.length > 1 ? `1/${lines.length}` : "";
        const confirmed = normalizeText(row.payment_status) === "paid";
        const paidBy = row.linked_payment_agent_names || "Not Paid";
        return `
          <button type="button" class="order-row ${confirmed ? "confirmed" : ""}" data-key="${escapeHtml(getRowKey("orders", row))}">
            <div class="order-row-body">
              <div class="order-row-cell" data-label="Order Number">
                <div>
                  <div class="order-number">${escapeHtml(row.order_number || "-")}</div>
                  <div class="order-date">${escapeHtml(formatDate(row.order_date))}</div>
                </div>
              </div>
              <div class="order-row-cell" data-label="WeChat ID">
                <span class="${row.wechat_id ? "" : "cell-danger"}">${escapeHtml(row.wechat_id || "Not Set")}</span>
              </div>
              <div class="order-row-cell" data-label="Product Photo">
                <div class="photo-wrap">
                  ${photo ? `<img class="photo-thumb" src="${escapeHtml(photo)}" alt="${escapeHtml(line?.resolved_product_name || line?.marka || row.order_number || "Product")}" />` : '<div class="photo-placeholder"></div>'}
                  ${lineCountLabel ? `<span class="line-pager">${escapeHtml(lineCountLabel)}</span>` : ""}
                </div>
              </div>
              <div class="order-row-cell" data-label="Marka">
                <div>
                  <div class="marka-main">${escapeHtml((line?.resolved_product_name || line?.marka || "-").replace(/\s+/g, " ").trim())}</div>
                  <div class="marka-sub">${escapeHtml(details || "-")}</div>
                </div>
              </div>
              <div class="order-row-cell number-cell" data-label="CTNS">${escapeHtml(formatCount(line?.ctns || 0))}</div>
              <div class="order-row-cell number-cell" data-label="PCS/CTN">${escapeHtml(formatCount(line?.pcs_per_ctn || 0))}</div>
              <div class="order-row-cell number-cell" data-label="Total Pieces">${escapeHtml(formatCount(line?.total_pcs || 0))}</div>
              <div class="order-row-cell number-cell" data-label="Price/PC">${escapeHtml(formatMoney(line?.rate_per_pcs || 0))}</div>
              <div class="order-row-cell" data-label="Main Total Amount">
                <div class="amount-stack">
                  <span class="amount-primary">${escapeHtml(formatMoney(row.grand_total || 0))}</span>
                  <span class="${Number(row.due_amount || 0) > 0 ? "amount-secondary" : "cell-success"}">${escapeHtml(formatMoney(row.due_amount || 0))}</span>
                </div>
              </div>
              <div class="order-row-cell" data-label="Customer">${escapeHtml(row.linked_customer_names || line?.resolved_customer_name || "OFFICE")}</div>
              <div class="order-row-cell" data-label="Loading Date">${renderLoadingPill(line?.product_loading_date || row.master_loading_date)}</div>
              <div class="order-row-cell" data-label="Paid By"><span class="${confirmed ? "cell-success" : "cell-danger"}">${escapeHtml(paidBy)}</span></div>
            </div>
          </button>
        `;
      }).join("");

      return `
        <div class="section-card orders-board-shell">
          <div class="orders-board-frame">
            <div class="orders-board-head" style="grid-template-columns: var(--orders-board-columns);">
              <div>Order Number</div>
              <div>WeChat ID</div>
              <div>Product Photo</div>
              <div>Marka</div>
              <div>CTNS</div>
              <div>PCS/CTN</div>
              <div>Total Pieces</div>
              <div>Price/PC</div>
              <div>Main Total Amount</div>
              <div>Customer</div>
              <div>Loading Date</div>
              <div>Paid By</div>
            </div>
            <div class="orders-board-body">${body}</div>
          </div>
          <div class="section-body" style="padding-top:12px;">
            <div class="list-footer">
              <span>${escapeHtml(formatCount(rows.length))} orders</span>
              <span>Page 1 of 1</span>
              <span>${escapeHtml(formatCount(rows.length))} shown</span>
            </div>
          </div>
        </div>
      `;
    }

    function renderPaymentAgentRows(rows) {
      const tableRows = rows.map((row) => {
        const health = getAgentHealth(row);
        return `
          <tr class="agent-row" data-key="${escapeHtml(getRowKey("paymentAgents", row))}">
            <td>
              <div class="agent-name">${escapeHtml(row.agent_name || "Unnamed Agent")}</div>
              <div class="agent-meta">${escapeHtml(row.wechat_id || "No WeChat ID")}</div>
              <div class="agent-health ${health.tone}">
                <span>Allocated ${escapeHtml(Number.isFinite(health.usedPct) ? health.usedPct.toFixed(1) : "0")}% · Payments ${escapeHtml(formatMoney(row.payments_total || 0))}</span>
                <span class="agent-tag ${health.tone}">${escapeHtml(health.label)}</span>
              </div>
            </td>
            <td>${escapeHtml(formatCount(row.linked_orders_count || 0))}</td>
            <td class="cell-success">${escapeHtml(formatMoney(row.payments_total || 0))}</td>
            <td>${escapeHtml(formatDate(row.last_payment_date || ""))}</td>
            <td>
              <div class="agent-actions">
                <button type="button" class="icon-btn" data-key="${escapeHtml(getRowKey("paymentAgents", row))}">⟲</button>
                <button type="button" class="icon-btn" data-key="${escapeHtml(getRowKey("paymentAgents", row))}">◉</button>
                <button type="button" class="icon-btn" data-key="${escapeHtml(getRowKey("paymentAgents", row))}">✎</button>
                <button type="button" class="icon-btn danger" data-key="${escapeHtml(getRowKey("paymentAgents", row))}">🗑</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");

      return `
        <div class="section-card">
          <div class="table-panel-scroll">
            <table class="agent-table">
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Orders</th>
                  <th>Payments Made</th>
                  <th>Last Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>${tableRows || '<tr><td colspan="5" class="empty">No payment agents matched the current search.</td></tr>'}</tbody>
            </table>
          </div>
          <div class="section-body" style="padding-top:12px;">
            <div class="list-footer">
              <span>${escapeHtml(formatCount(rows.length))} payment agents</span>
              <span>Page 1 of 1</span>
              <span>${escapeHtml(formatCount(rows.length))} shown</span>
            </div>
          </div>
        </div>
      `;
    }

    function renderSimpleCollection(rows, type) {
      const items = rows.map((row) => `
        <button type="button" class="list-card" data-key="${escapeHtml(getRowKey(type, row))}">
          <div class="list-card-title">${escapeHtml(type === "products" ? (row.marka || row.product_ref || "Unnamed Product") : (row.customer_name || row.customer_id || "Unnamed Customer"))}</div>
          <div class="list-card-subtitle">${escapeHtml(type === "products"
            ? `${row.detail1 || "-"} | ${row.detail2 || "-"} | ${row.linked_orders_count || 0} linked orders`
            : `${row.customer_id || row.customer_key || "-"} | ${row.linked_orders_count || 0} linked orders | ${row.wechat_ids || "No WeChat"}`)}</div>
        </button>
      `).join("");
      return `<div class="list-body">${items || '<div class="empty">No rows matched the current search.</div>'}</div>`;
    }

    function detailCardsFor(tab, row) {
      if (tab === "orders") {
        return [
          ["Grand Total", formatMoney(row.grand_total), "Stored order grand total"],
          ["Paid Amount", formatMoney(row.paid_amount), "Stored order paid amount"],
          ["Due Amount", formatMoney(row.due_amount), "Stored order due amount"],
          ["Allocations", formatCount(ensureArray(row.payment_agent_allocations_json).length), "Payment-agent allocations on this order"],
        ];
      }
      if (tab === "products") {
        return [
          ["Product Ref", row.product_ref || "-", "Reusable product reference"],
          ["Linked Orders", formatCount(row.linked_orders_count || 0), "Orders referencing this product"],
          ["Marka", row.marka || "-", "Reusable product display name"],
          ["Photo", row.product_photo_url ? "Yes" : "No", "Product photo availability"],
        ];
      }
      if (tab === "paymentAgents") {
        return [
          ["Payments Made", formatMoney(row.payments_total), "Sum of recorded payments on this agent"],
          ["Linked Orders", formatCount(row.linked_orders_count), "Orders using this payment agent"],
          ["Allocated Total", formatMoney(row.allocated_total), "Order allocation total linked to agent"],
          ["Payment Rows", formatCount(ensureArray(row.payments_json).length), "Rows stored in payments_json"],
        ];
      }
      return [
        ["Customer Name", row.customer_name || "-", "Customer display name"],
        ["Linked Orders", formatCount(row.linked_orders_count || 0), "Orders linked to this customer"],
        ["Linked Product Lines", formatCount(row.linked_line_count || 0), "Order product lines linked to this customer"],
        ["WeChat IDs", row.wechat_ids || "-", "Stored customer WeChat ids"],
      ];
    }

    function renderFieldTable(row) {
      const entries = Object.entries(row)
        .filter(([key]) => !key.endsWith("_json") && key !== "linked_orders" && key !== "search_blob")
        .map(([key, value]) => `
          <tr>
            <td>${escapeHtml(key)}</td>
            <td>${escapeHtml(key.includes("date") ? formatDate(value) : value)}</td>
          </tr>
        `)
        .join("");

      return `
        <details class="field-table-wrap">
          <summary class="section-head"><strong>Collection Fields</strong><span class="list-count">Flat values from the new_data export row</span></summary>
          <div class="field-table-scroll">
            <table>
              <thead><tr><th>Field</th><th>Value</th></tr></thead>
              <tbody>${entries}</tbody>
            </table>
          </div>
        </details>
      `;
    }

    function renderJsonBlocks(row) {
      const jsonKeys = Object.keys(row).filter((key) => key.endsWith("_json"));
      if (!jsonKeys.length) {
        return '<div class="json-section"><div class="section-head"><strong>Nested JSON</strong></div><div class="empty">No JSON blocks are stored for this row.</div></div>';
      }
      return jsonKeys.map((key) => {
        const parsed = parseJsonBlock(row[key]);
        const pretty = parsed === null ? "" : typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2);
        return `
          <details class="json-section">
            <summary class="section-head"><strong>${escapeHtml(key)}</strong><span class="list-count">Nested data from the new_data export</span></summary>
            <div class="json-scroll"><pre>${escapeHtml(pretty || "(empty)")}</pre></div>
          </details>
        `;
      }).join("");
    }

    function renderOrderPreview(row) {
      const lines = ensureArray(row.order_products_json);
      const allocations = ensureArray(row.payment_agent_allocations_json);
      const paymentChips = allocations.map((entry) => {
        const amount = Number(entry.assigned_amount || entry.paid_now || entry.payments_total || 0);
        return `<span class="agent-chip">${escapeHtml(entry.payment_agent_name || entry.payment_agent_id || "Payment Agent")} <span class="agent-chip-amount">${escapeHtml(formatMoney(amount))}</span></span>`;
      }).join("") || '<span class="agent-chip">No Payment Agent</span>';

      const lineRows = lines.map((line) => `
        <div class="preview-line-grid">
          <div class="drag-cell">⋮</div>
          ${getPrimaryPhoto(line) ? `<img class="preview-line-photo" src="${escapeHtml(getPrimaryPhoto(line))}" alt="${escapeHtml(line.resolved_product_name || line.marka || "Product")}" />` : '<div class="preview-line-photo"></div>'}
          <div class="upload-slot">＋<br>Upload</div>
          <div class="field-chip">${escapeHtml(line.resolved_product_name || line.marka || "-")}</div>
          <div class="field-chip">${escapeHtml(line.detail1 || "-")}</div>
          <div class="field-chip">${escapeHtml(line.detail2 || "-")}</div>
          <div class="field-chip">${escapeHtml(line.detail3 || "-")}</div>
          <div class="field-chip">${escapeHtml(formatCount(line.ctns || 0))}</div>
          <div class="field-chip">${escapeHtml(formatCount(line.pcs_per_ctn || 0))}</div>
          <div class="field-chip positive">${escapeHtml(formatCount(line.total_pcs || 0))}</div>
          <div class="field-chip">${escapeHtml(formatMoney(line.rate_per_pcs || 0))}</div>
          <div class="field-chip amount">${escapeHtml(formatMoney(line.line_amount || 0))}</div>
          <div class="field-chip">${escapeHtml(line.resolved_customer_name || line.customer_name || "-")}</div>
        </div>
      `).join("") || '<div class="empty">No product lines are stored on this order.</div>';

      const splitRows = allocations.map((allocation, index) => `
        <tr>
          <td>
            <strong>${escapeHtml(allocation.payment_agent_name || allocation.payment_agent_id || "-")}</strong>
            <span class="muted-mini">Source: ${escapeHtml(allocation.source || "-")} · Paid ${escapeHtml(formatMoney(allocation.paid_now || allocation.payments_total || 0))}</span>
          </td>
          <td>#${index + 1}</td>
          <td><div class="field-chip">${escapeHtml(formatMoney(allocation.assigned_amount || allocation.payments_total || 0))}</div></td>
          <td>
            <div class="action-strip" style="justify-content:flex-start;">
              <button type="button" class="toolbar-button" style="height:34px;border-radius:10px;">+ Add</button>
              <button type="button" class="icon-btn danger">🗑</button>
            </div>
          </td>
        </tr>
      `).join("") || '<tr><td colspan="4" class="empty">No payment-agent allocations are stored on this order.</td></tr>';

      const summaryAssigned = allocations.reduce((sum, allocation) => sum + Number(allocation.assigned_amount || 0), 0);
      const summaryPaid = allocations.reduce((sum, allocation) => sum + Number(allocation.paid_now || allocation.payments_total || 0), 0) || Number(row.paid_amount || 0);
      const summaryDue = Number(row.due_amount || 0);

      return `
        <div class="preview-stack">
          <div class="order-preview-top">
            <div class="input-shell">
              <div class="label">Payment By</div>
              <div class="agent-chip-strip">${paymentChips}<button type="button" class="toolbar-button" style="height:38px;border-radius:12px;">+ Add</button></div>
            </div>
            <div class="input-shell">
              <div class="label">Date</div>
              <div class="input-box">${escapeHtml(formatDate(row.order_date))}</div>
            </div>
            <div class="input-shell">
              <div class="label">Order Number</div>
              <div class="input-box">${escapeHtml(row.order_number || "-")}</div>
            </div>
            <div class="input-shell">
              <div class="label">WeChat ID</div>
              <div class="input-box">${escapeHtml(row.wechat_id || "-")}</div>
            </div>
          </div>

          <div class="order-preview-lines">
            <div class="preview-line-head">
              <div>Move</div><div>Pic + Dim</div><div>Product</div><div>Marka</div><div>Detail 1</div><div>Detail 2</div><div>Detail 3</div><div>CTNS</div><div>PCS / CTN</div><div>Total PCS</div><div>Rate / PCS</div><div>Total Amount</div><div>Customer</div>
            </div>
            ${lineRows}
            <div class="add-line">＋ Add New Line</div>
          </div>

          <div class="preview-divider"></div>

          <div class="preview-split-grid">
            <div class="breakdown-card">
              <div class="breakdown-top">
                <div class="breakdown-title">Payment Agent Breakdown</div>
                <div class="breakdown-pills">
                  <span class="pill">Total: ${escapeHtml(formatMoney(row.grand_total || 0))}</span>
                  <span class="pill">Paid: ${escapeHtml(formatMoney(summaryPaid))}</span>
                  <span class="pill warn">Order Due: ${escapeHtml(formatMoney(summaryDue))}</span>
                </div>
              </div>
              <table class="breakdown-table">
                <thead><tr><th>Agent</th><th>Event</th><th>Amount</th><th>Action</th></tr></thead>
                <tbody>${splitRows}</tbody>
              </table>
            </div>
            <div class="summary-kpi">
              <div class="breakdown-title">Settlement Summary</div>
              <div class="summary-kpi-grid">
                <div><div class="summary-kpi-label">Order Total</div><div class="summary-kpi-value orange">${escapeHtml(formatMoney(row.grand_total || 0))}</div></div>
                <div><div class="summary-kpi-label">Paid</div><div class="summary-kpi-value blue">${escapeHtml(formatMoney(summaryPaid))}</div></div>
                <div><div class="summary-kpi-label">Order Due</div><div class="summary-kpi-value orange">${escapeHtml(formatMoney(summaryDue))}</div></div>
                <div><div class="summary-kpi-label">Shipping</div><div class="summary-kpi-value blue">${escapeHtml(formatMoney(row.shipping_price || 0))}</div></div>
                <div><div class="summary-kpi-label">Allocated</div><div class="summary-kpi-value orange">${escapeHtml(formatMoney(summaryAssigned || 0))}</div></div>
              </div>
            </div>
          </div>

          <div class="notes-zone">
            <div class="input-shell">
              <div class="label">Shipping</div>
              <div class="input-box">${escapeHtml(formatMoney(row.shipping_price || 0))}</div>
            </div>
            <div class="input-shell">
              <div class="label">Notes</div>
              <div class="notes-box">${escapeHtml(row.source_path || "Add order notes for internal use")}</div>
            </div>
            <div class="modal-actions">
              <button type="button" class="toolbar-button">Save as Draft</button>
              <button type="button" class="toolbar-button">View Order Details -&gt;</button>
              <button type="button" class="toolbar-button primary">Save Changes</button>
            </div>
          </div>

          ${renderFieldTable(row)}
          ${renderJsonBlocks(row)}
        </div>
      `;
    }

    function renderPaymentAgentPreview(row) {
      const payments = ensureArray(row.payments_json);
      const linkedOrders = Array.isArray(row.linked_orders) ? row.linked_orders : [];

      const paymentRows = payments.map((entry) => `
        <tr>
          <td>${escapeHtml(formatDate(entry.event_date))}</td>
          <td>${escapeHtml(entry.order_number || "-")}</td>
          <td>${escapeHtml(entry.event_type || entry.event_source || "-")}</td>
          <td>${escapeHtml(formatMoney(entry.amount || 0))}</td>
          <td>${escapeHtml(entry.note || "-")}</td>
          <td>${entry.order_id ? '<button type="button" class="icon-btn">◉</button>' : '-'}</td>
        </tr>
      `).join("") || '<tr><td colspan="6" class="empty">No payments are stored for this payment agent.</td></tr>';

      const linkedOrderRows = linkedOrders.map((order) => `
        <tr>
          <td>${escapeHtml(formatDate(order.order_date))}</td>
          <td>${escapeHtml(order.order_number || "-")}</td>
          <td>${escapeHtml(order.linked_customer_names || "-")}</td>
          <td>${escapeHtml(ensureArray(order.order_products_json).map((line) => line.resolved_product_name || line.marka).filter(Boolean).join(" | ") || "-")}</td>
          <td>${escapeHtml(formatMoney(order.grand_total || 0))}</td>
          <td>${escapeHtml(formatMoney(ensureArray(order.payment_agent_allocations_json).filter((entry) => entry.payment_agent_id === row.agent_id || entry.payment_agent_name === row.agent_name).reduce((sum, entry) => sum + Number(entry.paid_now || entry.payments_total || 0), 0)))}</td>
          <td>${escapeHtml(formatMoney(Math.max(0, Number(order.due_amount || 0))))}</td>
        </tr>
      `).join("") || '<tr><td colspan="7" class="empty">No linked orders were found for this payment agent.</td></tr>';

      return `
        <div class="preview-stack">
          <div>
            <div class="preview-title" style="font-size:22px;">${escapeHtml(row.agent_name || "Unnamed Agent")}</div>
            <div class="panel-subtitle">${escapeHtml(row.agent_code || "-")} · ${escapeHtml(row.wechat_id || "No WeChat ID")}</div>
          </div>

          <div class="ledger-kpi-grid">
            <div class="ledger-kpi"><div class="summary-label">Payments Made</div><div class="summary-value">${escapeHtml(formatMoney(row.payments_total || 0))}</div></div>
            <div class="ledger-kpi white"><div class="summary-label">Allocated Total</div><div class="summary-value">${escapeHtml(formatMoney(row.allocated_total || 0))}</div></div>
            <div class="ledger-kpi green"><div class="summary-label">Paid On Orders</div><div class="summary-value">${escapeHtml(formatMoney(row.paid_now_total || 0))}</div></div>
            <div class="ledger-kpi red"><div class="summary-label">Payment Rows</div><div class="summary-value">${escapeHtml(formatCount(payments.length))}</div></div>
            <div class="ledger-kpi"><div class="summary-label">Linked Orders</div><div class="summary-value">${escapeHtml(formatCount(row.linked_orders_count || 0))}</div></div>
          </div>

          <div class="ledger-split">
            <div class="table-panel">
              <div class="table-panel-head">
                <div>
                  <div class="table-panel-title">Payments Made</div>
                </div>
                <div><div class="summary-label">Total</div><div class="summary-value">${escapeHtml(formatMoney(row.payments_total || 0))}</div></div>
              </div>
              <div class="table-panel-scroll">
                <table class="ledger-table">
                  <thead><tr><th>Date</th><th>Order No</th><th>Type</th><th>Amount</th><th>Notes</th><th>Action</th></tr></thead>
                  <tbody>${paymentRows}</tbody>
                </table>
              </div>
            </div>
            <div class="table-panel">
              <div class="table-panel-head">
                <div>
                  <div class="table-panel-title">Agent Details</div>
                  <div class="table-panel-note">Customer-facing agent fields from the final payment_agents collection.</div>
                </div>
                <button type="button" class="toolbar-button">＋ Add Payment</button>
              </div>
              <div class="table-panel-scroll">
                <table class="ledger-table">
                  <thead><tr><th>Field</th><th>Value</th></tr></thead>
                  <tbody>
                    <tr><td>Agent ID</td><td>${escapeHtml(row.agent_id || "-")}</td></tr>
                    <tr><td>Code</td><td>${escapeHtml(row.agent_code || "-")}</td></tr>
                    <tr><td>WeChat</td><td>${escapeHtml(row.wechat_id || "-")}</td></tr>
                    <tr><td>Phone</td><td>${escapeHtml(row.phone || "-")}</td></tr>
                    <tr><td>Notes</td><td>${escapeHtml(row.notes || "-")}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="table-panel">
            <div class="table-panel-head">
              <div>
                <div class="table-panel-title">Orders</div>
                <div class="table-panel-note">Linked orders from order allocations.</div>
              </div>
            </div>
            <div class="table-panel-scroll">
              <table class="ledger-table">
                <thead><tr><th>Date</th><th>Order No</th><th>Customer</th><th>Products</th><th>Order Amount</th><th>Agent Paid</th><th>Remaining</th></tr></thead>
                <tbody>${linkedOrderRows}</tbody>
              </table>
            </div>
          </div>

          ${renderFieldTable(row)}
          ${renderJsonBlocks(row)}
        </div>
      `;
    }

    function renderDetail(tab, row) {
      document.getElementById("detailTitle").textContent =
        tab === "orders" ? (row.order_number || "Unnamed Order")
        : tab === "products" ? (row.marka || row.product_ref || "Unnamed Product")
        : tab === "paymentAgents" ? (row.agent_name || "Unnamed Agent")
        : (row.customer_name || row.customer_id || "Unnamed Customer");

      document.getElementById("detailSubtitle").textContent =
        tab === "orders" ? `${row.order_id || "-"} | ${row.source_path || "-"}`
        : tab === "products" ? `${row.product_ref || "-"} | ${row.product_id || row.product_key || "-"}`
        : tab === "paymentAgents" ? `${row.agent_id || "-"} | ${row.agent_code || "-"}`
        : `${row.customer_id || "No customer id"} | ${row.wechat_ids || "No WeChat"}`;

      if (tab === "orders") {
        document.getElementById("detailBody").innerHTML = renderOrderPreview(row);
        return;
      }

      if (tab === "paymentAgents") {
        document.getElementById("detailBody").innerHTML = renderPaymentAgentPreview(row);
        return;
      }

      const cards = detailCardsFor(tab, row).map(([label, value, note]) => `
        <div class="mini-card">
          <div class="label">${escapeHtml(label)}</div>
          <div class="value">${escapeHtml(String(value))}</div>
          <div class="summary-note">${escapeHtml(note)}</div>
        </div>
      `).join("");

      document.getElementById("detailBody").innerHTML = `
        <div class="detail-summary">${cards}</div>
        ${renderFieldTable(row)}
        ${renderJsonBlocks(row)}
      `;
    }

    function openPreview(tab, row) {
      renderDetail(tab, row);
      state.previewOpen = true;
      const modal = document.getElementById("previewModal");
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    }

    function closePreview() {
      state.previewOpen = false;
      const modal = document.getElementById("previewModal");
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    }

    function renderList(tab, rows) {
      if (!rows.length) {
        document.getElementById("listBody").innerHTML = '<div class="section-card"><div class="section-body"><div class="empty">No rows matched the current search.</div></div></div>';
        return;
      }

      document.getElementById("listBody").innerHTML =
        tab === "orders" ? renderOrderRows(rows)
        : tab === "paymentAgents" ? renderPaymentAgentRows(rows)
        : renderSimpleCollection(rows, tab);

      document.getElementById("listBody").querySelectorAll("[data-key]").forEach((button) => {
        button.addEventListener("click", () => {
          const key = button.getAttribute("data-key") || "";
          state.selectedKeys[tab] = key;
          const selectedRow = rows.find((row) => getRowKey(tab, row) === key);
          if (selectedRow) openPreview(tab, selectedRow);
        });
      });
    }

    function render() {
      normalizeStaticUiGlyphs();
      renderTabs();
      const rows = getVisibleRows(state.activeTab);
      const meta = getTabMeta(state.activeTab, rows);
      document.getElementById("panelTitle").textContent = meta.title;
      document.getElementById("panelSubtitle").textContent = meta.subtitle;
      document.getElementById("panelCount").textContent = `${formatCount(rows.length)} visible rows`;
      document.getElementById("listTitle").textContent = meta.listTitle;
      document.getElementById("listSubtitle").textContent = meta.listSubtitle;
      document.getElementById("listCount").textContent = `${formatCount(rows.length)} shown`;

      const status = document.getElementById("status");
      status.className = "status";
      status.textContent = `Loaded ${formatCount(state.datasets.orders.length)} orders, ${formatCount(state.datasets.products.length)} products, ${formatCount(state.datasets.paymentAgents.length)} payment agents, and ${formatCount(state.datasets.customers.length)} customers from new_data JSON exports.`;

      renderGlobalSummary(meta);
      renderCategoryBar(rows);
      renderToolbar(meta, rows);
      renderList(state.activeTab, rows);
    }

    async function fetchJson(path) {
      const response = await fetch(path);
      if (!response.ok) {
        throw new Error(`Failed to load ${path}`);
      }
      return response.json();
    }

    async function init() {
      try {
        const [orders, products, paymentAgents, customers] = await Promise.all([
          fetchJson(DATA_FILES.orders.path),
          fetchJson(DATA_FILES.products.path),
          fetchJson(DATA_FILES.paymentAgents.path),
          fetchJson(DATA_FILES.customers.path),
        ]);

        state.datasets.orders = orders;
        state.datasets.products = products;
        state.datasets.paymentAgents = paymentAgents;
        state.datasets.customers = customers;
        hydrateDatasets();
        render();
      } catch (error) {
        const status = document.getElementById("status");
        status.className = "status error";
        status.textContent = `Failed to load new_data files. Keep this HTML together with orders.json, products.json, payment_agents.json, and customers.json. ${error instanceof Error ? error.message : String(error)}`;
      }
    }

    document.getElementById("searchInput").addEventListener("input", (event) => {
      state.search = event.target.value || "";
      render();
    });

    document.getElementById("closePreviewButton").addEventListener("click", closePreview);
    document.getElementById("previewModal").addEventListener("click", (event) => {
      if (event.target.id === "previewModal") closePreview();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.previewOpen) closePreview();
    });

    init();
  </script>
"""


def build_html() -> None:
    source = REFERENCE_HTML.read_text(encoding="utf-8")
    rewritten = re.sub(
        r"(?s)<script>.*?</script>\s*</body>\s*</html>\s*$",
        lambda _: SCRIPT + "\n</body>\n</html>\n",
        source,
    )
    OUTPUT_HTML.write_text(rewritten, encoding="utf-8")


def main() -> None:
    backup_csvs()
    write_json_mirrors()
    build_html()
    print(f"Created {OUTPUT_HTML}")


if __name__ == "__main__":
    main()
