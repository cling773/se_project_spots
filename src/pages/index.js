import "./index.css";

import {
  enableValidation,
  validationSettings,
  resetValidationState,
  resetFormAfterSubmit,
} from "../scripts/validation.js";

import img1 from "../images/1-photo-by-moritz-feldmann-from-pexels.jpg";
import img2 from "../images/2-photo-by-ceiline-from-pexels.jpg";
import img3 from "../images/3-photo-by-tubanur-dogan-from-pexels.jpg";
import img4 from "../images/4-photo-by-maurice-laschet-from-pexels.jpg";
import img5 from "../images/5-photo-by-van-anh-nguyen-from-pexels.jpg";
import img6 from "../images/6-photo-by-moritz-feldmann-from-pexels.jpg";

import closeIcon from "../images/preview_close.png";
import likeIcon from "../images/Like-Icon.svg";
import likeActive from "../images/liked_active.png";
import likeActiveHover from "../images/liked_active_hover.png";
import closeDark from "../images/close-btn-icon.svg";
import deleteIcon from "../images/delete.png";
import deleteHover from "../images/delete_hover.png";

document.addEventListener("DOMContentLoaded", () => {
  enableValidation(validationSettings);
});

function wireDeleteButton(btn, cardElement) {
  if (!btn) return;
  btn.style.backgroundImage = `url(${deleteIcon})`;
  btn.style.backgroundRepeat = "no-repeat";
  btn.style.backgroundSize = "contain";
  btn.style.backgroundPosition = "center";
  btn.style.opacity = "0.85";

  btn.addEventListener("mouseenter", () => {
    btn.style.backgroundImage = `url(${deleteHover})`;
    btn.style.opacity = "1";
  });
  btn.addEventListener("mouseleave", () => {
    btn.style.backgroundImage = `url(${deleteIcon})`;
    btn.style.opacity = "0.85";
  });

  btn.addEventListener("click", () => {
    cardElement.remove();
  });
}

function wireLikeButton(btn) {
  if (!btn) return;

  btn.style.backgroundRepeat = "no-repeat";
  btn.style.backgroundSize = "contain";
  btn.style.backgroundPosition = "center";

  const setIcon = () => {
    btn.style.backgroundImage = btn.classList.contains("card__like-btn_active")
      ? `url(${likeActive})`
      : `url(${likeIcon})`;
  };

  setIcon();

  btn.addEventListener("mouseenter", () => {
    if (btn.classList.contains("card__like-btn_active")) {
      btn.style.backgroundImage = `url(${likeActiveHover})`;
    }
  });

  btn.addEventListener("mouseleave", setIcon);

  btn.addEventListener("click", () => {
    btn.classList.toggle("card__like-btn_active");
    setIcon();
  });
}

document.querySelectorAll(".modal__close-btn").forEach((btn) => {
  if (!btn.closest("#preview-modal")) {
    btn.style.backgroundImage = `url(${closeDark})`;
    btn.style.backgroundRepeat = "no-repeat";
    btn.style.backgroundSize = "contain";
    btn.style.backgroundPosition = "center";
  }
});

document.querySelectorAll(".card__like-btn").forEach(wireLikeButton);

const initialCards = [
  { name: "Val Thorens", link: img1 },
  { name: "Restaurant terrace", link: img2 },
  { name: "An outdoor cafe", link: img3 },
  {
    name: "A very long bridge, over the forest in the middle of the jungle",
    link: img4,
  },
  { name: "Tunnel with morning light", link: img5 },
  { name: "Mountain house", link: img6 },
];

const cardsContainer = document.querySelector(".cards__list");
const cardTemplate = document.querySelector("#card-template");

const editProfileBtn = document.querySelector(".profile__edit-btn");
const editProfileModal = document.querySelector("#edit-profile-modal");
const editProfileCloseBtn = editProfileModal.querySelector(".modal__close-btn");
const editProfileForm = editProfileModal.querySelector(".modal__form");
const editProfileNameInput = editProfileModal.querySelector(
  "#profile-name-input"
);
const editProfileDescriptionInput = editProfileModal.querySelector(
  "#profile-description-input"
);

