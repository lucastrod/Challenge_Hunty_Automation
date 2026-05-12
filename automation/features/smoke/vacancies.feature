Feature: Vacancy Management

  Scenario: Create a new vacancy successfully
    Given the recruiter is on the vacancies page
    When they click on the "New Vacancy" button
    And they fill in the vacancy form with the following details:
      | name        | QA Automation Engineer |
      | area        | Engineering            |
      | location    | Remote                 |
      | description | Looking for a QA       |
    And they submit the vacancy form
    Then the vacancy "QA Automation Engineer" should appear in the vacancies table
