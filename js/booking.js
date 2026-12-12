/**
 * Prabhat Maharjan - Appointment & Studio Booking System
 * Multi-step session scheduling, URL query auto-selection,
 * dynamic CMS services & pricing cards, date picker, time slots,
 * WhatsApp direct link, and .ics export.
 */

class BookingSystem {
  constructor() {
    this.selectedService = 'Song Composing & Production';
    this.selectedDate = null;
    this.selectedTimeSlot = '10:00 AM - 01:00 PM';
    this.selectedPrice = 'NPR 20,000 / $150';
    this.bookingsKey = 'prabhat_maharjan_client_bookings';

    this.init();
  }

  init() {
    this.initServiceSelectors();
    this.initUrlParams();
    this.initWizardNavigation();
    this.initDatePicker();
    this.initTimeSlots();
    this.initFormSubmit();
    this.initHomepageFormSubmit();
    this.renderExistingBookingsBadge();

    // Listen for live CMS services updates from Firestore
    window.addEventListener('cms:services-updated', () => {
      this.initServiceSelectors();
    });
  }

  initUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get('service');
    const showParam = params.get('show');

    if (showParam) {
      this.selectedService = `Live Show Reservation: ${decodeURIComponent(showParam)}`;
      const liveCard = document.querySelector('input[name="service"][value="live-gig"]');
      if (liveCard) {
        liveCard.checked = true;
        document.querySelectorAll('.service-card').forEach(c => c.classList.remove('active'));
        liveCard.closest('.service-card').classList.add('active');
      }
      const notesEl = document.getElementById('client-notes');
      if (notesEl) {
        notesEl.value = `I would like to reserve seats / inquire about the upcoming show: ${decodeURIComponent(showParam)}.`;
      }
    } else if (serviceParam) {
      const radio = document.querySelector(`input[name="service"][value="${serviceParam}"]`);
      if (radio) {
        radio.checked = true;
        document.querySelectorAll('.service-card').forEach(c => c.classList.remove('active'));
        radio.closest('.service-card').classList.add('active');
      }
    }
  }

  initWizardNavigation() {
    const btnToStep2 = document.getElementById('btn-to-step-2');
    const btnBackToStep1 = document.getElementById('btn-back-to-step-1');
    const btnToStep3 = document.getElementById('btn-to-step-3');
    const btnBackToStep2 = document.getElementById('btn-back-to-step-2');
    const btnBookAnother = document.getElementById('btn-book-another');

    if (btnToStep2) btnToStep2.onclick = () => this.goToStep(2);
    if (btnBackToStep1) btnBackToStep1.onclick = () => this.goToStep(1);
    if (btnToStep3) btnToStep3.onclick = () => this.goToStep(3);
    if (btnBackToStep2) btnBackToStep2.onclick = () => this.goToStep(2);

    if (btnBookAnother) {
      btnBookAnother.onclick = () => {
        const form = document.getElementById('booking-form');
        if (form) form.reset();
        this.goToStep(1);
      };
    }
  }

  goToStep(stepNum) {
    // Hide all panels
    document.querySelectorAll('.wizard-panel').forEach(p => p.classList.remove('active'));
    // Deactivate all step indicators
    document.querySelectorAll('.wizard-step').forEach(s => s.classList.remove('active'));

    const targetPanel = document.getElementById(`panel-step-${stepNum}`);
    if (targetPanel) targetPanel.classList.add('active');

    for (let i = 1; i <= stepNum; i++) {
      const indicator = document.getElementById(`step-indicator-${i}`);
      if (indicator) indicator.classList.add('active');
    }

    if (targetPanel) {
      window.scrollTo({ top: targetPanel.offsetTop - 120, behavior: 'smooth' });
    }
  }

  getServiceIconSvg(icon, id) {
    const svgMap = {
      '🎼': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>',
      '🎛️': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>',
      '🎸': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h3l2-5 3 10 3-14 3 14 2-5h4"></path></svg>',
      '🎤': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>',
      '🎙️': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>',
      '🎪': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"></circle><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"></path></svg>',
      '🎹': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><line x1="9" y1="4" x2="9" y2="14"></line><line x1="15" y1="4" x2="15" y2="14"></line><line x1="12" y1="14" x2="12" y2="20"></line></svg>',
      '🎵': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>'
    };
    const idFallback = {
      'srv-1': svgMap['🎼'],
      'srv-2': svgMap['🎛️'],
      'srv-3': svgMap['🎸'],
      'srv-4': svgMap['🎤'],
      'srv-5': svgMap['🎪'],
      'srv-6': svgMap['🎹']
    };
    return svgMap[icon] || idFallback[id] || icon || svgMap['🎵'];
  }

  initServiceSelectors() {
    const services = (window.cmsStore && window.cmsStore.getServices) ? window.cmsStore.getServices() : [];

    // 1. Homepage Service Grid (#booking-service-cards-grid on index.html)
    const homeGrid = document.getElementById('booking-service-cards-grid');
    if (homeGrid && services.length > 0) {
      homeGrid.innerHTML = services.map((s, idx) => `
        <div class="service-select-card ${idx === 0 ? 'active' : ''}" data-service="${s.name}" data-rate="${s.rateValue || s.price}">
          <div class="service-card-header">
            <span class="service-icon-label" aria-hidden="true">${this.getServiceIconSvg(s.icon, s.id)}</span>
            <span class="service-rate-badge">${s.price || 'Custom'}</span>
          </div>
          <div class="service-name">${s.name}</div>
          <div class="service-desc-snippet">${s.description || ''}</div>
        </div>
      `).join('');
    }

    const homeCards = document.querySelectorAll('.service-select-card');
    if (homeCards.length > 0) {
      homeCards.forEach(card => {
        card.addEventListener('click', () => {
          homeCards.forEach(c => c.classList.remove('active'));
          card.classList.add('active');
          this.selectedService = card.dataset.service || card.querySelector('.service-name')?.textContent.trim();
          this.selectedPrice = card.dataset.rate || card.querySelector('.service-rate-badge')?.textContent.trim() || 'Custom Quote';
          this.updateHomepageSummary();
        });
      });
      const activeCard = document.querySelector('.service-select-card.active') || homeCards[0];
      if (activeCard) {
        this.selectedService = activeCard.dataset.service || activeCard.querySelector('.service-name')?.textContent.trim();
        this.selectedPrice = activeCard.dataset.rate || activeCard.querySelector('.service-rate-badge')?.textContent.trim() || 'Custom Quote';
        this.updateHomepageSummary();
      }
    }

    // 2. Wizard Service Grid on booking.html (#wizard-service-cards-grid)
    const wizardGrid = document.getElementById('wizard-service-cards-grid');
    if (wizardGrid && services.length > 0) {
      wizardGrid.innerHTML = services.map((s, idx) => `
        <label class="service-card ${idx === 0 ? 'active' : ''}">
          <input type="radio" name="service" value="${s.id}" ${idx === 0 ? 'checked' : ''}>
          <div class="service-card-body">
            <span class="service-icon" aria-hidden="true">${this.getServiceIconSvg(s.icon, s.id)}</span>
            <h4>${s.name}</h4>
            <p>${s.description || ''}</p>
            <span class="service-fee">${s.rateValue || s.price}</span>
          </div>
        </label>
      `).join('');
    }

    const serviceRadios = document.querySelectorAll('input[name="service"]');
    serviceRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        document.querySelectorAll('.service-card').forEach(c => c.classList.remove('active'));
        const card = radio.closest('.service-card');
        if (card) {
          card.classList.add('active');
          const title = card.querySelector('h4');
          const fee = card.querySelector('.service-fee');
          if (title) this.selectedService = title.textContent.trim();
          if (fee) this.selectedPrice = fee.textContent.trim();
        }
      });
    });
  }

  initDatePicker() {
    const dateInput = document.getElementById('booking-date');
    if (!dateInput) return;

    // Minimum date is tomorrow
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = tomorrow.toISOString().split('T')[0];

    // Default to 2 days from now
    const defaultDate = new Date(today);
    defaultDate.setDate(defaultDate.getDate() + 2);
    dateInput.value = defaultDate.toISOString().split('T')[0];
    this.selectedDate = dateInput.value;
    this.updateHomepageSummary();

    dateInput.addEventListener('change', (e) => {
      this.selectedDate = e.target.value;
      this.updateHomepageSummary();
    });
  }

  initTimeSlots() {
    const slotRadios = document.querySelectorAll('input[name="time_slot"]');
    slotRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        document.querySelectorAll('.slot-pill').forEach(p => p.classList.remove('active'));
        const pill = radio.closest('.slot-pill');
        if (pill) {
          pill.classList.add('active');
          this.selectedTimeSlot = radio.value;
        }
      });
    });

    const slotBtns = document.querySelectorAll('.slot-btn');
    if (slotBtns.length > 0) {
      const activeSlot = document.querySelector('.slot-btn.active') || slotBtns[0];
      if (activeSlot) {
        this.selectedTimeSlot = activeSlot.dataset.slot || activeSlot.textContent.trim();
        this.updateHomepageSummary();
      }
      slotBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          slotBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.selectedTimeSlot = btn.dataset.slot || btn.textContent.trim();
          this.updateHomepageSummary();
        });
      });
    }
  }

  updateHomepageSummary() {
    const sService = document.getElementById('summary-service-text');
    const sDate = document.getElementById('summary-date-text');
    const sTime = document.getElementById('summary-time-text');
    const sPrice = document.getElementById('summary-price-text');

    if (sService && this.selectedService) sService.textContent = this.selectedService;
    if (sDate && this.selectedDate) sDate.textContent = this.formatDate(this.selectedDate);
    if (sTime && this.selectedTimeSlot) sTime.textContent = this.selectedTimeSlot;
    if (sPrice && this.selectedPrice) sPrice.textContent = this.selectedPrice;
  }

  // Booking submit on booking.html
  initFormSubmit() {
    const form = document.getElementById('booking-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('client-name').value.trim();
      const phone = document.getElementById('client-phone').value.trim();
      const email = document.getElementById('client-email').value.trim();
      const location = document.getElementById('client-location').value;
      const notes = document.getElementById('client-notes').value.trim();

      if (!name || !phone || !email) {
        alert('Please provide your name, email, and phone/WhatsApp number.');
        return;
      }

      const bookingId = 'PM-2026-' + Math.floor(1000 + Math.random() * 9000);
      const bookingData = {
        id: bookingId,
        clientName: name,
        phone: phone,
        email: email,
        service: this.selectedService,
        rateEstimate: this.selectedPrice,
        date: this.selectedDate,
        timeSlot: this.selectedTimeSlot,
        location: location,
        notes: notes,
        timestamp: new Date().toISOString(),
        status: 'Confirmed'
      };

      this.saveBooking(bookingData);
      this.renderConfirmation(bookingData);
      this.goToStep(4);
    });
  }

  // Booking submit on index.html
  initHomepageFormSubmit() {
    const form = document.getElementById('studio-booking-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('client-name');
      const phoneInput = document.getElementById('client-phone');
      const emailInput = document.getElementById('client-email');
      const refInput = document.getElementById('client-ref-link');
      const notesInput = document.getElementById('client-notes');
      const dateInput = document.getElementById('booking-date');

      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const refLink = refInput ? refInput.value.trim() : '';
      const notes = notesInput ? notesInput.value.trim() : '';
      const dateVal = (dateInput && dateInput.value) ? dateInput.value : this.selectedDate;

      if (!name || !phone) {
        alert('Please provide your Full Name and Phone/WhatsApp Number.');
        return;
      }

      const bookingId = 'PM-2026-' + Math.floor(1000 + Math.random() * 9000);
      const bookingData = {
        id: bookingId,
        clientName: name,
        phone: phone,
        email: email,
        service: this.selectedService,
        rateEstimate: this.selectedPrice,
        date: dateVal,
        timeSlot: this.selectedTimeSlot,
        location: 'In-Person Studio (Patan)',
        refLink: refLink,
        notes: notes,
        timestamp: new Date().toISOString(),
        status: 'Confirmed'
      };

      this.saveBooking(bookingData);
      this.showHomepageModal(bookingData);
    });
  }

  showHomepageModal(data) {
    const modal = document.getElementById('booking-modal');
    if (!modal) return;

    const idEl = document.getElementById('modal-booking-id');
    const nameEl = document.getElementById('modal-client-name');
    const serviceEl = document.getElementById('modal-service-name');
    const dateEl = document.getElementById('modal-session-date');
    const rateEl = document.getElementById('modal-rate-estimate');
    const waLink = document.getElementById('modal-whatsapp-link');
    const icsBtn = document.getElementById('modal-download-ics');
    const closeBtn = document.getElementById('close-booking-modal');

    if (idEl) idEl.textContent = data.id;
    if (nameEl) nameEl.textContent = data.clientName;
    if (serviceEl) serviceEl.textContent = data.service;
    if (dateEl) dateEl.textContent = `${this.formatDate(data.date)} (${data.timeSlot})`;
    if (rateEl) rateEl.textContent = data.rateEstimate || this.selectedPrice;

    const s = (window.cmsStore && window.cmsStore.getSettings) ? window.cmsStore.getSettings() : {};
    const waNumber = (s.whatsappNumber || '9779840515079').replace(/[\s\-\+]/g, '');
    const waText = encodeURIComponent(
      `Namaste Prabhat ji! 🎵\n\nI have scheduled an appointment on your official website:\n- Reference ID: ${data.id}\n- Name: ${data.clientName}\n- Service: ${data.service}\n- Date & Slot: ${this.formatDate(data.date)} (${data.timeSlot})\n- Estimated Fee: ${data.rateEstimate}\n- Contact: ${data.phone}${data.email ? ' / ' + data.email : ''}\n${data.notes ? '- Project Notes: ' + data.notes + '\n' : ''}${data.refLink ? '- Reference Link: ' + data.refLink + '\n' : ''}\nLooking forward to collaborating with you!`
    );

    if (waLink) {
      waLink.href = `https://wa.me/${waNumber}?text=${waText}`;
      waLink.target = '_blank';
    }

    if (icsBtn) {
      icsBtn.onclick = () => this.generateIcsFile(data);
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    const closeModal = () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (closeBtn) closeBtn.onclick = closeModal;
    modal.onclick = (e) => {
      if (e.target === modal) closeModal();
    };
  }

  renderConfirmation(data) {
    const idEl = document.getElementById('confirmed-booking-id');
    const serviceEl = document.getElementById('summary-service-name');
    const dtEl = document.getElementById('summary-datetime');
    const nameEl = document.getElementById('summary-client-name');
    const locEl = document.getElementById('summary-location');

    if (idEl) idEl.textContent = data.id;
    if (serviceEl) serviceEl.textContent = data.service;
    if (dtEl) dtEl.textContent = `${this.formatDate(data.date)} • ${data.timeSlot}`;
    if (nameEl) nameEl.textContent = data.clientName;
    if (locEl) {
      locEl.textContent = data.location === 'in-studio' ? 'In-Person Studio (Patan)' :
                          data.location === 'remote-online' ? 'Remote Online (Stems by Drive)' : 'On-Venue Performance';
    }

    // Direct WhatsApp Link
    const waText = encodeURIComponent(
      `Namaste Prabhat ji! 🎵\n\nI have scheduled an appointment on your official website:\n- Reference ID: ${data.id}\n- Name: ${data.clientName}\n- Service: ${data.service}\n- Date & Slot: ${this.formatDate(data.date)} (${data.timeSlot})\n- Estimated Fee: ${data.rateEstimate || ''}\n- Format: ${data.location}\n- Contact: ${data.phone} / ${data.email}\n${data.notes ? '- Project Notes: ' + data.notes + '\n' : ''}\nLooking forward to collaborating with you!`
    );

    const waNumber = (window.cmsStore && window.cmsStore.getSettings) ? window.cmsStore.getSettings().whatsappNumber : '9779840515079';
    const waBtn = document.getElementById('btn-whatsapp-direct');
    if (waBtn) {
      waBtn.href = `https://wa.me/${waNumber.replace(/[\s\-\+]/g, '')}?text=${waText}`;
    }

    // Calendar .ics export
    const calBtn = document.getElementById('btn-download-ics');
    if (calBtn) {
      calBtn.onclick = () => this.generateIcsFile(data);
    }
  }

  saveBooking(booking) {
    if (window.cmsStore && window.cmsStore.addBooking) {
      window.cmsStore.addBooking(booking);
    } else {
      let list = [];
      try {
        const existing = localStorage.getItem(this.bookingsKey);
        if (existing) list = JSON.parse(existing);
      } catch (e) {
        list = [];
      }
      list.unshift(booking);
      localStorage.setItem(this.bookingsKey, JSON.stringify(list));
    }
    this.renderExistingBookingsBadge();
  }

  renderExistingBookingsBadge() {
    const badge = document.getElementById('my-bookings-counter');
    if (!badge) return;
    try {
      const list = JSON.parse(localStorage.getItem(this.bookingsKey) || '[]');
      if (list.length > 0) {
        badge.style.display = 'inline-flex';
        badge.textContent = `${list.length} Session${list.length > 1 ? 's' : ''} Booked`;
      } else {
        badge.style.display = 'none';
      }
    } catch (e) {
      badge.style.display = 'none';
    }
  }

  generateIcsFile(data) {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Prabhat Maharjan Studio//Session Booking//EN',
      'BEGIN:VEVENT',
      `SUMMARY:Prabhat Maharjan Studio Session - ${data.service}`,
      `DESCRIPTION:Booking ID: ${data.id}\\nService: ${data.service}\\nClient: ${data.clientName}\\nSlot: ${data.timeSlot}`,
      'LOCATION:Prabhat Maharjan Sound Studio, Patan, Kathmandu, Nepal',
      `STATUS:CONFIRMED`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Studio_Session_${data.id}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  formatDate(dateStr) {
    if (!dateStr) return 'Not selected';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
}

// Global booking system initialization
document.addEventListener('DOMContentLoaded', () => {
  window.bookingApp = new BookingSystem();
});
