export const company = {
  name: 'Ideal Alimentos',
  legalName: 'IDEAL INDÚSTRIA E COMÉRCIO DE ALIMENTOS LTDA – ME',
  cnpj: '07.548.733/0002-95',
  street: 'Rodovia BR-316, km 03, Rua dos Americanos, nº 01',
  district: 'Guanabara',
  city: 'Ananindeua',
  region: 'PA',
  postalCode: '67013-000',
} as const

type Contact = { label: string; href: string }

function phone(label: string, number: string) {
  return { label, href: `tel:+${number}`, number }
}

function mail(label: string): Contact {
  return { label, href: `mailto:${label}` }
}

const eder = phone('(91) 98109-5943', '5591981095943')
const logistics = phone('(91) 98417-4348', '5591984174348')
const general = mail('ideal_alimentos@yahoo.com.br')
export const hr = phone('(91) 98417-4349', '5591984174349')

export const departments = [
  {
    title: 'Comercial',
    contacts: [
      eder, logistics, phone('(91) 98402-9921', '5591984029921'),
      mail('idealalimentos.comercial@gmail.com'),
    ],
  },
  { title: 'SAC', contacts: [phone('(91) 3235-3733', '559132353733')] },
  {
    title: 'Logística e faturamento',
    contacts: [logistics, mail('ideal.alimentos07548733@gmail.com')],
  },
  { title: 'Financeiro', contacts: [phone('(91) 98764-5399', '5591987645399')] },
  { title: 'Assuntos gerais', contacts: [general] },
] as const

