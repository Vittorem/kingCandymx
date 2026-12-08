/**
 * La Casa del Tiramisú (by King Candy) - Checkout & Mercado Pago Integration
 * Productos con pago en línea: Bambino Plus ($100), Mediano ($500), Grande ($650)
 */

const CONFIG = {
  sellerPhone: '523121447493',
  pickupAddress: 'La Casa del Tiramisú — Av. Esmeralda 1051, Villa de Álvarez',
  orderTtlMs: 24 * 60 * 60 * 1000,
  products: {
    bambinoplus: {
      id: 'bambinoplus',
      name: 'Tiramisú Bambino Plus',
      serving: '1–2 personas · 8 oz',
      price: 100,
      priceFormatted: '$100 MXN',
      image: './assets/bambinoPlus.png',
      mpLink: 'https://www.mercadopago.com.mx/checkout/v1/payment/redirect/fba947e9-931e-49c5-bee2-bdb459f52e49/review/?source=link&preference-id=319410546-593d6a13-1b5e-4eb9-8788-0156adceed17&router-request-id=86ca319f-0b61-4e47-aad6-60a4e494b3e6&p=d22824e8cfcbc7107138d7a9ab887c0f'
    },
    mediano: {
      id: 'mediano',
      name: 'Tiramisú Mediano',
      serving: '6–8 personas',
      price: 500,
      priceFormatted: '$500 MXN',
      image: './assets/Mediano2.png',
      mpLink: 'https://www.mercadopago.com.mx/checkout/v1/payment/redirect/9c9469b5-3066-4c7c-9986-4a26a8e30fd2/review/?source=link&preference-id=319410546-f669829e-485c-4d3f-a123-5e0321644a49&router-request-id=f4174f81-400d-48a6-9b99-840f2ea36bb9&p=d22824e8cfcbc7107138d7a9ab887c0f'
    },
    grande: {
      id: 'grande',
      name: 'Tiramisú Grande',
      serving: '10–12 personas',
      price: 650,
      priceFormatted: '$650 MXN',
      image: './assets/grande.png',
      mpLink: 'https://www.mercadopago.com.mx/checkout/v1/payment/redirect/22ec7dca-d819-437a-b9e7-081f7f594427/review/?source=link&preference-id=319410546-a2047ffb-237f-448a-a1ab-16dae6b23583&router-request-id=e62a1196-ee6b-4798-b852-100296fb622e&p=d22824e8cfcbc7107138d7a9ab887c0f'
    }
  }
};

let currentOrder = null;
let lastFocusedElement = null;

function generateFolio(productKey) {
  const prefix = productKey ? productKey.substring(0, 3).toUpperCase() : 'ORD';
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `KC-${prefix}-${randomNum}`;
}

function normalizeMexicanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('52')) return digits.slice(2);
  if (digits.length === 13 && digits.startsWith('521')) return digits.slice(3);
  return null;
}

function announceLive(message) {
  const live = document.getElementById('checkoutLiveRegion');
  if (!live) return;
  live.textContent = '';
  requestAnimationFrame(() => {
    live.textContent = message;
  });
}

function showFormError(message, fieldToFocus) {
  const errorBox = document.getElementById('checkoutFormError');
  if (errorBox) {
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
  }
  if (fieldToFocus) {
    fieldToFocus.setAttribute('aria-invalid', 'true');
    fieldToFocus.focus();
  }
  announceLive(message);
}

function clearFormError() {
  const errorBox = document.getElementById('checkoutFormError');
  if (errorBox) {
    errorBox.textContent = '';
    errorBox.classList.add('hidden');
  }
  const modal = document.getElementById('checkoutModal');
  if (modal) {
    modal.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
      el.removeAttribute('aria-invalid');
    });
  }
}

function getFocusableElements(container) {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'textarea:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  return Array.from(container.querySelectorAll(selector)).filter((el) => {
    return el.offsetParent !== null && !el.closest('.hidden');
  });
}