const profileNameEl = document.querySelector(".profile__name");
const profileDescriptionEl = document.querySelector(".profile__description");

const newPostBtn = document.querySelector(".profile__add-btn");
const newPostModal = document.querySelector("#new-post-modal");
const newPostCloseBtn = newPostModal.querySelector(".modal__close-btn");
const newPostForm = newPostModal.querySelector(".modal__form");
const newPostCaptionInput = newPostModal.querySelector("#card-caption-input");
const newPostLinkInput = newPostModal.querySelector("#card-image-input");

const previewModal = document.querySelector("#preview-modal");
const previewImg = previewModal.querySelector(".modal__image");
const previewCaption = previewModal.querySelector(".modal__caption");
const previewCloseBtn = previewModal.querySelector(".modal__close-btn");

function handleEscapeKeyPress(evt) {
  if (evt.key === "Escape") {
    const opened = document.querySelector(".modal_is-opened");
    if (opened) closeModal(opened);
  }
}

function openModal(modal) {
  modal.classList.add("modal_is-opened");
  document.addEventListener("keydown", handleEscapeKeyPress);
}

function closeModal(modal) {
  modal.classList.remove("modal_is-opened");
  document.removeEventListener("keydown", handleEscapeKeyPress);
}

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("mousedown", (e) => {
    if (e.target === e.currentTarget) closeModal(modal);
  });
});

editProfileBtn.addEventListener("click", () => {
  editProfileNameInput.value = profileNameEl.textContent;
  editProfileDescriptionInput.value = profileDescriptionEl.textContent;

  resetValidationState(editProfileForm, validationSettings);
  openModal(editProfileModal);
});

editProfileCloseBtn.addEventListener("click", () =>
  closeModal(editProfileModal)
);

function handleEditProfileSubmit(evt) {
  evt.preventDefault();
  profileNameEl.textContent = editProfileNameInput.value.trim();
  profileDescriptionEl.textContent = editProfileDescriptionInput.value.trim();
  closeModal(editProfileModal);
}
editProfileForm.addEventListener("submit", handleEditProfileSubmit);

newPostBtn.addEventListener("click", () => {
  resetValidationState(newPostForm, validationSettings);
  openModal(newPostModal);
});

newPostCloseBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  closeModal(newPostModal);
});

function handleNewPostSubmit(evt) {
  evt.preventDefault();

  const data = {
    name: newPostCaptionInput.value.trim(),
    link: newPostLinkInput.value.trim(),
  };
  if (!data.name || !data.link) return;

  const card = getCardElement(data);
  cardsContainer.prepend(card);

  if (typeof resetFormAfterSubmit === "function") {
    resetFormAfterSubmit(newPostForm, validationSettings);
  } else {
    newPostForm.reset();
  }

  closeModal(newPostModal);
}
newPostForm.addEventListener("submit", handleNewPostSubmit);

function getCardElement(data) {
  const cardElement = cardTemplate.content
    .querySelector(".card")
    .cloneNode(true);

  const img = cardElement.querySelector(".card__image");
  const title = cardElement.querySelector(".card__title");
  const likeBtn = cardElement.querySelector(".card__like-btn");
  const deleteBtn = cardElement.querySelector(".card__delete-btn");

  title.textContent = data.name;
  img.src = data.link;
  img.alt = data.name;

  wireLikeButton(likeBtn);

  if (deleteBtn) {
    wireDeleteButton(deleteBtn, cardElement);
  }

  img.addEventListener("click", () => {
    previewCaption.textContent = data.name;
    previewImg.src = data.link;
    previewImg.alt = data.name;
    openModal(previewModal);
  });

  return cardElement;
}

initialCards.forEach((item) => {
  const card = getCardElement(item);
  cardsContainer.prepend(card);
});

previewCloseBtn.addEventListener("click", () => closeModal(previewModal));
