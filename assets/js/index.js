const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');

let width = window.innerWidth;
let height = window.innerHeight;
canvas.width = width;
canvas.height = height;

// Configuração do Texto
const text = "LET IT SNOW";
const fontSize = 100; // Tamanho da fonte
const gap = 4; // Distância entre os pontos (quanto menor, mais denso/pesado)

// Array para guardar nossas partículas
let particles = [];

// Classe para definir o que é uma partícula
class Particle {
    constructor(targetX, targetY) {
        // Posição Inicial: Aleatória em qualquer lugar da tela
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        
        // Posição Alvo: Onde ela precisa chegar para formar o texto
        this.targetX = targetX;
        this.targetY = targetY;
        
        this.size = 2;
    }

    draw() {
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 1. Função para desenhar o texto invisível e extrair os dados
function init() {
    // Limpa a tela
    ctx.clearRect(0, 0, width, height);

    // Configura a fonte temporária para ler os dados
    ctx.font = `bold ${fontSize}px Courier New`;
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Escreve o texto no meio da tela
    ctx.fillText(text, width / 2, height / 2);

    // --- A MÁGICA DE DADOS (DATA ENGINEERING) ---
    // Pega os dados de cada pixel da região onde o texto está
    // getImageData retorna um array gigante com valores RGBA
    const data = ctx.getImageData(0, 0, width, height).data;
    
    // Limpa o canvas de novo (não queremos o texto sólido, queremos os pontos)
    ctx.clearRect(0, 0, width, height);
    
    particles = []; // Reseta partículas

    // Escaneia a tela em passos definidos pelo 'gap'
    for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
            // Fórmula para achar a posição no array linear de pixels
            // (y * largura * 4 canais de cor) + (x * 4 canais de cor) + 3 (Alpha/Transparência)
            const index = (y * width + x) * 4 + 3;

            // Se o pixel não for transparente (alpha > 128), significa que é parte do texto
            if (data[index] > 128) {
                const p = new Particle(x, y);
                particles.push(p);
            }
        }
    }
    
    animateEntry();
}

// 2. Animação com GSAP
function animateEntry() {
    // Para cada partícula, cria uma animação GSAP
    particles.forEach(p => {
        gsap.to(p, {
            x: p.targetX, // Vai para a posição do texto
            y: p.targetY,
            duration: 2.5,
            ease: "power3.inOut",
            delay: Math.random() * 1 // Atraso aleatório para efeito orgânico
        });
    });
}

// 3. Loop de Renderização (Desenha as partículas na tela a cada frame)
function animate() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => p.draw());
    requestAnimationFrame(animate);
}

// Inicia tudo
init();
animate();

// Ajusta se a janela mudar de tamanho
window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    init();
});