function handleModalKeydown(e) {
  const modal = document.getElementById('checkoutModal');
  if (!modal || modal.classList.contains('hidden')) return;

  if (e.key === 'Escape') {
    e.preventDefault();
    closeCheckoutModal();
    return;
  }

  if (e.key === 'Tab') {
    const focusables = getFocusableElements(modal);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

function syncDeliveryUI(modal, deliveryValue) {
  const addressContainer = modal.querySelector('#addressContainer');
  const addressInput = modal.querySelector('#customerAddress');
  const pickupInfoBox = modal.querySelector('#pickupInfoBox');

  if (deliveryValue === 'pickup') {
    if (addressContainer) addressContainer.classList.add('hidden');
    if (addressInput) addressInput.removeAttribute('required');
    if (pickupInfoBox) pickupInfoBox.classList.remove('hidden');
  } else {
    if (addressContainer) addressContainer.classList.remove('hidden');
    if (addressInput) addressInput.setAttribute('required', 'true');
    if (pickupInfoBox) pickupInfoBox.classList.add('hidden');
  }
}

function loadSavedOrder() {
  try {
    const raw = localStorage.getItem('kc_last_order');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.folio || !parsed.productId) return null;
    if (parsed.savedAt && Date.now() - parsed.savedAt > CONFIG.orderTtlMs) {
      localStorage.removeItem('kc_last_order');
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function renderResumeBanner() {
  const banner = document.getElementById('resumeOrderBanner');
  const folioEl = document.getElementById('resumeOrderFolio');
  if (!banner || !folioEl) return;

  const saved = loadSavedOrder();
  if (!saved) {
    banner.classList.add('hidden');
    return;
  }

  currentOrder = saved;
  folioEl.textContent = `#${saved.folio} · ${saved.productName}`;
  banner.classList.remove('hidden');
}

export function initCheckout() {
  const modal = document.getElementById('checkoutModal');
  if (!modal) return;

  // Abrir checkout desde las tarjetas
  document.querySelectorAll('[data-checkout-product]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productId = btn.getAttribute('data-checkout-product');
      openCheckoutModal(productId, btn);
    });
  });

  // Cerrar modal con botones de cerrar
  modal.querySelectorAll('.close-checkout-modal').forEach((btn) => {
    btn.addEventListener('click', () => closeCheckoutModal());
  });

  // Cerrar al hacer clic en el backdrop
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeCheckoutModal();
    }
  });

  // Teclado: Escape y Focus Trap
  document.addEventListener('keydown', handleModalKeydown);

  // Cambio de método de entrega (Domicilio vs Pickup)
  const deliveryRadios = modal.querySelectorAll('input[name="deliveryType"]');
  deliveryRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        syncDeliveryUI(modal, radio.value);
      }
    });
  });

  // Chips rápidos de horario preferido
  const dateTimeInput = modal.querySelector('#deliveryDateTime');
  modal.querySelectorAll('[data-datetime-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!dateTimeInput) return;
      dateTimeInput.value = chip.getAttribute('data-datetime-chip') || '';
      dateTimeInput.focus();
    });
  });

  // Limpiar error inline al escribir
  modal.querySelectorAll('input').forEach((input) => {
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') {
        clearFormError();
      }
    });
  });

  // Enviar formulario de checkout (Paso 1)
  const form = modal.querySelector('#checkoutForm');
  if (form) {
    form.addEventListener('submit', handleCheckoutSubmit);
  }

  // Botón Editar Datos (volver al Paso 1 conservando valores)
  const editOrderBtn = modal.querySelector('#editOrderBtn');
  if (editOrderBtn) {
    editOrderBtn.addEventListener('click', () => {
      modal.querySelector('#checkoutStepSuccess').classList.add('hidden');
      modal.querySelector('#checkoutStepForm').classList.remove('hidden');
      const nameInput = modal.querySelector('#customerName');
      if (nameInput) nameInput.focus();
    });
  }

  // Botón Abrir / Reabrir Mercado Pago
  const reopenMpBtn = modal.querySelector('#reopenMpBtn');
  if (reopenMpBtn) {
    reopenMpBtn.addEventListener('click', () => {
      const productId = (currentOrder && currentOrder.productId) || modal.getAttribute('data-active-product') || 'mediano';
      const product = CONFIG.products[productId] || CONFIG.products.mediano;
      window.open(product.mpLink, '_blank', 'noopener,noreferrer');
    });
  }

  // Botón Copiar Folio con fallback y anuncio aria-live
  const copyFolioBtn = modal.querySelector('#copyFolioBtn');
  if (copyFolioBtn) {
    copyFolioBtn.addEventListener('click', async () => {
      if (!currentOrder) return;
      const originalHtml = copyFolioBtn.innerHTML;
      let copied = false;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(currentOrder.folio);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        try {
          const temp = document.createElement('textarea');
          temp.value = currentOrder.folio;
          temp.setAttribute('readonly', '');
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          copied = document.execCommand('copy');
          document.body.removeChild(temp);
        } catch {
          copied = false;
        }
      }

      if (copied) {
        copyFolioBtn.textContent = '¡Copiado!';
        announceLive(`Folio ${currentOrder.folio} copiado al portapapeles.`);
      } else {
        copyFolioBtn.textContent = 'Selecciona el folio';
        announceLive(`No se pudo copiar automáticamente. Tu folio es ${currentOrder.folio}.`);
      }

      setTimeout(() => {
        copyFolioBtn.innerHTML = originalHtml;
      }, 2200);
    });
  }

  // Banner para retomar último pedido pendiente desde localStorage
  const resumeOpenBtn = document.getElementById('resumeOrderOpenBtn');
  const resumeDismissBtn = document.getElementById('resumeOrderDismissBtn');

  if (resumeOpenBtn) {
    resumeOpenBtn.addEventListener('click', () => {
      const saved = loadSavedOrder();
      if (!saved) return;
      currentOrder = saved;
      openCheckoutModal(saved.productId, resumeOpenBtn, true);
      renderSuccessReceipt(saved, false);
    });
  }

  if (resumeDismissBtn) {
    resumeDismissBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem('kc_last_order');
      } catch {
        // Ignore storage errors
      }
      const banner = document.getElementById('resumeOrderBanner');
      if (banner) banner.classList.add('hidden');
    });
  }

  renderResumeBanner();
}

