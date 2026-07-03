import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

type PageLike = any;
type LocatorLike = any;
type BrowserLike = any;
type BrowserContextLike = any;

type ParsedTable = {
  headers: string[];
  rows: string[][];
};

type PaymentAgentSummaryRow = {
  agentName: string;
  agentCodeOrWechat: string;
  orders: string;
  availableCredit: string;
  duePending: string;
  healthLabel: string;
  rawAgentCellText: string;
};

type AgentLedgerSnapshot = {
  agentName: string;
  kpis: {
    advancePayments: string;
    netCreditUsed: string;
    availableCredit: string;
    duePending: string;
    totalOrders: string;
  };
  creditActivityRows: Array<Record<string, string>>;
  advancePaymentRows: Array<Record<string, string>>;
  orderRows: Array<Record<string, string>>;
};

type OrderSnapshotRow = {
  orderNumber: string;
  wechatId: string;
  markaOrProduct: string;
  ctns: string;
  pcsPerCtn: string;
  totalPieces: string;
  pricePerPc: string;
  mainTotalAmount: string;
  customer: string;
  loadingDate: string;
  paidBy: string;
  rawMainTotalAmountText: string;
};

const ARTIFACTS_DIR = path.join(process.cwd(), "artifacts", "screen-truth-errors");

