import { expect, test } from "@playwright/test";

const title = "How street trees shape summer walking routes";
const authors = "Imani Ellis and Arjun Patel";
const report = "The route comparison is clear. Please explain how you accounted for weather across observation days.";

test("an editor and reviewer complete a blinded handoff", async ({ page, browser }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start the demo" }).click();
  await expect(page.getByRole("heading", { name: "Editorial desk" })).toBeVisible();

  await page.getByRole("searchbox", { name: "Search manuscripts" }).fill("street trees");
  await page.getByRole("button", { name: "Filter" }).click();
  await expect(page.getByText("1 of 6 manuscripts")).toBeVisible();
  await page.getByRole("link", { name: title }).click();

  await expect(page.getByText(authors)).toBeVisible();
  await expect(page.getByRole("button", { name: "Record decision" })).toHaveCount(0);
  const manuscriptUrl = page.url();

  await page.getByRole("button", { name: "Assign reviewer" }).click();
  const invitation = page.getByRole("link", { name: /Open reviewer invitation/ });
  await expect(invitation).toBeVisible();
  const href = await invitation.getAttribute("href");
  if (!href) throw new Error("The reviewer invitation has no URL.");

  const reviewer = await browser.newContext();
  try {
    const reviewPage = await reviewer.newPage();
    const response = await reviewPage.goto(new URL(href, manuscriptUrl).href);
    if (!response?.ok()) throw new Error("The reviewer invitation failed to load.");
    expect(await response.text()).not.toContain(authors);
    await reviewPage.getByRole("button", { name: "Open review" }).click();
    await expect(reviewPage.getByRole("heading", { name: title })).toBeVisible();
    await expect(reviewPage.getByText(authors)).toHaveCount(0);
    const reviewerDocument = await reviewPage.reload();
    if (!reviewerDocument?.ok()) throw new Error("The blinded manuscript failed to load.");
    expect(await reviewerDocument.text()).not.toContain(authors);

    const secondTab = await reviewer.newPage();
    await secondTab.goto(reviewPage.url());
    const duplicate = "This second submission must produce the same single stored review as the first submission.";
    for (const [tab, body] of [[reviewPage, report], [secondTab, duplicate]] as const) {
      await tab.getByLabel("Recommendation").selectOption("revise");
      await tab.getByRole("textbox", { name: "Review report" }).fill(body);
    }

    await Promise.all([reviewPage, secondTab].map((tab) =>
      tab.getByRole("button", { name: "Submit review" }).click()));
    for (const tab of [reviewPage, secondTab]) {
      await expect(tab.getByRole("heading", { name: "Review submitted" })).toBeVisible();
    }
    const submittedReport = /The route comparison is clear|This second submission must produce/;
    expect(await reviewPage.getByText(submittedReport).textContent())
      .toBe(await secondTab.getByText(submittedReport).textContent());

    await reviewPage.goto(manuscriptUrl);
    await expect(reviewPage.getByRole("heading", { name: "Peer Review Desk" })).toBeVisible();
  } finally {
    await reviewer.close();
  }

  await page.reload();
  await expect(page.getByText("Review submitted", { exact: true })).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Review report" })).toBeVisible();
  await page.getByLabel("Decision", { exact: true }).selectOption("revise");
  const rationale = "Please clarify weather controls in the methods section.";
  await page.getByRole("textbox", { name: "Reason for decision" }).fill(rationale);
  await page.getByRole("button", { name: "Record decision" }).click();

  await expect(page.getByText(rationale)).toBeVisible();
  await expect(page.getByText("Decision recorded", { exact: true })).toHaveCount(1);
  await page.reload();
  await expect(page.getByText(rationale)).toBeVisible();
});

test("a second demo workspace cannot open the first workspace's manuscript", async ({ page, browser }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start the demo" }).click();
  await page.getByRole("link", { name: title }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  const other = await browser.newContext();
  try {
    const otherPage = await other.newPage();
    await otherPage.goto(new URL("/", page.url()).href);
    await otherPage.getByRole("button", { name: "Start the demo" }).click();
    await expect(otherPage.getByRole("heading", { name: "Editorial desk" })).toBeVisible();
    await otherPage.goto(page.url());
    await expect(otherPage.getByRole("heading", { name: "Page unavailable" })).toBeVisible();
  } finally {
    await other.close();
  }
});
