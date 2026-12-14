// Todo el texto del sitio vive acá, en español e inglés.
// Para agregar fotos: poné la imagen en /public/projects/... y completá `src`.
// Para agregar links: completá `live` / `code` (si quedan vacíos, el link no se muestra).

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
type Tone = 'accent' | 'accent-dim' | 'soft' | 'muted';

export type CaseStep = { tag: string; title: string; text: string; shots?: number[]; rings?: string[]; stat?: [string, string] };
export type Shot = { label: string; src?: string; full?: string[] };
export type Project = {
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
  miniMars: { live: '', code: GH + 'miniMars-SpaceApp' },
  boludez: { live: 'https://laboludezdeldia.com', code: GH + 'La-pala-del-dia' },
  expense: { code: GH + 'ExpenseTracker' },
  hotel: { code: GH + 'HotelManager' },
};

export const content = {
  es: {
    nav: { work: 'PROYECTOS', now: 'AHORA', contact: 'CONTACTO', switchTo: 'EN', switchLabel: 'Switch to English' },
    hero: {
      place: 'ARGENTINA',
      role: 'Desarrollador Full Stack',
    },
    about: {
      label: '01 — PERFIL',
      lead: 'Soy Fabian, desarrollador full stack. Construyo software útil, simple de usar y pensado para crecer.',
      body: [
        'En el frontend me importa que se vea bien y que se entienda sin explicaciones. En el backend, que esté bien estructurado, testeado y listo para escalar. Lo que más disfruto es la lógica difícil, pelearme con algo hasta que funciona.',
        'Me gusta planificar antes de escribir código, trabajar en equipo y no complicar lo que no hace falta. Cada proyecto intento que sea mejor que el anterior, y siempre con algo nuevo que aprender.',
      ],
      status: 'Buscando mi primer rol en empresa · abierto a freelance',
      areasTitle: 'ÁREAS',
      areas: [
        ['Frontend', 'Área principal', 'accent'],
        ['Backend', 'Segunda área fuerte', 'accent-dim'],
        ['Infraestructura', 'Deploy en producción', 'soft'],
        ['Arquitectura', 'Interés creciente', 'soft'],
        ['Testing', 'Fuerte orientación', 'soft'],
        ['Mobile · PWA', 'Experiencia práctica', 'muted'],
      ] as [string, string, Tone][],
      stackTitle: 'STACK',
      learningTitle: 'APRENDIENDO',
      eduTitle: 'FORMACIÓN',
      edu: ['Programador Universitario de Sistemas', 'UNViMe · 2027'],
      langTitle: 'IDIOMAS',
      langs: ['Español · nativo', 'Inglés · nativo'],
    },
    work: {
      label: '02 — PROYECTOS',
      mainTag: 'CASO PRINCIPAL · CLIENTE FREELANCE',
      main: {
        name: 'Entre Hojas',
        desc: 'Tienda online y sistema de gestión para un vivero de plantas de interior: compra, pedidos, stock, cancelaciones y notificaciones, de punta a punta.',
        stack: 'REACT · TYPESCRIPT · PWA · NODE · EXPRESS · MYSQL',
        challengeTitle: 'EL DESAFÍO',
        challenge: 'Vender online y ordenar la operación diaria del vivero en un solo lugar, pensando tanto en quien compra como en quien administra el negocio.',
        builtTitle: 'LO QUE CONSTRUÍ',
        built: 'Una tienda pública y un panel de administración instalable como PWA, con notificaciones push de pedidos. Detrás, una API que migré de MVC a arquitectura hexagonal, con transacciones y más de 25 suites de tests. En producción: la tienda en Vercel, la API en Railway y las imágenes en Cloudflare R2.',
        shots: [
          { label: 'Tienda · escritorio y celular', src: '/projects/entre-hojas-tienda.webp', full: FULL['entre-hojas-tienda'] },
          { label: 'Panel de administración', src: '/projects/entre-hojas-dashboard.webp', full: FULL['entre-hojas-dashboard'] },
          { label: 'Gestión de órdenes', src: '/projects/entre-hojas-ordenes.webp', full: FULL['entre-hojas-ordenes'] },
        ] as Shot[],
        ...projectLinks.entreHojas,
      },
      seeCase: 'VER CASO',
      liveLabel: 'Ver en vivo',
      codeLabel: 'Código',
      viewer: { close: 'Cerrar', prev: 'Anterior', next: 'Siguiente', open: 'Ver en grande' },
      othersTitle: 'OTROS PROYECTOS',
      others: [
        {
          id: 'minimars', name: 'MiniMars', tag: 'NASA SPACE APPS',
          desc: 'Sistema de supervivencia y soporte de decisiones para un sector de Marte. Hecho en el NASA Space Apps Challenge, sobre mapas en vivo de NASA Mars Trek, con un motor tipado de punta a punta en Next.js y tRPC.',
          shots: [],
          note: 'Vista previa todavía no disponible: lo estamos rediseñando.',
          liveLabel: 'En vivo', ...projectLinks.miniMars,
        },
        {
          id: 'boludez', name: 'La Boludez del Día', tag: 'PRODUCTO EN VIVO',
          desc: 'Juego diario de palabras argentino, en producción en laboludezdeldia.com, con jugadores que vuelven cada día. Arrancó como un proyecto chico: lo diseñé, lo desarrollé, lo publiqué y lo mantengo. React, TypeScript y Tailwind, publicado en Vercel.',
          shots: [
            { label: 'Estadísticas · escritorio y celular', src: '/projects/boludez-estadisticas.webp', full: FULL['boludez-estadisticas'] },
            { label: 'Tablero', src: '/projects/boludez-tablero.webp', full: FULL['boludez-tablero'] },
          ],
          liveLabel: 'Jugar', ...projectLinks.boludez,
        },
        {
          id: 'expense', name: 'ExpenseTracker', tag: 'FACULTAD · MOBILE',
          desc: 'App para registrar gastos, con comprobantes y sincronización en la nube. React Native, Expo y Firebase, con los comprobantes en Cloudinary. Desarrollada por sprints.',
          shots: [{ label: 'Inicio y listado de gastos', src: '/projects/expense-inicio-gastos.webp', full: FULL['expense-inicio-gastos'] }],
          ...projectLinks.expense,
        },
        {
          id: 'hotel', name: 'HotelManager', tag: 'FACULTAD · ESCRITORIO',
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
      label: '03 — AHORA',
      lines: [
        { a: 'Construyendo nuevas funciones para ', accent: 'Entre Hojas', b: '.' },
        { a: 'Desarrollando un sistema para un centro de kinesiología.' },
      ] as { a: string; accent?: string; b?: string }[],
      commitTitle: 'ÚLTIMO COMMIT',
      loading: 'cargando último commit',
      offline: 'sin conexión con GitHub',
    },
    contact: {
      label: '04 — CONTACTO',
      status: 'DISPONIBLE · FULL-TIME Y FREELANCE · REMOTO',
      copy: 'COPIAR',
      copied: 'COPIADO ✓',
      reply: 'Respondo en menos de 48 h. Argentina · UTC−3.',
      cv: 'CV (PDF) ↓',
      formTitle: 'O DEJAME UN MENSAJE',
      name: 'Nombre',
      mail: 'Mail',
      message: 'Contame en qué estás trabajando',
      send: 'ENVIAR →',
      sending: 'ENVIANDO…',
      thanks: 'Gracias, te respondo pronto',
      error: 'No se pudo enviar. Escribime directo al mail.',
    },
    caseStudy: {
      back: '← PROYECTOS',
      crumb: 'proyectos / entre-hojas',
      kick: 'MISIÓN 01 · CLIENTE FREELANCE',
      lead: 'Tienda online y panel de administración para un vivero de plantas de interior de San Luis y Villa Mercedes.',
      goalTitle: 'OBJETIVO',
      goal: 'Vender online y gestionar los pedidos sin planillas.',
      roleTitle: 'ROL',
      role: 'Full stack, de punta a punta.',
      stateTitle: 'ESTADO',
      state: 'En producción',
      stackTitle: 'STACK',
      stack: ['React', 'TypeScript', 'PWA', 'Node', 'Express', 'MySQL', 'Web push', 'Hexagonal'],
      logTitle: 'REGISTRO',
      steps: [
        { tag: 'Problema', title: 'Vender sin depender de planillas', text: 'El vivero necesitaba una tienda propia y una forma simple de seguir cada pedido.' },
        { tag: 'Decisión', title: 'TypeScript de punta a punta', text: 'React en el front y Express en la API, con los mismos tipos de los dos lados.' },
        { tag: 'Entrega', title: 'La tienda', text: 'Catálogo por categorías, ofertas y carrito, pensado primero para el celular.', shots: [0] },
        { tag: 'Decisión', title: 'Panel admin como PWA', text: 'Se instala en el celular y avisa con una notificación push cada vez que entra un pedido.', shots: [1, 2] },
        { tag: 'Refactor', title: 'De MVC a hexagonal', text: 'Capas separadas, con unit of work para las transacciones.', rings: ['HTTP', 'Infraestructura', 'Aplicación', 'Dominio'] },
        { tag: 'Calidad', title: 'Casos de uso con tests', text: 'Se prueban sin tocar la base de datos.', stat: ['+25', 'suites de tests'] },
      ] as CaseStep[],
      learnedTitle: 'LO APRENDIDO',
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
    nav: { work: 'WORK', now: 'NOW', contact: 'CONTACT', switchTo: 'ES', switchLabel: 'Cambiar a español' },
    hero: {
      place: 'ARGENTINA',
      role: 'Full Stack Developer',
    },
    about: {
      label: '01 — PROFILE',
      lead: "I'm Fabian, a full stack developer. I build software that's useful, simple to use and made to grow.",
      body: [
        "On the frontend, I care about it looking good and making sense without explanations. On the backend, about it being well structured, tested and ready to scale. What I enjoy most is the hard logic, wrestling with something until it works.",
        "I like to plan before writing code, work as a team and not overcomplicate what doesn't need it. I try to make every project better than the last, always with something new to learn.",
      ],
      status: 'Looking for my first in-house role · open to freelance',
      areasTitle: 'AREAS',
      areas: [
        ['Frontend', 'Main area', 'accent'],
        ['Backend', 'Second strong area', 'accent-dim'],
        ['Infrastructure', 'Production deploys', 'soft'],
        ['Architecture', 'Growing interest', 'soft'],
        ['Testing', 'Strong focus', 'soft'],
        ['Mobile · PWA', 'Hands-on experience', 'muted'],
      ] as [string, string, Tone][],
      stackTitle: 'STACK',
      learningTitle: 'LEARNING',
      eduTitle: 'EDUCATION',
      edu: ['University Systems Programmer', 'UNViMe · 2027'],
      langTitle: 'LANGUAGES',
      langs: ['Spanish · native', 'English · native'],
    },
    work: {
      label: '02 — WORK',
      mainTag: 'FEATURED CASE · FREELANCE CLIENT',
      main: {
        name: 'Entre Hojas',
        desc: 'Online store and management system for an indoor plant nursery: checkout, orders, stock, cancellations and notifications, end to end.',
        stack: 'REACT · TYPESCRIPT · PWA · NODE · EXPRESS · MYSQL',
        challengeTitle: 'THE CHALLENGE',
        challenge: "Selling online and organising the nursery's daily operations in one place, designed for both the people who buy and the people who run the business.",
        builtTitle: 'WHAT I BUILT',
        built: 'A public store and an admin panel installable as a PWA, with push notifications for orders. Behind it, an API I migrated from MVC to hexagonal architecture, with transactions and more than 25 test suites. In production: the store on Vercel, the API on Railway and images on Cloudflare R2.',
        shots: [
          { label: 'Store · desktop and mobile', src: '/projects/entre-hojas-tienda.webp', full: FULL['entre-hojas-tienda'] },
          { label: 'Admin dashboard', src: '/projects/entre-hojas-dashboard.webp', full: FULL['entre-hojas-dashboard'] },
          { label: 'Order management', src: '/projects/entre-hojas-ordenes.webp', full: FULL['entre-hojas-ordenes'] },
        ] as Shot[],
        ...projectLinks.entreHojas,
      },
      seeCase: 'VIEW CASE',
      liveLabel: 'View live',
      codeLabel: 'Code',
      viewer: { close: 'Close', prev: 'Previous', next: 'Next', open: 'View larger' },
      othersTitle: 'OTHER PROJECTS',
      others: [
        {
          id: 'minimars', name: 'MiniMars', tag: 'NASA SPACE APPS',
          desc: 'Survival and decision-support system for a sector of Mars. Built at the NASA Space Apps Challenge on live NASA Mars Trek maps, with an end-to-end typed engine in Next.js and tRPC.',
          shots: [],
          note: "Preview not available yet: we're redesigning it.",
          liveLabel: 'Live', ...projectLinks.miniMars,
        },
        {
          id: 'boludez', name: 'La Boludez del Día', tag: 'LIVE PRODUCT',
          desc: 'An Argentine daily word game, in production at laboludezdeldia.com, with players who come back every day. It started as a small side project: I designed, built, launched and maintain it. React, TypeScript and Tailwind, deployed on Vercel.',
          shots: [
            { label: 'Stats · desktop and mobile', src: '/projects/boludez-estadisticas.webp', full: FULL['boludez-estadisticas'] },
            { label: 'Board', src: '/projects/boludez-tablero.webp', full: FULL['boludez-tablero'] },
          ],
          liveLabel: 'Play', ...projectLinks.boludez,
        },
        {
          id: 'expense', name: 'ExpenseTracker', tag: 'UNIVERSITY · MOBILE',
          desc: 'An app to log expenses, with receipts and cloud sync. React Native, Expo and Firebase, with receipts stored on Cloudinary. Built in sprints.',
          shots: [{ label: 'Home and expense list', src: '/projects/expense-inicio-gastos.webp', full: FULL['expense-inicio-gastos'] }],
          ...projectLinks.expense,
        },
        {
          id: 'hotel', name: 'HotelManager', tag: 'UNIVERSITY · DESKTOP',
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
      label: '03 — NOW',
      lines: [
        { a: 'Building new features for ', accent: 'Entre Hojas', b: '.' },
        { a: 'Developing a system for a physiotherapy clinic.' },
      ] as { a: string; accent?: string; b?: string }[],
      commitTitle: 'LATEST COMMIT',
      loading: 'loading latest commit',
      offline: 'no connection to GitHub',
    },
    contact: {
      label: '04 — CONTACT',
      status: 'AVAILABLE · FULL-TIME & FREELANCE · REMOTE',
      copy: 'COPY',
      copied: 'COPIED ✓',
      reply: 'I reply within 48 h. Argentina · UTC−3.',
      cv: 'CV (PDF) ↓',
      formTitle: 'OR LEAVE ME A MESSAGE',
      name: 'Name',
      mail: 'Email',
      message: "Tell me what you're working on",
      send: 'SEND →',
      sending: 'SENDING…',
      thanks: "Thanks, I'll get back to you soon",
      error: "Couldn't send it. Email me directly instead.",
    },
    caseStudy: {
      back: '← WORK',
      crumb: 'work / entre-hojas',
      kick: 'MISSION 01 · FREELANCE CLIENT',
      lead: 'Online store and admin panel for an indoor plant nursery in San Luis and Villa Mercedes, Argentina.',
      goalTitle: 'GOAL',
      goal: 'Sell online and manage orders without spreadsheets.',
      roleTitle: 'ROLE',
      role: 'Full stack, end to end.',
      stateTitle: 'STATUS',
      state: 'In production',
      stackTitle: 'STACK',
      stack: ['React', 'TypeScript', 'PWA', 'Node', 'Express', 'MySQL', 'Web push', 'Hexagonal'],
      logTitle: 'LOG',
      steps: [
        { tag: 'Problem', title: 'Selling without spreadsheets', text: 'The nursery needed its own store and a simple way to track every order.' },
        { tag: 'Decision', title: 'TypeScript end to end', text: 'React on the front and Express on the API, sharing the same types on both sides.' },
        { tag: 'Delivery', title: 'The store', text: 'Catalog by category, deals and cart, designed mobile first.', shots: [0] },
        { tag: 'Decision', title: 'Admin panel as a PWA', text: 'Installs on the phone and sends a push notification every time an order comes in.', shots: [1, 2] },
        { tag: 'Refactor', title: 'From MVC to hexagonal', text: 'Separate layers, with a unit of work for transactions.', rings: ['HTTP', 'Infrastructure', 'Application', 'Domain'] },
        { tag: 'Quality', title: 'Use cases under test', text: 'Tested without touching the database.', stat: ['25+', 'test suites'] },
      ] as CaseStep[],
      learnedTitle: 'WHAT I LEARNED',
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
  'Node.js · Express · tRPC',
  'MySQL · Drizzle',
  'Hexagonal · SOLID · Git · Docker',
  'Vercel · Railway · Firebase',
  'Cloudflare R2 · Cloudinary',
];
export const LEARNING = ['Spring Boot · JPA · Flyway', 'PostgreSQL · CI/CD'];

export type Copy = (typeof content)['es'];
