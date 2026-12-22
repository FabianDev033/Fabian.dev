// Todo el texto del sitio vive acá, en español e inglés.
// Para agregar fotos: poné la imagen en /public/projects/full y sumala en TAKES.
// Para agregar links: completá `live` / `code` (si quedan vacíos, el link no se muestra).

import type { ClipData } from './components/Clip';

export type Lang = 'es' | 'en';

export const EMAIL = 'f.barzola2003@gmail.com';
export const GITHUB_USER = 'FabianDev033';
export const LINKS = {
  whatsapp: 'https://wa.me/5492657211004',
  linkedin: 'https://www.linkedin.com/in/fabian-barzola/',
  github: 'https://github.com/FabianDev033',
};

type Tone = 'accent' | 'soft' | 'muted';

export type CaseStep = { tag: string; title: string; text: string; shots?: number[]; stat?: [string, string]; code?: string; clip?: ClipData; facts?: [string, string][] };
/** ratio: ancho sobre alto. */
export type Take = { src: string; ratio: number };
export type Shot = { label: string; takes: Take[] };
export type Project = {
  id: string;
  /** Color propio del proyecto, tomado de sus pantallas. */
  tone: string;
  /** Video corto: va primero en el carrusel. */
  clip?: ClipData & { caption: string };
  name: string;
  tag: string;
  desc: string;
  /** Cada grupo es una imagen del carrusel. */
  shots: Shot[];
  /** Si está, el proyecto tiene su propia página, corta. */
  mini?: MiniCase;
  live?: string;
  liveLabel?: string;
  code?: string;
};
export type MiniCase = {
  /** La dirección: /proyectos/<slug> */
  slug: string;
  lead: string;
  facts: [string, string][];
  blocks: { tag: string; title: string; text: string; stat?: [string, string] }[];
};

// Capturas de cada proyecto, tal cual, sin recuadro. Para cambiar una, se reemplaza el archivo en /public/projects/full.
// La proporción arma la tira: todas quedan a la misma altura.
const take = (ratio: number) => (name: string): Take => ({ src: `/projects/full/${name}.webp`, ratio });
const desk = take(1.94), phone = take(0.495), desk16 = take(1.6), phone19 = take(0.462), half = take(0.68), wide = take(16 / 9);
const TAKES = {
  'entre-hojas-tienda': [desk16('entre-hojas-tienda-1'), phone19('entre-hojas-tienda-2')],
  'entre-hojas-dashboard': [desk16('entre-hojas-dashboard-1'), phone19('entre-hojas-dashboard-2')],
  'entre-hojas-ordenes': [desk16('entre-hojas-ordenes-1'), phone19('entre-hojas-ordenes-2')],
  'entre-hojas-compra': [1, 2, 3, 4].map((n) => phone19(`entre-hojas-compra-${n}`)),
  'entre-hojas-stock': [desk16('entre-hojas-stock-1'), phone19('entre-hojas-stock-2')],
  'entre-hojas-oscuro': [desk16('entre-hojas-oscuro-1'), phone19('entre-hojas-oscuro-2')],
  'minimars-ruta': [wide('minimars-ruta')],
  'minimars-gale': [wide('minimars-gale')],
  'minimars-sector': [wide('minimars-sector')],
  'minimars-salida': [wide('minimars-salida')],
  'minimars-dado': [wide('minimars-dado')],
  'minimars-album': [wide('minimars-album')],
  'boludez-partida': [wide('boludez-partida-1')],
  'boludez-celular': [phone('boludez-reglas-2'), phone('boludez-partida-2'), phone('boludez-estadisticas-2')],
  'boludez-estadisticas': [desk('boludez-estadisticas-1')],
  'boludez-reglas': [wide('boludez-reglas-1')],
  'hotel-login': [desk('hotel-login-1')],
  'hotel-dashboard': [desk('hotel-dashboard-1')],
  'hotel-reservas': [desk('hotel-reservas-1')],
  'expense-inicio-gastos': [half('expense-inicio-gastos-1'), half('expense-inicio-gastos-2')],
};

