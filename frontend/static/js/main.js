const toggleBtn = document.getElementById('menu-toggle');
        const navLinks = document.querySelector('.nav-links');

        toggleBtn.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('show');
            toggleBtn.classList.toggle('open', isOpen);
            toggleBtn.textContent = isOpen ? '✕' : '☰';
        });