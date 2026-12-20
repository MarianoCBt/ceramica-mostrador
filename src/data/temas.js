// Explicaciones para quien atiende. Lenguaje simple, pensado para responder
// en el mostrador. Cada tema puede tener:
//   puntos:   lo esencial, en viñetas
//   preguntar: qué preguntarle al cliente antes de recomendar
//   ojo:      errores comunes
//   buscar:   búsqueda sugerida en el catálogo
//   ficha:    página de fichas técnicas de la web oficial
//
// Son explicaciones generales de cerámica. Ante una duda técnica puntual,
// manda la ficha técnica del producto o lo que diga el encargado.

const FICHAS = 'https://www.crecerpoles.com.ar/ar/fichas-tecnicas'

export const GRUPOS = [
  { id: 'base', nombre: 'Lo básico' },
  { id: 'materiales', nombre: 'Materiales' },
  { id: 'decoracion', nombre: 'Esmaltes y decoración' },
  { id: 'horno', nombre: 'Horno y quemas' },
  { id: 'atencion', nombre: 'Para atender' },
]

export const TEMAS = [
  // ---------------------------------------------------------------- básico
  {
    id: 'temperaturas',
    grupo: 'base',
    emoji: '🌡️',
    titulo: 'Las 3 temperaturas: baja, media y alta',
    resumen:
      'Es lo más importante: la pasta, el esmalte y el horno tienen que ir a la MISMA temperatura.',
    puntos: [
      '**Baja temperatura** (aprox. 950–1100 °C): loza, terracota y la mayoría de los esmaltes para hornos chicos de taller. Es lo más común en principiantes.',
      '**Media / gres** (aprox. 1150–1250 °C): piezas más duras y menos porosas. Requiere un horno que llegue a esa temperatura.',
      '**Alta / porcelana** (aprox. 1230–1300 °C): porcelana y gres de alta. Hornos más potentes.',
      'Los esmaltes y las pastas indican su temperatura en la descripción. En el buscador se puede filtrar por Baja, Media o Alta.',
    ],
    preguntar: ['¿A qué temperatura quema tu horno?', '¿Qué pasta estás usando?'],
    ojo: [
      'Esmalte de **alta** en una quema de **baja**: no se funde, queda opaco, áspero o como polvo.',
      'Esmalte de **baja** en una quema de **alta**: se pasa, chorrea, puede pegar la pieza a la placa del horno.',
      'Una pasta de baja llevada a alta temperatura se puede deformar o derretir.',
    ],
  },
  {
    id: 'quemas',
    grupo: 'base',
    emoji: '🔥',
    titulo: 'Bizcochado y esmaltado (las quemas)',
    resumen: 'Normalmente una pieza se hornea dos veces: primero cruda y después esmaltada.',
    puntos: [
      '**Pieza cruda**: la arcilla modelada y seca, todavía sin hornear. Es frágil y se disuelve en agua.',
      '**Bizcocho / primera quema**: la pieza horneada sin esmalte. Queda dura y porosa, lista para esmaltar (absorbe el esmalte).',
      '**Esmaltado / segunda quema**: se aplica el esmalte sobre el bizcocho y se vuelve a hornear a la temperatura del esmalte.',
      '**Tercer fuego**: una quema extra, a menor temperatura, para decoraciones sobre cubierta (lustres, oro, calcos).',
      'También venden **bizcochos ya hechos** (piezas listas para pintar y esmaltar).',
    ],
    preguntar: ['¿La pieza ya está bizcochada o está cruda?'],
    buscar: 'bizcocho',
  },
  {
    id: 'vajilla',
    grupo: 'base',
    emoji: '🍽️',
    titulo: 'Qué significa "apto vajilla"',
    resumen: 'Que el esmalte, bien aplicado y horneado, se puede usar en piezas que tocan comida o bebida.',
    puntos: [
      'Para que sea seguro tiene que estar **horneado a la temperatura indicada**. Un esmalte apto vajilla mal quemado puede no serlo.',
      'Se esmalta el **interior** de tazas, platos y bowls con un esmalte apto vajilla; el exterior puede ser decorativo.',
      'Los productos marcados "No apto vajilla" son para piezas decorativas (macetas, esculturas, murales).',
      'En el buscador está el filtro 🍽️ Apto vajilla.',
    ],
    preguntar: ['¿La pieza es para usar con comida o bebida?'],
    ojo: ['Los lustres, oros y muchos efectos especiales no van en la zona de contacto con la comida.'],
    buscar: 'apto vajilla',
  },

  // ------------------------------------------------------------- materiales
  {
    id: 'pastas',
    grupo: 'materiales',
    emoji: '🧱',
    titulo: 'Pastas cerámicas (arcillas)',
    resumen: 'La "masa" con la que se hace la pieza. Se elige según la temperatura y la técnica.',
    puntos: [
      '**Pasta de baja** (blanca o roja/terracota): la más usada en talleres; se quema a baja temperatura.',
      '**Gres**: más resistente, para media/alta. Ideal para vajilla de uso diario.',
      '**Porcelana**: muy blanca y fina, para alta temperatura. Más difícil de trabajar.',
      '**Para modelar a mano o torno**: pasta en pan, plástica.',
      '**Barbotina / pasta para colar**: pasta líquida que se vierte en **moldes de yeso**.',
      'Todas las pastas **se achican** al secarse y hornearse (contracción). Ver la calculadora.',
    ],
    preguntar: ['¿Modelás a mano, usás torno o colás en molde?', '¿A qué temperatura quemás?'],
    buscar: 'pasta',
    ficha: `${FICHAS}/pastas`,
  },
  {
    id: 'secado-al-aire',
    grupo: 'materiales',
    emoji: '🌬️',
    titulo: 'Arcilla de secado al aire',
    resumen: 'Se endurece sola, sin horno. Para manualidades y decoración.',
    puntos: [
      '**No se hornea** y **no se esmalta** con esmaltes cerámicos.',
      'Se pinta con acrílicos y se puede barnizar.',
      'No es impermeable ni apta para comida: no sirve para tazas o macetas con agua.',
    ],
    preguntar: ['¿Tenés horno? Si no tiene, esta es la opción.'],
    buscar: 'secado al aire',
  },
  {
    id: 'materias-primas',
    grupo: 'materiales',
    emoji: '⚗️',
    titulo: 'Materias primas',
    resumen: 'Polvos que usan quienes preparan sus propias pastas o esmaltes.',
    puntos: [
      '**Caolín**: arcilla blanca muy pura. Da blancura a pastas y esmaltes.',
      '**Bentonita**: arcilla muy fina; en poca cantidad da plasticidad a la pasta y evita que el esmalte se asiente en el balde.',
      '**Cuarzo / sílice**: forma el vidrio del esmalte.',
      '**Feldespato**: funde y ayuda a formar el vidrio (gres y porcelana).',
      '**Fritas**: vidrio ya fundido y molido. Base de muchos esmaltes de baja: funden fácil y son más estables.',
      '**Óxidos colorantes**: dan color (cobalto = azul, cobre = verde/turquesa, hierro = ocres y marrones, etc.).',
    ],
    preguntar: ['¿Tenés una receta? Mostrámela y buscamos cada ingrediente.'],
    buscar: 'materias primas',
    ficha: `${FICHAS}/mmpp`,
  },

  // ---------------------------------------------------- esmaltes/decoración
  {
    id: 'esmaltes',
    grupo: 'decoracion',
    emoji: '🎨',
    titulo: 'Esmaltes',
    resumen: 'Capa de vidrio que se forma en el horno: impermeabiliza, da color y brillo.',
    puntos: [
      '**Preparados (líquidos)**: listos para usar a pincel, en frasco. Lo más fácil para principiantes. Suelen llevar 2–3 manos.',
      '**En polvo**: se mezclan con agua. Rinden más; ideales para **inmersión** (bañar la pieza) o soplete.',
      '**Brillante / mate / satinado**: el acabado final.',
      '**Transparente**: deja ver la pasta o la decoración bajo cubierta.',
      '**Jaspeados / artísticos / de efecto**: dan manchas, texturas o variaciones; cada pieza queda distinta.',
      'El color en el frasco **no es el color final**: guiarse por la foto o una muestra horneada.',
    ],
    preguntar: [
      '¿A qué temperatura?',
      '¿Lo vas a aplicar con pincel o por inmersión?',
      '¿Es para vajilla?',
      '¿Cuántas piezas y de qué tamaño? (ver la calculadora)',
    ],
    ojo: ['No esmaltar la base de la pieza (la parte que apoya): se pega a la placa del horno.'],
    buscar: 'esmalte',
  },
  {
    id: 'engobes',
    grupo: 'decoracion',
    emoji: '🖌️',
    titulo: 'Engobes',
    resumen: 'Arcilla líquida de color. Se pinta sobre la pieza (generalmente cruda) para decorar.',
    puntos: [
      'Se aplica sobre **pieza cruda o en dureza de cuero** (todavía húmeda), porque es pasta y tiene que encoger junto con la pieza.',
      'Queda **mate**; después se puede cubrir con un esmalte transparente.',
      'Sirve para cambiar el color de fondo o para técnicas como esgrafiado (rayar el engobe).',
    ],
    preguntar: ['¿La pieza está cruda o ya bizcochada? (si ya está bizcochada, conviene un bajo cubierta)'],
    buscar: 'engobe',
  },
  {
    id: 'bajo-sobre-cubierta',
    grupo: 'decoracion',
    emoji: '✏️',
    titulo: 'Bajo cubierta y sobre cubierta',
    resumen: '"Cubierta" es el esmalte. Depende de si la decoración va debajo o encima de él.',
    puntos: [
      '**Bajo cubierta**: colores que se pintan sobre el bizcocho (o crudo) y **después** se cubren con esmalte transparente. Ideal para dibujar con detalle.',
      '**Sobre cubierta**: se aplica **encima** de un esmalte ya horneado y lleva una **tercera quema** a menor temperatura (lustres, oro, calcos, papel transfer).',
      '**Pigmentos**: polvos de color para teñir pastas, engobes o esmaltes, o para pintar mezclados con un medio.',
    ],
    preguntar: ['¿Querés dibujar sobre la pieza antes o después de esmaltar?'],
    buscar: 'bajo cubierta',
    ficha: `${FICHAS}/pigmentos`,
  },

  // ------------------------------------------------------------------ horno
  {
    id: 'conos',
    grupo: 'horno',
    emoji: '🔺',
    titulo: 'Conos pirométricos (Orton)',
    resumen:
      'Conitos que se doblan al llegar a cierto "calor de trabajo". Muestran si la quema llegó a donde tenía que llegar.',
    puntos: [
      'Miden el **trabajo del calor** (temperatura + tiempo), no solo la temperatura. Por eso son más confiables que el termómetro para saber si el esmalte maduró.',
      'Se ponen dentro del horno, mirando por la mirilla o revisando después de la quema.',
      'Referencias comunes (aprox., dependen de la velocidad de subida): **cono 06 ≈ 1000 °C** (baja), **cono 6 ≈ 1220 °C** (media), **cono 10 ≈ 1285 °C** (alta).',
      'Para el número exacto, usar la **tabla de conos** oficial.',
    ],
    preguntar: ['¿A qué temperatura querés controlar la quema?'],
    buscar: 'cono',
    ficha: `${FICHAS}/tabla-de-conos`,
  },
  {
    id: 'horno-repuestos',
    grupo: 'horno',
    emoji: '🧰',
    titulo: 'Repuestos y accesorios de horno',
    resumen: 'Lo que pide quien ya tiene horno.',
    puntos: [
      '**Termocupla**: el sensor que mide la temperatura dentro del horno. Va conectada al controlador/pirómetro.',
      '**Alambre Kanthal**: alambre para resistencias de hornos eléctricos.',
      '**Placas refractarias**: los "estantes" del horno donde se apoyan las piezas.',
      '**Soportes / columnas**: separan una placa de otra.',
      '**Ladrillos aislantes / refractarios**: para armar o reparar hornos.',
      '**Crisoles**: recipientes que aguantan altas temperaturas (fundir vidrio, pruebas).',
      'Conviene pintar las placas con un **separador** (por ejemplo, a base de alúmina o caolín) para que el esmalte que chorrea no las arruine.',
    ],
    preguntar: [
      '¿Horno eléctrico o a gas?',
      'Para termocuplas o resistencias: ¿qué modelo de horno o qué medida tiene la que hay que cambiar? Conviene que traiga la vieja.',
    ],
    buscar: 'refractari',
    ficha: `${FICHAS}/tecnica-refractarios`,
  },
  {
    id: 'moldes',
    grupo: 'horno',
    emoji: '🧪',
    titulo: 'Moldes de yeso y colado',
    resumen: 'Para hacer muchas piezas iguales con barbotina (pasta líquida).',
    puntos: [
      'Se llena el molde con barbotina; el yeso absorbe agua y se forma una pared de pasta.',
      'Se espera unos minutos (según el espesor deseado), se vacía el sobrante y se deja secar antes de desmoldar.',
      'Los moldes tienen que estar **secos** para que funcionen bien.',
      '**Contramoldes**: piezas para hacer o reproducir moldes.',
    ],
    preguntar: ['¿Ya tenés barbotina o necesitás también la pasta para colar?'],
    buscar: 'molde',
  },

  // --------------------------------------------------------------- atención
  {
    id: 'principiante',
    grupo: 'atencion',
    emoji: '🌱',
    titulo: 'Cliente que recién empieza',
    resumen: 'Qué recomendar para un primer kit, según si tiene horno o no.',
    puntos: [
      '**Sin horno**: arcilla de secado al aire + herramientas básicas (estecas, vaciadores, esponja). Pintar con acrílico.',
      '**Con horno o taller donde quemar**: pasta de baja temperatura, juego de estecas y vaciadores, y 2 o 3 esmaltes preparados de baja (uno transparente es muy útil).',
      'Si va a quemar en un taller, que pregunte **a qué temperatura queman** antes de comprar esmaltes.',
      'Otra opción: **bizcochos** ya hechos para pintar y esmaltar.',
    ],
    preguntar: ['¿Tenés horno o dónde vas a quemar?', '¿Qué te gustaría hacer: tazas, macetas, figuras?'],
    buscar: 'herramientas',
  },
  {
    id: 'checklist',
    grupo: 'atencion',
    emoji: '✅',
    titulo: 'Las 5 preguntas que resuelven casi todo',
    resumen: 'Si dudás, preguntá esto y buscá con los filtros.',
    puntos: [
      '1. **¿A qué temperatura quemás?** → filtro Baja / Media / Alta.',
      '2. **¿Qué pasta usás?** → tiene que ser de la misma temperatura que el esmalte.',
      '3. **¿Es para comida o bebida?** → filtro Apto vajilla.',
      '4. **¿Cómo lo aplicás?** Pincel → esmalte preparado (frasco). Inmersión/soplete → esmalte en polvo.',
      '5. **¿Cuántas piezas y de qué tamaño?** → la calculadora te dice cuántos frascos o kilos.',
    ],
  },
]