const GH = 'https://github.com/FabianDev033/';
// Un color por proyecto, apagado para que convivan: el suelo de Marte, las casillas acertadas, y el de cada interfaz.
const TONES = { miniMars: '#E08A5B', boludez: '#6FC26B', expense: '#8C8CF5', hotel: '#6BA6D6' };
const projectLinks = {
  entreHojas: { live: 'https://entre-hojas-ashen.vercel.app/', code: GH + 'Entre-Hojas' }, // temporal hasta tener dominio propio
  miniMars: { live: 'https://minimars-one.vercel.app', code: GH + 'miniMars-SpaceApp/tree/v2' },
  boludez: { live: 'https://laboludezdeldia.com', code: GH + 'La-pala-del-dia' },
  expense: { code: GH + 'ExpenseTracker' },
  hotel: { code: GH + 'HotelManager' },
};

const CHECKOUT_CODE = `// orders/application/place-order.ts (recortado)
const { result, event } = await this.unitOfWork.run(
  async ({ plants, customers, orders }) => {
    const forSale = await plants.lockForSale(ids);
    const priced = priceOrder(input.items, forSale, …);
    const customerId = await customers.create({ … });
    const orderId = await orders.create({ customerId, … });
    await plants.decreaseStock(stockDemand(priced));
    return { result: { orderId, trackingCode }, event: orderPlaced(orderId) };
  },
);
this.notifier.publish(event); // recién después del commit`;

