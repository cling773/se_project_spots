export default class Api {
  constructor({ baseUrl, headers }) {
    this._baseUrl = baseUrl.replace(/\/$/, "");
    this._headers = headers;
  }

  _check(res) {
    if (res.ok) return res.json();
    return res.text().then((t) => Promise.reject(new Error(t || res.status)));
  }

  _request(path, options = {}) {
    return fetch(`${this._baseUrl}${path}`, {
      headers: this._headers,
      ...options,
    }).then(this._check);
  }

  getUser() {
    return this._request(`/users/me`);
  }

  updateUser({ name, about }) {
    return this._request(`/users/me`, {
      method: "PATCH",
      body: JSON.stringify({ name, about }),
    });
  }

  updateAvatar({ avatar }) {
    return this._request(`/users/me/avatar`, {
      method: "PATCH",
      body: JSON.stringify({ avatar }),
    });
  }

  getCards() {
    return this._request(`/cards`);
  }

  addCard({ name, link }) {
    return this._request(`/cards`, {
      method: "POST",
      body: JSON.stringify({ name, link }),
    });
  }

  deleteCard(id) {
    return this._request(`/cards/${id}`, { method: "DELETE" });
  }

  likeCard(id) {
    return this._request(`/cards/${id}/likes`, { method: "PUT" });
  }

  unlikeCard(id) {
    return this._request(`/cards/${id}/likes`, { method: "DELETE" });
  }

  getAppData() {
    return Promise.all([this.getUser(), this.getCards()]);
  }
}
