/* ==============================================================
   LOGICA DEL PROTOTIPO
   Sistema Web de Gestion de Biblioteca Escolar
   Unidad Educativa Daule
   --------------------------------------------------------------
   IMPORTANTE PARA EL PROYECTO DE GRADO:
   Este archivo funciona con datos de prueba guardados en el
   navegador (almacenamiento local), suficiente para demostrar el
   funcionamiento del sistema. Para la version final se debe
   sustituir la capa de datos por llamadas al servidor / base de
   datos, manteniendo las mismas operaciones (listar, crear,
   actualizar). De ese modo la interfaz no necesita cambios.

   Estructura interna:
     1. Estado de datos de prueba
     2. Utilidades (formato de fechas, calculo de retrasos)
     3. Funciones de libros
     4. Funciones de prestamos
     5. Funciones de devoluciones
     6. Renderizado de tablas y resumen
     7. Conexion de eventos de la interfaz
   ============================================================== */

'use strict';

(function () {
  /* ---------- 1. ESTADO DE DATOS DE PRUEBA ---------- */

  /** Catalogo de libros: codigo, titulo, autor, categoria, ejemplares totales y disponibles. */
  var libros = [
    { codigo: 'BBL-101', titulo: 'Don Quijote de la Mancha', autor: 'Miguel de Cervantes', categoria: 'Literatura', ejemplares: 5, disponibles: 4 },
    { codigo: 'BBL-102', titulo: 'Fisica Universitaria', autor: 'Hugh D. Young', categoria: 'Ciencias', ejemplares: 3, disponibles: 2 },
    { codigo: 'BBL-103', titulo: 'Geometria y Trigonometria', autor: 'Aurelio Baldor', categoria: 'Matematicas', ejemplares: 6, disponibles: 6 },
    { codigo: 'BBL-104', titulo: 'Historia Universal Contemporanea', autor: 'Eric Hobsbawm', categoria: 'Historia', ejemplares: 4, disponibles: 4 },
    { codigo: 'BBL-105', titulo: 'Diccionario Enciclopedico Escolar', autor: 'Editorial Santillana', categoria: 'Consulta', ejemplares: 2, disponibles: 2 },
    { codigo: 'BBL-106', titulo: 'Algebra Elemental', autor: 'Aurelio Baldor', categoria: 'Matematicas', ejemplares: 7, disponibles: 7 },
    { codigo: 'BBL-107', titulo: 'Huasipungo', autor: 'Jorge Icaza', categoria: 'Literatura', ejemplares: 5, disponibles: 5 },
  { codigo: 'BBL-108', titulo: 'Breve Historia del Ecuador', autor: 'Oscar Efren Reyes', categoria: 'Historia', ejemplares: 4, disponibles: 4 },
  ];

  /** Prestamos registrados. estado: 'Prestado' o 'Devuelto'. */
  var prestamos = [
  {
    numero: 'PRS-101',
    estudiante: 'Shirley Mirely Alcivar Mejía',
    curso: '2do BGU "B"',
    libro: 'BBL-101',
    tituloLibro: 'Don Quijote de la Mancha',
    fechaPrestamo: '2026-11-18',
    fechaPactada: '2026-11-25',
    fechaDevolucion: null,
    estado: 'Prestado'
  },
  {
    numero: 'PRS-102',
    estudiante: 'Scarleth Anahi Fuentes Pluas',
    curso: '1ro BGU "A"',
    libro: 'BBL-102',
    tituloLibro: 'Fisica Universitaria',
    fechaPrestamo: '2026-11-15',
    fechaPactada: '2026-11-22',
    fechaDevolucion: null,
    estado: 'Prestado'
  },
  {
    numero: 'PRS-103',
    estudiante: 'jerrson David Angel Castro',
    curso: '10mo EGB "C"',
    libro: 'BBL-104',
    tituloLibro: 'Historia Universal Contemporanea',
    fechaPrestamo: '2026-11-05',
    fechaPactada: '2026-11-12',
    fechaDevolucion: '2026-11-11',
    estado: 'Devuelto'
  }
];

  /* Secuencias para generar codigos automaticamente. */
  var contadorLibro = 109;
  var contadorPrestamo = 104;
  var CLAVE_STORAGE = 'biblioteca_dau_estado_v1';

  /** Guarda el estado actual en localStorage del navegador. */
  function guardarEstado() {
    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify({
        libros: libros,
        prestamos: prestamos,
        contadorLibro: contadorLibro,
        contadorPrestamo: contadorPrestamo
      }));
    } catch (e) {
      // Si localStorage no esta disponible, continua en memoria
    }
  }

  /** Carga el estado guardado previamente en localStorage, si existe. */
  function cargarEstado() {
    try {
      var guardado = localStorage.getItem(CLAVE_STORAGE);
      if (!guardado) return;
      var datos = JSON.parse(guardado);
      if (Array.isArray(datos.libros)) libros = datos.libros;
      if (Array.isArray(datos.prestamos)) prestamos = datos.prestamos;
      if (typeof datos.contadorLibro === 'number') contadorLibro = datos.contadorLibro;
      if (typeof datos.contadorPrestamo === 'number') contadorPrestamo = datos.contadorPrestamo;
    } catch (e) {
      // Si hay datos corruptos, conserva los valores iniciales
    }
  }
  /* ---------- 2. UTILIDADES ---------- */
  /** Devuelve la fecha de hoy en formato aaaa-mm-dd. */
  function hoyISO() {
    var hoy = new Date();
    var mes = String(hoy.getMonth() + 1).padStart(2, '0');
    var dia = String(hoy.getDate()).padStart(2, '0');
    return hoy.getFullYear() + '-' + mes + '-' + dia;
  }

  /** Convierte aaaa-mm-dd a dd/mm/aaaa para mostrarlo al usuario. */
  function formatearFecha(iso) {
    if (!iso) return '--';
    var partes = iso.split('-');
    if (partes.length !== 3) return iso;
    return partes[2] + '/' + partes[1] + '/' + partes[0];
  }

  /** Diferencia en dias entre dos fechas ISO (positivo si fin es posterior). */
  function diasEntre(inicioISO, finISO) {
    var inicio = new Date(inicioISO + 'T00:00:00');
    var fin = new Date(finISO + 'T00:00:00');
    return Math.round((fin - inicio) / 86400000);
  }

  /** Genera el siguiente codigo de libro. */
  function generarCodigoLibro() {
    var codigo = 'BBL-' + String(contadorLibro).padStart(3, '0');
    contadorLibro = contadorLibro + 1;
    return codigo;
  }

  /** Genera el siguiente numero de prestamo. */
  function generarNumeroPrestamo() {
    var numero = 'PRS-' + String(contadorPrestamo).padStart(3, '0');
    contadorPrestamo = contadorPrestamo + 1;
    return numero;
  }

