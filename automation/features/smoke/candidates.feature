Feature: Candidate Management

  Background:
    Given the recruiter is on the vacancies page
    And a vacancy "QA Automation Engineer" exists

  Scenario: Add a candidate to an existing vacancy
    When they click the "Add Candidate" button for the "QA Automation Engineer" vacancy
    And they fill in the candidate form with their details:
      | firstName | Test                 |
      | lastName  | Candidate            |
      | email     | test@example.com     |
    And they submit the candidate form
    Then they navigate to the candidates page for "QA Automation Engineer"
    And the candidate "Test Candidate" should have the status "contactado"
