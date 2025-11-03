import "core-js/stable";
import "regenerator-runtime/runtime";
import "./index.css";

import {
  enableValidation,
  validationSettings,
  resetValidationState,
  resetFormAfterSubmit,
} from "../scripts/validation.js";
import Api from "../utils/Api.js";
import { withSaving, withDeleting } from "../utils/loading.js";

import likeIcon from "../images/Like-Icon.svg";
import likeActive from "../images/liked_active.png";
import likeActiveHover from "../images/liked_active_hover.png";
import closeDark from "../images/close-btn-icon.svg";
import deleteIcon from "../images/delete.png";
import deleteHover from "../images/delete_hover.png";

const api = new Api({
  baseUrl: "https://around-api.en.tripleten-services.com/v1",
  headers: {
    authorization: "YOUR_TOKEN_HERE",
    "Content-Type": "application/json",
  },
});

const cardsContainer = document.querySelector(".cards__list");
const cardTemplate = document.querySelector("#card-template");

const profileNameEl = document.querySelector(".profile__name");
const profileAboutEl =
  document.querySelector(".profile__about") ||
  document.querySelector(".profile__description");
const profileAvatarEl = document.querySelector(".profile__avatar");

const editProfileModal = document.querySelector("#edit-profile-modal");
const editProfileForm = document.querySelector("#edit-profile-form");
const nameInput = editProfileForm.querySelector("input[name='name']");
const aboutInput = editProfileForm.querySelector("input[name='about']");

const addCardModal = document.querySelector("#new-post-modal");
const addCardForm = document.querySelector("#add-card-form");
const cardNameInput = addCardForm.querySelector("input[name='name']");
const cardLinkInput = addCardForm.querySelector("input[name='link']");

const avatarModal = document.querySelector("#avatar-modal");
const avatarForm = document.querySelector("#avatar-form");
const avatarInput = avatarForm.querySelector("input[name='avatar']");

const deleteModal = document.querySelector("#delete-modal");
const deleteForm = document.querySelector("#delete-form");
const deleteBtn = deleteForm.querySelector("button[type='submit']");

const editBtn = document.querySelector(".profile__edit-btn");
const addBtn = document.querySelector(".profile__add-btn");
const avatarEditBtn = document.querySelector(".profile__avatar-edit-btn");

const previewModal = document.querySelector("#preview-modal");
const previewImg = previewModal.querySelector(".modal__image");
const previewCaption = previewModal.querySelector(".modal__caption");
const previewCloseBtn = previewModal.querySelector(".modal__close-btn");

let selectedCard = null;
let selectedCardId = null;

document.addEventListener("DOMContentLoaded", () => {
  enableValidation(validationSettings);
});

function openModal(modal) {
  modal.classList.add("modal_is-opened");
  document.addEventListener("keydown", closeOnEscape);
}

function closeModal(modal) {
  modal.classList.remove("modal_is-opened");
  document.removeEventListener("keydown", closeOnEscape);
}

function closeOnEscape(evt) {
  if (evt.key === "Escape") {
    const opened = document.querySelector(".modal_is-opened");
    opened && closeModal(opened);
  }
}

document.querySelectorAll(".modal").forEach((m) =>
  m.addEventListener("mousedown", (e) => {
    if (e.target === e.currentTarget) closeModal(m);
  })
);

function setProfile({ name, about, avatar }) {
  profileNameEl.textContent = name;
  profileAboutEl.textContent = about;
  profileAvatarEl.src = avatar;
}

function createCardEl(card) {
  const el = cardTemplate.content.querySelector(".card").cloneNode(true);
  const img = el.querySelector(".card__image");
  const title = el.querySelector(".card__title");
  const likeBtn = el.querySelector(".card__like-btn");
  const deleteBtn = el.querySelector(".card__delete-btn");
  const likeCount = el.querySelector(".card__like-count");

  el.dataset.cardId = card._id;
  title.textContent = card.name;
  img.src = card.link;
  img.alt = card.name;
  likeCount.textContent = card.likes?.length || 0;

  likeBtn.addEventListener("click", () => {
    const liked = likeBtn.classList.contains("card__like-btn_active");
    const req = liked ? api.unlikeCard(card._id) : api.likeCard(card._id);
    req
      .then((data) => {
        likeBtn.classList.toggle("card__like-btn_active", data.isLiked);
        likeCount.textContent = data.likes.length;
      })
      .catch(console.error);
  });

  deleteBtn.addEventListener("click", () => {
    selectedCard = el;
    selectedCardId = card._id;
    openModal(deleteModal);
  });

  img.addEventListener("click", () => {
    previewImg.src = card.link;
    previewImg.alt = card.name;
    previewCaption.textContent = card.name;
    openModal(previewModal);
  });

  return el;
}

function renderCards(cards) {
  cardsContainer.innerHTML = "";
  cards.forEach((c) => cardsContainer.append(createCardEl(c)));
}

api
  .getAppData()
  .then(([user, cards]) => {
    setProfile(user);
    renderCards(cards);
  })
  .catch(console.error);

editBtn.addEventListener("click", () => {
  nameInput.value = profileNameEl.textContent;
  aboutInput.value = profileAboutEl.textContent;
  resetValidationState(editProfileForm, validationSettings);
  openModal(editProfileModal);
});

editProfileForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const done = withSaving(
    editProfileForm.querySelector(".modal__submit-btn"),
    "Saving..."
  );
  api
    .updateUser({ name: nameInput.value, about: aboutInput.value })
    .then((u) => {
      setProfile(u);
      closeModal(editProfileModal);
    })
    .catch(console.error)
    .finally(done);
});

addBtn.addEventListener("click", () => {
  resetValidationState(addCardForm, validationSettings);
  openModal(addCardModal);
});

addCardForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const done = withSaving(
    addCardForm.querySelector(".modal__submit-btn"),
    "Saving..."
  );
  api
    .addCard({ name: cardNameInput.value, link: cardLinkInput.value })
    .then((c) => {
      cardsContainer.prepend(createCardEl(c));
      closeModal(addCardModal);
      resetFormAfterSubmit(addCardForm);
    })
    .catch(console.error)
    .finally(done);
});

avatarEditBtn.addEventListener("click", () => {
  resetValidationState(avatarForm, validationSettings);
  openModal(avatarModal);
});

avatarForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const done = withSaving(
    avatarForm.querySelector(".modal__submit-btn"),
    "Saving..."
  );
  api
    .updateAvatar({ avatar: avatarInput.value })
    .then((u) => {
      setProfile(u);
      closeModal(avatarModal);
      resetFormAfterSubmit(avatarForm);
    })
    .catch(console.error)
    .finally(done);
});

deleteForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!selectedCardId) return;
  const done = withDeleting(deleteBtn, "Deleting...");
  api
    .deleteCard(selectedCardId)
    .then(() => {
      selectedCard.remove();
      closeModal(deleteModal);
    })
    .catch(console.error)
    .finally(() => {
      done();
      selectedCard = null;
      selectedCardId = null;
    });
});

previewCloseBtn.addEventListener("click", () => closeModal(previewModal));