export const content = {
  es: {
    title: 'Fabian Barzola, Desarrollador Full Stack',
    nav: { work: 'Proyectos', now: 'Ahora', contact: 'Contacto', switchTo: 'EN', switchLabel: 'Switch to English' },
    moonCredit: 'Luna: mapa de NASA/GSFC/Arizona State University',
    hero: {
      see: 'Ver proyectos',
      hint: 'Girala o tocala',
      place: 'Argentina',
      role: 'Desarrollador Full Stack',
    },
    about: {
      label: 'Perfil',
      lead: 'Soy Fabian. Me gusta lo simple: que algo se entienda y se maneje fácil. No hago complejo lo que no hace falta.',
      body: 'Hoy desarrollo y mantengo la tienda y el sistema de pedidos de un vivero, de la interfaz al deploy. Busco sumarme a un equipo de desarrollo.',
      status: 'Disponible para trabajar · full-time o freelance',
      areasTitle: 'Áreas',
      areas: [
        ['Frontend', 'Tienda y panel PWA de Entre Hojas', 'accent'],
        ['Backend', 'API en Node y Express, con tests en cada cambio', 'accent'],
        ['DevOps', 'CI en GitHub Actions, Docker, Vercel y Railway', 'soft'],
        ['Seguridad', 'Contraseñas con scrypt, rate limit y chequeo de origen', 'soft'],
        ['Arquitectura', 'Migración de MVC a hexagonal, con la tienda andando', 'soft'],
        ['Mobile y PWA', 'ExpenseTracker en React Native y panel instalable', 'muted'],
      ] as [string, string, Tone][],
      stackTitle: 'Stack',
      learningTitle: 'Aprendiendo',
      eduTitle: 'Formación',
      edu: ['Programador Universitario de Sistemas', 'UNViMe, 2027'],
      langTitle: 'Idiomas',
      langs: ['Español nativo', 'Inglés nativo'],
    },
    work: {
      label: 'Proyectos',
      mainTag: 'Cliente freelance',
      main: {
        name: 'Entre Hojas',
        desc: 'Tienda online y sistema de gestión para un vivero de plantas de interior: compra, pedidos, stock, cancelaciones y notificaciones.',
        stack: 'React, TypeScript, PWA, Node, Express y MySQL',
        challengeTitle: 'El desafío',
        challenge: 'Vender online y ordenar la operación diaria del vivero en un solo lugar, pensando tanto en quien compra como en quien administra el negocio.',
        builtTitle: 'Lo que construí',
        built: 'Una tienda pública y un panel de administración instalable como PWA, con notificaciones push de pedidos. Detrás, una API que migré de MVC a arquitectura hexagonal, con transacciones y 38 suites de tests. En producción: la tienda en Vercel, la API en Railway y las imágenes en Cloudflare R2. Hoy el dueño lo usa todos los días para gestionar unos 30 pedidos por semana.',
        shots: [
          { label: 'Tienda, escritorio y celular', takes: TAKES['entre-hojas-tienda'] },
          { label: 'Panel de administración', takes: TAKES['entre-hojas-dashboard'] },
          { label: 'Gestión de órdenes', takes: TAKES['entre-hojas-ordenes'] },
          { label: 'Una compra, de la ficha al pedido', takes: TAKES['entre-hojas-compra'] },
          { label: 'Control de stock', takes: TAKES['entre-hojas-stock'] },
          { label: 'Panel con tema oscuro', takes: TAKES['entre-hojas-oscuro'] },
        ] as Shot[],
        ...projectLinks.entreHojas,
      },
      panels: ['Tienda online', 'Tienda en el celular', 'Panel admin, PWA'],
      seeCase: 'Ver el caso',
      liveLabel: 'Ver en vivo',
      codeLabel: 'Código',
      viewer: { close: 'Cerrar', prev: 'Anterior', next: 'Siguiente', open: 'Ver en grande' },
      othersTitle: 'Otros proyectos',
      others: [
        {
          id: 'minimars', tone: TONES.miniMars, name: 'MiniMars', tag: 'NASA Space Apps',
          desc: 'Un Marte en 3D para recorrer la ruta real de Curiosity o salir a jugar una expedición. Proyecto en equipo del NASA Space Apps Challenge. Next.js, TypeScript y Three.js.',
          shots: [
            { label: 'Explorar, la ruta de Curiosity', takes: TAKES['minimars-ruta'] },
            { label: 'Explorar, el cráter Gale', takes: TAKES['minimars-gale'] },
            { label: 'Explorar, el sector boxwork', takes: TAKES['minimars-sector'] },
            { label: 'Jugar, elegir el camino', takes: TAKES['minimars-salida'] },
            { label: 'Jugar, arriesgar o guardar', takes: TAKES['minimars-dado'] },
            { label: 'Jugar, el álbum de fotos', takes: TAKES['minimars-album'] },
          ],
          clip: { caption: 'Recorrido', src: '/projects/minimars-clip.mp4', poster: '/projects/minimars-poster.webp', label: 'Recorrido por MiniMars: del planeta al cráter Gale y la ruta de Curiosity', play: 'Reproducir', pause: 'Pausar' },
          liveLabel: 'En vivo', ...projectLinks.miniMars,
          mini: {
            slug: 'minimars',
            lead: 'Un Marte en 3D para recorrer o para jugar, hecho con fotos, mapas y relieve de la NASA.',
            facts: [['Rol', 'Desarrollo, en un equipo de tres.'], ['Estado', 'En línea'], ['Stack', 'Next.js, TypeScript y Three.js']],
            blocks: [
              { tag: 'Explorar', title: 'La ruta real de Curiosity', text: 'El camino que hizo el rover, con 12 paradas para bajar y mirar. En el sector boxwork, cada dato dice si fue medido, derivado o simulado.', stat: ['38,9 km', 'de recorrido'] },
              { tag: 'Jugar', title: 'Una expedición por turnos', text: 'Elegís el camino, tirás un dado y decidís si arriesgás o guardás lo que juntaste. Hay que volver con oxígeno, y en el camino aparecen fotos de Curiosity.', stat: ['28', 'fotos reales en el álbum'] },
              { tag: 'Código', title: 'El juego, separado del 3D', text: 'Las reglas son funciones puras con tests, que no saben nada de la pantalla. Por eso una salida se puede guardar y retomar.' },
            ],
          },
        },
        {
          id: 'boludez', tone: TONES.boludez, name: 'La Boludez del Día', tag: 'Proyecto propio',
          desc: 'Juego diario de palabras argentino. Lo diseñé, lo desarrollé y lo publiqué, y sigue en línea en laboludezdeldia.com. React, TypeScript y Tailwind, en Vercel.',
          shots: [
            { label: 'Una partida', takes: TAKES['boludez-partida'] },
            { label: 'En el celular', takes: TAKES['boludez-celular'] },
            { label: 'Estadísticas', takes: TAKES['boludez-estadisticas'] },
            { label: 'Las reglas', takes: TAKES['boludez-reglas'] },
          ],
          liveLabel: 'Jugar', ...projectLinks.boludez,
          mini: {
            slug: 'la-boludez-del-dia',
            lead: 'Un juego diario para adivinar una palabra argentina en seis intentos.',
            facts: [['Rol', 'Diseño, desarrollo y publicación.'], ['Estado', 'En línea'], ['Stack', 'React, TypeScript, Vite y Tailwind']],
            blocks: [
              { tag: 'El juego', title: 'Palabras de acá', text: 'De «asado» a «ahre»: una lista propia con palabras y dichos que se usan en Argentina, en tres niveles de dificultad.', stat: ['580', 'palabras para adivinar'] },
              { tag: 'Detalle', title: 'Avisa antes de gastar un intento', text: 'Si la palabra está repetida, incompleta o no existe, el juego lo dice y el intento no se pierde.', stat: ['11 mil', 'palabras que reconoce'] },
              { tag: 'Resultado', title: 'La encuentran buscando', text: 'Sigue en línea y entra gente todos los meses desde el buscador, según Google Search Console.', stat: ['~30', 'por mes desde Google'] },
            ],
          },
        },
        {
          id: 'expense', tone: TONES.expense, name: 'ExpenseTracker', tag: 'Facultad, mobile',
          desc: 'App para registrar gastos, con comprobantes y sincronización en la nube. React Native, Expo y Firebase, con los comprobantes en Cloudinary. Desarrollada por sprints.',
          shots: [{ label: 'Inicio y listado de gastos', takes: TAKES['expense-inicio-gastos'] }],
          ...projectLinks.expense,
        },
        {
          id: 'hotel', tone: TONES.hotel, name: 'HotelManager', tag: 'Facultad, escritorio',
          desc: 'Aplicación de escritorio para la gestión de un hotel: reservas, huéspedes, pagos y reportes. Proyecto en equipo. Java, Swing y MySQL, en capas y con tests en JUnit.',
          shots: [
            { label: 'Dashboard', takes: TAKES['hotel-dashboard'] },
            { label: 'Reservas', takes: TAKES['hotel-reservas'] },
            { label: 'Ingreso', takes: TAKES['hotel-login'] },
          ],
          ...projectLinks.hotel,
        },
      ] as Project[],
    },
    now: {
      label: 'Ahora',
      tonight: 'La Luna de hoy, vista desde Argentina',
      lines: [
        { a: 'Construyendo nuevas funciones para ', accent: 'Entre Hojas', b: '.' },
        { a: 'Desarrollando un sistema para un centro de kinesiología.' },
      ] as { a: string; accent?: string; b?: string }[],
      commitTitle: 'Último commit',
      loading: 'cargando último commit',
      offline: 'sin conexión con GitHub',
    },
    contact: {
      label: 'Contacto',
      copy: 'Copiar',
      copied: 'Copiado',
      reply: 'Respondo en menos de 48 h. Argentina (UTC−3), remoto.',
      cv: 'CV en PDF',
      cvHref: '/cv.pdf',
      cvFile: 'Fabian-Barzola-CV.pdf',
      formTitle: 'O dejame un mensaje',
      name: 'Nombre',
      mail: 'Mail',
      message: 'Contame en qué estás trabajando',
      send: 'Enviar',
      sending: 'Enviando…',
      thanks: 'Gracias, te respondo pronto',
      error: 'No se pudo enviar. Escribime directo al mail.',
    },
    caseStudy: {
      back: 'Volver',
      kick: 'Cliente freelance',
      lead: 'Tienda online y panel de administración para un vivero de plantas de interior de San Luis y Villa Mercedes.',
      goalTitle: 'Objetivo',
      goal: 'Vender online y gestionar los pedidos sin planillas.',
      roleTitle: 'Rol',
      role: 'Full stack: diseño, front, API y deploy.',
      stateTitle: 'Estado',
      state: 'En producción',
      stackTitle: 'Stack',
      stack: ['React', 'TypeScript', 'PWA', 'Node', 'Express', 'MySQL', 'Web push'],
      logTitle: 'Registro',
      steps: [
        { tag: 'Problema', title: 'Una tienda propia', text: 'El vivero necesitaba vender online y seguir cada pedido, desde que entra hasta que se entrega.', shots: [0] },
        { tag: 'Decisión', title: 'Panel admin como PWA', text: 'Se instala en el celular y avisa con una notificación push cada vez que entra un pedido.', shots: [1, 2] },
        { tag: 'Recorrido', title: 'De la compra al panel', text: 'A la izquierda, quien compra; a la derecha, el panel del dueño. El pedido se confirma y aparece del otro lado con un aviso, sin recargar. Los datos son de ejemplo.', clip: { src: '/projects/entre-hojas-pedido.mp4', poster: '/projects/entre-hojas-pedido.webp', size: [790, 844], label: 'Un pedido se confirma en la tienda y aparece en el panel del dueño', play: 'Reproducir', pause: 'Pausar' } },
        { tag: 'Refactor', title: 'De MVC a hexagonal', text: 'Me llevó dos semanas, con la tienda funcionando. El checkout quedó en una sola transacción: si una planta se queda sin stock a mitad de la compra, no se crea ni el cliente ni la orden, y el aviso push sale recién después del commit.', code: CHECKOUT_CODE },
        { tag: 'Lo que dejé afuera', title: 'Avisos sin otro servicio', text: 'El panel se entera de cada pedido al instante. Para unos 30 por semana, sumar un servicio de mensajería era hacer complejo algo que no lo necesita.', facts: [
          ['Elegí', 'Que la misma API reparta los avisos, desde su memoria.'],
          ['La alternativa', 'Redis: un servicio más para configurar y mantener.'],
          ['El costo', 'La API tiene que correr en una sola instancia.'],
          ['Si crece', 'Se cambia esa pieza, sin tocar los casos de uso.'],
        ] },
        { tag: 'Decisión', title: 'TypeScript en todo el proyecto', text: 'React en el front y Express en la API: un solo lenguaje para los dos lados.' },
        { tag: 'Calidad', title: 'Casos de uso con tests', text: 'Los casos de uso se prueban sin tocar la base de datos, y los tests de integración corren contra MySQL en GitHub Actions.', stat: ['38', 'suites de tests'] },
        { tag: 'Resultado', title: 'En uso todos los días', text: 'El dueño gestiona desde el panel los pedidos del vivero.', stat: ['~30', 'pedidos por semana'] },
      ] as CaseStep[],
      quoteTitle: 'El cliente',
      quote: [
        'Todo lo que pedí se realizó muy bien, algunas funciones incluso se mejoraron y los problemas fueron corregidos.',
        'En pocas palabras, Fabián fue atento, responsable y su comunicación conmigo fue constante.',
      ],
      quoteBy: 'Pedro Coloma',
      quoteRole: 'Cliente, Entre Hojas',
      quoteNote: '',
      learnedTitle: 'Lo aprendido',
      learned: 'Entre Hojas fue mi primer proyecto con un cliente real en producción: el código tenía que seguir andando mientras lo mejoraba.',
      learnedList: [
        'Escribir primero los tests de los casos de uso para refactorizar sin miedo.',
        'Pensar el panel para el celular del dueño, no para una pantalla de escritorio.',
        'Hablar con el cliente en su idioma: pedidos y ventas, no endpoints.',
      ],
    },
    ago: (m: number) => {
      if (m < 60) return `hace ${m} min`;
      const h = Math.round(m / 60);
      if (h < 24) return `hace ${h} h`;
      const d = Math.round(h / 24);
      return `hace ${d} ${d === 1 ? 'día' : 'días'}`;
    },
  },
  en: {
    title: 'Fabian Barzola, Full Stack Developer',
    nav: { work: 'Work', now: 'Now', contact: 'Contact', switchTo: 'ES', switchLabel: 'Cambiar a español' },
    moonCredit: 'Moon: map by NASA/GSFC/Arizona State University',
    hero: {
      see: 'See my work',
      hint: 'Spin it or tap it',
      place: 'Argentina',
      role: 'Full Stack Developer',
    },
    about: {
      label: 'Profile',
      lead: "I'm Fabian. I like simple things: easy to understand and easy to use. I don't make something complex when it doesn't need to be.",
      body: 'Today I build and maintain the online store and order system for a plant nursery, from interface to deploy. I am looking to join a development team.',
      status: 'Available for work · full-time or freelance',
      areasTitle: 'Areas',
      areas: [
        ['Frontend', 'Entre Hojas store and PWA admin panel', 'accent'],
        ['Backend', 'Node and Express API, tested on every change', 'accent'],
        ['DevOps', 'CI on GitHub Actions, Docker, Vercel and Railway', 'soft'],
        ['Security', 'scrypt passwords, rate limiting and origin checks', 'soft'],
        ['Architecture', 'MVC to hexagonal migration, with the store live', 'soft'],
        ['Mobile and PWA', 'ExpenseTracker in React Native and installable panel', 'muted'],
      ] as [string, string, Tone][],
      stackTitle: 'Stack',
      learningTitle: 'Learning',
      eduTitle: 'Education',
      edu: ['University Systems Programmer', 'UNViMe, 2027'],
      langTitle: 'Languages',
      langs: ['Native Spanish', 'Native English'],
    },
    work: {
      label: 'Work',
      mainTag: 'Freelance client',
      main: {
        name: 'Entre Hojas',
        desc: 'Online store and management system for an indoor plant nursery: checkout, orders, stock, cancellations and notifications.',
        stack: 'React, TypeScript, PWA, Node, Express and MySQL',
        challengeTitle: 'The challenge',
        challenge: "Selling online and organising the nursery's daily operations in one place, designed for both the people who buy and the people who run the business.",
        builtTitle: 'What I built',
        built: 'A public store and an admin panel installable as a PWA, with push notifications for orders. Behind it, an API I migrated from MVC to hexagonal architecture, with transactions and 38 test suites. In production: the store on Vercel, the API on Railway and images on Cloudflare R2. Today the owner uses it every day to handle around 30 orders a week.',
        shots: [
          { label: 'Store, desktop and mobile', takes: TAKES['entre-hojas-tienda'] },
          { label: 'Admin dashboard', takes: TAKES['entre-hojas-dashboard'] },
          { label: 'Order management', takes: TAKES['entre-hojas-ordenes'] },
          { label: 'A purchase, from product page to order', takes: TAKES['entre-hojas-compra'] },
          { label: 'Stock control', takes: TAKES['entre-hojas-stock'] },
          { label: 'Panel in dark theme', takes: TAKES['entre-hojas-oscuro'] },
        ] as Shot[],
        ...projectLinks.entreHojas,
      },
      panels: ['Online store', 'Store on the phone', 'Admin panel, PWA'],
      seeCase: 'View the case',
      liveLabel: 'View live',
      codeLabel: 'Code',
      viewer: { close: 'Close', prev: 'Previous', next: 'Next', open: 'View larger' },
      othersTitle: 'Other projects',
      others: [
        {
          id: 'minimars', tone: TONES.miniMars, name: 'MiniMars', tag: 'NASA Space Apps',
          desc: "A 3D Mars where you can follow Curiosity's real route or play your own expedition. A team project from the NASA Space Apps Challenge. Next.js, TypeScript and Three.js.",
          shots: [
            { label: 'Explore, the route of Curiosity', takes: TAKES['minimars-ruta'] },
            { label: 'Explore, Gale crater', takes: TAKES['minimars-gale'] },
            { label: 'Explore, the boxwork sector', takes: TAKES['minimars-sector'] },
            { label: 'Play, choosing a path', takes: TAKES['minimars-salida'] },
            { label: 'Play, risk it or bank it', takes: TAKES['minimars-dado'] },
            { label: 'Play, the photo album', takes: TAKES['minimars-album'] },
          ],
          clip: { caption: 'Tour', src: '/projects/minimars-clip.mp4', poster: '/projects/minimars-poster.webp', label: 'A tour of MiniMars: from the planet to Gale crater and the route of Curiosity', play: 'Play', pause: 'Pause' },
          liveLabel: 'Live', ...projectLinks.miniMars,
          mini: {
            slug: 'minimars',
            lead: 'A 3D Mars to travel across or to play, built with NASA photos, maps and terrain.',
            facts: [['Role', 'Development, in a team of three.'], ['Status', 'Live'], ['Stack', 'Next.js, TypeScript and Three.js']],
            blocks: [
              { tag: 'Explore', title: "Curiosity's real route", text: 'The path the rover took, with 12 stops where you can land and look around. In the boxwork sector, every figure says whether it was measured, derived or simulated.', stat: ['38.9 km', 'of route'] },
              { tag: 'Play', title: 'A turn-based expedition', text: 'You choose a path, roll a die and decide whether to risk what you found or bank it. You have to make it back with oxygen, and photos by Curiosity turn up along the way.', stat: ['28', 'real photos in the album'] },
              { tag: 'Code', title: 'The game, kept apart from the 3D', text: 'The rules are pure functions with tests that know nothing about the screen. That is why a run can be saved and picked up later.' },
            ],
          },
        },
        {
          id: 'boludez', tone: TONES.boludez, name: 'La Boludez del Día', tag: 'Personal project',
          desc: "An Argentine daily word game. I designed, built and launched it, and it's still live at laboludezdeldia.com. React, TypeScript and Tailwind, on Vercel.",
          shots: [
            { label: 'A game in progress', takes: TAKES['boludez-partida'] },
            { label: 'On the phone', takes: TAKES['boludez-celular'] },
            { label: 'Stats', takes: TAKES['boludez-estadisticas'] },
            { label: 'The rules', takes: TAKES['boludez-reglas'] },
          ],
          liveLabel: 'Play', ...projectLinks.boludez,
          mini: {
            slug: 'la-boludez-del-dia',
            lead: 'A daily game where you guess an Argentine word in six tries.',
            facts: [['Role', 'Design, development and launch.'], ['Status', 'Live'], ['Stack', 'React, TypeScript, Vite and Tailwind']],
            blocks: [
              { tag: 'The game', title: 'Words from here', text: 'From “asado” to “ahre”: my own list of words and sayings people use in Argentina, in three difficulty levels.', stat: ['580', 'words to guess'] },
              { tag: 'Detail', title: 'It warns you before you lose a try', text: 'If the word is repeated, incomplete or not real, the game says so and the try is not spent.', stat: ['11,000', 'words it recognises'] },
              { tag: 'Result', title: 'People find it by searching', text: 'It is still live, and people come in from search every month, according to Google Search Console.', stat: ['~30', 'people a month from Google'] },
            ],
          },
        },
        {
          id: 'expense', tone: TONES.expense, name: 'ExpenseTracker', tag: 'University, mobile',
          desc: 'An app to log expenses, with receipts and cloud sync. React Native, Expo and Firebase, with receipts stored on Cloudinary. Built in sprints.',
          shots: [{ label: 'Home and expense list', takes: TAKES['expense-inicio-gastos'] }],
          ...projectLinks.expense,
        },
        {
          id: 'hotel', tone: TONES.hotel, name: 'HotelManager', tag: 'University, desktop',
          desc: 'Desktop application for managing a hotel: bookings, guests, payments and reports. A team project. Java, Swing and MySQL, in layers and with JUnit tests.',
          shots: [
            { label: 'Dashboard', takes: TAKES['hotel-dashboard'] },
            { label: 'Bookings', takes: TAKES['hotel-reservas'] },
            { label: 'Sign in', takes: TAKES['hotel-login'] },
          ],
          ...projectLinks.hotel,
        },
      ] as Project[],
    },
    now: {
      label: 'Now',
      tonight: "Today's Moon, seen from Argentina",
      lines: [
        { a: 'Building new features for ', accent: 'Entre Hojas', b: '.' },
        { a: 'Developing a system for a physiotherapy clinic.' },
      ] as { a: string; accent?: string; b?: string }[],
      commitTitle: 'Latest commit',
      loading: 'loading latest commit',
      offline: 'no connection to GitHub',
    },
    contact: {
      label: 'Contact',
      copy: 'Copy',
      copied: 'Copied',
      reply: 'I reply within 48 h. Argentina (UTC−3), remote.',
      cv: 'CV (PDF)',
      cvHref: '/cv-en.pdf',
      cvFile: 'Fabian-Barzola-CV-EN.pdf',
      formTitle: 'Or leave me a message',
      name: 'Name',
      mail: 'Email',
      message: "Tell me what you're working on",
      send: 'Send',
      sending: 'Sending…',
      thanks: "Thanks, I'll get back to you soon",
      error: "Couldn't send it. Email me directly instead.",
    },
    caseStudy: {
      back: 'Back',
      kick: 'Freelance client',
      lead: 'Online store and admin panel for an indoor plant nursery in San Luis and Villa Mercedes, Argentina.',
      goalTitle: 'Goal',
      goal: 'Sell online and manage orders without spreadsheets.',
      roleTitle: 'Role',
      role: 'Full stack: design, front end, API and deploy.',
      stateTitle: 'Status',
      state: 'In production',
      stackTitle: 'Stack',
      stack: ['React', 'TypeScript', 'PWA', 'Node', 'Express', 'MySQL', 'Web push'],
      logTitle: 'Log',
      steps: [
        { tag: 'Problem', title: 'A store of its own', text: 'The nursery needed to sell online and track every order, from the moment it comes in until it is delivered.', shots: [0] },
        { tag: 'Decision', title: 'Admin panel as a PWA', text: 'Installs on the phone and sends a push notification every time an order comes in.', shots: [1, 2] },
        { tag: 'Walkthrough', title: 'From purchase to panel', text: "On the left, the buyer; on the right, the owner's panel. The order is confirmed and shows up on the other side with an alert, no reload needed. All data shown is sample data.", clip: { src: '/projects/entre-hojas-pedido.mp4', poster: '/projects/entre-hojas-pedido.webp', size: [790, 844], label: 'An order is confirmed in the store and shows up in the owner’s panel', play: 'Play', pause: 'Pause' } },
        { tag: 'Refactor', title: 'From MVC to hexagonal', text: 'It took two weeks, with the store live. Checkout became a single transaction: if a plant runs out of stock mid-purchase, neither the customer nor the order is created, and the push notification only goes out after the commit.', code: CHECKOUT_CODE.replace('(recortado)', '(trimmed)').replace('recién después del commit', 'only after the commit') },
        { tag: 'What I left out', title: 'Alerts without another service', text: 'The panel hears about every order instantly. For around 30 a week, adding a messaging service would have made something complex that did not need to be.', facts: [
          ['I chose', 'Letting the API itself hand out the alerts, from memory.'],
          ['The alternative', 'Redis: one more service to set up and maintain.'],
          ['The cost', 'The API has to run as a single instance.'],
          ['If it grows', 'That one piece gets swapped, use cases stay untouched.'],
        ] },
        { tag: 'Decision', title: 'TypeScript across the project', text: 'React on the front and Express on the API: one language for both sides.' },
        { tag: 'Quality', title: 'Use cases under test', text: 'Use cases are tested without touching the database, and integration tests run against MySQL on GitHub Actions.', stat: ['38', 'test suites'] },
        { tag: 'Result', title: 'In use every day', text: "The owner manages the nursery's orders from the panel.", stat: ['~30', 'orders a week'] },
      ] as CaseStep[],
      quoteTitle: 'The client',
      quote: [
        'Everything I asked for was done very well, some features were even improved, and the problems were fixed.',
        'In short, Fabián was attentive, responsible and his communication with me was constant.',
      ],
      quoteBy: 'Pedro Coloma',
      quoteRole: 'Client, Entre Hojas',
      quoteNote: 'Translated from Spanish',
      learnedTitle: 'What I learned',
      learned: 'Entre Hojas was my first project with a real client in production: the code had to keep working while I improved it.',
      learnedList: [
        'Writing use case tests first so I could refactor without fear.',
        "Designing the panel for the owner's phone, not for a desktop screen.",
        'Talking to the client in their terms: orders and sales, not endpoints.',
      ],
    },
    ago: (m: number) => {
      if (m < 60) return `${m} min ago`;
      const h = Math.round(m / 60);
      if (h < 24) return `${h} h ago`;
      const d = Math.round(h / 24);
      return `${d} ${d === 1 ? 'day' : 'days'} ago`;
    },
  },
};

export const STACK = [
  'TypeScript · JavaScript · Java',
  'React · Next.js · Vite · Tailwind CSS',
  'React Native · Expo · PWA',
  'Node.js · Express',
  'MySQL · Firebase',
  'Git · Docker · Vercel',
];
export const LEARNING = ['Spring Boot, JPA, Flyway', 'PostgreSQL, CI/CD'];

export type Copy = (typeof content)['es'];
