const { BasePage } = require('./BasePage');

class CandidatesPage extends BasePage {
  constructor(page) {
    super(page);
    this.table = '[data-testid="candidates-table"]';
    this.refreshBtn = '[data-testid="btn-refresh-candidates"]';
    this.nameInput = '[data-testid="input-candidate-name"]';
    this.lastNameInput = '[data-testid="input-candidate-lastname"]';
    this.phoneInput = '[data-testid="input-candidate-phone"]';
    this.emailInput = '[data-testid="input-candidate-email"]';
    this.submitBtn = '[data-testid="btn-submit-candidate"]';
  }

  async openForVacancy(vacancyId) {
    await this.goto(`/vacancies/${vacancyId}/candidates`);
    await this.page.waitForSelector(this.table, { timeout: 15000 });
  }

  async fillForm({ firstName, lastName, phone, email }) {
    await this.page.fill(this.nameInput, firstName);
    await this.page.fill(this.lastNameInput, lastName);
    await this.page.fill(this.phoneInput, phone);
    await this.page.fill(this.emailInput, email);
  }

  async submitForm() {
    await this.page.click(this.submitBtn);
  }

  async submitNewCandidate(details) {
    await this.fillForm(details);
    await this.submitForm();
  }

  async refresh() {
    await this.page.click(this.refreshBtn);
  }

  /**
   * Returns the lowercase status text for the candidate whose row contains `displayName`,
   * or null if the row or the status badge is not yet rendered.
   */
  async getStatus(displayName) {
    return await this.page.evaluate((name) => {
      const rows = Array.from(document.querySelectorAll('tr[data-testid^="candidate-row-"]'));
      const row = rows.find((r) => r.textContent.includes(name));
      const badge = row?.querySelector('[data-testid^="candidate-status-"]');
      return badge?.textContent?.trim()?.toLowerCase() || null;
    }, displayName);
  }

  async waitForCandidateRow(displayName, { timeout = 10000, interval = 1000 } = {}) {
    const status = await this.pollUntil(
      async () => await this.getStatus(displayName),
      { timeout, interval }
    );
    if (!status) {
      throw new Error(`Candidate row "${displayName}" did not appear within ${timeout}ms`);
    }
    return status;
  }

  async waitForStatus(displayName, expectedStatus, { timeout = 40000, interval = 2000 } = {}) {
    const expected = expectedStatus.toLowerCase();
    const start = Date.now();
    let attempt = 0;
    let current = null;
    while (Date.now() - start < timeout) {
      attempt += 1;
      try {
        await this.refresh();
      } catch {}
      current = await this.getStatus(displayName);
      console.log(`[CandidatesPage] Attempt ${attempt} — "${displayName}": "${current}" (expecting "${expected}")`);
      if (current === expected) return true;
      await this.page.waitForTimeout(interval);
    }
    return false;
  }
}

module.exports = { CandidatesPage };
