/* ============================================================
   Match · Fardo en Punta Tech — configuración
   Todo lo que cambia entre eventos vive acá: textos, preguntas,
   rompehielos, firma y conexión. Editá este archivo y nada más.
   ============================================================ */
window.MATCH_CONFIG = {
  // ---- Conexión. Vacío = MODO DEMO (datos ficticios en este navegador).
  supabase: { url: "https://jcmisdybbuolwvgppxxw.supabase.co", anonKey: "sb_publishable_X6r3XjMWfev_qL0RFmFXKQ_J79dnnjJ" },

  // ---- Firma M² (completar los links antes de publicar)
  firma: {
    texto: 'Diseñado y desarrollado por',
    logo: 'logo-m2.png',            // logo de Consultora M² (reemplaza el nombre)
    alt: 'Consultora M²',
    links: [
      { t: 'Web', url: '' },        // PENDIENTE
      { t: 'Instagram', url: '' },  // PENDIENTE
      { t: 'LinkedIn', url: 'https://www.linkedin.com/company/consultoram2' }
    ]
  },

  tamanoEquipo: 4,          // nunca más de esto por equipo (cada evento puede tener el suyo: Los Juegos usa 5)
  operan: 'Cami o Eli',      // a quién buscar si algo falla

  eventos: {
    /* ======================= PIBAS ======================= */
    pibas: {
      id: 'pibas',
      nombre: 'Pibas Startuperas',
      sub: 'Punta Tech · vie 8/1 · Montoya Beach',
      tema: 'pibas',
      bienvenida: 'Te damos la bienvenida, piba.',
      bajada: 'Respondé un par de preguntas y te armamos equipo con pibas que valen la pena.',
      proyectoLabel: '¿En qué proyecto estás o en qué momento de tu carrera? (opcional)',
      // Sponsor principal: se ve en el celular y en la pantalla grande. Borrar el bloque para sacarlo.
      sponsor: { texto: 'Sponsor principal', nombre: 'Rockcruit', logo: 'logo-rockcruit.png', url: 'https://www.rockcruit.com/' },
      // Panel y charla: se muestran cuando la carta está lista y con el equipo revelado
      panelInfo: {
        titulo: 'El panel',
        personas: [
          { n: 'Male Martin', url: 'https://linkedin.com/in/malena-martin' },
          { n: 'Victoria Suárez Araújo', url: 'https://www.linkedin.com/in/vickysuarezaraujo/' },
          { n: 'Poli Bertone', url: 'https://www.linkedin.com/in/paula-poli-bertone-89a6a3119/' },
          { n: 'Juli Wolf', rol: 'Modera · Rockcruit', url: 'https://www.linkedin.com/in/julietawolf/' }
        ]
      },
      charla: {
        antetitulo: 'Después del panel',
        titulo: 'Cómo volverte irreemplazable en la era de la IA',
        quien: 'Clara Pérez, speaker TEDx y cofundadora de Clarity AI.',
        texto: 'De 15 a 20 minutos, con ejemplos para usar esa misma semana y espacio para preguntas.',
        links: [
          { t: 'Su charla TEDx', url: 'https://youtu.be/Z7qYzo46IjQ' },
          { t: 'Conocé a Clara', url: 'https://speaker.highticketclarity.com' },
          { t: 'Instagram', url: 'https://www.instagram.com/soyclaraperez.ia/' }
        ]
      },
      dial: {
        intro: 'Hoy armamos equipos de 4 pibas para conocerse en serio. Primero se vota cómo armarlos; después respondés unas preguntas cortitas y te juntamos con pibas que hagan match.',
        texto: 'Hoy querés conocer pibas…',
        a: { id: 'parecida', t: 'que surfean tu misma ola', ico: 'ola' },
        b: { id: 'distinta', t: 'que vienen de otra playa', ico: 'palmera' },
        nota: 'Se vota entre todas. El resultado ajusta el armado de los equipos.'
      },
      preguntas: [
        { id: 'rol', texto: '¿Qué te trae hoy por acá?', opciones: [
          { id: 'armando', t: 'Estoy armando algo', ico: 'balde', fb: 'quien está armando algo' },
          { id: 'producto', t: 'Construyo producto o tecnología', ico: 'castillo', fb: 'quien construye producto' },
          { id: 'invierto', t: 'Invierto', ico: 'moneda', fb: 'quien invierte' },
          { id: 'empresa', t: 'Trabajo en una empresa o en el ecosistema', ico: 'sombrilla', fb: 'quien trabaja en el ecosistema' },
          { id: 'explorar', t: 'Vengo a explorar', ico: 'velero', fb: 'quien vino a explorar' } ] },
        { id: 'busco', texto: 'Si hoy te llevás una sola cosa de Pibas Startuperas, ¿cuál es?', opciones: [
          { id: 'socia', t: 'Una socia', ico: 'gente' },
          { id: 'inversion', t: 'Inversión', ico: 'moneda' },
          { id: 'ventas', t: 'Primeras ventas', ico: 'limonada' },
          { id: 'talento', t: 'Talento para el equipo', ico: 'estrella' },
          { id: 'mentora', t: 'Una mentora', ico: 'libro' },
          { id: 'red', t: 'Red de pibas que me banque', ico: 'dona' } ] },
        { id: 'trae', texto: '¿Y qué traés para compartir?', opciones: [
          { id: 'capital', t: 'Capital', ico: 'moneda' },
          { id: 'contactos', t: 'Contactos', ico: 'agenda' },
          { id: 'producto', t: 'Saber de producto o tecnología', ico: 'castillo' },
          { id: 'ventas', t: 'Saber de ventas o marketing', ico: 'megafono' },
          { id: 'clientes', t: 'Clientes o canales', ico: 'helado' },
          { id: 'pregunta', t: 'Una buena pregunta', ico: 'burbuja' } ] },
        { id: 'ola', texto: '¿Qué ola estás surfeando?', opciones: [
          { id: 'ia', t: 'IA / SaaS', ico: 'cohete' },
          { id: 'fintech', t: 'Fintech', ico: 'moneda' },
          { id: 'salud', t: 'Salud', ico: 'corazon' },
          { id: 'edu', t: 'Educación', ico: 'libro' },
          { id: 'consumo', t: 'Consumo', ico: 'helado' },
          { id: 'impacto', t: 'Impacto / clima', ico: 'globo' },
          { id: 'otra', t: 'Otra', ico: 'estrella' } ] },
        { id: 'etapa', texto: 'Si tu proyecto fuera un viaje a Punta, ¿por dónde va?', opciones: [
          { id: 'valija', t: 'Armando la valija', ico: 'valija' },
          { id: 'ruta', t: 'En la ruta', ico: 'auto' },
          { id: 'playa', t: 'Ya en la playa', ico: 'sombrilla' },
          { id: 'casa', t: 'Comprando la casa', ico: 'casa' } ] },
        { id: 'vueltas', texto: 'La pregunta que te da vueltas y no le hacés a nadie es sobre…', opciones: [
          { id: 'plata', t: 'Plata', ico: 'moneda' },
          { id: 'equipo', t: 'Equipo', ico: 'gente' },
          { id: 'producto', t: 'Producto', ico: 'caja' },
          { id: 'sola', t: 'Hacerlo sola', ico: 'caracol' },
          { id: 'quemarme', t: 'Crecer sin quemarme', ico: 'fuego' },
          { id: 'vida', t: 'Equilibrar la vida', ico: 'hamaca' } ] },
        { id: 'infancia', texto: 'Volvé a tus 8 años. Es enero. ¿Dónde te encontramos?', opciones: [
          { id: 'castillos', t: 'Haciendo castillos de arena', ico: 'castillo', frase: 'haciendo castillos de arena' },
          { id: 'puerta', t: 'Vendiendo algo en la puerta de casa', ico: 'limonada', frase: 'vendiendo algo en la puerta de casa' },
          { id: 'leyendo', t: 'Leyendo a la sombra', ico: 'libro', frase: 'leyendo a la sombra' },
          { id: 'arbol', t: 'Arriba de un árbol', ico: 'arbol', frase: 'arriba de un árbol' },
          { id: 'juego', t: 'Inventando un juego', ico: 'dado', frase: 'inventando un juego' },
          { id: 'pelea', t: 'Peleando con mi hermana o hermano', ico: 'rayo', frase: 'peleando con su hermana o hermano' },
          { id: 'amigas', t: 'Jugando con amigas', ico: 'pelota', frase: 'jugando con amigas' } ] },
        { id: 'pitch', tipo: 'barra', texto: 'Tenés que pitchear en 30 segundos. YA.',
          izq: 'Me tiro de cabeza', der: 'Pido 5 minutos y lo armo', icoIzq: 'surf', icoDer: 'reloj',
          tramos: ['a la carga', 'depende del día', 'primero el plan'], ico: 'megafono' }
      ],
      rompehielos: [
        '¿Cuál fue el primer "negocio" que armaste en tu vida, aunque haya sido vender pulseras?',
        '¿Qué hacés cuando nadie te ve y te recarga las pilas?',
        '¿Cuál es tu mejor historia de cicatriz?',
        '¿Cuál es el mejor piropo que podés recibir?',
        '¿Qué primera impresión creés que das?|Vale que te la respondan las que están con vos 👀',
        '¿Cuál es tu momento favorito del día?',
        '¿Cuál fue el peor trabajo que tuviste en tu vida?',
        '¿Cuál es el mejor consejo que te dieron?',
        '¿Qué es lo más valiente que hiciste este año?',
        '¿A qué piba admirás y por qué? Vale tu abuela.',
        '¿Qué te gustaría que alguien te pregunte más seguido?',
        'Si hoy te sobrara un día entero, ¿en qué lo usarías?',
        'Fin de enero, última noche en Punta. ¿Qué tenés que haber hecho para sentir que valió la pena?'
      ],
      // Sorteo en vivo: opcional, no participa del armado de equipos
      sorteo: {
        activo: true,
        con: 'Juli',                   // a quién se acerca la que sale sorteada (editable)
        cupos: 1,                      // cuántas pibas suben: los textos se ajustan solos
        titulo: '¿Te subís al escenario?',
        texto: 'Vamos a sortear un lugar para sumarse al panel con Male Martin, Victoria Suárez Araújo y Poli Bertone. Modera Juli Wolf.',
        queHace: 'contás tu proyecto o tu momento profesional',
        tranqui: 'Es opcional: si no te sumás, está todo re bien.',
        lineaLabel: 'En una línea: tu proyecto o en qué momento de tu carrera estás',
        lineaEj: 'Ej.: Paso de RRHH a producto',
        frase: 'La que toca, toca. ¡La suerte es loca!'
      },
      textos: {
        cartaLista: '¡Carta lista!',
        espera: 'Tu equipo se revela en breve',
        porQue: 'Por qué se juntaron',
        nadie: 'una',            // "lo que una busca, otra lo trae"
        sinEquipo: 'Llegaste cuando los equipos ya estaban armados. Buscá a Cami o a Eli y te sumamos a uno.'
      }
    },

    /* ======================= LOS JUEGOS ======================= */
    juegos: {
      id: 'juegos',
      nombre: 'Los Juegos',
      tamanoEquipo: 5,        // equipos de hasta 5 personas
      sub: 'Punta Tech · sáb 9/1 · 15 a 17 h',
      tema: 'juegos',
      bienvenida: 'Te damos la bienvenida a Los Juegos.',
      bajada: 'Contestá unas preguntas y te barajamos con las personas justas para jugar.',
      proyectoLabel: '¿Dónde trabajás o qué proyecto tenés? (opcional)',
      // Premios del bingo musical. Con confirmar:true no se muestra hasta que lo confirmen.
      premios: {
        titulo: 'Premios del bingo musical',
        lista: [
          { t: 'Tote bag de Fardo' }, { t: 'Gorra de Fardo' }, { t: 'Lona de Fardo' },
          { t: 'Un juego', confirmar: true }   // A CONFIRMAR: qué juego y si sale de la ludoteca de M²
        ]
      },
      despues: {
        antetitulo: 'Cuando terminamos · 17:30 h',
        titulo: 'Pasito a Pasito x Fardo',
        texto: 'Una caminata de 20 minutos por la playa, saliendo de Fardo House. Bajate antes la app de Pasito.',
        links: [{ t: 'Inscribirme en Luma', url: 'https://luma.com/66r1szge' }]
      },
      dial: {
        intro: 'Hoy armamos equipos de 5 personas para jugar. Primero se vota cómo armarlos; después respondés unas preguntas cortitas y te barajamos con gente que haga match.',
        texto: 'Hoy querés jugar con gente…',
        a: { id: 'parecida', t: 'parecida a vos', ico: 'gente' },
        b: { id: 'distinta', t: 'bien distinta a vos', ico: 'pelota' },
        nota: 'Se vota entre todas las personas. El resultado ajusta el armado de los equipos.'
      },
      preguntas: [
        { id: 'modo', texto: 'En un juego, ¿en qué modo te ponés?', nota: 'No es un test, es para jugar.', opciones: [
          { id: 'ganar', t: 'Modo ganar sí o sí', ico: 'trofeo' },
          { id: 'reglamento', t: 'Modo reglamento', ico: 'libro' },
          { id: 'show', t: 'Modo show', ico: 'megafono' },
          { id: 'trampa', t: 'Modo trampa con estilo', ico: 'cartas' },
          { id: 'social', t: 'Modo social', ico: 'gente' },
          { id: 'snacks', t: 'Modo snacks', ico: 'pochoclo' } ] },
        { id: 'ganar', tipo: 'barra', texto: '¿Cuánto te importa ganar?',
          izq: 'Nada, vine a reírme', der: 'Muchísimo, perdón de antemano', icoIzq: 'hamaca', icoDer: 'trofeo',
          tramos: ['modo pícnic', 'modo amistoso', 'modo torneo', 'modo Mundial'], ico: 'rayo' },
        { id: 'poder', texto: 'Tu superpoder en un juego', opciones: [
          { id: 'memoria', t: 'Memoria', ico: 'caracol' },
          { id: 'velocidad', t: 'Velocidad', ico: 'rayo' },
          { id: 'logica', t: 'Lógica', ico: 'caja' },
          { id: 'carisma', t: 'Carisma', ico: 'sol' },
          { id: 'suerte', t: 'Suerte', ico: 'trebol' },
          { id: 'trampa', t: 'Trampa sin que se den cuenta', ico: 'anteojos' },
          { id: 'distraer', t: 'Distraer', ico: 'megafono' } ] },
        { id: 'ultima', texto: '¿Cuándo fue la última vez que jugaste algo de mesa?', opciones: [
          { id: 'semana', t: 'Esta semana', ico: 'fuego' },
          { id: 'mes', t: 'Este mes', ico: 'agenda' },
          { id: 'anio', t: 'Este año', ico: 'reloj' },
          { id: 'nunca', t: 'Ni me acuerdo', ico: 'nube' } ] },
        { id: 'dedica', texto: '¿A qué te dedicás?', opciones: [
          { id: 'emprende', t: 'Tengo un emprendimiento', ico: 'cohete' },
          { id: 'invierto', t: 'Invierto', ico: 'moneda' },
          { id: 'tech', t: 'Tecnología o producto', ico: 'caja' },
          { id: 'marketing', t: 'Marketing o ventas', ico: 'megafono' },
          { id: 'empresa', t: 'Trabajo en una empresa', ico: 'sombrilla' },
          { id: 'otra', t: 'Otra cosa', ico: 'estrella' } ] },
        { id: 'busca', texto: '¿Qué estás buscando en Punta?', opciones: [
          { id: 'inversion', t: 'Inversión', ico: 'moneda' },
          { id: 'socio', t: 'Alguien para asociarme', ico: 'gente' },
          { id: 'clientes', t: 'Clientes', ico: 'limonada' },
          { id: 'talento', t: 'Talento', ico: 'estrella' },
          { id: 'contactos', t: 'Contactos nuevos', ico: 'agenda' },
          { id: 'jugar', t: 'Nada, vine a jugar', ico: 'dado' } ] },
        { id: 'infancia', texto: 'Sábado a la tarde, en tu infancia. ¿Dónde estás?', opciones: [
          { id: 'plaza', t: 'En la plaza', ico: 'plaza', frase: 'en la plaza' },
          { id: 'calle', t: 'En la calle con el barrio', ico: 'pelota', frase: 'en la calle con el barrio' },
          { id: 'consola', t: 'Con la consola', ico: 'consola', frase: 'con la consola' },
          { id: 'manos', t: 'Armando algo con las manos', ico: 'mano', frase: 'armando algo con las manos' },
          { id: 'cartas', t: 'Jugando a las cartas en familia', ico: 'cartas', frase: 'jugando a las cartas en familia' },
          { id: 'dibujitos', t: 'Mirando dibujitos', ico: 'tele', frase: 'mirando dibujitos' } ] }
      ],
      rompehielos: [
        '¿Cuál es el juego en el que sos imbatible?',
        '¿Cuál fue la trampa más grande que hiciste jugando? Acá no se juzga.',
        '¿Qué juego de tu infancia volverías a jugar hoy mismo?',
        '¿Cuál es tu personaje favorito de la infancia?',
        '¿Cuál es el premio más raro que ganaste en tu vida?',
        '¿Con quién de tu familia nunca jugarías a nada, y por qué?',
        '¿Qué es lo más ridículo que hiciste para ganar algo?',
        '¿Sos de las personas que leen las reglas o de las que aprenden jugando?',
        '¿Qué talento inútil tenés?',
        'Si pudieras inventar una regla para la vida real, ¿cuál sería?',
        '¿A qué te animarías si supieras que no podés perder?',
        '¿Qué te gustaría aprender este año?'
      ],
      textos: {
        cartaLista: '¡Carta lista!',
        espera: 'Tu equipo se revela en breve',
        porQue: 'Por qué se juntaron',
        sinEquipo: 'Llegaste cuando los equipos ya estaban armados. Buscá a Cami o a Eli y te sumamos a uno.'
      }
    }
  }
};
