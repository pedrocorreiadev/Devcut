document.addEventListener('DOMContentLoaded', function() {
    // Seleciona todos os links de navegação que começam com '#'
    const navLinks = document.querySelectorAll('nav a[href^="#"], a.btn-schedule[href^="#"], a.btn-main[href^="#"]');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Previne o comportamento padrão do link
            e.preventDefault();

            // Pega o ID da seção de destino do atributo href
            let targetId = this.getAttribute('href');
            let targetElement = document.querySelector(targetId);

            if (targetElement) {
                // Calcula a posição do elemento alvo, descontando a altura do header fixo
                const headerOffset = 80; // Altura aproximada do header
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                // Rola suavemente até a posição calculada
                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });
});