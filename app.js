document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();

  initSPA();
  initStickyHeader();
  initMobileMenu();
  initScrollReveal();
  initCountUp();
  initTestimonials();
  initModalLogic();
});

function initSPA() {
  const routes = ['#home', '#produtos', '#sobre', '#contato'];
  
  function handleRoute() {
    let hash = window.location.hash || '#home';
    if (!routes.includes(hash)) {
      hash = '#home';
    }

    document.querySelectorAll('.spa-view').forEach(view => {
      view.classList.remove('active-view');
      setTimeout(() => {
        view.classList.add('hidden');
      }, 300);
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === hash) {
        link.classList.add('active');
      }
    });

    const targetView = document.querySelector(`#view-${hash.replace('#', '')}`);
    if (targetView) {
      setTimeout(() => {
        targetView.classList.remove('hidden');
        targetView.offsetHeight; 
        targetView.classList.add('active-view');
        
        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (hash === '#contato') {
          initContactMap();
        }
      }, 300);
    }
  }

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

function initStickyHeader() {
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');

  btn.addEventListener('click', () => {
    menu.classList.toggle('hidden');
  });

  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.add('hidden');
    });
  });
}

function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.scroll-reveal').forEach(el => {
    observer.observe(el);
  });
}

function initCountUp() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.getAttribute('data-target'));
        animateCountValue(entry.target, 0, target, 2000);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.count-up').forEach(el => {
    observer.observe(el);
  });
}

function animateCountValue(obj, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    obj.innerText = Math.floor(progress * (end - start) + start);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

function initTestimonials() {
  const carousel = document.getElementById('testimonial-carousel');
  const dots = document.querySelectorAll('#carousel-dots button');
  if (!carousel) return;

  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      const index = e.currentTarget.getAttribute('data-slide');
      
      dots.forEach(d => {
        d.className = 'w-2.5 h-2.5 rounded-full bg-white/20 hover:bg-white/40 transition-colors';
      });
      e.currentTarget.className = 'w-2.5 h-2.5 rounded-full bg-fluidCyan';

      carousel.style.transform = `translateX(-${index * 100}%)`;
    });
  });
}

