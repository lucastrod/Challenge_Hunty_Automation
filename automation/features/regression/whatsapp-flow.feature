Feature: WhatsApp Qualification Flow

  Background:
    Given a vacancy "Senior QA" exists
    And a candidate "Alice Smith" with their phone number is added to the "Senior QA" vacancy
    And they navigate to the candidates page for "Senior QA"
    And the candidate's initial status is "contactado"

  Scenario: Candidate accepted and approved
    When the candidate receives a WhatsApp message and replies "Acepto"
    And the recruiter refreshes the candidates list
    Then the candidate "Alice Smith" should have the status "conversando"
    When the candidate receives a WhatsApp message asking for experience and replies "6"
    And the recruiter refreshes the candidates list
    Then the candidate "Alice Smith" should have the status "aprobado"

  Scenario: Candidate rejected
    When the candidate receives a WhatsApp message and replies "No acepto"
    And the recruiter refreshes the candidates list
    Then the candidate "Alice Smith" should have the status "descalificado"

  Scenario: Candidate accepted but disqualified by experience
    When the candidate receives a WhatsApp message and replies "Acepto"
    And the recruiter refreshes the candidates list
    Then the candidate "Alice Smith" should have the status "conversando"
    When the candidate receives a WhatsApp message asking for experience and replies "3"
    And the recruiter refreshes the candidates list
    Then the candidate "Alice Smith" should have the status "descalificado"

  Scenario: Candidate provides invalid experience input then valid input
    When the candidate receives a WhatsApp message and replies "Acepto"
    And the recruiter refreshes the candidates list
    Then the candidate "Alice Smith" should have the status "conversando"
    When the candidate receives a WhatsApp message asking for experience and replies "texto invalido"
    And the recruiter refreshes the candidates list
    Then the candidate "Alice Smith" should have the status "conversando"
    When the candidate receives a WhatsApp message asking for experience and replies "6"
    And the recruiter refreshes the candidates list
    Then the candidate "Alice Smith" should have the status "aprobado"
