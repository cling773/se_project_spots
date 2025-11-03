export const validationSettings = {
  formSelector: ".modal__form",
  inputSelector: ".modal__input",
  submitButtonSelector: ".modal__submit-btn",
  inactiveButtonClass: "modal__submit-btn_disabled",
  inputErrorClass: "modal__input_type_error",
  errorClass: "modal__error_visible",
};

function showInputError(formElement, inputElement, config) {
  const errorElement = formElement.querySelector(`#${inputElement.id}-error`);
  if (!errorElement) return;
  inputElement.classList.add(config.inputErrorClass);
  errorElement.textContent = inputElement.validationMessage;
  errorElement.classList.add(config.errorClass);
}

function hideInputError(formElement, inputElement, config) {
  const errorElement = formElement.querySelector(`#${inputElement.id}-error`);
  if (!errorElement) return;
  inputElement.classList.remove(config.inputErrorClass);
  errorElement.textContent = "";
  errorElement.classList.remove(config.errorClass);
}

function checkInputValidity(formElement, inputElement, config) {
  if (!inputElement.validity.valid) {
    showInputError(formElement, inputElement, config);
  } else {
    hideInputError(formElement, inputElement, config);
  }
}

function hasInvalidInput(inputList) {
  return inputList.some((i) => !i.validity.valid);
}

function toggleButtonState(inputList, button, config) {
  if (hasInvalidInput(inputList)) {
    button.classList.add(config.inactiveButtonClass);
    button.disabled = true;
  } else {
    button.classList.remove(config.inactiveButtonClass);
    button.disabled = false;
  }
}

function setEventListeners(formElement, config) {
  const inputList = Array.from(
    formElement.querySelectorAll(config.inputSelector)
  );
  const button = formElement.querySelector(config.submitButtonSelector);
  toggleButtonState(inputList, button, config);
  inputList.forEach((input) =>
    input.addEventListener("input", () => {
      checkInputValidity(formElement, input, config);
      toggleButtonState(inputList, button, config);
    })
  );
}

export function enableValidation(config) {
  document.querySelectorAll(config.formSelector).forEach((f) => {
    f.setAttribute("novalidate", "true");
    setEventListeners(f, config);
  });
}

export function resetValidationState(form, config = validationSettings) {
  const inputs = Array.from(form.querySelectorAll(config.inputSelector));
  const btn = form.querySelector(config.submitButtonSelector);
  inputs.forEach((i) => hideInputError(form, i, config));
  toggleButtonState(inputs, btn, config);
}

export function resetFormAfterSubmit(form, config = validationSettings) {
  form.reset();
  resetValidationState(form, config);
}