function whatsapp(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export const whatsappLinks = {
  sales: whatsapp(eder.number, 'Oi Eder! Vim pelo site da Ideal Alimentos.\n\nQuero conhecer os produtos para o meu negócio. Pode me enviar o catálogo e as condições de compra?'),
  launches: whatsapp(eder.number, 'Oi Eder! Vi os cortes suínos temperados da Torresmo no site da Ideal Alimentos.\n\nQuais cortes estão disponíveis e quais são as condições para revenda?'),
  resale: whatsapp(eder.number, 'Oi Eder! Vim pelo site da Ideal Alimentos.\n\nTenho interesse em revender os produtos da Ideal. Pode me enviar o catálogo e as condições de compra?'),
  hr: whatsapp(hr.number, 'Oi! Vim pelo site da Ideal Alimentos.\n\nGostaria de encaminhar meu currículo para a equipe de Recursos Humanos. Posso enviar por aqui?'),
} as const

export const proof = [
  { value: '1992', label: 'produzindo em Ananindeua' },
  { value: '5 marcas', label: 'no portfólio da Ideal' },
  { value: '9 linhas', label: 'de produtos para revenda' },
  { value: 'Mix completo', label: 'para a prateleira e para a cozinha' },
] as const

export function familyLink(name: string) {
  return whatsapp(eder.number, `Oi Eder! Vim pelo site da Ideal Alimentos.\n\nQuero conhecer a linha de ${name.toLowerCase()} para o meu negócio. Pode me enviar os produtos e as condições de compra?`)
}

export const socials = [
  { label: 'Instagram @ideal.alimentospa', href: 'https://www.instagram.com/ideal.alimentospa/', icon: 'instagram' },
  { label: 'Facebook Ideal Alimentos', href: 'https://www.facebook.com/share/1ADyFwo2mm/', icon: 'facebook' },
] as const

export const nav = [
  ['Produtos', 'produtos'], ['Lançamentos', 'lancamentos'], ['Nossas marcas', 'marcas'],
  ['Nossa história', 'historia'], ['Trabalhe conosco', 'rh'], ['Contato', 'contato'],
] as const

export const photo = {
  team: { src: '/images/historia/equipe.jpg', alt: 'Equipe da Ideal Alimentos reunida em Ananindeua', width: 1158, height: 429 },
  archive: { src: '/images/historia/churrascaria.jpg', alt: 'Pessoas reunidas à mesa na Churrascaria Tucuruvi', width: 514, height: 390 },
}

export const brands = [
  { src: '/images/marcas/ideal.png', alt: company.name, width: 420, height: 420, role: 'A marca da casa desde 1992.' },
  { src: '/images/marcas/torresmo.png', alt: 'Torresmo', width: 380, height: 124, role: 'Cortes temperados e salgados suínos.' },
  { src: '/images/marcas/tucuruvi.png', alt: 'Tucuruvi', width: 295, height: 240, role: 'Farofas e pratos prontos da churrascaria.' },
  { src: '/images/marcas/chourico-para.png', alt: 'Chouriço Pará', width: 295, height: 240, role: 'O chouriço bovino paraense.' },
  { src: '/images/marcas/chourico-dparana.png', alt: 'Chouriço D’Paraná', width: 380, height: 174, role: 'Chouriço defumado tradicional.' },
] as const

export const families = [
  { file: 'calabresa', alt: 'Embalagem de linguiça calabresa Ideal', width: 1672, height: 941, name: 'Linguiças', description: 'Calabresa, fininha, palito, feijoadinha, dois gomos, bovina e de churrasco.' },
  { file: 'chourico', alt: 'Embalagem e chouriço D’Paraná defumado', width: 1672, height: 941, name: 'Chouriços', description: 'Chouriço D’Paraná, Chouriço Bovino Pará e Chouriço Torresmo.' },
  { file: 'farofa', alt: 'Embalagem de farofa tradicional Tucuruvi', width: 1672, height: 941, name: 'Farofas', description: 'Farofa Tucuruvi tradicional e de bacon, para acompanhar e para revender.' },
  { file: 'manicoba', alt: 'Pote de Maniçoba Paraense', width: 1672, height: 941, name: 'Pratos prontos', description: 'Maniçoba paraense, maniçoba Tucuruvi e feijoada, do jeito que o paraense conhece.' },
  { file: 'kit-feijoada', alt: 'Kit feijoada Torresmo', width: 1672, height: 941, name: 'Salgados suínos', description: 'Kit feijoada, kit salgado, costelinha, pernil salgado, orelha e pé suínos.' },
  { file: 'bacon', alt: 'Embalagens de bacon em cubos', width: 1672, height: 941, name: 'Bacons', description: 'Bacon em manta, em tablete e em cubos.' },
  { file: 'paio', alt: 'Embalagem e paios secos', width: 1672, height: 941, name: 'Paios', description: 'Paio seco e paio em banha.' },
  { file: 'torresmos', alt: 'Pote de torresmo tradicional Ideal', width: 1672, height: 941, name: 'Torresmos', description: 'Torresmo tradicional, apimentado e pururuca, prontos para o consumo.' },
  { file: 'picanha', src: '/images/torresmo/picanha.jpg', alt: 'Costelinha suína temperada Torresmo', width: 1672, height: 941, name: 'Cortes suínos temperados', description: 'Picanha, costelinha, lombo, panceta e outros cortes já temperados.' },
] as const

export const highlights = [
  { src: '/images/destaque/manicoba.jpg', alt: 'Pote de Maniçoba Paraense Ideal', width: 1600, height: 1200, name: 'Maniçoba', description: 'O prato paraense pronto para a prateleira do teu mercado.' },
  { src: '/images/destaque/feijoada.jpg', alt: 'Pote de Feijoada Tucuruvi', width: 1600, height: 1200, name: 'Feijoada', description: 'Feijoada pronta, do jeito que o cliente já conhece e procura.' },
] as const

export const launches = [
  { file: 'picanha', name: 'Picanha suína temperada' },
  { file: 'costelinha', name: 'Costelinha suína temperada pururuca' },
  { file: 'sobrepaleta', name: 'Sobrepaleta suína temperada' },
  { file: 'medalhao', name: 'Medalhão de copa lombo temperado' },
  { file: 'lombo', name: 'Lombo suíno temperado' },
  { file: 'panceta', name: 'Panceta suína temperada' },
  { file: 'filezinho', name: 'Filezinho suíno temperado' },
  { file: 'pernil', name: 'Pernil suíno temperado' },
] as const

export const privacy = [
  {
    title: 'Quem responde pelo site',
    paragraphs: ['A Ideal Indústria e Comércio de Alimentos Ltda, CNPJ 07.548.733/0002-95, é responsável por este site e pelo atendimento das solicitações que recebe pelos canais indicados aqui.'],
  },
  {
    title: 'Navegação',
    paragraphs: ['Você pode consultar os produtos sem criar uma conta. A infraestrutura de hospedagem pode processar dados técnicos, como endereço IP, horário de acesso e páginas solicitadas, para entregar o conteúdo e manter o serviço em funcionamento. Este site não tem formulário de cadastro nem recebe currículos diretamente.'],
  },
  {
    title: 'Contato e serviços externos',
    paragraphs: [
      'Ao abrir um link do WhatsApp, o serviço pode receber o número de destino e o texto sugerido. Você pode editar a mensagem e decidir se quer enviar. O mesmo vale para a decisão de ligar ou enviar um email pelo seu aplicativo.',
      'Usamos as informações que você nos envia para atender ao seu pedido, dar continuidade à conversa comercial ou encaminhar seu currículo ao RH, conforme o canal escolhido. Envie apenas o necessário para o atendimento.',
      'WhatsApp, Instagram e Facebook têm políticas próprias. Ao acessar esses serviços, você passa a navegar no ambiente de cada plataforma. Serviços de hospedagem e comunicação podem processar dados necessários ao seu funcionamento.',
    ],
  },
  {
    title: 'Cookies e conservação',
    paragraphs: ['O site foi desenvolvido sem ferramentas de publicidade ou análise de audiência. Os prazos de conservação podem variar conforme a finalidade do contato, as obrigações aplicáveis e o serviço utilizado. Para saber sobre um registro específico, entre em contato conosco.'],
  },
  {
    title: 'Seus dados',
    paragraphs: [`Para saber se tratamos seus dados, solicitar acesso, correção ou exclusão quando aplicável, escreva para <a href="${general.href}">${general.label}</a>. Informe o canal pelo qual falou conosco e o que deseja solicitar.`],
  },
] as const