/** Escapa texto antes de insertarlo en el HTML (evita inyeccion de codigo). */
function escapar(texto) {
  return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Escapa una celda para exportacion CSV (maneja comas, comillas y saltos de linea). */
  function csvCelda(valor) {
    var texto = String(valor == null ? '' : valor).replace(/"/g, '""');
    return '"' + texto + '"';
  }
  /** Devuelve la etiqueta HTML de estado con su color. */
  function etiquetaEstado(estado) {
    var clase = 'etiqueta--devuelto';
    if (estado === 'Disponible') clase = 'etiqueta--disponible';
    else if (estado === 'Prestado' || estado === 'Prestado (vencido)'|| estado === 'Agotado') clase = 'etiqueta--prestado';
    else if (estado === 'Devuelto con retraso' || estado === 'Parcialmente prestado') clase = 'etiqueta--aviso';
    return '<span class="etiqueta ' + clase + '">' + escapar(estado) + '</span>';
  }

  /** Busca un libro por su codigo. */
  function buscarLibro(codigo) {
    for (var i = 0; i < libros.length; i++) {
      if (libros[i].codigo === codigo) return libros[i];
    }
    return null;
  }

  /* ---------- 3. FUNCIONES DE LIBROS ---------- */
  /** Registra un nuevo libro en el catalogo. */
  function registrarLibro(datos) {
    var nuevo = {
      codigo: datos.codigo || generarCodigoLibro(),
      titulo: datos.titulo,
      autor: datos.autor,
      categoria: datos.categoria,
      ejemplares: Number(datos.ejemplares) || 1,
      disponibles: Number(datos.ejemplares) || 1
    };

    if (buscarLibro(nuevo.codigo)) {
      return { ok: false, mensaje: 'El codigo ' + nuevo.codigo + ' ya esta registrado.' };
    }

    libros.push(nuevo);
    return { ok: true, mensaje: 'Libro "' + nuevo.titulo + '" registrado con el codigo ' + nuevo.codigo + '.' };
  }

  /* ---------- 4. FUNCIONES DE PRESTAMOS ---------- */
  /** Registra un prestamo y descuenta un ejemplar del catalogo. */
  function registrarPrestamo(datos) {
    var libro = buscarLibro(datos.libro);

    if (!libro) {
      return { ok: false, mensaje: 'Debe seleccionar un libro valido.' };
    }
    if (libro.disponibles < 1) {
      return { ok: false, mensaje: 'No hay ejemplares disponibles de "' + libro.titulo + '".' };
    }
    if (diasEntre(datos.fechaSalida, datos.fechaEntrega) <= 0) {
      return { ok: false, mensaje: 'La fecha de devolucion debe ser posterior a la fecha del prestamo.' };
    }

    libro.disponibles = libro.disponibles - 1;

    var nuevo = {
      numero: generarNumeroPrestamo(),
      estudiante: datos.estudiante,
      curso: datos.curso,
      libro: libro.codigo,
      tituloLibro: libro.titulo,
      fechaPrestamo: datos.fechaSalida,
      fechaPactada: datos.fechaEntrega,
      fechaDevolucion: null,
      estado: 'Prestado'
    };

    prestamos.push(nuevo);
    return { ok: true, mensaje: 'Prestamo ' + nuevo.numero + ' registrado para ' + nuevo.estudiante + '.' };
  }

  /** Lista los prestamos que aun no han sido devueltos. */
  function prestamosVigentes() {
    return prestamos.filter(function (p) { return p.estado === 'Prestado'; });
  }

  /** Devuelve los movimientos filtrados segun los controles de historial. */
  function obtenerPrestamosFiltrados() {
    var estado = document.getElementById('filtroEstado').value;
    var estudiante = document.getElementById('filtroEstudiante').value.trim().toLowerCase();

    return prestamos.filter(function (p) {
      if (estado && p.estado !== estado) return false;
      if (estudiante && p.estudiante.toLowerCase().indexOf(estudiante) === -1) return false;
      return true;
    });
  }

  /* ---------- 5. FUNCIONES DE DEVOLUCIONES ---------- */
  /** Cierra un prestamo, devuelve el ejemplar y marca retraso si corresponde. */
  function registrarDevolucion(numeroPrestamo, fechaDevolucion, observaciones) {
    var prestamo = null;
    for (var i = 0; i < prestamos.length; i++) {
      if (prestamos[i].numero === numeroPrestamo) {
        prestamo = prestamos[i];
        break;
      }
    }

    if (!prestamo) {
      return { ok: false, mensaje: 'Debe seleccionar un prestamo vigente.' };
    }
    if (prestamo.estado !== 'Prestado') {
      return { ok: false, mensaje: 'El prestamo ' + numeroPrestamo + ' ya fue cerrado anteriormente.' };
    }
    if (diasEntre(prestamo.fechaPrestamo, fechaDevolucion) < 0) {
      return { ok: false, mensaje: 'La fecha de devolucion no puede ser anterior a la fecha del prestamo.' };
    }

    var retraso = diasEntre(prestamo.fechaPactada, fechaDevolucion);
    prestamo.fechaDevolucion = fechaDevolucion;
    prestamo.observaciones = observaciones || '';
    prestamo.estado = retraso > 0 ? 'Devuelto con retraso' : 'Devuelto';

    var libro = buscarLibro(prestamo.libro);
    if (libro) {
      libro.disponibles = Math.min(libro.disponibles + 1, libro.ejemplares);
    }

    var aviso = retraso > 0
      ? ' Devolucion registrada con ' + retraso + ' dia(s) de retraso.'
      : ' Devolucion registrada a tiempo.';

    return { ok: true, mensaje: 'Prestamo ' + numeroPrestamo + ' cerrado.' + aviso };
  }

  /* ---------- 6. RENDERIZADO DE TABLAS Y RESUMEN ---------- */
  /** Dibuja la tabla del catalogo aplicando el filtro de busqueda. */
  function renderLibros(filtro) {
    var cuerpo = document.querySelector('#tablaLibros .tabla__cuerpo');
    var texto = (filtro || '').toLowerCase();
    var filas = '';

    libros.forEach(function (libro) {
      var coincide = !texto ||
        libro.titulo.toLowerCase().indexOf(texto) !== -1 ||
        libro.autor.toLowerCase().indexOf(texto) !== -1 ||
        libro.codigo.toLowerCase().indexOf(texto) !== -1;

      if (!coincide) return;

      var estado = libro.disponibles === 0
        ? 'Agotado'
        : (libro.disponibles < libro.ejemplares ? 'Parcialmente prestado' : 'Disponible');

      filas += '<tr>' +
        '<td>' + escapar(libro.codigo) + '</td>' +
        '<td>' + escapar(libro.titulo) + '</td>' +
        '<td>' + escapar(libro.autor) + '</td>' +
        '<td>' + escapar(libro.categoria) + '</td>' +
        '<td>' + libro.disponibles + ' de ' + libro.ejemplares + '</td>' +
        '<td>' + etiquetaEstado(estado) + '</td>' +
        '<td><button class="boton-enlace" type="button" data-prestar="' + escapar(libro.codigo) + '">Prestar</button></td>' +
        '</tr>';
    });

    cuerpo.innerHTML = filas || '<tr><td class="tabla__vacio" colspan="7">No se encontraron libros con ese criterio.</td></tr>';
  }

  /** Dibuja la tabla de prestamos vigentes. */
  function renderPrestamos() {
    var cuerpo = document.querySelector('#tablaPrestamos .tabla__cuerpo');
    var vigentes = prestamosVigentes();
    var filas = '';

    vigentes.forEach(function (p) {
      var retraso = diasEntre(p.fechaPactada, hoyISO());
      var estadoMostrar = retraso > 0 ? 'Prestado (vencido)' : 'Prestado';

      filas += '<tr>' +
        '<td>' + escapar(p.numero) + '</td>' +
        '<td>' + escapar(p.estudiante) + '</td>' +
        '<td>' + escapar(p.curso) + '</td>' +
        '<td>' + escapar(p.tituloLibro) + '</td>' +
        '<td>' + formatearFecha(p.fechaPrestamo) + '</td>' +
        '<td>' + formatearFecha(p.fechaPactada) + '</td>' +
        '<td>' + etiquetaEstado(estadoMostrar) + '</td>' +
        '<td><button class="boton-enlace" type="button" data-devolver="' + escapar(p.numero) + '">Devolver</button></td>' +
        '</tr>';
    });

    cuerpo.innerHTML = filas || '<tr><td class="tabla__vacio" colspan="8">No existen prestamos vigentes.</td></tr>';
  }

  /** Dibuja el historial completo segun los filtros activos. */
  function renderHistorial() {
    var cuerpo = document.querySelector('#tablaHistorial .tabla__cuerpo');
    var filtrados = obtenerPrestamosFiltrados();
    var filas = '';

    filtrados.forEach(function (p) {
      filas += '<tr>' +
        '<td>' + escapar(p.numero) + '</td>' +
        '<td>' + escapar(p.estudiante) + '</td>' +
        '<td>' + escapar(p.curso) + '</td>' +
        '<td>' + escapar(p.tituloLibro) + '</td>' +
        '<td>' + formatearFecha(p.fechaPrestamo) + '</td>' +
        '<td>' + formatearFecha(p.fechaPactada) + '</td>' +
        '<td>' + formatearFecha(p.fechaDevolucion) + '</td>' +
        '<td>' + etiquetaEstado(p.estado) + '</td>' +
        '<td>' + escapar(p.observaciones || '--') + '</td>' +
        '</tr>';
    });

    cuerpo.innerHTML = filas || '<tr><td class="tabla__vacio" colspan="9">No hay movimientos que coincidan con el filtro.</td></tr>';
    renderResumen();
  }

  /** Actualiza las tarjetas del panel y el resumen del informe. */
  function renderResumen() {
    var totalEjemplares = libros.reduce(function (suma, l) { return suma + l.ejemplares; }, 0);
    var vigentes = prestamosVigentes().length;
    var pendientes = vigentes;
    var retrasos = prestamos.filter(function (p) { return p.estado === 'Devuelto con retraso'; }).length;
    var vencidosSinDevolver = prestamos.filter(function (p) {
      return p.estado === 'Prestado' && diasEntre(p.fechaPactada, hoyISO()) > 0;
    }).length;

    document.getElementById('totalLibros').textContent = totalEjemplares;
    document.getElementById('totalPrestamos').textContent = vigentes;
    document.getElementById('totalPendientes').textContent = pendientes;
    document.getElementById('totalRetrasos').textContent = retrasos;

    var resumen = document.getElementById('informeResumen');
    resumen.innerHTML =
'<strong>Resumen del informe</strong>' +
      '<ul>' +
      '<li>Titulos distintos en catalogo: ' + libros.length + '</li>' +
      '<li>Ejemplares totales: ' + totalEjemplares + '</li>' +
      '<li>Prestamos registrados: ' + prestamos.length + '</li>' +
      '<li>Prestamos vigentes (devoluciones pendientes): ' + vigentes + '</li>' +
      '<li>Prestamos vencidos sin devolver: ' + vencidosSinDevolver + '</li>' +
      '<li>Devoluciones cerradas con retraso: ' + retrasos + '</li>' +
      '</ul>';
  }

  /** Refresca la lista de libros disponibles en el formulario de prestamo. */
  function actualizarSelectLibros() {
    var select = document.getElementById('prestamoLibro');
    var valorPrevio = select.value;
    var opciones = '<option value="">Seleccione un libro disponible</option>';

    libros.forEach(function (libro) {
      if (libro.disponibles > 0) {
        opciones += '<option value="' + escapar(libro.codigo) + '">' +
          escapar(libro.codigo + ' - ' + libro.titulo + ' (' + libro.disponibles + ' disp.)') +
          '</option>';
      }
    });

    select.innerHTML = opciones;
    select.value = valorPrevio;
  }

  /** Refresca la lista de prestamos vigentes en el formulario de devolucion. */
  function actualizarSelectPrestamos() {
    var select = document.getElementById('devolucionPrestamo');
    var valorPrevio = select.value;
    var opciones = '<option value="">Seleccione un prestamo vigente</option>';

    prestamosVigentes().forEach(function (p) {
      opciones += '<option value="' + escapar(p.numero) + '">' +
        escapar(p.numero + ' - ' + p.estudiante + ' (' + p.tituloLibro + ')') +
        '</option>';
    });

    select.innerHTML = opciones;
    select.value = valorPrevio;
  }

  /** Muestra un mensaje breve al usuario. */
  function notificar(mensaje) {
    window.alert(mensaje);
  }

  /** Pinta de rojo las filas cuya devolucion pactada ya vencio. */
  function marcarVencidos() {
    var filas = document.querySelectorAll('#tablaPrestamos .tabla__cuerpo tr');
    filas.forEach(function (fila) {
      var celda = fila.querySelectorAll('td')[5];
      if (!celda) return;
      var partes = celda.textContent.split('/');
      if (partes.length === 3) {
        var iso = partes[2] + '-' + partes[1] + '-' + partes[0];
        if (diasEntre(iso, hoyISO()) > 0) {
          fila.style.backgroundColor = '#fdf1ee';
        }
      }
    });
  }

  /** Refresca toda la interfaz. */
  function refrescarTodo() {
    renderLibros(document.getElementById('buscarLibro').value);
    renderPrestamos();
    renderHistorial();
    actualizarSelectLibros();
    actualizarSelectPrestamos();
    marcarVencidos();
    renderResumen();
    guardarEstado();
  }

  /* ---------- 7. CONEXION DE EVENTOS ---------- */
  function iniciar() {
    cargarEstado();
    /* Fecha del dia en el encabezado. */
    document.getElementById('fechaActual').textContent = formatearFecha(hoyISO());

    /* Alta de libros. */
    document.getElementById('formLibro').addEventListener('submit', function (evento) {
      evento.preventDefault();
      var resultado = registrarLibro({
        codigo: document.getElementById('libroCodigo').value.trim().toUpperCase(),
        titulo: document.getElementById('libroTitulo').value.trim(),
        autor: document.getElementById('libroAutor').value.trim(),
        categoria: document.getElementById('libroCategoria').value,
        ejemplares: document.getElementById('libroEjemplares').value
      });
      notificar(resultado.mensaje);
      if (resultado.ok) {
        this.reset();
        refrescarTodo();
      }
    });

    /* Registro de prestamos. */
    document.getElementById('formPrestamo').addEventListener('submit', function (evento) {
      evento.preventDefault();
      var resultado = registrarPrestamo({
        estudiante: document.getElementById('prestamoEstudiante').value.trim(),
        curso: document.getElementById('prestamoCurso').value.trim(),
        libro: document.getElementById('prestamoLibro').value,
        fechaSalida: document.getElementById('prestamoFechaSalida').value,
        fechaEntrega: document.getElementById('prestamoFechaEntrega').value
      });
      notificar(resultado.mensaje);
      if (resultado.ok) {
        this.reset();
        refrescarTodo();
      }
    });

    /* Registro de devoluciones. */
    document.getElementById('formDevolucion').addEventListener('submit', function (evento) {
      evento.preventDefault();
      var resultado = registrarDevolucion(
        document.getElementById('devolucionPrestamo').value,
        document.getElementById('devolucionFecha').value,
        document.getElementById('devolucionObservaciones').value.trim()
      );
      notificar(resultado.mensaje);
      if (resultado.ok) {
        this.reset();
        refrescarTodo();
      }
    });

    /* Buscador del catalogo. */
    document.getElementById('buscarLibro').addEventListener('input', function () {
      renderLibros(this.value);
    });

    /* Filtros del historial. */
    document.getElementById('filtroEstado').addEventListener('change', renderHistorial);
    document.getElementById('filtroEstudiante').addEventListener('input', renderHistorial);

    /* Boton de descarga del informe (exporta a formato CSV). */
    document.getElementById('btnExportar').addEventListener('click', function () {
      var filtrados = obtenerPrestamosFiltrados();
      var lineas = [
        ['Numero', 'Estudiante', 'Curso', 'Libro', 'Fecha prestamo', 'Devolucion pactada', 'Fecha devolucion', 'Estado', 'Observaciones']
          .map(csvCelda).join(',')
      ];
      filtrados.forEach(function (p) {
        lineas.push([
          p.numero,
          p.estudiante,
          p.curso,
          p.tituloLibro,
          p.fechaPrestamo,
          p.fechaPactada,
          p.fechaDevolucion || '',
          p.estado,
          p.observaciones || ''
        ].map(csvCelda).join(','));
      });
      var contenido = lineas.join('\n');
      var enlace = document.createElement('a');
      enlace.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + contenido);
      enlace.download = 'informe_prestamos_biblioteca.csv';
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
    });

    /* Acciones rapidas dentro de las tablas (delegacion de eventos). */
    document.addEventListener('click', function (evento) {
      var boton = evento.target.closest('button[data-prestar], button[data-devolver]');
      if (!boton) return;

      if (boton.dataset.prestar) {
        document.getElementById('prestamoLibro').value = boton.dataset.prestar;
        document.getElementById('prestamoFechaSalida').value = hoyISO();
        document.getElementById('prestamos').scrollIntoView({ behavior: 'smooth' });
      }

      if (boton.dataset.devolver) {
        document.getElementById('devolucionPrestamo').value = boton.dataset.devolver;
        document.getElementById('devolucionFecha').value = hoyISO();
        document.getElementById('devoluciones').scrollIntoView({ behavior: 'smooth' });
      }
    });

    /* Fechas sugeridas por defecto. */
    document.getElementById('prestamoFechaSalida').value = hoyISO();
    document.getElementById('devolucionFecha').value = hoyISO();

    refrescarTodo();
  }

  document.addEventListener('DOMContentLoaded', iniciar);

})();