let mapInstance = null;
function initContactMap() {
  if (mapInstance) return;

  const taubateCoords = [-23.0253, -45.5552];
  mapInstance = L.map('contact-map', {
    zoomControl: false,
    scrollWheelZoom: false
  }).setView(taubateCoords, 14);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(mapInstance);

  const customIcon = L.divIcon({
    className: 'custom-map-pin',
    html: `<div class="relative w-8 h-8 bg-fluidCyan rounded-full flex items-center justify-center shadow-lg border border-obsidian">
            <span class="w-3 h-3 bg-royalBlue rounded-full"></span>
           </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });

  L.marker(taubateCoords, { icon: customIcon })
    .addTo(mapInstance)
    .bindPopup(`<strong style="color:#0F172A">Fluxentis Seguros</strong><br><span style="color:#334155">Taubaté - SP</span>`)
    .openPopup();
}

let currentStep = 1;
let selectedProduct = 'Seguro Auto';

function initModalLogic() {
  const buttons = document.querySelectorAll('.modal-prod-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const selectedBtn = e.currentTarget;
      document.querySelectorAll('.modal-prod-btn').forEach(b => {
        b.classList.remove('border-fluidCyan', 'bg-fluidCyan/10');
      });
      selectedBtn.classList.add('border-fluidCyan', 'bg-fluidCyan/10');
      selectedProduct = selectedBtn.getAttribute('data-product');
    });
  });
}

window.openModal = function(defaultProduct = 'Seguro Auto') {
  selectedProduct = defaultProduct;
  const modal = document.getElementById('quote-modal');
  modal.classList.remove('hidden');
  currentStep = 1;
  updateModalStepView();

  const buttons = document.querySelectorAll('.modal-prod-btn');
  buttons.forEach(btn => {
    btn.classList.remove('border-fluidCyan', 'bg-fluidCyan/10');
    if (btn.getAttribute('data-product') === selectedProduct) {
      btn.classList.add('border-fluidCyan', 'bg-fluidCyan/10');
    }
  });
};

window.closeModal = function() {
  document.getElementById('quote-modal').classList.add('hidden');
};

window.modalNextStep = function() {
  if (currentStep === 1) {
    currentStep = 2;
    updateModalStepView();
  } else if (currentStep === 2) {
    const name = document.getElementById('modal-name').value.trim();
    const phone = document.getElementById('modal-whatsapp').value.trim();
    const email = document.getElementById('modal-email').value.trim();

    if (!name || !phone || !email) {
      alert('Por favor, preencha os dados de contato para avançar.');
      return;
    }
    
    generateDynamicFields();
    currentStep = 3;
    updateModalStepView();
  }
};

window.modalPrevStep = function() {
  if (currentStep > 1) {
    currentStep--;
    updateModalStepView();
  }
};

function generateDynamicFields() {
  const container = document.getElementById('dynamic-fields');
  const title = document.getElementById('step-3-title');
  container.innerHTML = '';
  
  title.innerText = `Etapa 3: Personalizar (${selectedProduct})`;

  if (selectedProduct === 'Seguro Auto') {
    container.innerHTML = `
      <div>
        <label class="block text-[10px] font-bold text-pureSilver/60 uppercase tracking-wider mb-1">Modelo / Ano do Veículo</label>
        <input type="text" id="field-auto-model" class="w-full bg-slateMuted/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-fluidCyan" placeholder="Ex: Corolla 2023" required>
      </div>
      <div>
        <label class="block text-[10px] font-bold text-pureSilver/60 uppercase tracking-wider mb-1">Já possui seguro atual?</label>
        <select id="field-auto-has-insurance" class="w-full bg-slateMuted/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-fluidCyan">
          <option value="Não">Não possuo</option>
          <option value="Sim">Sim, gostaria de renovar</option>
        </select>
      </div>
    `;
  } else if (selectedProduct === 'Seguro Viagem') {
    container.innerHTML = `
      <div>
        <label class="block text-[10px] font-bold text-pureSilver/60 uppercase tracking-wider mb-1">Destino da Viagem</label>
        <input type="text" id="field-viagem-dest" class="w-full bg-slateMuted/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-fluidCyan" placeholder="Ex: Europa / América do Norte" required>
      </div>
      <div>
        <label class="block text-[10px] font-bold text-pureSilver/60 uppercase tracking-wider mb-1">Duração Estimada (Dias)</label>
        <input type="number" id="field-viagem-days" class="w-full bg-slateMuted/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-fluidCyan" placeholder="Ex: 15" required>
      </div>
    `;
  } else if (selectedProduct === 'Consórcios') {
    container.innerHTML = `
      <div>
        <label class="block text-[10px] font-bold text-pureSilver/60 uppercase tracking-wider mb-1">Valor do Crédito Desejado</label>
        <input type="text" id="field-consorcio-value" class="w-full bg-slateMuted/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-fluidCyan" placeholder="Ex: R$ 200.000,00" required>
      </div>
      <div>
        <label class="block text-[10px] font-bold text-pureSilver/60 uppercase tracking-wider mb-1">Segmento do Consórcio</label>
        <select id="field-consorcio-segment" class="w-full bg-slateMuted/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-fluidCyan">
          <option value="Imóvel">Imóveis / Terrenos</option>
          <option value="Automóvel">Automóveis / Motos</option>
          <option value="Pesados">Maquinário / Caminhões</option>
        </select>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div>
        <label class="block text-[10px] font-bold text-pureSilver/60 uppercase tracking-wider mb-1">Informações Adicionais sobre a Cobertura</label>
        <textarea id="field-custom-desc" rows="3" class="w-full bg-slateMuted/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-fluidCyan" placeholder="Descreva brevemente o que deseja cobrir..."></textarea>
      </div>
    `;
  }
}

function updateModalStepView() {
  document.querySelectorAll('.modal-step').forEach(step => step.classList.add('hidden'));
  document.getElementById(`modal-step-${currentStep}`).classList.remove('hidden');

  const progressBar = document.getElementById('modal-progress');
  progressBar.style.width = `${(currentStep / 4) * 100}%`;
}

window.modalSubmit = function() {
  const nameInput = document.getElementById('modal-name').value.trim();
  const phoneInput = document.getElementById('modal-whatsapp').value.trim();
  const emailInput = document.getElementById('modal-email').value.trim();

  let detailsText = '';
  if (selectedProduct === 'Seguro Auto') {
    const model = document.getElementById('field-auto-model')?.value || 'Não informado';
    const hasIns = document.getElementById('field-auto-has-insurance')?.value || 'Não';
    detailsText = `\\n*Veículo:* ${model}\\n*Possui Seguro:* ${hasIns}`;
  } else if (selectedProduct === 'Seguro Viagem') {
    const dest = document.getElementById('field-viagem-dest')?.value || 'Não informado';
    const days = document.getElementById('field-viagem-days')?.value || 'Não informado';
    detailsText = `\\n*Destino:* ${dest}\\n*Dias:* ${days}`;
  } else if (selectedProduct === 'Consórcios') {
    const val = document.getElementById('field-consorcio-value')?.value || 'Não informado';
    const seg = document.getElementById('field-consorcio-segment')?.value || 'Não informado';
    detailsText = `\\n*Crédito Pretendido:* ${val}\\n*Segmento:* ${seg}`;
  } else {
    const desc = document.getElementById('field-custom-desc')?.value || 'Nenhum detalhe adicional';
    detailsText = `\\n*Informações:* ${desc}`;
  }

  confetti({
    particleCount: 150,
    spread: 80,
    origin: { y: 0.6 },
    colors: ['#2563EB', '#06B6D4', '#ffffff']
  });

  const whatsappUrl = `https://wa.me/5512981122726?text=${encodeURIComponent(
    `Olá Fluxentis! Solicitei uma cotação personalizada pelo simulador oficial:\\n\\n` +
    `*Nome:* ${nameInput}\\n` +
    `*Produto:* ${selectedProduct}\\n` +
    `*WhatsApp:* ${phoneInput}\\n` +
    `*E-mail:* ${emailInput}` +
    detailsText
  )}`;

  const triggerBtn = document.getElementById('modal-whatsapp-trigger');
  triggerBtn.onclick = () => {
    window.open(whatsappUrl, '_blank');
  };

  currentStep = 4;
  updateModalStepView();
};

const contactForm = document.getElementById('contact-custom-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    confetti({
      particleCount: 100,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#2563EB', '#06B6D4']
    });
    alert('Sua mensagem foi enviada à nossa equipe com sucesso! Em breve entraremos em contato.');
    contactForm.reset();
  });
}
