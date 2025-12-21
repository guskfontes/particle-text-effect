window.onload = function () {
  // 1. Configuração do Canvas
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');

  let width = window.innerWidth;
  let height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;

  // 2. Configuração da Interação (Mouse)
  const mouse = {
    x: null,
    y: null,
    radius: 100, // Raio de influência do mouse
  };

  window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
  });

  // 3. Configurações do Texto e Partículas
  const text = 'Ola Gustavo Fontes'; // Mude aqui para "FULL STACK" ou o que quiser
  const fontSize = 100; // Tamanho da fonte
  const particleGap = 3; // Distância entre pontos (menor = mais denso)

  let particles = [];

  // --- CLASSE PARTICLE (O objeto inteligente) ---
  class Particle {
    constructor(targetX, targetY) {
      // Posição atual (começa aleatória)
      this.x = Math.random() * width;
      this.y = Math.random() * height;

      // Posição alvo (onde ela deve ficar para formar o texto)
      this.targetX = targetX;
      this.targetY = targetY;

      this.size = 2;
      // Densidade define o "peso" da partícula (velocidade de retorno)
      this.density = Math.random() * 30 + 1;
    }

    draw() {
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    }

    update() {
      // A FÍSICA VETORIAL ACONTECE AQUI

      // Calcula distância entre o mouse e a partícula (Pitágoras)
      let dx = mouse.x - this.x;
      let dy = mouse.y - this.y;
      let distance = Math.sqrt(dx * dx + dy * dy);

      let forceDirectionX = dx / distance;
      let forceDirectionY = dy / distance;

      // Calcula a força de repulsão (quanto mais perto, mais forte)
      let maxDistance = mouse.radius;
      let force = (maxDistance - distance) / maxDistance;

      // Se o mouse estiver perto, empurre a partícula
      if (distance < mouse.radius) {
        let directionX = forceDirectionX * force * this.density;
        let directionY = forceDirectionY * force * this.density;

        this.x -= directionX;
        this.y -= directionY;
      } else {
        // Se o mouse estiver longe, volte para a posição original
        if (this.x !== this.targetX) {
          let dx = this.x - this.targetX;
          this.x -= dx / 10; // Suavidade do retorno
        }
        if (this.y !== this.targetY) {
          let dy = this.y - this.targetY;
          this.y -= dy / 10;
        }
      }
    }
  }

  // --- FUNÇÃO DE INICIALIZAÇÃO (ETL: Extract, Transform, Load) ---
  function init() {
    particles = [];
    ctx.clearRect(0, 0, width, height);

    // Escreve o texto temporário para ler os dados
    ctx.font = `bold ${fontSize}px Courier New`;
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height / 2);

    // Extrai os dados dos pixels (Matriz de dados)
    const textCoordinates = ctx.getImageData(0, 0, width, height);

    // Transforma os dados em partículas
    for (let y = 0; y < height; y += particleGap) {
      for (let x = 0; x < width; x += particleGap) {
        // Fórmula para mapear coordenadas 2D em Array 1D
        const index = y * 4 * textCoordinates.width + x * 4 + 3;

        // Se o pixel não for transparente (alpha > 128)
        if (textCoordinates.data[index] > 128) {
          let positionX = x;
          let positionY = y;
          particles.push(new Particle(positionX, positionY));
        }
      }
    }

    // Limpa a tela para começar a animação
    ctx.clearRect(0, 0, width, height);

    // Animação de entrada inicial com GSAP
    if (typeof gsap !== 'undefined') {
      particles.forEach((p) => {
        // Define posição inicial aleatória para o efeito de "juntar"
        gsap.from(p, {
          x: Math.random() * width,
          y: Math.random() * height,
          duration: 2,
          ease: 'power3.inOut',
        });
      });
    }
  }

  // --- LOOP DE ANIMAÇÃO ---
  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].draw();
      particles[i].update(); // Atualiza a física a cada frame
    }

    requestAnimationFrame(animate);
  }

  // Inicia tudo
  init();
  animate();

  // Redimensionamento responsivo
  window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    init();
  });
};
