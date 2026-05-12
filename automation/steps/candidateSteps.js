const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

function buildUniqueName(firstName, lastName) {
  const suffix = Date.now().toString().slice(-6);
  return {
    firstName,
    lastName: `${lastName} ${suffix}`,
    displayName: `${firstName} ${lastName} ${suffix}`,
    suffix,
  };
}

Given('a candidate {string} with their phone number is added to the {string} vacancy', async function (candidateName, vacancyName) {
  const [firstName, lastName] = candidateName.split(' ');
  const unique = buildUniqueName(firstName, lastName);
  this.candidateUniqueName = unique.displayName;

  await this.vacanciesPage.open();
  const vacancyId = await this.vacanciesPage.clickAddCandidate(vacancyName);
  this.currentVacancyId = vacancyId;

  await this.candidatesPage.submitNewCandidate({
    firstName: unique.firstName,
    lastName: unique.lastName,
    phone: this.config.candidatePhone,
    email: 'test@test.com',
  });
});

When('they navigate to the candidates page for {string}', async function (vacancyName) {
  await this.vacanciesPage.open();
  const vacancyId = await this.vacanciesPage.getVacancyId(vacancyName);
  await this.candidatesPage.openForVacancy(vacancyId);
});

Given("the candidate's initial status is {string}", { timeout: 30000 }, async function (status) {
  const observed = await this.candidatesPage.waitForCandidateRow(this.candidateUniqueName);
  expect(observed).toBe(status.toLowerCase());
});

When('the recruiter refreshes the candidates list', async function () {
  await this.candidatesPage.refresh();
});

When('they click the {string} button for the {string} vacancy', async function (_label, vacancyName) {
  await this.vacanciesPage.clickAddCandidate(vacancyName);
});

When('they fill in the candidate form with their details:', async function (dataTable) {
  const data = dataTable.rowsHash();
  const unique = buildUniqueName(data.firstName, data.lastName);
  this.candidateUniqueName = unique.displayName;
  await this.candidatesPage.fillForm({
    firstName: unique.firstName,
    lastName: unique.lastName,
    phone: this.config.candidatePhone,
    email: data.email,
  });
});

When('they submit the candidate form', async function () {
  await this.candidatesPage.submitForm();
});

Then('the candidate {string} should have the status {string}', { timeout: 60000 }, async function (_name, status) {
  const reached = await this.candidatesPage.waitForStatus(this.candidateUniqueName, status);
  expect(reached).toBeTruthy();
});
