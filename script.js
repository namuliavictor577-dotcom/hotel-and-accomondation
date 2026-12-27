/* Destination Lounge website interactions.
   Add the real Facebook/LinkedIn URLs below before publishing.
   WhatsApp opens a pre-filled enquiry; visitors review and press Send. */
(() => {
  'use strict';

  const WHATSAPP_NUMBER = '254141415944';
  const SOCIAL_LINKS = {
    facebook: '', // e.g. 'https://www.facebook.com/your-business-page'
    linkedin: ''  // e.g. 'https://www.linkedin.com/company/your-business-page'
  };

  const drinks = [
    { name: 'Mineral water', detail: '500 ml', price: 100 },
    { name: 'Soda', detail: 'Assorted soft drinks · 300 ml', price: 100 },
    { name: 'Fresh juice', detail: 'Seasonal fruit', price: 200 },
    { name: 'Energy drink', detail: 'Canned', price: 250 },
    { name: 'Kenyan tea', detail: 'A comforting cup', price: 100 },
    { name: 'African coffee', detail: 'Freshly prepared', price: 150 }
  ];

  const alcohol = [
    { name: 'Tusker Lager', detail: 'Bottle · 500 ml', price: 250 },
    { name: 'White Cap Lager', detail: 'Bottle · 500 ml', price: 250 },
    { name: 'Guinness', detail: 'Bottle · 500 ml', price: 300 },
    { name: 'House wine', detail: 'By the glass', price: 400 },
    { name: 'Local spirit', detail: 'Single shot', price: 200 },
    { name: 'Premium spirit', detail: 'Single shot', price: 350 }
  ];

  const food = [
    { name: 'Ugali, sukuma wiki & beef', detail: 'A Kenyan classic', price: 450 },
    { name: 'Nyama choma', detail: 'Grilled meat · served with kachumbari', price: 700 },
    { name: 'Chicken stew & rice', detail: 'Tender chicken with steamed rice', price: 550 },
    { name: 'Beef stew & ugali', detail: 'Slow-cooked, hearty stew', price: 500 },
    { name: 'Pilau', detail: 'Swahili spiced rice', price: 400 },
    { name: 'Matoke & beef', detail: 'Banana stew with beef', price: 500 },
    { name: 'Githeri', detail: 'Maize and beans, Kenyan style', price: 300 },
    { name: 'Chapati & beans', detail: 'Soft chapati with bean stew', price: 300 },
    { name: 'Mukimo & beef stew', detail: 'Mashed greens, maize & potatoes', price: 500 },
    { name: 'Chips & chicken', detail: 'A relaxed favourite', price: 550 },
    { name: 'Fish & ugali', detail: 'Seasoned fish with ugali', price: 650 },
    { name: 'Beef samosa', detail: 'Two pieces', price: 150 }
  ];

  // 30 numeric rooms (2–31) plus M, N, P and R = 34 rooms.
  // Exactly 15 are assigned the lower rate; the remaining 19 are KSh 1,500.
  const lowerRateRooms = new Set(['2', '3', '5', '6', '8', '10', '12', '14', '16', '18', '21', '25', '28', 'M', 'P']);
  const roomIds = [...Array.from({ length: 30 }, (_, i) => String(i + 2)), 'M', 'N', 'P', 'R'];
  const roomPhoto = 'assets/room-standard.jpg';
  const money = value => `KSh ${Number(value).toLocaleString('en-KE')}`;
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function whatsappUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function orderMessage(item) {
    return `Hello Destination Lounge, I’d like to order ${item.name} (KSh ${item.price}). Please let me know if it’s available. Thank you.`;
  }

  function roomMessage(room) {
    return room
      ? `Hello Destination Lounge, I’d like to enquire about booking Room ${room.id} at ${money(room.price)} per 12 hours. Please confirm availability and the booking details. Thank you.`
      : 'Hello Destination Lounge, I’d like to enquire about booking a room. Please share your availability and rates. Thank you.';
  }

  function openWhatsApp(message) {
    const url = whatsappUrl(message);
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (!opened) window.location.href = url;
  }

  function buildMenu(containerId, items, isFood = false) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = items.map((item, index) => `
      <article class="menu-item">
        <div><h4>${escapeHtml(item.name)}</h4><p>${escapeHtml(item.detail)}</p></div>
        <div class="menu-price">${money(item.price)}${isFood ? `<small><button class="food-order" type="button" data-food-index="${index}">Order via WhatsApp ↗</button></small>` : '<small>sample price</small>'}</div>
      </article>`).join('');
  }

  function renderRooms(filter = '') {
    const grid = document.getElementById('rooms-grid');
    const count = document.getElementById('room-count');
    if (!grid) return;
    const needle = filter.trim().toLowerCase();
    const matched = roomIds.filter(id => `room ${id}`.includes(needle) || id.toLowerCase().includes(needle));
    if (!matched.length) {
      grid.innerHTML = '<p class="room-empty">No rooms match that search. Try another room number or letter.</p>';
      if (count) count.textContent = 'No rooms found';
      return;
    }
    grid.innerHTML = matched.map(id => {
      const price = lowerRateRooms.has(id) ? 1000 : 1500;
      return `<article class="room-card">
        <img src="${roomPhoto}" alt="Comfortable guest room, Room ${escapeHtml(id)}" loading="lazy">
        <div class="room-card-info"><div class="room-card-top"><h3>Room ${escapeHtml(id)}</h3><span class="room-price">${money(price)}<small> / 12 hrs</small></span></div>
        <p class="room-detail">${price === 1000 ? 'A comfortable, affordable stay' : 'A welcoming room for your stay'}</p>
        <button class="book-button" type="button" data-room="${escapeHtml(id)}" data-price="${price}">Enquire about this room ↗</button></div>
      </article>`;
    }).join('');
    if (count) count.textContent = `Showing ${matched.length} of ${roomIds.length} rooms · Rates are per 12 hours`;
  }

  function revealRooms() {
    const section = document.getElementById('rooms');
    if (!section) return;
    section.hidden = false;
    section.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => section.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  const tabs = [...document.querySelectorAll('.service-tab')];
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(candidate => {
      const active = candidate === tab;
      candidate.classList.toggle('is-active', active);
      candidate.setAttribute('aria-selected', String(active));
      const panel = document.getElementById(candidate.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
  }));

  buildMenu('drinks-list', drinks);
  buildMenu('alcohol-list', alcohol);
  buildMenu('food-list', food, true);
  renderRooms();

  document.getElementById('room-search')?.addEventListener('input', event => renderRooms(event.target.value));

  document.addEventListener('click', event => {
    const foodButton = event.target.closest('[data-food-index]');
    if (foodButton) {
      const item = food[Number(foodButton.dataset.foodIndex)];
      if (item) openWhatsApp(orderMessage(item));
      return;
    }

    const roomButton = event.target.closest('[data-room]');
    if (roomButton) {
      openWhatsApp(roomMessage({ id: roomButton.dataset.room, price: Number(roomButton.dataset.price) }));
      return;
    }

    const whatsappButton = event.target.closest('.js-whatsapp');
    if (whatsappButton) {
      event.preventDefault();
      const kind = whatsappButton.dataset.kind;
      let message;
      if (kind === 'food-general') {
        message = 'Hello Destination Lounge, I’d like to place a food order. Please share today’s available dishes and let me know how to proceed. Thank you.';
      } else if (kind === 'room-general') {
        message = roomMessage(null);
      } else if (kind === 'event') {
        message = 'Hello Destination Lounge, I’d like to enquire about booking the rooftop lounge for a conference, party or celebration. I understand the hire rate is KSh 30,000 per day. Please confirm availability and what is included. Event date, type and guest count: '; 
      } else {
        message = 'Hello Destination Lounge, I’d like to get in touch. Please let me know how you can help. Thank you.';
      }
      openWhatsApp(message);
      return;
    }

    const revealLink = event.target.closest('.js-reveal-rooms, a[href="#rooms"]');
    if (revealLink) {
      event.preventDefault();
      revealRooms();
    }
  });

  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-nav');
  navToggle?.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    nav?.classList.toggle('is-open', !isOpen);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Open navigation');
  }));

  const facebook = document.getElementById('facebook-link');
  const linkedin = document.getElementById('linkedin-link');
  if (facebook && SOCIAL_LINKS.facebook) facebook.href = SOCIAL_LINKS.facebook;
  if (linkedin && SOCIAL_LINKS.linkedin) linkedin.href = SOCIAL_LINKS.linkedin;

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  if (roomIds.length !== 34 || lowerRateRooms.size !== 15) {
    console.error('Destination Lounge room inventory needs review.');
  }
})();