export function openCheckoutModal(productId = 'mediano', triggerEl = null, keepSuccessStep = false) {
  const product = CONFIG.products[productId] || CONFIG.products.mediano;
  const modal = document.getElementById('checkoutModal');
  if (!modal) return;

  lastFocusedElement = triggerEl || document.activeElement;
  clearFormError();

  // Actualizar datos del producto en el modal
  modal.querySelector('#modalProductTitle').textContent = product.name;
  modal.querySelector('#modalProductServing').textContent = product.serving;
  modal.querySelector('#modalProductPrice').textContent = product.priceFormatted;
  modal.querySelector('#modalProductImg').src = product.image;
  modal.querySelector('#modalProductImg').alt = product.name;
  modal.querySelector('#modalTotalPay').textContent = product.priceFormatted;

  modal.setAttribute('data-active-product', product.id);

  // Sincronizar enlace de múltiples piezas por WhatsApp
  const multiWaLink = modal.querySelector('#modalMultiOrderLink');
  if (multiWaLink) {
    const multiText = encodeURIComponent(
      `Hola La Casa del Tiramisú, quiero pedir varias piezas o combinar tamaños (empezando por ${product.name}).`
    );
    multiWaLink.href = `https://wa.me/${CONFIG.sellerPhone}?text=${multiText}`;
  }

  // Sincronizar estado Domicilio vs Pickup
  const checkedRadio = modal.querySelector('input[name="deliveryType"]:checked');
  syncDeliveryUI(modal, checkedRadio ? checkedRadio.value : 'domicilio');

  if (!keepSuccessStep) {
    modal.querySelector('#checkoutStepForm').classList.remove('hidden');
    modal.querySelector('#checkoutStepSuccess').classList.add('hidden');
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.classList.add('overflow-hidden');

  requestAnimationFrame(() => {
    if (keepSuccessStep) {
      const waBtn = modal.querySelector('#receiptWhatsAppBtn');
      if (waBtn) waBtn.focus();
    } else {
      const nameInput = modal.querySelector('#customerName');
      if (nameInput) nameInput.focus();
    }
  });
}

export function closeCheckoutModal() {
  const modal = document.getElementById('checkoutModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.classList.remove('overflow-hidden');

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

function handleCheckoutSubmit(e) {
  e.preventDefault();
  clearFormError();

  const modal = document.getElementById('checkoutModal');
  const productId = modal.getAttribute('data-active-product') || 'mediano';
  const product = CONFIG.products[productId] || CONFIG.products.mediano;

  const nameInput = modal.querySelector('#customerName');
  const phoneInput = modal.querySelector('#customerPhone');
  const addressInput = modal.querySelector('#customerAddress');

  const name = nameInput.value.trim();
  const normalizedPhone = normalizeMexicanPhone(phoneInput.value);
  const deliveryType = modal.querySelector('input[name="deliveryType"]:checked').value;
  const address =
    deliveryType === 'domicilio'
      ? addressInput.value.trim()
      : CONFIG.pickupAddress;
  const dateTime = modal.querySelector('#deliveryDateTime').value.trim();
  const notes = modal.querySelector('#orderNotes').value.trim();

  if (name.length < 2) {
    showFormError('Escribe tu nombre completo para identificar tu pedido.', nameInput);
    return;
  }

  if (!normalizedPhone) {
    showFormError(
      'Ingresa un número de WhatsApp válido de 10 dígitos (puedes pegar con +52 o espacios).',
      phoneInput
    );
    return;
  }

  if (deliveryType === 'domicilio' && address.length < 6) {
    showFormError('Ingresa calle, número y colonia en Colima o Villa de Álvarez.', addressInput);
    return;
  }

  // Normalizar el campo visible con los 10 dígitos limpios
  phoneInput.value = normalizedPhone;

  const folio =
    currentOrder && currentOrder.productId === product.id && currentOrder.folio
      ? currentOrder.folio
      : generateFolio(product.id);

  const now = new Date();
  const orderDate = now.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  currentOrder = {
    folio,
    productId: product.id,
    productName: product.name,
    productServing: product.serving,
    price: product.price,
    priceFormatted: product.priceFormatted,
    name,
    phone: normalizedPhone,
    deliveryType: deliveryType === 'domicilio' ? 'Envío a domicilio (a pactar)' : 'Recoger en La Casa del Tiramisú',
    address,
    dateTime: dateTime || 'A pactar por WhatsApp',
    notes: notes || 'Ninguna',
    createdAt: orderDate,
    savedAt: Date.now()
  };

  try {
    localStorage.setItem('kc_last_order', JSON.stringify(currentOrder));
  } catch (err) {
    console.warn('No se pudo guardar en localStorage', err);
  }

  renderResumeBanner();

  // 1. Intentar abrir Mercado Pago en una pestaña nueva y detectar bloqueo de pop-up (ej. WebView de Instagram/iOS)
  let popupBlocked = false;
  try {
    const mpWin = window.open(product.mpLink, '_blank', 'noopener,noreferrer');
    if (!mpWin || mpWin.closed || typeof mpWin.closed === 'undefined') {
      popupBlocked = true;
    }
  } catch {
    popupBlocked = true;
  }

  // 2. Mostrar el Paso 2 con instrucciones claras y estado de pop-up
  renderSuccessReceipt(currentOrder, popupBlocked);
}

function renderSuccessReceipt(order, popupBlocked = false) {
  const modal = document.getElementById('checkoutModal');
  if (!modal) return;

  modal.querySelector('#checkoutStepForm').classList.add('hidden');
  modal.querySelector('#checkoutStepSuccess').classList.remove('hidden');

  // Destacar botón de Mercado Pago si el navegador bloqueó la pestaña emergente
  const popupBanner = modal.querySelector('#popupBlockedBanner');
  const reopenMpBtn = modal.querySelector('#reopenMpBtn');
  if (popupBanner && reopenMpBtn) {
    if (popupBlocked) {
      popupBanner.classList.remove('hidden');
      reopenMpBtn.className =
        'w-full min-h-[44px] bg-burgundy hover:bg-burgundyhover text-cream font-medium uppercase tracking-[0.1em] py-3 px-4 rounded-[2px] text-xs flex items-center justify-center gap-2 transition-colors';
      reopenMpBtn.innerHTML =
        '<span>1. Abrir Mercado Pago ahora</span><svg class="w-4 h-4 text-champagne flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>';
    } else {
      popupBanner.classList.add('hidden');
      reopenMpBtn.className =
        'w-full min-h-[44px] bg-espresso hover:bg-cocoa/50 text-champagne border border-champagne/40 font-medium uppercase tracking-[0.08em] py-2.5 px-4 rounded-[2px] text-xs flex items-center justify-center gap-2 transition-colors';
      reopenMpBtn.innerHTML =
        '<svg class="w-4 h-4 text-champagne flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg><span>¿No se abrió Mercado Pago? Toca aquí</span>';
    }
  }

  // Llenar campos del resumen
  modal.querySelector('#receiptFolio').textContent = `#${order.folio}`;
  modal.querySelector('#receiptProductName').textContent = `${order.productName} (${order.productServing})`;
  modal.querySelector('#receiptTotal').textContent = order.priceFormatted;
  modal.querySelector('#receiptCustomerName').textContent = order.name;
  modal.querySelector('#receiptCustomerPhone').textContent = order.phone;
  modal.querySelector('#receiptDeliveryType').textContent = order.deliveryType;
  modal.querySelector('#receiptAddress').textContent = order.address;
  modal.querySelector('#receiptDateTime').textContent = order.dateTime;

  if (order.notes && order.notes !== 'Ninguna') {
    modal.querySelector('#receiptNotesRow').classList.remove('hidden');
    modal.querySelector('#receiptNotes').textContent = order.notes;
  } else {
    modal.querySelector('#receiptNotesRow').classList.add('hidden');
  }

  // Armar mensaje estructurado de WhatsApp
  const waText = encodeURIComponent(
`🍰 *¡HOLA LA CASA DEL TIRAMISÚ! CONFIRMACIÓN DE PEDIDO* 🍰

📋 *Folio de Pedido:* #${order.folio}
💳 *Pago:* Mercado Pago (${order.priceFormatted})
🎂 *Producto:* ${order.productName} (${order.productServing})

👤 *Cliente:* ${order.name}
📱 *Teléfono:* ${order.phone}
🛵 *Método de entrega:* ${order.deliveryType}
📍 *Dirección / Punto:* ${order.address}
⏰ *Horario deseado:* ${order.dateTime}
📝 *Notas especiales:* ${order.notes}

📸 *COMPROBANTE:* (Adjunto la captura de pantalla de mi pago en Mercado Pago para pactar entrega e iniciar preparación)`
  );

  const waUrl = `https://wa.me/${CONFIG.sellerPhone}?text=${waText}`;
  const whatsappBtn = modal.querySelector('#receiptWhatsAppBtn');
  if (whatsappBtn) {
    whatsappBtn.href = waUrl;
  }

  announceLive(`Folio ${order.folio} generado. Completa tu pago en Mercado Pago y envía tu comprobante por WhatsApp.`);

  requestAnimationFrame(() => {
    const focusTarget = popupBlocked ? reopenMpBtn : whatsappBtn;
    if (focusTarget) focusTarget.focus();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCheckout);
} else {
  initCheckout();
}
