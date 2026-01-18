*** Settings ***
Library    RequestsLibrary
Library    Collections

*** Variables ***
${BASE_URL}    http://localhost:8000

*** Test Cases ***
Verify Backend Is Alive And AI Responds
    [Documentation]    Checks if the backend is running and AI returns a string.
    Create Session    nexus    ${BASE_URL}
    ${response}=      GET On Session    nexus    /analyze
    Should Be Equal As Strings    ${response.status_code}    200
    
    # Check if JSON contains AI analysis
    ${json}=    Set Variable    ${response.json()}
    Dictionary Should Contain Key    ${json}    ai_analysis
    Log    AI Response was: ${json['ai_analysis']}