const { BasePage } = require('./BasePage');

class VacanciesPage extends BasePage {
  constructor(page) {
    super(page);
    this.table = '[data-testid="vacancies-table"]';
    this.createVacancyBtn = '[data-testid="btn-create-vacancy"]';
    this.nameInput = '[data-testid="input-vacancy-name"]';
    this.areaInput = '[data-testid="input-vacancy-area"]';
    this.locationInput = '[data-testid="input-vacancy-location"]';
    this.descriptionInput = '[data-testid="input-vacancy-description"]';
    this.submitBtn = '[data-testid="btn-submit-vacancy"]';
  }

  async open() {
    await this.goto('/');
    await this.page.waitForSelector(this.table, { timeout: 15000 });
  }

  async hasVacancy(vacancyName) {
    return await this.page.evaluate((name) => {
      const rows = Array.from(document.querySelectorAll('tr[data-testid^="vacancy-row-"]'));
      return rows.some((row) => row.textContent.includes(name));
    }, vacancyName);
  }

  async openCreateModal() {
    await this.page.click(this.createVacancyBtn);
  }

  async fillForm({ name, area, location, description }) {
    await this.page.fill(this.nameInput, name);
    await this.page.fill(this.areaInput, area);
    await this.page.fill(this.locationInput, location);
    await this.page.fill(this.descriptionInput, description);
  }

  async submitForm() {
    await this.page.click(this.submitBtn);
  }

  async createVacancy(details) {
    await this.openCreateModal();
    await this.fillForm(details);
    await this.submitForm();
    await this.page.waitForFunction(
      (n) => Array.from(document.querySelectorAll('tr[data-testid^="vacancy-row-"]'))
        .some((row) => row.textContent.includes(n)),
      details.name,
      { timeout: 10000 }
    );
  }

  async ensureVacancyExists(name, defaults = {}) {
    await this.open();
    if (await this.hasVacancy(name)) return;
    await this.createVacancy({
      name,
      area: defaults.area || 'Engineering',
      location: defaults.location || 'Remote',
      description: defaults.description || 'Role description',
    });
  }

  async getVacancyId(vacancyName) {
    const id = await this.page.evaluate((name) => {
      const rows = Array.from(document.querySelectorAll('tr[data-testid^="vacancy-row-"]'));
      const row = rows.find((r) => r.textContent.includes(name));
      const testid = row?.getAttribute('data-testid');
      return testid ? testid.replace('vacancy-row-', '') : null;
    }, vacancyName);
    if (!id) throw new Error(`Vacancy "${vacancyName}" not found in vacancies table`);
    return id;
  }

  async clickAddCandidate(vacancyName) {
    const vacancyId = await this.getVacancyId(vacancyName);
    await this.page.click(`[data-testid="btn-add-candidate-${vacancyId}"]`);
    return vacancyId;
  }

  async getTableContent() {
    return await this.page.textContent(this.table);
  }
}

module.exports = { VacanciesPage };
