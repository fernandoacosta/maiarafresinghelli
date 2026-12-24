const raiz = document.documentElement;
raiz.classList.add('js');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Marca o que entrou na tela: alfinetes das peças e etiqueta do preço.
const vistos = new IntersectionObserver((itens) => {
  itens.forEach((item) => {
    if (!item.isIntersecting) return;
    item.target.classList.add('visto');
    vistos.unobserve(item.target);
  });
}, { threshold: 0.35 });
document.querySelectorAll('.corte figure, .pendurada').forEach((alvo) => vistos.observe(alvo));

// Tamanhos: a linha escolhida é riscada no molde.
const grade = document.querySelector('.grade');
const opcoes = [...document.querySelectorAll('.fita input')];
let escolheu = false;
function riscar(tamanho) {
  grade.querySelectorAll('g').forEach((g) => g.classList.toggle('ativo', g.dataset.t === tamanho));
  // O traço escolhido vai para cima dos outros.
  grade.append(grade.querySelector(`[data-t="${tamanho}"]`));
  document.querySelector('#tamanho-atual').textContent = tamanho;
}
opcoes.forEach((opcao) => opcao.addEventListener('change', () => { escolheu = true; riscar(opcao.value); }));

// Na primeira visita à seção, percorre alguns tamanhos para mostrar que dá para escolher.
if (!calmo) {
  new IntersectionObserver((itens, observador) => {
    if (!itens[0].isIntersecting) return;
    observador.disconnect();
    ['1', '3', '6', '10', '4'].forEach((tamanho, indice) => setTimeout(() => {
      if (escolheu) return;
      opcoes.find((opcao) => opcao.value === tamanho).checked = true;
      riscar(tamanho);
    }, indice * 650));
  }, { threshold: 0.5 }).observe(document.querySelector('.molde'));
}

// A costura avança com a rolagem.
const costura = document.querySelector('.costura');
if (!calmo) {
  let pedido = 0;
  const costurar = () => {
    pedido = 0;
    const caixa = costura.getBoundingClientRect();
    const andado = (innerHeight * 0.6 - caixa.top) / caixa.height;
    costura.style.setProperty('--p', Math.min(1, Math.max(0, andado)).toFixed(4));
  };
  addEventListener('scroll', () => { pedido ||= requestAnimationFrame(costurar); }, { passive: true });
  addEventListener('resize', costurar);
  costurar();
}

// Barra de compra do celular: some na abertura e quando o preço está na tela.
const barra = document.querySelector('.barra-fixa');
const naTela = new Set();
const vigia = new IntersectionObserver((itens) => {
  itens.forEach((item) => naTela[item.isIntersecting ? 'add' : 'delete'](item.target));
  barra.classList.toggle('aparece', naTela.size === 0);
});
document.querySelectorAll('.abertura, .etiqueta, .fecho').forEach((alvo) => vigia.observe(alvo));
