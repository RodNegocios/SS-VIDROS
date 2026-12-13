export const sections = [
  ['inicio', 'Início'], ['servicos', 'Serviços'], ['projetos', 'Projetos'],
  ['sobre', 'Sobre'], ['contato', 'Contato'],
]

function photo(id, title, alt) {
  return { id, title, alt, image: `./public/imagens/${id}-640.webp`, full: `./public/imagens/${id}.webp` }
}

export const projects = [
  photo('entrada', 'Portas de vidro fumê', 'Entrada com portas de vidro escuro e puxadores verticais pretos'),
  photo('box', 'Box de canto', 'Box de vidro com perfis pretos e nicho iluminado no banheiro'),
  photo('cozinha', 'Portas de correr', 'Cozinha iluminada atrás de portas de vidro com esquadrias pretas'),
  photo('escritorio', 'Divisórias de escritório', 'Salas de escritório separadas por divisórias transparentes com perfis pretos'),
  photo('lavanderia', 'Fachada comercial', 'Entrada de vidro transparente em uma lavanderia'),
  photo('varanda', 'Porta de varanda', 'Esquadrias brancas em porta de vidro com vista para o pátio'),
  photo('fachada', 'Fachada residencial', 'Porta de vidro refletindo o pátio de uma residência'),
]

// Alternating tracks share the seven photos in different orders.
export const tiles = [5, 4, 3, 2, 0, 1, 4, 3, 5, 1, 2, 0].map(i => projects[i])

export const services = [
  ['Portas e janelas', 'Portas e janelas de vidro para entradas, varandas e ambientes internos.', 0],
  ['Box para banheiro', 'Instalação de box de vidro de acordo com a disposição do seu banheiro.', 1],
  ['Esquadrias de alumínio', 'Instalação e manutenção de esquadrias em portas e janelas.', 2],
  ['Divisórias de vidro', 'Divisórias para separar ambientes e manter a passagem de luz natural.', 3],
  ['Espelhos e vidros em geral', 'Instalação de espelhos e peças de vidro em residências e espaços comerciais.', 4],
  ['Manutenção', 'Manutenção de vidros e esquadrias. Envie uma foto pelo WhatsApp para explicar o que precisa de reparo.', 5],
]

export const whatsapp = (subject = '') => {
  const message = 'Olá, SS Vidros! Gostaria de solicitar um orçamento' + (subject ? ' para ' + subject.toLowerCase() : '') + '.'
  return 'https://wa.me/5565992904378?text=' + encodeURIComponent(message)
}
export const mapLink = 'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('SS Vidros e Esquadrias, Travessa Itaporã, Cohab Nova, Cuiabá - MT, 78025-418')
