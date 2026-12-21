// Todo el texto del sitio vive acá, en español e inglés.
// Para agregar fotos: poné la imagen en /public/projects/... y completá `src`.
// Para agregar links: completá `live` / `code` (si quedan vacíos, el link no se muestra).

import type { ClipData } from './components/Clip';

export type Lang = 'es' | 'en';

export const EMAIL = 'f.barzola2003@gmail.com';
export const GITHUB_USER = 'FabianDev033';
export const LINKS = {
  whatsapp: 'https://wa.me/5492657211004',
  linkedin: 'https://www.linkedin.com/in/fabian-barzola/',
  github: 'https://github.com/FabianDev033',
  cv: '/cv.pdf',
};

/** src: miniatura compuesta. full: capturas originales que se abren en el visor. */
type Tone = 'accent' | 'soft' | 'muted';

export type CaseStep = { tag: string; title: string; text: string; shots?: number[]; stat?: [string, string]; code?: string };
export type Shot = { label: string; src?: string; full?: string[] };
export type Project = {
  clip?: ClipData;
  id: string;
  note?: string;
  name: string;
  tag: string;
  desc: string;
  shots: Shot[];
  live?: string;
  liveLabel?: string;
  code?: string;
};

// Capturas originales (sin recuadro) que muestra el visor, por miniatura.
const FULL: Record<string, string[]> = {
  'entre-hojas-tienda': ['/projects/full/entre-hojas-tienda-1.webp', '/projects/full/entre-hojas-tienda-2.webp'],
  'entre-hojas-dashboard': ['/projects/full/entre-hojas-dashboard-1.webp', '/projects/full/entre-hojas-dashboard-2.webp'],
  'entre-hojas-ordenes': ['/projects/full/entre-hojas-ordenes-1.webp', '/projects/full/entre-hojas-ordenes-2.webp'],
  'boludez-estadisticas': ['/projects/full/boludez-estadisticas-1.webp', '/projects/full/boludez-estadisticas-2.webp'],
  'boludez-tablero': ['/projects/full/boludez-tablero-1.webp'],
  'hotel-login': ['/projects/full/hotel-login-1.webp'],
  'hotel-dashboard': ['/projects/full/hotel-dashboard-1.webp'],
  'hotel-reservas': ['/projects/full/hotel-reservas-1.webp'],
  'expense-inicio-gastos': ['/projects/full/expense-inicio-gastos-1.webp', '/projects/full/expense-inicio-gastos-2.webp'],
};