function normalizeText(value: string | null | undefined): string {
  return (value || "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function parseRenderedTable(root: LocatorLike): Promise<ParsedTable> {
  const table = root.locator("table").first();
  if (await table.count()) {
    const headers = (await table.locator("thead th").allInnerTexts()).map((value: string) => normalizeText(value));
    const rowCount = await table.locator("tbody tr").count();
    const rows: string[][] = [];

    for (let index = 0; index < rowCount; index += 1) {
      const values = (await table.locator("tbody tr").nth(index).locator("td").allInnerTexts()).map((value: string) =>
        normalizeText(value),
      );
      if (values.some(Boolean)) {
        rows.push(values);
      }
    }

    return { headers, rows };
  }

  return { headers: [], rows: [] };
}

async function getCardValueByLabel(root: LocatorLike, label: string): Promise<string> {
  const labelNode = root.getByText(label, { exact: true }).first();
  if (!(await labelNode.count())) {
    return "";
  }

  const card = labelNode.locator("xpath=ancestor::div[contains(@class,'rounded')][1]").first();
  const cardText = normalizeText(
    await card.innerText().catch(async () => labelNode.locator("xpath=..").first().innerText().catch(() => "")),
  );
  const lines = cardText
    .split("\n")
    .map((value) => normalizeText(value))
    .filter(Boolean)
    .filter((value) => value !== label);

  return lines[lines.length - 1] || "";
}

async function clickByTextSafe(root: LocatorLike, text: string): Promise<boolean> {
  const exactButton = root.getByRole?.("button", { name: text, exact: true });
  if (exactButton && await exactButton.count()) {
    await exactButton.first().click();
    return true;
  }

  const exactText = root.getByText?.(text, { exact: true });
  if (exactText && await exactText.count()) {
    await exactText.first().click();
    return true;
  }

  const fallback = root.getByText?.(text);
  if (fallback && await fallback.count()) {
    await fallback.first().click();
    return true;
  }

  return false;
}

async function closeModalSafe(page: PageLike, modal: LocatorLike): Promise<void> {
  await page.keyboard.press("Escape").catch(() => undefined);
  await modal.waitFor({ state: "hidden", timeout: 1500 }).catch(() => undefined);
  if (!(await modal.isVisible().catch(() => false))) {
    return;
  }

  const closeByText = await clickByTextSafe(modal, "Close");
  if (closeByText) {
    await modal.waitFor({ state: "hidden", timeout: 3000 }).catch(() => undefined);
  }
  if (!(await modal.isVisible().catch(() => false))) {
    return;
  }

  const closeButton = modal
    .locator("button")
    .filter({ has: modal.getByText(/close/i) })
    .first();
  if (await closeButton.count()) {
    await closeButton.click({ force: true }).catch(() => undefined);
    await modal.waitFor({ state: "hidden", timeout: 3000 }).catch(() => undefined);
  }
}

async function pauseForManualStep(message: string): Promise<void> {
  const rl = createInterface({ input, output });
  try {
    await rl.question(`${message}\nPress Enter to continue... `);
  } finally {
    rl.close();
  }
}

async function ensureArtifactsDir() {
  await mkdir(ARTIFACTS_DIR, { recursive: true });
}

async function saveFailureArtifacts(page: PageLike, slug: string, error: unknown) {
  await ensureArtifactsDir();
  const timestamp = new Date().toISOString().replace(/:/g, "-");
  const screenshotPath = path.join(ARTIFACTS_DIR, `${slug}-${timestamp}.png`);
  const errorPath = path.join(ARTIFACTS_DIR, `${slug}-${timestamp}.txt`);
  try {
    await page.screenshot({ path: screenshotPath, fullPage: true });
  } catch {}
  await writeFile(errorPath, String(error instanceof Error ? error.stack || error.message : error), "utf8");
}

function tableRowsToObjects(parsed: ParsedTable): Array<Record<string, string>> {
  return parsed.rows.map((row) =>
    Object.fromEntries(parsed.headers.map((header, index) => [header, normalizeText(row[index] || "")])),
  );
}

async function collectPagedSectionRows(section: LocatorLike): Promise<Array<Record<string, string>>> {
  const collected: Array<Record<string, string>> = [];
  const seenPages = new Set<string>();

  while (true) {
    const pageLabel = normalizeText(await section.locator("text=/Page \\d+ of \\d+/").first().textContent().catch(() => ""));
    if (pageLabel && seenPages.has(pageLabel)) break;
    if (pageLabel) seenPages.add(pageLabel);

    const parsed = await parseRenderedTable(section);
    collected.push(...tableRowsToObjects(parsed));

    const nextButton = section.getByRole("button", { name: "Next" });
    if (!(await nextButton.count())) break;
    if (await nextButton.isDisabled()) break;

    await nextButton.click();
    if (pageLabel) {
      await section.locator(`text=${pageLabel}`).waitFor({ state: "detached", timeout: 5000 }).catch(() => undefined);
    }
    await section.page().waitForTimeout(150);
  }

  return collected;
}

async function maybePauseForLogin(page: PageLike, warnings: string[]) {
  const manualLogin = (process.env.SCREEN_TRUTH_MANUAL_LOGIN || "").trim().toLowerCase();
  const shouldPause = manualLogin === "true" || manualLogin === "1";
  const loginSignals = await page.locator("input[type='password'], text=/login|sign in/i").count().catch(() => 0);
  if (shouldPause || loginSignals > 0) {
    warnings.push("Manual login pause triggered before data export.");
    await pauseForManualStep("Complete login in the opened browser window if needed.");
  }
}

async function isLoginScreen(page: PageLike): Promise<boolean> {
  const loginSignals = await page.locator("input[type='password'], text=/login|sign in|welcome back/i").count().catch(() => 0);
  return loginSignals > 0;
}

async function openPath(page: PageLike, appUrl: string, pathname: string) {
  const nextUrl = new URL(pathname, appUrl).toString();
  await page.goto(nextUrl, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle").catch(() => undefined);
}

async function extractPaymentAgents(page: PageLike, warnings: string[]) {
  await openPath(page, process.env.SCREEN_TRUTH_APP_URL!, "/payment-agents");
  if (await isLoginScreen(page)) {
    warnings.push("Payment Agents export skipped because the page redirected to login.");
    return { paymentAgents: [] as PaymentAgentSummaryRow[], agentLedgers: [] as AgentLedgerSnapshot[] };
  }
  const section = page.locator("section.card").filter({ has: page.locator("table thead th:text-is('Agent')") }).first();
  await section.waitFor({ state: "visible", timeout: 15000 });

  const rowCount = await section.locator("tbody tr").count();
  const summaryRows: PaymentAgentSummaryRow[] = [];

  for (let index = 0; index < rowCount; index += 1) {
    const row = section.locator("tbody tr").nth(index);
    const cells = row.locator("td");
    const agentCellText = normalizeText(await cells.nth(0).innerText().catch(() => ""));
    const lines = agentCellText
      .split("\n")
      .map((value) => normalizeText(value))
      .filter(Boolean);
    const healthLabel = ["Healthy", "Medium", "Low Credit", "No Advance"].find((label) => lines.includes(label)) || "";

    summaryRows.push({
      agentName: lines[0] || "",
      agentCodeOrWechat: lines[1] || "",
      orders: normalizeText(await cells.nth(1).innerText().catch(() => "")),
      availableCredit: normalizeText(await cells.nth(2).innerText().catch(() => "")),
      duePending: normalizeText(await cells.nth(3).innerText().catch(() => "")),
      healthLabel,
      rawAgentCellText: agentCellText,
    });
  }

  const ledgers: AgentLedgerSnapshot[] = [];
  for (let index = 0; index < rowCount; index += 1) {
    const row = section.locator("tbody tr").nth(index);
    const agentName = summaryRows[index]?.agentName || `row-${index + 1}`;
    try {
      const staleModal = page.locator("div.fixed.inset-0").filter({ has: page.getByText("Credit Activity", { exact: true }) }).last();
      if (await staleModal.isVisible().catch(() => false)) {
        await closeModalSafe(page, staleModal);
      }

      await row.getByRole("button", { name: "View Ledger" }).click({ force: true });
      const modal = page.locator("div.fixed.inset-0").filter({ has: page.getByText("Credit Activity", { exact: true }) }).last();
      await modal.waitFor({ state: "visible", timeout: 15000 });

      const creditActivitySection = modal.locator("section").filter({ has: modal.getByText("Credit Activity", { exact: true }) }).first();
      const advancePaymentsSection = modal.locator("section").filter({ has: modal.getByText("Advance Payments", { exact: true }) }).first();
      const ordersSection = modal.locator("section").filter({ has: modal.getByText("Orders", { exact: true }) }).last();

      ledgers.push({
        agentName,
        kpis: {
          advancePayments: await getCardValueByLabel(modal, "Advance Payments"),
          netCreditUsed: await getCardValueByLabel(modal, "Net Credit Used"),
          availableCredit: await getCardValueByLabel(modal, "Available Credit"),
          duePending: await getCardValueByLabel(modal, "Due / Pending"),
          totalOrders: await getCardValueByLabel(modal, "Total Orders"),
        },
        creditActivityRows: await collectPagedSectionRows(creditActivitySection),
        advancePaymentRows: await collectPagedSectionRows(advancePaymentsSection),
        orderRows: await collectPagedSectionRows(ordersSection),
      });

      await closeModalSafe(page, modal);
      await page.waitForTimeout(120);
    } catch (error) {
      warnings.push(`Failed to capture ledger modal for payment agent "${agentName}".`);
      await saveFailureArtifacts(page, `payment-agent-ledger-${index + 1}`, error);
      try {
        const modal = page.locator("div.fixed.inset-0").filter({ has: page.getByText("Credit Activity", { exact: true }) }).last();
        await closeModalSafe(page, modal);
      } catch {}
    }
  }

  return { paymentAgents: summaryRows, agentLedgers: ledgers };
}

async function extractOrders(page: PageLike) {
  await openPath(page, process.env.SCREEN_TRUTH_APP_URL!, "/orders");
  if (await isLoginScreen(page)) {
    return { rows: [] as OrderSnapshotRow[], warning: "Orders export skipped because the page redirected to login." };
  }

  const section = page.locator("section.card").filter({ has: page.getByText("Main Total Amount", { exact: true }) }).last();
  await section.waitFor({ state: "visible", timeout: 15000 });

  const rows: OrderSnapshotRow[] = [];
  const seenPages = new Set<string>();

  while (true) {
    const pageLabel = normalizeText(await page.locator("text=/Page \\d+ of \\d+/").last().textContent().catch(() => ""));
    if (pageLabel && seenPages.has(pageLabel)) break;
    if (pageLabel) seenPages.add(pageLabel);

    const cards = section.locator(":scope .space-y-2 > div.rounded-lg");
    const cardCount = await cards.count();

    for (let cardIndex = 0; cardIndex < cardCount; cardIndex += 1) {
      const card = cards.nth(cardIndex);
      const cellLocator = card.locator(":scope > div.grid > *");
      const cellCount = await cellLocator.count();
      const cells: string[] = [];

      for (let cellIndex = 0; cellIndex < cellCount; cellIndex += 1) {
        cells.push(normalizeText(await cellLocator.nth(cellIndex).innerText().catch(() => "")));
      }

      const amountText = cells[8] || "";
      const amountLines = amountText
        .split("\n")
        .map((value) => normalizeText(value))
        .filter(Boolean);

      rows.push({
        orderNumber: normalizeText(cells[0] || ""),
        wechatId: normalizeText(cells[1] || ""),
        markaOrProduct: normalizeText(cells[3] || ""),
        ctns: normalizeText(cells[4] || ""),
        pcsPerCtn: normalizeText(cells[5] || ""),
        totalPieces: normalizeText(cells[6] || ""),
        pricePerPc: normalizeText(cells[7] || ""),
        mainTotalAmount: normalizeText(amountLines[0] || amountText),
        customer: normalizeText(cells[9] || ""),
        loadingDate: normalizeText(cells[10] || ""),
        paidBy: normalizeText(cells[11] || ""),
        rawMainTotalAmountText: normalizeText(amountText),
      });
    }

    const nextButton = page.getByRole("button", { name: "Next" }).last();
    if (!(await nextButton.count())) break;
    if (await nextButton.isDisabled()) break;
    await nextButton.click();
    await page.waitForTimeout(150);
  }

  return { rows, warning: "" };
}

async function main() {
  const appUrl = (process.env.SCREEN_TRUTH_APP_URL || "").trim();
  if (!appUrl) {
    throw new Error("SCREEN_TRUTH_APP_URL is required.");
  }

  const playwrightModuleName = "@playwright/test";
  const playwright = await import(playwrightModuleName);
  const chromium = (playwright as any).chromium;
  if (!chromium) {
    throw new Error("Playwright chromium launcher is unavailable.");
  }

  const browser: BrowserLike = await chromium.launch({
    headless: (process.env.SCREEN_TRUTH_HEADLESS || "").trim().toLowerCase() === "true",
  });
  const context: BrowserContextLike = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page: PageLike = await context.newPage();
  const warnings: string[] = [];

  try {
    await page.goto(appUrl, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await maybePauseForLogin(page, warnings);

    const { paymentAgents, agentLedgers } = await extractPaymentAgents(page, warnings);
    const ordersResult = await extractOrders(page);
    if (ordersResult.warning) {
      warnings.push(ordersResult.warning);
    }
    const orders = ordersResult.rows;

    const generatedAt = new Date().toISOString();
    const snapshot = {
      generatedAt,
      appUrl,
      paymentAgents,
      agentLedgers,
      orders,
      warnings,
    };

    const safeTimestamp = generatedAt.slice(0, 16).replace(/:/g, "-");
    const outputPath = path.join(process.cwd(), `screen-truth-snapshot-${safeTimestamp}.json`);
    await writeFile(outputPath, JSON.stringify(snapshot, null, 2), "utf8");
    console.log(`Screen truth snapshot saved to ${outputPath}`);
  } catch (error) {
    await saveFailureArtifacts(page, "screen-truth-export", error);
    throw error;
  } finally {
    await context.close().catch(() => undefined);
    await browser.close().catch(() => undefined);
  }
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
