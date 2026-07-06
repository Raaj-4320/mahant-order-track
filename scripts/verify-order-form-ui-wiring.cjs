const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = process.cwd();
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");

const pageSource = read("app/orders/page.tsx");
const headerPickerSource = read("components/orders/PaymentAgentHeaderPicker.tsx");
const splitsEditorSource = read("components/orders/PaymentAgentSplitsEditor.tsx");
const orderModelSource = read("services/models/orderModel.ts");

assert(
  headerPickerSource.includes("onClick={onAdd}"),
  "PaymentAgentHeaderPicker should wire the + Add button to onAdd.",
);

assert(
  pageSource.includes("const addDraftPaymentAgentSplit = useCallback(() => {")
    && pageSource.includes("setDraftPaymentAgentSplits((current) => [...current, createEmptyPaymentAgentSplit()]);"),
  "Orders page should append a draft placeholder split when + Add is clicked.",
);

assert(
  orderModelSource.includes("if (Array.isArray(order.paymentAgentSplits) && order.paymentAgentSplits.length > 0) {")
    && orderModelSource.includes("return order.paymentAgentSplits")
    && orderModelSource.includes("return getOrderPaymentAgentSplits(order);"),
  "Editable split reader should preserve raw draft placeholder splits before falling back to derived settlement splits.",
);

assert(
  pageSource.includes(".filter((split) =>\n      normalizePaymentSplitAmount(split.paidNow || split.assignedAmount) > 0"),
  "Empty placeholder splits must not create payment events.",
);

assert(
  splitsEditorSource.includes("return splits.filter(hasMeaningfulSplit);"),
  "Footer breakdown should only render selected or meaningful splits.",
);

assert(
  !splitsEditorSource.includes("return splits.slice(0, 1);"),
  "Footer breakdown should not render empty placeholder rows.",
);

assert(
  headerPickerSource.includes("{splits.map((split, index) => {"),
  "Header picker should render every draft split row, including placeholders.",
);

console.log("Order form UI wiring verifier PASSED.");
