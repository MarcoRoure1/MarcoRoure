document.addEventListener('DOMContentLoaded', () => {

    // --- 1. CARRUSEL AUTOMÁTICO (HERO) ---
    const slides = document.querySelectorAll('.slide');
    let currentSlide = 0;

    if (slides.length > 0) {
        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 3000); // 3 segundos
    }

    // --- 2. LÓGICA DEL FORMULARIO (FORMSPREE) ---
    const contactForm = document.getElementById('contactForm');
    const responseMsg = document.getElementById('formResponse');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button');
            const formData = new FormData(contactForm);

            btn.innerText = 'ENVIANDO...';
            btn.disabled = true;

            try {
                const response = await fetch("https://formspree.io/f/xeokyggo", {
                    method: "POST",
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    contactForm.reset();
                    contactForm.style.display = 'none';
                    if (responseMsg) {
                        responseMsg.style.display = 'block';
                        responseMsg.innerText = "¡Mensaje enviado con éxito! Me contactaré pronto.";
                    }
                } else {
                    throw new Error('Error');
                }
            } catch (error) {
                alert("Hubo un problema. Por favor, intenta de nuevo.");
                btn.innerText = 'ENVIAR MENSAJE';
                btn.disabled = false;
            }
        });
    }

    // --- 3. LIGHTBOX (PANTALLA COMPLETA Y TÁCTIL) ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const closeBtn = document.querySelector('.close-lightbox');
    const prevBtn = document.querySelector('.prev-lightbox');
    const nextBtn = document.querySelector('.next-lightbox');

    // Se escucha el clic en el enlace completo (no en la <img>),
    // porque el overlay de "Ver foto" queda por encima de la imagen.
    const items = Array.from(document.querySelectorAll('.masonry-gallery .gallery-item'));

    let currentIndex = 0;
    let touchStartX = 0;

    if (lightbox && items.length > 0) {

        function showImage(index) {
            currentIndex = (index + items.length) % items.length;
            const img = items[currentIndex].querySelector('img');
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            if (lightboxCounter) {
                lightboxCounter.textContent = `${currentIndex + 1} / ${items.length}`;
            }
            // Precarga la anterior y la siguiente
            [currentIndex + 1, currentIndex - 1].forEach(i => {
                const n = (i + items.length) % items.length;
                new Image().src = items[n].querySelector('img').src;
            });
        }

        function changeImage(direction) {
            showImage(currentIndex + direction);
        }

        function openLightbox(index) {
            showImage(index);
            lightbox.style.display = 'flex';
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }

        function closeLightbox() {
            lightbox.style.display = 'none';
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }

        items.forEach((item, index) => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                openLightbox(index);
            });
        });

        if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); changeImage(1); });
        if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); changeImage(-1); });
        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

        // Cerrar al hacer clic en el fondo
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        // Teclado
        document.addEventListener('keydown', (e) => {
            if (lightbox.style.display !== 'flex') return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') changeImage(1);
            if (e.key === 'ArrowLeft') changeImage(-1);
        });

        // Táctil (deslizar)
        lightbox.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        lightbox.addEventListener('touchend', (e) => {
            const diff = e.changedTouches[0].screenX - touchStartX;
            if (Math.abs(diff) > 50) {
                if (diff < 0) changeImage(1);
                else changeImage(-1);
            }
        }, { passive: true });
    }
});
