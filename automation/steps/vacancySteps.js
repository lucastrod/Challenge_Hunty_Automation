const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('the recruiter is on the vacancies page', async function () {
  await this.vacanciesPage.open();
});

Given('a vacancy {string} exists', async function (vacancyName) {
  await this.vacanciesPage.ensureVacancyExists(vacancyName);
});

When('they click on the {string} button', async function (_label) {
  await this.vacanciesPage.openCreateModal();
});

When('they fill in the vacancy form with the following details:', async function (table) {
  this.vacancyData = table.rowsHash();
  await this.vacanciesPage.fillForm(this.vacancyData);
});

When('they submit the vacancy form', async function () {
  await this.vacanciesPage.submitForm();
});

Then('the vacancy {string} should appear in the vacancies table', async function (name) {
  expect(await this.vacanciesPage.hasVacancy(name)).toBeTruthy();
});
