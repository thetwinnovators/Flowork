// Federal WH-347 form variant
// Selectors are stubs — inspect the actual portal and update these
export const federalVariant = {
  name: 'Federal WH-347',
  selectors: {
    usernameInput: '#username, input[name="username"]',
    passwordInput: '#password, input[type="password"]',
    loginButton: 'button[type="submit"], #loginBtn',
    wh347Link: 'a[href*="wh347"], a:has-text("Certified Payroll")',
    formContainer: '#wh347-form, .payroll-form',
    projectNameInput: '#projectName, input[name="project_name"]',
    contractNumberInput: '#contractNumber, input[name="contract_number"]',
    weekEndingInput: '#weekEnding, input[name="week_ending"]',
    employeeRowTemplate: '.employee-row',
    employeeNameInput: '.employee-name',
    classificationInput: '.classification',
    hoursInput: '.hours-worked',
    rateInput: '.hourly-rate',
    addRowButton: '#addEmployee, button:has-text("Add Row")',
    submitterNameInput: '#submitterName, input[name="submitter_name"]',
    submitterTitleInput: '#submitterTitle, input[name="submitter_title"]',
    certificationCheckbox: '#certify, input[name="certification"]',
    reviewButton: '#reviewBtn, button:has-text("Preview"), button:has-text("Review")',
    submitButton: '#submitBtn, button:has-text("Submit")',
    confirmationElement: '.confirmation-number, #confirmationNumber',
  },
}
