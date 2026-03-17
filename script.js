(function(){
function applyTheme(theme){
  if(theme === 'light') document.body.classList.remove('dark');
  else document.body.classList.add('dark');
  const btn = document.querySelector('[data-theme-toggle]');
  if(btn) btn.textContent = document.body.classList.contains('dark') ? '☾' : '☀';
}

function applyScale(v){
  v = Math.max(0.8, Math.min(2.5, v));
  document.body.style.zoom = v;
  localStorage.setItem('site_scale', String(v));
}

function initVoice(){
  const btn = document.querySelector('[data-voice]');
  if(!btn) return;
  btn.addEventListener('click', function(){
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance();
    u.text = 'اهلا بكم في لافنج هوم بيت الكلاب الثاني. هنا نهتم باصحابكم الاوفياء كانهم في بيتهم واكثر. تفضلوا وخذوا جولة في الموقع لتشاهدوا الغرف والخدمات. واذا احتجتم اي شيء فنحن دائما بالخدمة.';
    u.lang = 'ar-SA';
    u.rate = 0.85;
    speechSynthesis.speak(u);
  });
}

function initMagnifier(){
  const imgs = document.querySelectorAll('.cover,.page-img,.hero-card img');
  if(!imgs.length) return;
  const lens = document.createElement('div');
  lens.className = 'magnifier-lens';
  document.body.appendChild(lens);
  imgs.forEach(function(img){
    img.classList.add('magnify-target');
    img.addEventListener('mousemove', function(e){
      const rect = img.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const zoom = 2;
      lens.style.display = 'block';
      lens.style.left = (e.clientX + 20) + 'px';
      lens.style.top = (e.clientY + 20) + 'px';
      lens.style.backgroundImage = "url('" + img.src + "')";
      lens.style.backgroundSize = (rect.width * zoom) + 'px ' + (rect.height * zoom) + 'px';
      lens.style.backgroundPosition = (-x * zoom + 75) + 'px ' + (-y * zoom + 75) + 'px';
    });
    img.addEventListener('mouseleave', function(){ lens.style.display = 'none'; });
  });
}

function readStore(key){
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch (e) {
    return [];
  }
}

function writeStore(key, value){
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value){
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateTime(date){
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  } catch (e) {
    return date.toLocaleString();
  }
}

function bookingCard(item, index){
  const notes = item.notes && String(item.notes).trim() ? escapeHtml(item.notes) : 'لا توجد ملاحظات';
  return [
    '<div class="booking-card">',
      '<div class="booking-head">',
        '<div>',
          '<h4>حجز #' + (index + 1) + '</h4>',
          '<div class="booking-time">' + escapeHtml(item.time || '') + '</div>',
        '</div>',
        '<button class="btn alt booking-remove" type="button" data-remove-booking="' + escapeHtml(item.id || String(index)) + '">حذف</button>',
      '</div>',
      '<div class="booking-grid">',
        '<div><strong>الاسم:</strong> ' + escapeHtml(item.name) + '</div>',
        '<div><strong>البريد:</strong> ' + escapeHtml(item.email) + '</div>',
        '<div><strong>الهاتف:</strong> ' + escapeHtml(item.phone) + '</div>',
        '<div><strong>نوع الغرفة:</strong> ' + escapeHtml(item.room) + '</div>',
        '<div><strong>نوع الحزمة:</strong> ' + escapeHtml(item.package) + '</div>',
        '<div><strong>الوصول:</strong> ' + escapeHtml(item.checkin) + '</div>',
        '<div><strong>المغادرة:</strong> ' + escapeHtml(item.checkout) + '</div>',
      '</div>',
      '<div class="booking-notes"><strong>ملاحظات:</strong> ' + notes + '</div>',
    '</div>'
  ].join('');
}

function renderBookings(){
  const box = document.querySelector('[data-bookings]');
  if(!box) return;
  const bookings = readStore('laving_bookings');

  if(!bookings.length){
    box.innerHTML = '<div class="empty-state">لا توجد حجوزات محفوظة حالياً.</div>';
    return;
  }

  const items = bookings.map(function(item, index){
    return bookingCard(item, index);
  }).join('');

  box.innerHTML = [
    '<div class="admin-summary">إجمالي الحجوزات: <strong>' + bookings.length + '</strong></div>',
    '<div class="bookings-list">' + items + '</div>'
  ].join('');

  box.querySelectorAll('[data-remove-booking]').forEach(function(btn){
    btn.addEventListener('click', function(){
      const bookingId = btn.getAttribute('data-remove-booking');
      const next = readStore('laving_bookings').filter(function(item, idx){
        const currentId = item && item.id ? String(item.id) : String(idx);
        return currentId !== bookingId;
      });
      writeStore('laving_bookings', next);
      renderBookings();
    });
  });
}

function initForms(){
  const bookingForm = document.querySelector('[data-booking-form]');
  const contactForm = document.querySelector('[data-contact-form]');
  const clearBtn = document.querySelector('[data-clear]');

  if(bookingForm){
    bookingForm.addEventListener('submit', function(e){
      e.preventDefault();
      const data = Object.fromEntries(new FormData(bookingForm).entries());
      data.id = 'booking_' + Date.now();
      data.time = formatDateTime(new Date());
      const list = readStore('laving_bookings');
      list.unshift(data);
      writeStore('laving_bookings', list);
      location.href = 'booking_done.html';
    });
  }

  if(contactForm){
    contactForm.addEventListener('submit', function(e){
      e.preventDefault();
      const data = Object.fromEntries(new FormData(contactForm).entries());
      data.id = 'contact_' + Date.now();
      data.time = formatDateTime(new Date());
      const list = readStore('laving_contacts');
      list.unshift(data);
      writeStore('laving_contacts', list);
      location.href = 'contact_done.html';
    });
  }

  if(clearBtn){
    clearBtn.addEventListener('click', function(){
      localStorage.removeItem('laving_bookings');
      localStorage.removeItem('laving_contacts');
      renderBookings();
    });
  }
}

document.addEventListener('DOMContentLoaded', function(){
  localStorage.removeItem('site_lang');
  applyTheme(localStorage.getItem('site_theme') || 'dark');
  applyScale(parseFloat(localStorage.getItem('site_scale') || '1'));

  const tbtn = document.querySelector('[data-theme-toggle]');
  if(tbtn) tbtn.addEventListener('click', function(){
    const next = document.body.classList.contains('dark') ? 'light' : 'dark';
    localStorage.setItem('site_theme', next);
    location.reload();
  });

  const plus = document.querySelector('[data-zoom="in"]');
  const minus = document.querySelector('[data-zoom="out"]');
  if(plus) plus.addEventListener('click', function(){
    applyScale(parseFloat(localStorage.getItem('site_scale') || '1') + 0.1);
  });
  if(minus) minus.addEventListener('click', function(){
    applyScale(parseFloat(localStorage.getItem('site_scale') || '1') - 0.1);
  });

  initVoice();
  initMagnifier();
  initForms();
  renderBookings();
});
})();
