const raiz = document.documentElement;
raiz.classList.add('js');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Provador: escolher o retalho troca o vestido, o nome e a cor da página.
const provador = document.querySelector('.provador');
const foto = provador.querySelector('.palco img');
const nome = provador.querySelector('#nome-vestido');
const retalhos = [...provador.querySelectorAll('.retalhos input')];
let escolheu = false;
let pedido = 0;
async function vestir(retalho) {
  const vez = ++pedido;
  const nova = new Image();
  nova.src = `img/${retalho.value}-1100.webp`;
  try { await nova.decode(); } catch { return; }
  if (vez !== pedido) return;
  foto.src = nova.src;
  foto.width = nova.naturalWidth;
  foto.alt = `Menina com vestido inspirado na ${retalho.dataset.nome}`;
  nome.textContent = `Inspirado na ${retalho.dataset.nome}`;
  provador.style.setProperty('--fundo', retalho.dataset.fundo);
  foto.classList.remove('gira');
  void foto.offsetWidth;
  foto.classList.add('gira');
}
retalhos.forEach((retalho) => retalho.addEventListener('change', () => { escolheu = true; vestir(retalho); }));

// Uma volta curta ao abrir a página mostra que dá para trocar; depois para sozinha.
if (!calmo) {
  ['elsa', 'moana', 'cinderela'].forEach((valor, indice) => setTimeout(() => {
    if (escolheu || scrollY > innerHeight * 0.5) return;
    const retalho = retalhos.find((item) => item.value === valor);
    retalho.checked = true;
    vestir(retalho);
  }, 1500 + indice * 1500));
}

// Arara: setas para quem não arrasta.
const arara = document.querySelector('.arara');
const [voltar, avancar] = document.querySelectorAll('.setas button');
const passo = () => arara.querySelector('.peca').offsetWidth * Math.max(1, Math.floor(arara.clientWidth / arara.querySelector('.peca').offsetWidth) - 1);
const mover = (sentido) => arara.scrollBy({ left: sentido * passo(), behavior: calmo ? 'auto' : 'smooth' });
voltar.addEventListener('click', () => mover(-1));
avancar.addEventListener('click', () => mover(1));
const conferirSetas = () => {
  voltar.setAttribute('aria-disabled', arara.scrollLeft < 8);
  avancar.setAttribute('aria-disabled', arara.scrollLeft > arara.scrollWidth - arara.clientWidth - 8);
};
arara.addEventListener('scroll', conferirSetas, { passive: true });
addEventListener('resize', conferirSetas);
conferirSetas();

// Conta: vestidos vezes preço.
const quantidade = document.querySelector('#quantidade');
const preco = document.querySelector('#preco-vestido');
const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
function calcular() {
  const vestidos = Number(quantidade.value);
  document.querySelector('#saida-quantidade').textContent = vestidos === 1 ? '1 vestido' : `${vestidos} vestidos`;
  document.querySelector('#saida-preco').textContent = reais.format(preco.value);
  preco.setAttribute('aria-valuetext', reais.format(preco.value));
  document.querySelector('#total').textContent = reais.format(vestidos * preco.value);
  document.querySelectorAll('.cabides img').forEach((img, indice) => img.classList.toggle('fora', indice >= vestidos));
}
[quantidade, preco].forEach((campo) => campo.addEventListener('input', calcular));
calcular();

const vistos = new IntersectionObserver((itens) => itens.forEach((item) => {
  if (!item.isIntersecting) return;
  item.target.classList.add('visto');
  vistos.unobserve(item.target);
}), { threshold: 0.35 });
document.querySelectorAll('.pendurada').forEach((alvo) => vistos.observe(alvo));

const barra = document.querySelector('.barra-fixa');
const naTela = new Set();
const vigia = new IntersectionObserver((itens) => {
  itens.forEach((item) => naTela[item.isIntersecting ? 'add' : 'delete'](item.target));
  barra.classList.toggle('aparece', naTela.size === 0);
});
document.querySelectorAll('.provador, .etiqueta, .fecho').forEach((alvo) => vigia.observe(alvo));
