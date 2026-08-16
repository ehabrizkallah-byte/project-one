

const ContactApp = {
  contacts: JSON.parse(localStorage.getItem('list')) || [],
  currentIndex: -1,

  elements: {
    modal: document.getElementById('contactModal'),
    openBtn: document.getElementById('openModalBtn'),
    closeBtn: document.getElementById('closeModalBtn'),
    cancelBtn: document.getElementById('cancelBtn'),
    saveBtn: document.getElementById('SaveBtn'),
    form: document.querySelector('#contactModal form') || null,
    rowBody: document.getElementById('rowBody'),
    searchInput: document.getElementById('searchInput'),
    inputs: {
      full: document.getElementById('Full'),
      phone: document.getElementById('Phone'),
      email: document.getElementById('Email'),
      address: document.getElementById('Address'),
      group: document.getElementById('group'),
      notes: document.getElementById('Notes'),
      favorite: document.getElementById('Favorite'),
      emergency: document.getElementById('Emergency')
    },
    // Counters
    counters: {
      total: document.getElementById('totalContacts'),
      favorite: document.getElementById('totalFavorite'),
      emergency: document.getElementById('totalEmergency')
    }
  },

  init() {
    this.bindEvents();
    this.render();
  },

  bindEvents() {
    this.elements.openBtn?.addEventListener('click', () => this.toggleModal(true));
    this.elements.closeBtn?.addEventListener('click', () => this.toggleModal(false));
    this.elements.cancelBtn?.addEventListener('click', () => {
      this.toggleModal(false);
      this.resetForm();
    });

    window.addEventListener('click', (e) => {
      if (e.target === this.elements.modal) this.toggleModal(false);
    });

    this.elements.saveBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      this.saveContact();
    });

    this.elements.searchInput?.addEventListener('input', (e) => {
      this.searchContacts(e.target.value);
    });
  },

  toggleModal(isOpen) {
    this.elements.modal?.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (!isOpen) this.currentIndex = -1;
  },

  saveToStorage() {
    localStorage.setItem('list', JSON.stringify(this.contacts));
  },

  resetForm() {
    const { inputs } = this.elements;
    Object.values(inputs).forEach(input => {
      if (!input) return;
      if (input.type === 'checkbox') input.checked = false;
      else input.value = '';
    });
    this.currentIndex = -1;
  },

  saveContact() {
    const { inputs } = this.elements;

    const contactData = {
      Full: inputs.full.value.trim(),
      Phone: inputs.phone.value.trim(),
      Email: inputs.email.value.trim(),
      Address: inputs.address.value.trim(),
      group: inputs.group.value,
      Notes: inputs.notes.value.trim(),
      Favorite: inputs.favorite.checked,
      Emergency: inputs.emergency.checked
    };

    if (this.currentIndex === -1) {
      this.contacts.push(contactData);
    } else {
      this.contacts[this.currentIndex] = contactData;
    }

    this.saveToStorage();
    this.render();
    this.resetForm();
    this.toggleModal(false);
  },

  editContact(index) {
    this.currentIndex = index;
    const contact = this.contacts[index];
    const { inputs } = this.elements;

    inputs.full.value = contact.Full || '';
    inputs.phone.value = contact.Phone || '';
    inputs.email.value = contact.Email || '';
    inputs.address.value = contact.Address || '';
    inputs.group.value = contact.group || '';
    inputs.notes.value = contact.Notes || '';
    inputs.favorite.checked = !!contact.Favorite;
    inputs.emergency.checked = !!contact.Emergency;

    this.toggleModal(true);
  },

  deleteContact(index) {
    this.contacts.splice(index, 1);
    this.saveToStorage();
    this.render();
  },

  searchContacts(term) {
    const query = term.toLowerCase().trim();
    if (!query) {
      this.render();
      return;
    }

    const filtered = this.contacts.filter(c =>
      c.Full.toLowerCase().includes(query) ||
      c.Phone.toLowerCase().includes(query) ||
      c.Email.toLowerCase().includes(query)
    );

    this.renderList(filtered);
  },

  updateCounters() {
    const { counters } = this.elements;
    if (!counters.total) return;

    const favoriteCount = this.contacts.filter(c => c.Favorite).length;
    const emergencyCount = this.contacts.filter(c => c.Emergency).length;

    counters.total.textContent = this.contacts.length;
    counters.favorite.textContent = favoriteCount;
    counters.emergency.textContent = emergencyCount;
  },

  createCardHTML(contact, originalIndex) {
    const avatarLetter = contact.Full ? contact.Full.charAt(0).toUpperCase() : '?';

    return `
      <div class="col-md-6 mb-4">
        <div class="contact-card">
          <div class="contact-body">
            <div class="d-flex">
              <div class="avatar position-relative">
                ${contact.Favorite ? `<i class="fa-solid fa-star favorite-badge"></i>` : ''}
                ${avatarLetter}
              </div>
              <div class="ms-3 flex-grow-1">
                <h4>${contact.Full}</h4>
                <p><i class="fa-solid fa-phone text-primary"></i> ${contact.Phone}</p>
                <p><i class="fa-solid fa-envelope text-purple"></i> ${contact.Email}</p>
                <p><i class="fa-solid fa-location-dot text-success"></i> ${contact.Address}</p>
                <span class="badge bg-primary">${contact.group}</span>
                ${contact.Emergency ? `
                  <span class="badge bg-danger ms-2">
                    <i class="fa-solid fa-heart"></i> Emergency
                  </span>
                ` : ''}
              </div>
            </div>
          </div>
          <div class="contact-footer">
            <button class="icon-btn green"><i class="fa-solid fa-phone"></i></button>
            <button class="icon-btn purple"><i class="fa-solid fa-envelope"></i></button>
            <div class="ms-auto">
              <button class="icon-btn"><i class="fa-regular fa-star"></i></button>
              <button onclick="editProduct(${originalIndex})" class="icon-btn">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button onclick="DeleteProduct(${originalIndex})" class="icon-btn">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderList(list = this.contacts) {
    if (!this.elements.rowBody) return;
    this.elements.rowBody.innerHTML = list
      .map((contact) => {
        // Find original index to keep edit/delete functional during search
        const originalIndex = this.contacts.indexOf(contact);
        return this.createCardHTML(contact, originalIndex);
      })
      .join('');
  },

  render() {
    this.renderList();
    this.updateCounters();
  }
};

// Global backward compatibility for inline HTML onclick handlers
window.editProduct = (index) => ContactApp.editContact(index);
window.DeleteProduct = (index) => ContactApp.deleteContact(index);

document.addEventListener('DOMContentLoaded', () => ContactApp.init());