const GH = 'https://github.com/FabianDev033/';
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
    nav: { work: 'Proyectos', now: 'Ahora', contact: 'Contacto', switchTo: 'EN', switchLabel: 'Switch to English' },
    moonCredit: 'Luna: mapa de NASA/GSFC/Arizona State University',
    hero: {
      see: 'Ver proyectos',
      place: 'Argentina',
      role: 'Desarrollador Full Stack',
      tagline: 'Desarrollo y mantengo la tienda y el sistema de pedidos de un vivero.',
    },
    about: {
      label: 'Perfil',
      lead: 'Soy Fabian, desarrollador full stack. Trabajo de punta a punta: interfaz, API, base de datos y deploy.',
      status: 'Disponible para trabajar · full-time o freelance',
      areasTitle: 'Áreas',
      areas: [
        ['Frontend', 'Tienda y panel PWA de Entre Hojas', 'accent'],
        ['Backend', 'API hexagonal con +25 suites de tests', 'accent'],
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
        built: 'Una tienda pública y un panel de administración instalable como PWA, con notificaciones push de pedidos. Detrás, una API que migré de MVC a arquitectura hexagonal, con transacciones y más de 25 suites de tests. En producción: la tienda en Vercel, la API en Railway y las imágenes en Cloudflare R2. Hoy el dueño lo usa todos los días para gestionar unos 30 pedidos por semana.',
        shots: [
          { label: 'Tienda, escritorio y celular', src: '/projects/entre-hojas-tienda.webp', full: FULL['entre-hojas-tienda'] },
          { label: 'Panel de administración', src: '/projects/entre-hojas-dashboard.webp', full: FULL['entre-hojas-dashboard'] },
          { label: 'Gestión de órdenes', src: '/projects/entre-hojas-ordenes.webp', full: FULL['entre-hojas-ordenes'] },
        ] as Shot[],
        ...projectLinks.entreHojas,
      },
      panels: ['Tienda online', 'Panel admin, PWA'],
      seeCase: 'Ver el caso',
      liveLabel: 'Ver en vivo',
      codeLabel: 'Código',
      viewer: { close: 'Cerrar', prev: 'Anterior', next: 'Siguiente', open: 'Ver en grande' },
      othersTitle: 'Otros proyectos',
      others: [
        {
          id: 'boludez', name: 'La Boludez del Día', tag: 'En línea',
          desc: 'Juego diario de palabras argentino. Lo diseñé, lo desarrollé y lo publiqué, y sigue en línea en laboludezdeldia.com. React, TypeScript y Tailwind, en Vercel.',
          shots: [
            { label: 'Estadísticas, escritorio y celular', src: '/projects/boludez-estadisticas.webp', full: FULL['boludez-estadisticas'] },
            { label: 'Tablero', src: '/projects/boludez-tablero.webp', full: FULL['boludez-tablero'] },
          ],
          liveLabel: 'Jugar', ...projectLinks.boludez,
        },
        {
          id: 'minimars', name: 'MiniMars', tag: 'NASA Space Apps',
          desc: 'Un Marte en 3D para recorrer la ruta real de Curiosity o salir a jugar una expedición. Proyecto en equipo del NASA Space Apps Challenge. Next.js, TypeScript y Three.js.',
          shots: [],
          clip: { src: '/projects/minimars-clip.mp4', poster: '/projects/minimars-poster.webp', label: 'Recorrido por MiniMars: del planeta al cráter Gale y la ruta de Curiosity', play: 'Reproducir', pause: 'Pausar' },
          liveLabel: 'En vivo', ...projectLinks.miniMars,
        },
        {
          id: 'expense', name: 'ExpenseTracker', tag: 'Facultad, mobile',
          desc: 'App para registrar gastos, con comprobantes y sincronización en la nube. React Native, Expo y Firebase, con los comprobantes en Cloudinary. Desarrollada por sprints.',
          shots: [{ label: 'Inicio y listado de gastos', src: '/projects/expense-inicio-gastos.webp', full: FULL['expense-inicio-gastos'] }],
          ...projectLinks.expense,
        },
        {
          id: 'hotel', name: 'HotelManager', tag: 'Facultad, escritorio',
          desc: 'Aplicación de escritorio para la gestión de un hotel. Java y Swing, con una arquitectura en capas: entidades, DAO, servicios, controladores y vistas.',
          shots: [
            { label: 'Ingreso', src: '/projects/hotel-login.webp', full: FULL['hotel-login'] },
            { label: 'Dashboard', src: '/projects/hotel-dashboard.webp', full: FULL['hotel-dashboard'] },
            { label: 'Reservas', src: '/projects/hotel-reservas.webp', full: FULL['hotel-reservas'] },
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
      stack: ['React', 'TypeScript', 'PWA', 'Node', 'Express', 'MySQL', 'Web push', 'Hexagonal'],
      logTitle: 'Registro',
      steps: [
        { tag: 'Problema', title: 'Una tienda propia', text: 'El vivero necesitaba vender online y seguir cada pedido, desde que entra hasta que se entrega.', shots: [0] },
        { tag: 'Decisión', title: 'Panel admin como PWA', text: 'Se instala en el celular y avisa con una notificación push cada vez que entra un pedido.', shots: [1, 2] },
        { tag: 'Refactor', title: 'De MVC a hexagonal', text: 'Me llevó dos semanas, con la tienda funcionando. El checkout quedó en una sola transacción: si una planta se queda sin stock a mitad de la compra, no se crea ni el cliente ni la orden, y el aviso push sale recién después del commit.', code: CHECKOUT_CODE },
        { tag: 'Decisión', title: 'TypeScript en todo el proyecto', text: 'React en el front y Express en la API: un solo lenguaje para los dos lados.' },
        { tag: 'Calidad', title: 'Casos de uso con tests', text: 'Los casos de uso se prueban sin tocar la base de datos, y los tests de integración corren contra MySQL en GitHub Actions.', stat: ['+25', 'suites de tests'] },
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
        'Migrar de MVC a hexagonal de a partes, con la tienda funcionando.',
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
    nav: { work: 'Work', now: 'Now', contact: 'Contact', switchTo: 'ES', switchLabel: 'Cambiar a español' },
    moonCredit: 'Moon: map by NASA/GSFC/Arizona State University',
    hero: {
      see: 'See my work',
      place: 'Argentina',
      role: 'Full Stack Developer',
      tagline: 'I build and maintain the online store and order system for a plant nursery.',
    },
    about: {
      label: 'Profile',
      lead: "I'm Fabian, a full stack developer. I work end to end: interface, API, database and deploy.",
      status: 'Available for work · full-time or freelance',
      areasTitle: 'Areas',
      areas: [
        ['Frontend', 'Entre Hojas store and PWA admin panel', 'accent'],
        ['Backend', 'Hexagonal API with 25+ test suites', 'accent'],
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
        built: 'A public store and an admin panel installable as a PWA, with push notifications for orders. Behind it, an API I migrated from MVC to hexagonal architecture, with transactions and more than 25 test suites. In production: the store on Vercel, the API on Railway and images on Cloudflare R2. Today the owner uses it every day to handle around 30 orders a week.',
        shots: [
          { label: 'Store, desktop and mobile', src: '/projects/entre-hojas-tienda.webp', full: FULL['entre-hojas-tienda'] },
          { label: 'Admin dashboard', src: '/projects/entre-hojas-dashboard.webp', full: FULL['entre-hojas-dashboard'] },
          { label: 'Order management', src: '/projects/entre-hojas-ordenes.webp', full: FULL['entre-hojas-ordenes'] },
        ] as Shot[],
        ...projectLinks.entreHojas,
      },
      panels: ['Online store', 'Admin panel, PWA'],
      seeCase: 'View the case',
      liveLabel: 'View live',
      codeLabel: 'Code',
      viewer: { close: 'Close', prev: 'Previous', next: 'Next', open: 'View larger' },
      othersTitle: 'Other projects',
      others: [
        {
          id: 'boludez', name: 'La Boludez del Día', tag: 'Live',
          desc: "An Argentine daily word game. I designed, built and launched it, and it's still live at laboludezdeldia.com. React, TypeScript and Tailwind, on Vercel.",
          shots: [
            { label: 'Stats, desktop and mobile', src: '/projects/boludez-estadisticas.webp', full: FULL['boludez-estadisticas'] },
            { label: 'Board', src: '/projects/boludez-tablero.webp', full: FULL['boludez-tablero'] },
          ],
          liveLabel: 'Play', ...projectLinks.boludez,
        },
        {
          id: 'minimars', name: 'MiniMars', tag: 'NASA Space Apps',
          desc: "A 3D Mars where you can follow Curiosity's real route or play your own expedition. A team project from the NASA Space Apps Challenge. Next.js, TypeScript and Three.js.",
          shots: [],
          clip: { src: '/projects/minimars-clip.mp4', poster: '/projects/minimars-poster.webp', label: 'A tour of MiniMars: from the planet to Gale crater and the route of Curiosity', play: 'Play', pause: 'Pause' },
          liveLabel: 'Live', ...projectLinks.miniMars,
        },
        {
          id: 'expense', name: 'ExpenseTracker', tag: 'University, mobile',
          desc: 'An app to log expenses, with receipts and cloud sync. React Native, Expo and Firebase, with receipts stored on Cloudinary. Built in sprints.',
          shots: [{ label: 'Home and expense list', src: '/projects/expense-inicio-gastos.webp', full: FULL['expense-inicio-gastos'] }],
          ...projectLinks.expense,
        },
        {
          id: 'hotel', name: 'HotelManager', tag: 'University, desktop',
          desc: 'Desktop application for managing a hotel. Java and Swing, with a layered architecture: entities, DAO, services, controllers and views.',
          shots: [
            { label: 'Sign in', src: '/projects/hotel-login.webp', full: FULL['hotel-login'] },
            { label: 'Dashboard', src: '/projects/hotel-dashboard.webp', full: FULL['hotel-dashboard'] },
            { label: 'Bookings', src: '/projects/hotel-reservas.webp', full: FULL['hotel-reservas'] },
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
      stack: ['React', 'TypeScript', 'PWA', 'Node', 'Express', 'MySQL', 'Web push', 'Hexagonal'],
      logTitle: 'Log',
      steps: [
        { tag: 'Problem', title: 'A store of its own', text: 'The nursery needed to sell online and track every order, from the moment it comes in until it is delivered.', shots: [0] },
        { tag: 'Decision', title: 'Admin panel as a PWA', text: 'Installs on the phone and sends a push notification every time an order comes in.', shots: [1, 2] },
        { tag: 'Refactor', title: 'From MVC to hexagonal', text: 'It took two weeks, with the store live. Checkout became a single transaction: if a plant runs out of stock mid-purchase, neither the customer nor the order is created, and the push notification only goes out after the commit.', code: CHECKOUT_CODE.replace('(recortado)', '(trimmed)').replace('recién después del commit', 'only after the commit') },
        { tag: 'Decision', title: 'TypeScript across the project', text: 'React on the front and Express on the API: one language for both sides.' },
        { tag: 'Quality', title: 'Use cases under test', text: 'Use cases are tested without touching the database, and integration tests run against MySQL on GitHub Actions.', stat: ['25+', 'test suites'] },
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
        'Migrating from MVC to hexagonal piece by piece, with the store live.',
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
