/* * Función encargada de cargar el tablero del juego donde transcurriran todos los
acontecimientos de la partida. Devuelve un array con dos elementos,
el tablero y un array que simula la lógica del tablero, el tablero contiene todas las fichas y
recibe como parámetro el alto y ancho del tablero */
function construir_tablero() {
    var partida = [];
    var clase = 1;
    const CONTENEDOR = document.createElement("div");
    CONTENEDOR.id = "contenedor_principal";
    for (let x = 0; x < TAMAÑO; x++) {
        var array = [];
        for (let y = 0; y < TAMAÑO; y++) {
            const CASILLA = document.createElement("div");
            if (TAMAÑO % 2 == 0) {
                (clase % 2 == 0) ? CASILLA.classList.add("casilla1") : CASILLA.classList.add("casilla2");
            } else {
                (clase % 2 == 0) ? CASILLA.classList.add("casilla2") : CASILLA.classList.add("casilla1");
            }
            clase++;
            array.push(TEXTO);
            CASILLA.classList.add("casilla");
            CASILLA.textContent = TEXTO;
            CONTENEDOR.appendChild(CASILLA);
        }
        (TAMAÑO % 2 == 0) ? clase++ : clase += 0;
        partida.push(array);
    }
    const VUELTA = [CONTENEDOR, partida];
    return VUELTA;
}

// * Función encargada de actualizar constantemente la pantalla a partir de los eventos que transcurrenn enel juego.
function cargar() {
    var num_array = 0;
    var num_posicion = 0;
    for (let casilla of CASILLAS) {
        if (num_posicion == TAMAÑO) {
            num_array++;
            num_posicion = 0;
        }

        const VALOR = partida[num_array][num_posicion];
        casilla.textContent = VALOR;
        casilla.dataset.ejex = num_posicion;
        casilla.dataset.ejey = num_array;

        switch (casilla.textContent) {
            case PROTA:
                casilla.id = "protagonista";
                break;
            case FUEGO:
                casilla.classList.add("fuego");
                break;
            case PISTOLA:
                casilla.id = "pistola";
                break;
            case ENEMIGO:
                casilla.classList.add("enemigo");
        }
        num_posicion++;
    }
}


// !Función encargada de asignar los valores de dificultad según el modo
function cargar_dificultad(modo) {
    velocidad_fuego = modo.velocidad_fuego;
    velocidad_enemigo = modo.velocidad_enemigo;
    ratio_spawneo = modo.ratio_spawneo;
    velocidad_spawn_fuego = modo.velocidad_spawn_fuego;
    incremento_suerte = modo.incremento_suerte;
}



// * Funcion que inserta al jugador en mitad del tablero
function insertar_jugador() {
    partida[MITAD].splice(MITAD, 1, PROTA);
}

// * Funcion encargada de spawnear al jugador tras morir
function spawnear_jugador() {
    cargar();
    const LUGARES_DISPONIBLES = document.querySelectorAll(".casilla:not(.fuego):not([id]):not(.enemigo)");
    if (LUGARES_DISPONIBLES.length === 0) return;
    const NUM_RANDOM = Math.floor(Math.random() * (LUGARES_DISPONIBLES.length));
    const LUGAR_RANDOM = LUGARES_DISPONIBLES[NUM_RANDOM];
    const EJE_Y = parseInt(LUGAR_RANDOM.dataset.ejey);
    const EJE_X = parseInt(LUGAR_RANDOM.dataset.ejex);
    if (partida[EJE_Y][EJE_X] !== TEXTO) return;
    partida[EJE_Y].splice(EJE_X, 1, PROTA);
    player_array = EJE_Y;
    player_position = EJE_X;
    cargar();
}



// TODO: Función encargada de mostrar los mensajes inciales en pantalla y configurar el estado inicial de la partida
function mensajes_inicio() {
    calcular_nuevo_tiempo_fase();
    TIEMPO_FASE.textContent = duracion_fase + " seg";
    var tiempo_actual = 0;
    mostrar_mensaje("Sobrevive durante " + duracion_fase + " segundos", 2000, "sobrevive");
    for (let x = 0; x <= 5; x++) {
        tiempo_actual += 1000;
        setTimeout(() => {
            switch (x) {
                case 1:
                    mostrar_mensaje("El juego empieza en...", 2000, "importante");
                    break;
                case 3:
                    mostrar_mensaje("3", 1000, "titulo");
                    break;
                case 4:
                    mostrar_mensaje("2", 1000, "titulo");
                    break;
                case 5:
                    mostrar_mensaje("1", 1000, "titulo");
                    break;
            }
        }, tiempo_actual);
    }
    setTimeout(() => {
        FASES["fase1"] = duracion_fase;
        tiempo_en_curso = true;
        aparecen_enemigos = true;
        el_fuego_crece = true;
        esparcir_fuego();
        spawnear_enemigo();
        spawnear_enemigo_directo();
        for (let x = 0; x <= 4; x++)spawnear_fuego();
        for (let x = 0; x <= 4; x++)spawnear_fuego_directo();
    }, tiempo_actual + 1000);
}



//!Funciones encargadas de insertar aleatoriamente fuego en los bordes
function spawnear_fuego_directo() {
    const LUGARES_PARED = [...document.querySelectorAll(`
        [data-ejex="0"]:not(.fuego):not([id]):not(.enemigo),
        [data-ejex="${TAMAÑO - 1}"]:not(.fuego):not([id]):not(.enemigo),
        [data-ejey="0"]:not(.fuego):not([id]):not(.enemigo),
        [data-ejey="${TAMAÑO - 1}"]:not(.fuego):not([id]):not(.enemigo)
    `)];
    if (LUGARES_PARED.length === 0) return;
    const LUGAR_RANDOM = LUGARES_PARED[Math.floor(Math.random() * LUGARES_PARED.length)];
    const EJEX = LUGAR_RANDOM.dataset.ejex;
    const EJEY = LUGAR_RANDOM.dataset.ejey;
    if (partida[EJEY][EJEX] !== TEXTO) return;
    LUGAR_RANDOM.classList.add("fuego");
    LUGAR_RANDOM.dataset.visto = "visto";
    partida[EJEY][EJEX] = FUEGO;
    sumar_fuego();
}

function spawnear_fuego() {
    if (!el_fuego_crece) return;
    setTimeout(() => {
        if (!el_fuego_crece) return;
        spawnear_fuego_directo();
        spawnear_fuego();
    }, velocidad_spawn_fuego);
}




//? Función que inserta la pistola de agua 
function insertar_pistola() {
    const array_random = Math.floor(Math.random() * (TAMAÑO));
    const posicion_random = Math.floor(Math.random() * (TAMAÑO));
    if (partida[array_random][posicion_random] == TEXTO) {
        partida[array_random][posicion_random] = PISTOLA;
    } else {
        insertar_pistola();
    }
}


// * Funcion que mueve la imagen del jugador para que apunte en la direccion del movimiento
function verdireccion() {
    var g;
    protagonista = document.getElementById("protagonista");
    if (!protagonista) return;
    switch (direccion) {
        case 'norte':
            g = grados_rotacion.norte;
            break;
        case 'sur':
            g = grados_rotacion.sur;
            break;
        case 'este':
            g = grados_rotacion.este;
            break;
        case 'oeste':
            g = grados_rotacion.oeste;
            break;
    }
    protagonista.style.transform = `rotate(${g}deg)`;
}

// TODO:Funcion encargada de comprobar y devolver que hay delante del proximo movimiento
function verdelante(ejex, ejey) {
    var avanzar = true;
    const OBJETO = partida[ejey][ejex];
    const ELEMENTO = conseguir_elemento(ejex, ejey);
    switch (OBJETO) {
        case FUEGO:
            avanzar = false;
            comprobar_escudos(true);
            comprobar_vida();
            break;
        case PISTOLA:
            avanzar = false;
            ELEMENTO.removeAttribute("id");
            ELEMENTO.textContent = TEXTO;
            partida[ejey][ejex] = TEXTO;
            inventario.push({ "nombre": 'pistola', "ruta": objetos.pistola, "cantidad": "∞", "maximo": MAX_OBJETOS });
            cargar();
            cargar_inventario();
            mostrar_mensaje_objeto("pistola", "arma", "recogido");
            mensajes_inicio();
            break;
        case PLASM_CANON:
            avanzar = false;
            ELEMENTO.removeAttribute("id");
            ELEMENTO.textContent = TEXTO;
            partida[ejey][ejex] = TEXTO;
            const EL_PLASM_CANON = inventario.find(o => o.nombre == "plasm_canon");
            const CANTIDAD_MAX_P = DROPS.find(o => o.nombre == "plasm_canon").maximo;
            if (EL_PLASM_CANON) {
                EL_PLASM_CANON.cantidad = CANTIDAD_MAX_P;
            } else {
                inventario.push({ "nombre": 'plasm_canon', "ruta": objetos.plasm_canon, "cantidad": 20, "maximo": CANTIDAD_MAX_P });
            }
            cargar();
            cargar_inventario();
            mostrar_mensaje_objeto("plasm_canon", "arma", "recogido", 20);
            break;
        case VENDAS:
            avanzar = false;
            ELEMENTO.removeAttribute("id");
            ELEMENTO.textContent = TEXTO;
            partida[ejey][ejex] = TEXTO;
            const vendas = inventario.find(o => o.nombre === "vendas");
            const CANTIDAD_MAX_V = DROPS.find(o => o.nombre == "vendas").maximo;
            if (vendas) {
                vendas.cantidad += 1;
            } else {
                inventario.push({ "nombre": 'vendas', "ruta": objetos.vendas, "cantidad": 1, "maximo": CANTIDAD_MAX_V });
            }
            cargar();
            cargar_inventario();
            mostrar_mensaje_objeto("vendas", "otros", "recogido");
            break;
        case GRANADA:
            avanzar = false;
            ELEMENTO.removeAttribute("id");
            ELEMENTO.textContent = TEXTO;
            partida[ejey][ejex] = TEXTO;
            const EL_GRANADA = inventario.find(o => o.nombre === "granada");
            const CANTIDAD_MAX_G = DROPS.find(o => o.nombre == "granada").maximo;
            var cantidad_a_sumar = 5;
            if (EL_GRANADA) {
                if (EL_GRANADA.cantidad < 25) {
                    EL_GRANADA.cantidad += 5;
                } else {
                    const RESTO = 30 - EL_GRANADA.cantidad;
                    EL_GRANADA.cantidad += RESTO;
                    cantidad_a_sumar = RESTO;
                }
            } else {
                inventario.push({ "nombre": 'granada', "ruta": objetos.granada, "cantidad": 5, "maximo": CANTIDAD_MAX_G });
            }
            cargar();
            cargar_inventario();
            mostrar_mensaje_objeto("granada", "arma", "recogido", cantidad_a_sumar);
            break;
        case IMAN:
            avanzar = false;
            ELEMENTO.removeAttribute("id");
            ELEMENTO.textContent = TEXTO;
            partida[ejey][ejex] = TEXTO;
            const EL_IMAN = inventario.find(o => o.nombre === "iman");
            const CANTIDAD_MAX_I = DROPS.find(o => o.nombre == "iman").maximo;
            var cantidad_a_sumar_iman = 3;
            if (EL_IMAN) {
                const RESTO_IMAN = CANTIDAD_MAX_I - EL_IMAN.cantidad;
                EL_IMAN.cantidad = 3;
                cantidad_a_sumar_iman = RESTO_IMAN;
            } else {
                inventario.push({ "nombre": 'iman', "ruta": objetos.iman, "cantidad": 3, "maximo": CANTIDAD_MAX_I });
            }
            cargar();
            cargar_inventario();
            mostrar_mensaje_objeto("iman", "otros", "recogido", cantidad_a_sumar_iman);
            break;
        case ESCUDO:
            avanzar = false;
            escudo += 1;
            ELEMENTO.removeAttribute("id");
            ELEMENTO.classList.remove("barra_escudo0", "barra_escudo1", "barra_escudo2", "barra_escudo3");
            partida[ejey][ejex] = TEXTO;
            comprobar_escudos();
            cargar();
            mostrar_mensaje_objeto("escudo", "otros", "recogido");
            break;
        case LUCKY:
            avanzar = false;
            ELEMENTO.removeAttribute("id");
            ELEMENTO.textContent = TEXTO;
            partida[ejey][ejex] = TEXTO;
            numero_lucky++;
            contador_numero_lucky++;
            NUMERO_LUCKY.textContent = numero_lucky;
            cargar();
            mostrar_mensaje_objeto("lucky", "lucky", "recogido");
            break;
        case BALA:
            avanzar = false;
        case PLASM_BULLET:
            avanzar = false;
        case ENEMIGO:
            avanzar = false;
    }
    if (avanzar) {
        texto_pisado = OBJETO;
    }
    return avanzar;

}

// * BLOQUE ENCARGADO DE LA LÓGICA DE MOVIMIENTO DEL PERSONAJE
function mover() {
    protagonista = document.getElementById("protagonista");
    if (!protagonista) return;
    protagonista.removeAttribute("id");
    protagonista.style.removeProperty("transform");
    partida[player_array].splice(player_position, 1, texto_pisado);
    var nuevo_array;
    var nueva_posicion;

    switch (direccion) {
        case 'norte':
            nuevo_array = player_array - 1;
            nueva_posicion = player_position;
            break;
        case 'sur':
            nuevo_array = player_array + 1;
            nueva_posicion = player_position;
            break;
        case 'este':
            nuevo_array = player_array;
            nueva_posicion = player_position - 1;
            break;
        case 'oeste':
            nuevo_array = player_array;
            nueva_posicion = player_position + 1;
            break;
    }
    if (nueva_posicion == -1 || nueva_posicion == TAMAÑO ||
        nuevo_array == -1 || nuevo_array == TAMAÑO ||
        !(verdelante(nueva_posicion, nuevo_array))) {
        partida[player_array].splice(player_position, 1, PROTA);
    } else {
        partida[nuevo_array].splice(nueva_posicion, 1, PROTA);
        switch (direccion) {
            case "norte":
                player_array--;
                break;
            case 'sur':
                player_array++;
                break;
            case 'este':
                player_position--;
                break;
            case 'oeste':
                player_position++;
                break;
        }
    }
    cargar();
    verdireccion();
}

// * Eventos encargados de disparar al pulsar las flechas
document.addEventListener('keydown', event => {
    const PROTAGONISTA = document.getElementById("protagonista");
    if (!PROTAGONISTA) return;
    if (vida <= 0) return;
    if (equipado == "pistola") {

        switch (event.key) {
            case 'ArrowUp':
                PROTAGONISTA.style.transform = "rotate(180deg)";
                direccion = 'norte';
                crear_bala();
                break;
            case 'ArrowDown':
                PROTAGONISTA.style.transform = "rotate(0deg)";
                direccion = 'sur';
                crear_bala();
                break;
            case 'ArrowLeft':
                PROTAGONISTA.style.transform = "rotate(90deg)";
                direccion = 'este';
                crear_bala();
                break;
            case 'ArrowRight':
                PROTAGONISTA.style.transform = "rotate(-90deg)";
                direccion = 'oeste';
                crear_bala();
                break;
        }
    } else if (equipado == "plasm_canon") {
        var objeto_plasm_canon = inventario.find(o => o.nombre == "plasm_canon");
        switch (event.key) {
            case 'ArrowUp':
                objeto_plasm_canon.cantidad--;
                cargar_inventario();
                PROTAGONISTA.style.transform = "rotate(180deg)";
                direccion = 'norte';
                crear_plasm_bullet();
                break;
            case 'ArrowDown':
                objeto_plasm_canon.cantidad--;
                cargar_inventario();
                PROTAGONISTA.style.transform = "rotate(0deg)";
                direccion = 'sur';
                crear_plasm_bullet();
                break;
            case 'ArrowLeft':
                objeto_plasm_canon.cantidad--;
                cargar_inventario();
                PROTAGONISTA.style.transform = "rotate(90deg)";
                direccion = 'este';
                crear_plasm_bullet();
                break;
            case 'ArrowRight':
                objeto_plasm_canon.cantidad--;
                cargar_inventario();
                PROTAGONISTA.style.transform = "rotate(-90deg)";
                direccion = 'oeste';
                crear_plasm_bullet();
                break;
        }
    } else if (equipado == "granada") {
        var objeto_granada = inventario.find(o => o.nombre === "granada");
        switch (event.key) {
            case 'ArrowUp':
                PROTAGONISTA.style.transform = "rotate(180deg)";
                direccion = 'norte';
                lanzar_granada();
                objeto_granada.cantidad--;
                cargar_inventario();
                break;
            case 'ArrowDown':
                PROTAGONISTA.style.transform = "rotate(0deg)";
                direccion = 'sur';
                lanzar_granada();
                objeto_granada.cantidad--;
                cargar_inventario();
                break;
            case 'ArrowLeft':
                PROTAGONISTA.style.transform = "rotate(90deg)";
                direccion = 'este';
                lanzar_granada();
                objeto_granada.cantidad--;
                cargar_inventario();
                break;
            case 'ArrowRight':
                PROTAGONISTA.style.transform = "rotate(-90deg)";
                direccion = 'oeste';
                lanzar_granada();
                objeto_granada.cantidad--;
                cargar_inventario();
                break;
        }
    }
});

// * Eventos que se encargan de mover al jugador
document.addEventListener('keydown', (event) => {
    const PROTAGONISTA = document.getElementById("protagonista");
    if (!PROTAGONISTA) return;
    if (!(vida > 0)) return;
    if (!jugador_camina) return;
    switch (event.key) {
        case 'w':
        case 'W':
            direccion = 'norte';
            mover();
            break;
        case 's':
        case 'S':
            direccion = 'sur';
            mover();
            break;
        case 'a':
        case 'A':
            direccion = 'este';
            mover();
            break;
        case 'd':
        case 'D':
            direccion = 'oeste';
            mover();
            break;
    }
});


// * Bloque encargado del teclado numerico / inventario del jugador
document.addEventListener('keydown', event => {
    var i;
    protagonista = document.getElementById("protagonista");
    if (!protagonista) return;
    if (vida <= 0) return;
    switch (event.key) {
        case '1':
            if (inventario.length !== 0) {
                i = 0;
            }
            break;

        case '2':
            if (inventario.length > 1) {
                i = 1;
            }
            break;
        case '3':
            if (inventario.length > 2) {
                i = 2;
            }
            break;
        case '4':
            if (inventario.length > 3) {
                i = 3;
            }
            break;
        case '5':
            if (inventario.length > 4) {
                i = 4;
            }
            break;
    }
    if (i === undefined) return;
    if (!equipado) {
        SLOTS_INVENTARIO[i].classList.add("equipado");
        equipado = inventario[i].nombre;
    } else {
        if (SLOTS_INVENTARIO[i].classList.contains("equipado")) {
            SLOTS_INVENTARIO[i].classList.remove("equipado");
            equipado = "";
        } else {
            const SLOT_EQUIPADO = document.querySelector(".equipado")
            SLOT_EQUIPADO.classList.remove("equipado");
            SLOTS_INVENTARIO[i].classList.add("equipado");
            equipado = inventario[i].nombre;
        }
    }

});

// * Evento encargado de usar objetos
document.addEventListener('keydown', (event) => {
    if (vida <= 0) return;
    switch (event.key) {
        case 'q':
        case 'Q':
            if (equipado == "vendas") {
                if (vida < 3 && vida > 0) {
                    for (let objeto of inventario) {
                        if (objeto.nombre == "vendas") {
                            objeto_vendas = objeto;
                        }
                    }
                    objeto_vendas.cantidad--;
                    vida++;
                    comprobar_vida();
                    cargar_inventario()
                    mostrar_mensaje_objeto("vendas", "otros", "gastado");
                }
            } else if (equipado == "iman") {
                usar_iman();
            }
            break;
    }
});



//?Funcion que crea la bala
function crear_bala() {
    const PRINCIPAL = document.getElementById("protagonista");
    const ARRAY_ACTUAL = parseInt(PRINCIPAL.dataset.ejey);
    const POSICION_ACTUAL = parseInt(PRINCIPAL.dataset.ejex);
    var nuevo_array;
    var nueva_posicion;
    switch (direccion) {
        case 'norte':
            nuevo_array = ARRAY_ACTUAL - 1;
            nueva_posicion = POSICION_ACTUAL;
            break;
        case 'sur':
            nuevo_array = ARRAY_ACTUAL + 1;
            nueva_posicion = POSICION_ACTUAL;
            break;
        case 'este':
            nueva_posicion = POSICION_ACTUAL - 1;
            nuevo_array = ARRAY_ACTUAL;
            break;
        case 'oeste':
            nueva_posicion = POSICION_ACTUAL + 1;
            nuevo_array = ARRAY_ACTUAL;
            break;
    }

    const ELEMENTO = conseguir_elemento(nueva_posicion, nuevo_array);
    if (!ELEMENTO) return;
    switch (partida[nuevo_array][nueva_posicion]) {
        case FUEGO:
            ELEMENTO.removeAttribute("data-visto");
            ELEMENTO.classList.remove("fuego");
            partida[nuevo_array].splice(nueva_posicion, 1, TEXTO);
            restar_fuego();
            cargar();
            return;
        case ENEMIGO:
            ELEMENTO.removeAttribute("id");
            ELEMENTO.classList.remove("enemigo");
            ELEMENTO.style.removeProperty("transform");
            partida[nuevo_array].splice(nueva_posicion, 1, FUEGO);
            ELEMENTO.classList.add("fuego");
            ELEMENTO.dataset.visto = "visto";
            if (dropear_objeto(nueva_posicion, nuevo_array)) restar_fuego();
            cargar();
            return;
        case VENDAS:
        case PLASM_CANON:
        case GRANADA:
        case ESCUDO:
        case IMAN:
        case LUCKY:
            return;
    }
    partida[nuevo_array][nueva_posicion] = BALA;
    ELEMENTO.id = "bala" + id_bala;
    cargar();
    mover_bala(id_bala, nueva_posicion, nuevo_array);
    id_bala++;

}

//? Funcion encargada de mover la bala
function mover_bala(id, ejex, ejey) {
    var clase = 1;
    var movimiento = true;
    partida[ejey].splice(ejex, 1, TEXTO);
    var nueva_posicion;
    var nuevo_array;
    var anterior_posicion;
    var anterior_array;
    const DIR = direccion;

    for (let x = 0; x < TAMAÑO; x++) {
        setTimeout(() => {
            const EL_BALA = document.getElementById("bala" + id);
            if (!movimiento) return;
            if (!EL_BALA) {
                movimiento = false;
                return;
            }
            switch (DIR) {
                case 'norte':
                    nuevo_array = ejey - x;
                    nueva_posicion = ejex;
                    anterior_array = ejey - x + 1;
                    anterior_posicion = ejex;
                    break;
                case 'sur':
                    nuevo_array = ejey + x;
                    nueva_posicion = ejex;
                    anterior_array = ejey + x - 1;
                    anterior_posicion = ejex;
                    break;
                case 'este':
                    nuevo_array = ejey;
                    nueva_posicion = ejex - x;
                    anterior_array = ejey;
                    anterior_posicion = ejex - x + 1;
                    break;
                case 'oeste':
                    nuevo_array = ejey;
                    nueva_posicion = ejex + x;
                    anterior_array = ejey;
                    anterior_posicion = ejex + x - 1;
                    break;
            }
            if (!verdelante_bala(nueva_posicion, nuevo_array, anterior_posicion, anterior_array)) {
                movimiento = false;
                return;
            }
            EL_BALA.classList.remove("bala1", "bala2", "bala3", "bala4");
            EL_BALA.removeAttribute("id");
            const ELEMENTO = conseguir_elemento(nueva_posicion, nuevo_array);
            if (ELEMENTO) {
                ELEMENTO.id = "bala" + id;
                if (clase == 5) {
                    clase = 1;
                }
                ELEMENTO.classList.add("bala" + clase);
                partida[nuevo_array].splice(nueva_posicion, 1, BALA);
                if (!(partida[anterior_array][anterior_posicion] == PROTA)) {
                    partida[anterior_array].splice(anterior_posicion, 1, TEXTO);
                }
                clase++;
                cargar();
            }

        }, VELOCIDAD_BALA * x);
    }
}

//? Funcion encargada de ver que hay delante de la bala 
function verdelante_bala(nuevo_ejex, nuevo_ejey, ejex, ejey) {
    if (nuevo_ejex < TAMAÑO && nuevo_ejex >= 0 && nuevo_ejey < TAMAÑO && nuevo_ejey >= 0) {
        const ELEMENTO = conseguir_elemento(ejex, ejey);
        const ELEMENTO_NUEVO = conseguir_elemento(nuevo_ejex, nuevo_ejey);
        ELEMENTO.classList.remove("bala1", "bala2", "bala3", "bala4");
        ELEMENTO.removeAttribute("id");
        switch (partida[nuevo_ejey][nuevo_ejex]) {
            case ENEMIGO:
                ELEMENTO_NUEVO.classList.remove("enemigo");
                ELEMENTO_NUEVO.removeAttribute("id");
                ELEMENTO_NUEVO.style.removeProperty("transform");
                ELEMENTO_NUEVO.dataset.visto = "visto";
                ELEMENTO_NUEVO.classList.add("fuego");
                partida[ejey].splice(ejex, 1, TEXTO);
                partida[nuevo_ejey].splice(nuevo_ejex, 1, FUEGO);
                if (dropear_objeto(nuevo_ejex, nuevo_ejey)) restar_fuego();
                cargar();
                return false;
            case FUEGO:
                ELEMENTO_NUEVO.classList.remove("fuego");
                ELEMENTO_NUEVO.removeAttribute("data-visto");
                partida[ejey].splice(ejex, 1, TEXTO);
                partida[nuevo_ejey].splice(nuevo_ejex, 1, TEXTO);
                restar_fuego();
                cargar();
                return false;
            case VENDAS:
            case PLASM_CANON:
            case GRANADA:
            case ESCUDO:
            case IMAN:
            case LUCKY:
                partida[ejey].splice(ejex, 1, TEXTO);
                cargar();
                return false;
        }
        cargar();
        return true;

    } else {
        (partida[ejey][ejex] == FUEGO) ? partida[ejey].splice(ejex, 1, FUEGO) : partida[ejey].splice(ejex, 1, TEXTO);
        const ULTIMO_ELEMENTO = conseguir_elemento(ejex, ejey);
        ULTIMO_ELEMENTO.removeAttribute("id");
        ULTIMO_ELEMENTO.classList.remove("bala1", "bala2", "bala3", "bala4");
        cargar();
    }
}



//!Función encargada de esparcir el incendio
function esparcir_fuego() {
    if (!el_fuego_crece) return;
    setTimeout(() => {
        if (!el_fuego_crece) return;
        var daño = false;
        const ELEMENTOS = document.getElementsByClassName("fuego");
        for (let elemento of ELEMENTOS) {
            var ejex = parseInt(elemento.dataset.ejex);
            var ejey = parseInt(elemento.dataset.ejey);
            for (let x = -1; x <= 1; x++) {
                for (let y = -1; y <= 1; y++) {
                    if ((x == -1 && y == -1) || (x == 1 && y == 1) || (x == -1 && y == 1) || (x == 1 && y == -1)) {
                        continue;
                    }
                    const ELEMENTO = conseguir_elemento(ejex + x, ejey + y);
                    if (ELEMENTO) {
                        if (!ELEMENTO.dataset.visto) {
                            switch (partida[ejey + y][ejex + x]) {
                                case PROTA:
                                    partida[ejey + y].splice(ejex + x, 1, FUEGO);
                                    ELEMENTO.removeAttribute("id");
                                    ELEMENTO.style.removeProperty("transform");
                                    ELEMENTO.dataset.visto = "visto";
                                    direccion = 'norte';
                                    daño = true;
                                    sumar_fuego();
                                    spawnear_jugador();
                                    continue;
                                case BALA:
                                    ELEMENTO.textContent = TEXTO;
                                    ELEMENTO.removeAttribute("id");
                                    ELEMENTO.classList.remove("bala1", "bala2", "bala3", "bala4");
                                    break;
                                case ENEMIGO:
                                    continue;
                                case VENDAS:
                                case PLASM_CANON:
                                case ESCUDO:
                                case IMAN:
                                case LUCKY:
                                    ELEMENTO.removeAttribute("id");
                                    break;
                                case PLASM_BULLET:
                                    ELEMENTO.classList.remove("plasm_bullet1", "plasm_bullet2");
                                    break;
                                case GRANADA:
                                    ELEMENTO.removeAttribute("id");
                                    ELEMENTO.classList.remove("granada_lanzada1", "granada_lanzada2", "granada_lanzada3", "granada_lanzada4");
                                    break;
                            }
                            ELEMENTO.textContent = FUEGO;
                            ELEMENTO.dataset.visto = "visto";
                            partida[ejey + y][ejex + x] = FUEGO;
                            sumar_fuego();

                        }
                    }

                }
            }
        }
        if (daño) {
            comprobar_escudos(true);
            comprobar_vida();
            daño = false;
        }
        cambiar_fondo();
        cargar();
        esparcir_fuego();
    }, velocidad_fuego);
}

//!Función encargada de apagar el fuego de todo el tablero
function apagar_fuego() {
    const ELEMENTOS_FUEGO = [...document.querySelectorAll(".fuego")];
    for (let x = 0; x < ELEMENTOS_FUEGO.length; x++) {
        setTimeout(() => {
            if (ELEMENTOS_FUEGO.length === 0) return;
            const ELEMENTO_RANDOM = Math.floor(Math.random() * ELEMENTOS_FUEGO.length);
            const ELEMENTO_FUEGO = ELEMENTOS_FUEGO[ELEMENTO_RANDOM];
            ELEMENTOS_FUEGO.splice(ELEMENTO_RANDOM, 1);
            const EJEX = ELEMENTO_FUEGO.dataset.ejex;
            const EJEY = ELEMENTO_FUEGO.dataset.ejey;
            if (partida[EJEY][EJEX] != FUEGO) return;
            ELEMENTO_FUEGO.classList.remove("fuego");
            ELEMENTO_FUEGO.removeAttribute("data-visto");
            partida[EJEY][EJEX] = TEXTO;
            restar_fuego();
            cargar();
        }, 10 * x)
    }
}



// * Funcion encargada de cambiar el fondo segun el estado de las casillas
function cambiar_fondo() {
    const FONDO = document.getElementById("body");
    var background;
    if (casillas_quemadas > MAYORIA) {
        background = "linear-gradient(rgba(248, 8, 8, 0.81),rgba(255, 123, 0, 0.81),rgba(252, 227, 1, 0.87)) , url(img/fondowebp.webp)";
    } else if (casillas_quemadas > TRES_CUARTOS) {
        background = "linear-gradient(rgba(214, 26, 26, 0.73),rgba(214, 112, 17, 0.8),rgba(231, 210, 20, 0.74)) , url(img/fondowebp.webp)";
    } else if (casillas_quemadas > MITAD_TOTAL) {
        background = "linear-gradient(rgba(212, 43, 43, 0.57),rgba(214, 112, 17, 0.62),rgba(231, 210, 20, 0.6)) , url(img/fondowebp.webp)";
    } else if (casillas_quemadas > UN_CUARTO) {
        background = "linear-gradient(rgba(255, 83, 83, 0.464),rgba(214, 112, 17, 0.46),rgba(231, 210, 20, 0.46)) , url(img/fondowebp.webp)";
    } else {
        background = "linear-gradient(rgba(255, 255, 255, 0.464), rgba(0, 128, 0, 0.53)), url(img/fondowebp.webp)";
    }
    FONDO.style.background = background;
    FONDO.style.backgroundPosition = "center";
    FONDO.style.backgroundSize = "cover";

}



// ? Funcion encargada de comprobar la vida 
function comprobar_vida() {
    BARRA_DE_VIDA.removeAttribute("class");
    if (vida <= 0) {
        BARRA_DE_VIDA.classList.add("barra0");
        derrotado = true;
        setTimeout(() => {
            alert("Has perdido");
            window.location.href = "index.html";
        }, 1000);
    }
    BARRA_DE_VIDA.classList.add("barra" + vida);
}

// ? Funcion encargada de medir el nivel de los escudos segun pierda vida o gane escudos
function comprobar_escudos(perdida) {
    if (perdida) {
        (escudo > 0) ? escudo-- : vida--;
    }
    BARRA_ESCUDO.removeAttribute("class");
    BARRA_ESCUDO.classList.add("barra_escudo" + escudo);
}



// * Funcion encargada de gestionar la victoria
function victoria() {
    if (casillas_quemadas == 0 && casillas_restantes >= (TAMAÑO * TAMAÑO)) {
        setTimeout(() => {
            alert("Felicidades conseguiste apagar el incendio");
            window.location.href = "index.html";
        }, 1000);
    }
}

function derrota() {
    if (casillas_quemadas == (TAMAÑO * TAMAÑO) && casillas_restantes == 0) {
        setTimeout(() => {
            alert("No pudiste contener el incendio");
            window.location.href = "index.html";
        }, 1000);
    }
}

// * Funcion encargada de gestionar el inventario
function cargar_inventario() {
    const SLOTS = document.getElementsByClassName("slot");
    for (let s of SLOTS) {
        const FOTO = s.querySelector(".foto");
        const CANTIDAD = s.querySelector(".cantidad");
        FOTO.src = "";
        FOTO.classList.remove("foto_objeto");
        CANTIDAD.textContent = "";
        CANTIDAD.classList.remove("full");
    }
    for (let x = 0; x < inventario.length; x++) {
        const OBJETO = inventario[x];
        if (OBJETO.cantidad == 0) {
            const SLOT_EQUIPADO = document.querySelector(".equipado");
            const CANTIDAD = SLOT_EQUIPADO.querySelector(".cantidad");
            CANTIDAD.textContent = "";
            SLOT_EQUIPADO.classList.remove("equipado");
            equipado = "";
            inventario.splice([inventario.indexOf(OBJETO)], 1);
            x--;
            continue;
        }
        const CANTIDAD = SLOTS_INVENTARIO[x].querySelector(".cantidad");
        if (OBJETO.cantidad == OBJETO.maximo) {
            CANTIDAD.classList.add("full");
        }
        if (OBJETO.cantidad == MAX_OBJETOS) {
            CANTIDAD.classList.add("infinito");
        }

        CANTIDAD.textContent = OBJETO.cantidad;
        const RUTA = OBJETO.ruta;
        const ELEMENTO = FOTOS_INVENTARIO[x];
        ELEMENTO.classList.add("foto_objeto");
        ELEMENTO.src = RUTA;
    }
}



// TODO: Función encargada de avanzar el tiempo de juego 
function avanzar_tiempo() {
    var tiempo_maximo_fase = false;
    if (!tiempo_en_curso) return;
    tiempo_de_juego++;
    TIEMPO.textContent = tiempo_de_juego;
    contador_tiempo_fase--;
    TIEMPO_FASE.textContent = contador_tiempo_fase + " seg";
    if (tiempo_de_juego >= FASES["fase" + FASES.fase_actual]) {
        if (!tiempo_maximo_fase) {
            TIEMPO.classList.add("tiempo_cumplido");
            tiempo_maximo_fase = true;
        }
        aparecen_enemigos = false;
        el_fuego_crece = false;
        tiempo_de_juego--;
        contador_tiempo_fase++;
        if (!document.querySelector("[id^=enemigo]:not([id^=enemigos])")) {
            apagar_fuego();
            if (document.getElementsByClassName("fuego").length === 0) {
                aumento_fase();
                tiempo_maximo_fase = false;
            }
        }
    }
}

//!Funcion que spawnea un enemigo 
function spawnear_enemigo() {
    if (vida <= 0 || !aparecen_enemigos) return;
    setTimeout(() => {
        if (vida <= 0 || !aparecen_enemigos) return;
        spawnear_enemigo_directo();
        spawnear_enemigo();
    }, ratio_spawneo);
}

//!Función que hace spawnear un enemigo en un momento instantaneo sin cowldown
function spawnear_enemigo_directo() {
    if (vida <= 0 || !aparecen_enemigos) return;
    const LUGARES_DISPONIBLES = document.querySelectorAll(
        ".casilla:not(.fuego, .plasm_bullet):not([id]):not([class^='granada_lanzada'])"
    );
    if (LUGARES_DISPONIBLES.length === 0) return spawnear_enemigo();
    sumar_fuego();
    const NUM_RANDOM = Math.floor(Math.random() * (LUGARES_DISPONIBLES.length));
    const LUGAR_RANDOM = LUGARES_DISPONIBLES[NUM_RANDOM];
    const EJE_Y = parseInt(LUGAR_RANDOM.dataset.ejey);
    const EJE_X = parseInt(LUGAR_RANDOM.dataset.ejex);
    partida[EJE_Y].splice(EJE_X, 1, ENEMIGO);
    LUGAR_RANDOM.id = "enemigo" + id_enemigo;
    mover_enemigo("enemigo" + id_enemigo);
    id_enemigo++;
    cargar();
}

//!Función encargada de ver delante del enemigo
function verdelante_enemigo(ejex, ejey) {
    if (derrotado) return false;
    switch (partida[ejey][ejex]) {
        case ENEMIGO:
            return false;
        case TEXTO:
            sumar_fuego();
            return true;
        case PLASM_BULLET:
            sumar_fuego();
            return false;
        case PROTA:
            comprobar_escudos(true);
            comprobar_vida();
            return false;
        case BALA:
            return false;
        case VENDAS:
        case PLASM_CANON:
        case GRANADA:
        case PISTOLA:
        case IMAN:
            sumar_fuego();
            return true;
        default:
            return true;
    }
}

//!Función encargada de mover al enemigo
function mover_enemigo(id) {
    cambiar_fondo();
    setTimeout(() => {
        var movimiento_x;
        var movimiento_y;
        var desplazamiento_random;
        const EL_ENEMIGO = document.getElementById(id);
        const JUGADOR = document.getElementById("protagonista");
        if (!EL_ENEMIGO || !JUGADOR) return;
        const EJE_X_ENEMIGO = parseInt(EL_ENEMIGO.dataset.ejex);
        const EJE_Y_ENEMIGO = parseInt(EL_ENEMIGO.dataset.ejey);

        const EJE_X_JUGADOR = parseInt(JUGADOR.dataset.ejex);
        const EJE_Y_JUGADOR = parseInt(JUGADOR.dataset.ejey);

        if (EJE_X_ENEMIGO > EJE_X_JUGADOR) {
            movimiento_x = 'este';
        } else if (EJE_X_ENEMIGO < EJE_X_JUGADOR) {
            movimiento_x = 'oeste';
        }
        if (EJE_Y_ENEMIGO > EJE_Y_JUGADOR) {
            movimiento_y = 'norte';
        } else if (EJE_Y_ENEMIGO < EJE_Y_JUGADOR) {
            movimiento_y = 'sur';
        }

        if (movimiento_x && movimiento_y) {
            desplazamiento_random = Math.floor(Math.random() * 2);
        } else if (movimiento_x) {
            desplazamiento_random = 0;
        } else {
            desplazamiento_random = 1;
        }
        const ELEMENTO = conseguir_elemento(EJE_X_ENEMIGO, EJE_Y_ENEMIGO);
        if (!ELEMENTO) return;
        var nuevo_eje_x_enemigo;
        var nuevo_eje_y_enemigo;
        var rotacion;
        switch (desplazamiento_random) {
            case 0:
                switch (movimiento_x) {
                    case 'este':
                        nuevo_eje_x_enemigo = EJE_X_ENEMIGO - 1;
                        nuevo_eje_y_enemigo = EJE_Y_ENEMIGO;
                        rotacion = '90deg';
                        break;
                    case 'oeste':
                        nuevo_eje_x_enemigo = EJE_X_ENEMIGO + 1;
                        nuevo_eje_y_enemigo = EJE_Y_ENEMIGO;
                        rotacion = "-90deg";
                        break;
                }
                break;
            case 1:
                switch (movimiento_y) {
                    case 'sur':
                        nuevo_eje_x_enemigo = EJE_X_ENEMIGO;
                        nuevo_eje_y_enemigo = EJE_Y_ENEMIGO + 1;
                        rotacion = '0deg';
                        break;

                    case 'norte':
                        nuevo_eje_x_enemigo = EJE_X_ENEMIGO;
                        nuevo_eje_y_enemigo = EJE_Y_ENEMIGO - 1;
                        rotacion = "180deg";
                        break;
                }
                break;
        }
        if (!verdelante_enemigo(nuevo_eje_x_enemigo, nuevo_eje_y_enemigo)) {
            mover_enemigo(id);
            return;
        }
        ELEMENTO.classList.remove("enemigo");
        ELEMENTO.removeAttribute("id");
        ELEMENTO.style.removeProperty("transform");
        ELEMENTO.dataset.visto = "visto";
        partida[EJE_Y_ENEMIGO].splice(EJE_X_ENEMIGO, 1, FUEGO);
        const NUEVO_ELEMENTO_E = conseguir_elemento(nuevo_eje_x_enemigo, nuevo_eje_y_enemigo);
        partida[nuevo_eje_y_enemigo].splice(nuevo_eje_x_enemigo, 1, ENEMIGO);
        NUEVO_ELEMENTO_E.id = id;
        NUEVO_ELEMENTO_E.classList.add("enemigo");
        NUEVO_ELEMENTO_E.style.transform = `rotate(${rotacion})`;
        cargar();
        mover_enemigo(id);
    }, velocidad_enemigo);

}

//TODO: Funcion encargada de gestionar los dropeos de los enemigos
function dropear_objeto(ejex, ejey) {
    suerte += incremento_suerte;
    SUERTE.textContent = `+${suerte.toFixed(2)}%`;
    enemigos_derrotados++;
    ENEMIGOS.textContent = enemigos_derrotados + " Kills";
    const NUMERO_RANDOM = Math.floor(Math.random() * 101);
    const NUMEROS_PROPIOS = { "plasm_canon": 1, "granada": 2, "vendas": 3, "escudo": 4, "iman": 5 , "lucky": 6};
    var numeros_posibles = [];
    var numero_elegido;
    var objeto_vendas = inventario.find(o => o.nombre == "vendas");
    var objeto_granada = inventario.find(o => o.nombre == "granada");
    const ELEMENTO = conseguir_elemento(ejex, ejey);
    if (!ELEMENTO) return;
    let nombre;
    let simbolo;

    for (let drop of DROPS) {
        const NOMBRE = drop.nombre;
        const PROB = drop.prob;
        const MAXIMO = drop.maximo;
        const SUERTE = (sumar_suerte_drop(drop)) ? drop.suerte + incremento_suerte : drop.suerte;
        if ((parseInt(PROB) + SUERTE)) {
            const OBJETO = inventario.find(o => o.nombre == NOMBRE);
            if (NOMBRE == "escudo" && escudo == 3) {
                continue;
            } else if (OBJETO && OBJETO.cantidad === MAXIMO) {
                continue;
            } else if (drop.fase > FASES.fase_actual) {
                continue;
            } else if ((NOMBRE == "plasm_canon" && document.getElementById("id_plasm_canon")) || (NOMBRE == "iman" && document.getElementById("id_iman"))) {
                continue;
            } else if (NOMBRE == "lucky" && (numero_lucky + document.querySelectorAll("#id_lucky").length) >= drop.maximo) {
                continue;
            } else if ((parseInt(PROB) + SUERTE) > NUMERO_RANDOM) {
                numeros_posibles.push(NUMEROS_PROPIOS[NOMBRE]);
            }
        }
    }
    const NUMERO_RANDOM_ELEGIDO = Math.floor(Math.random() * numeros_posibles.length);
    numero_elegido = numeros_posibles[NUMERO_RANDOM_ELEGIDO];

    switch (numero_elegido) {
        case NUMEROS_PROPIOS.plasm_canon:
            nombre = "plasm_canon";
            simbolo = PLASM_CANON;
            break;
        case NUMEROS_PROPIOS.granada:
            const NUM_GRANADAS = (document.querySelectorAll("#id_granada").length) * 5;
            const CANTIDAD = objeto_granada?.cantidad ?? 0;
            if (CANTIDAD + NUM_GRANADAS < DROPS.find(o => o.nombre == "granada").maximo) {
                nombre = "granada";
                simbolo = GRANADA;
            }
            break;
        case NUMEROS_PROPIOS.vendas:
            const NUM_VENDAS = document.querySelectorAll("#id_vendas").length;
            const CANTIDAD_VENDAS = objeto_vendas?.cantidad ?? 0;
            if (CANTIDAD_VENDAS + NUM_VENDAS < DROPS.find(o => o.nombre == "vendas").maximo) {
                nombre = "vendas";
                simbolo = VENDAS;
            }
            break;
        case NUMEROS_PROPIOS.escudo:
            if (escudo < 3) {
                const NUM_ESCUDOS = document.querySelectorAll("#id_escudo").length;
                if (escudo + NUM_ESCUDOS < DROPS.find(o => o.nombre == "escudo").maximo) {
                    nombre = "escudo";
                    simbolo = ESCUDO;
                }
            }
            break;
        case NUMEROS_PROPIOS.iman:
            nombre = "iman";
            simbolo = IMAN;
            break;
        case NUMEROS_PROPIOS.lucky:
            nombre = "lucky";
            simbolo = LUCKY;
            break;
    }

    actualizar_ventana_probabilidades();
    if (nombre) {
        partida[ejey][ejex] = simbolo;
        ELEMENTO.id = "id_" + nombre;
        ELEMENTO.classList.remove("fuego");
        ELEMENTO.removeAttribute("data-visto");
        return true;
    }
    return false;
}

// ! Función encargada de sumar la suerte a un drop
function sumar_suerte_drop(drop) {
    if (drop.fase <= FASES.fase_actual) {
        if ((drop.suerte + incremento_suerte) >= drop.maximo_suerte) {
            drop.suerte = drop.maximo_suerte;
            return false;
        }
        drop.suerte += incremento_suerte;
        return true;
    }
    return false;
}



// * Funciones encargadas de gestionar las cuentas de las casillas quemadas y restantes
function sumar_fuego() {
    casillas_quemadas++;
    casillas_restantes--;
    CASILLAS_QUEMADAS.textContent = casillas_quemadas;
    CASILLAS_RESTANTES.textContent = casillas_restantes;
    derrota();
}

function restar_fuego() {
    casillas_quemadas--;
    casillas_restantes++;
    CASILLAS_QUEMADAS.textContent = casillas_quemadas;
    CASILLAS_RESTANTES.textContent = casillas_restantes;
    cambiar_fondo();
}


// * Funcion que obtiene un elemento del DOM o null si no existe
function conseguir_elemento(ejex, ejey) {
    return document.querySelector(`[data-ejex="${ejex}"][data-ejey="${ejey}"]`);
}



// ? Funcion que crea las balas de plasma que recorren todo en linea recta
function crear_plasm_bullet() {
    const EL_PROTA = document.getElementById("protagonista");
    if (!EL_PROTA) return;
    const EJE_X_PROTA = player_position;
    const EJE_Y_PROTA = player_array;
    var nuevo_array;
    var nueva_posicion;
    var movimiento = true;
    id_plasm_bullet++;
    const ID = id_plasm_bullet;
    for (let x = 1; x < TAMAÑO; x++) {
        switch (direccion) {
            case 'norte':
                nueva_posicion = EJE_X_PROTA;
                nuevo_array = EJE_Y_PROTA - x;
                break;
            case 'sur':
                nueva_posicion = EJE_X_PROTA;
                nuevo_array = EJE_Y_PROTA + x;
                break;
            case 'este':
                nueva_posicion = EJE_X_PROTA - x;
                nuevo_array = EJE_Y_PROTA;
                break;
            case 'oeste':
                nueva_posicion = EJE_X_PROTA + x;
                nuevo_array = EJE_Y_PROTA;
                break;
        }

        const ELEMENTO = conseguir_elemento(nueva_posicion, nuevo_array);
        if (!ELEMENTO) break;
        if (partida[nuevo_array][nueva_posicion] == PROTA) continue;
        if (!movimiento) break;
        if (!verdelante_plasm_bullet(nueva_posicion, nuevo_array)) {
            movimiento = false;
            break;
        }
        if (partida[nuevo_array][nueva_posicion] == TEXTO) {
            partida[nuevo_array][nueva_posicion] = PLASM_BULLET;
            ELEMENTO.id = "plasm_bullet" + ID;
            (nueva_posicion == EJE_X_PROTA) ? ELEMENTO.classList.add("plasm_bullet1") : ELEMENTO.classList.add("plasm_bullet2");
        }
    }
    cargar();
    setTimeout(() => {
        const BALAS = document.querySelectorAll(`[id="${"plasm_bullet" + ID}"]`);
        BALAS.forEach(element => {
            element.classList.remove("plasm_bullet1", "plasm_bullet2");
            element.removeAttribute("id");
            const ejex = parseInt(element.dataset.ejex);
            const ejey = parseInt(element.dataset.ejey);
            if (partida[ejey][ejex] == PLASM_BULLET) partida[ejey][ejex] = TEXTO;
        });
    }, velocidad_plasm_bullet)
}

// ? Función que mira delante de las plasm_bullet
function verdelante_plasm_bullet(ejex, ejey) {
    const ELEMENTO = conseguir_elemento(ejex, ejey);
    if (!ELEMENTO) return false;
    switch (partida[ejey][ejex]) {
        case FUEGO:
            ELEMENTO.classList.remove("fuego");
            ELEMENTO.removeAttribute("data-visto");
            partida[ejey].splice(ejex, 1, TEXTO);
            restar_fuego();
            cargar();
            return true;
        case ENEMIGO:
            ELEMENTO.classList.remove("enemigo", "fuego");
            ELEMENTO.removeAttribute("data-visto");
            ELEMENTO.removeAttribute("id");
            ELEMENTO.style.removeProperty("transform");
            partida[ejey][ejex] = TEXTO;
            restar_fuego();
            dropear_objeto(ejex, ejey);
            cargar();
            return true;
    }
    return true;
}

// ? Funcion que lanza la granada
function lanzar_granada() {
    const PROTAGONISTA = document.getElementById("protagonista");
    var movimiento = true;
    let nuevo_array, nueva_posicion, anterior_array, anterior_posicion;
    const DIR = direccion;
    var clase = 0;

    if (!PROTAGONISTA) return;
    const EJEX = parseInt(PROTAGONISTA.dataset.ejex);
    const EJEY = parseInt(PROTAGONISTA.dataset.ejey);
    for (let x = 1; x <= TAMAÑO; x++) {
        setTimeout(() => {
            switch (DIR) {
                case 'norte':
                    nueva_posicion = EJEX;
                    nuevo_array = EJEY - x;
                    anterior_posicion = EJEX;
                    anterior_array = EJEY - x + 1;
                    break;
                case 'sur':
                    nueva_posicion = EJEX;
                    nuevo_array = EJEY + x;
                    anterior_posicion = EJEX;
                    anterior_array = EJEY + x - 1;
                    break;
                case 'este':
                    nueva_posicion = EJEX - x;
                    nuevo_array = EJEY;
                    anterior_posicion = EJEX - x + 1;
                    anterior_array = EJEY;
                    break;
                case 'oeste':
                    nueva_posicion = EJEX + x;
                    nuevo_array = EJEY;
                    anterior_posicion = EJEX + x - 1;
                    anterior_array = EJEY;
                    break;
            }
            const ELEMENTO = conseguir_elemento(anterior_posicion, anterior_array)
            const NUEVO_ELEMENTO = conseguir_elemento(nueva_posicion, nuevo_array);
            if (!ELEMENTO || !movimiento) return;
            if (!NUEVO_ELEMENTO) {
                movimiento = false;
                ELEMENTO.classList.remove("granada_lanzada1", "granada_lanzada2", "granada_lanzada3", "granada_lanzada4");
                if (partida[anterior_array][anterior_posicion] == GRANADA) {
                    partida[anterior_array][anterior_posicion] = TEXTO;
                }
                cargar();
                return;
            }
            if (!verdelante_granada(nueva_posicion, nuevo_array)) {
                ELEMENTO.classList.remove("granada_lanzada1", "granada_lanzada2", "granada_lanzada3", "granada_lanzada4");
                if (partida[anterior_array][anterior_posicion] == GRANADA) {
                    partida[anterior_array][anterior_posicion] = TEXTO;
                }
                movimiento = false;
                cargar();
                return;
            }
            ELEMENTO.classList.remove("granada_lanzada1", "granada_lanzada2", "granada_lanzada3", "granada_lanzada4");
            if (partida[anterior_array][anterior_posicion] == GRANADA) {
                partida[anterior_array][anterior_posicion] = TEXTO;
            }
            if (partida[nuevo_array][nueva_posicion] == TEXTO) {
                clase++;
                if (clase > 4) clase = 1;
                NUEVO_ELEMENTO.classList.add("granada_lanzada" + clase);
                partida[nuevo_array][nueva_posicion] = GRANADA;
            }
            cargar();
        }, velocidad_granada * x);
    }

}

// ? Funcion que ve delante de la granada
function verdelante_granada(ejex, ejey) {
    const ELEMENTO = conseguir_elemento(ejex, ejey);
    if (!ELEMENTO) return;
    switch (partida[ejey][ejex]) {
        case TEXTO:
            return true;
        case FUEGO:
        case ENEMIGO:
            activar_granada(ejex, ejey);
            return false;
        case PROTA:
            return false;
        default:
            activar_granada(ejex, ejey);
            return false;
    }
}

// ? Funcion que activa la granada
function activar_granada(ejex, ejey) {
    const RADIO = 2;
    const NUMERO = numero_granada;
    numero_granada++;
    for (let x = -RADIO; x <= RADIO; x++) {
        for (let y = -RADIO; y <= RADIO; y++) {
            const nx = ejex + x;
            const ny = ejey + y;
            const ELEMENTO = conseguir_elemento(nx, ny);
            if (!ELEMENTO) continue;
            switch (partida[ny][nx]) {
                case ENEMIGO:
                    ELEMENTO.removeAttribute("data-visto");
                    ELEMENTO.classList.remove("fuego", "enemigo");
                    ELEMENTO.style.removeProperty("transform");
                    ELEMENTO.removeAttribute("id");
                    partida[ny][nx] = TEXTO;
                    restar_fuego();
                    dropear_objeto(nx, ny);
                    break;
                case FUEGO:
                    ELEMENTO.removeAttribute("data-visto");
                    ELEMENTO.classList.remove("fuego");
                    partida[ny][nx] = TEXTO;
                    restar_fuego();
                    break;
            }
            ELEMENTO.classList.add("numero_granada" + NUMERO);
            if ((x) == 0 && (y) == 0) {
                ELEMENTO.classList.add("impacto");
            } else if ((x == 1 || x == 0 || x == -1) && (y == -1 || y == 1 || y == 0)) {
                ELEMENTO.classList.add("radio1");
            } else {
                ELEMENTO.classList.add("radio2");
            }

        }
        cargar();
    }
    setTimeout(() => {
        const ELEMENTOS = document.querySelectorAll(".numero_granada" + NUMERO);
        for (let element of ELEMENTOS) {
            element.classList.remove("impacto", "radio1", "radio2", "numero_granada" + NUMERO);
        }
    }, 300);
}



// * Evento encargado de llamar a abrir_ventana de probabilidades
document.addEventListener('click', event => {
    if (event.target == INFO_PROBABILIDAD) {
        abrir_ventana_probabilidades();
    }
});

document.addEventListener('keydown', event => {
    switch (event.key) {
        case "z":
        case "Z":
            abrir_ventana_probabilidades();
    }
});

// * Funcion encargada de mostrar las probabilidades de los objetos al pulsar el logo de info
function abrir_ventana_probabilidades() {
    const VENTANA = document.getElementById("probabilidad_objetos");
    if (!ventana_pulsada) {
        const DROPS_ORDENADOS = DROPS.sort((a, b) => a.fase - b.fase);
        for (let drop of DROPS_ORDENADOS) {
            const CONTENEDOR_CENTRAL = document.createElement("div");
            CONTENEDOR_CENTRAL.classList.add("contenedor_central_probabilidad");
            const CONTENEDOR = document.createElement("div");
            const TITULO = document.createElement("p");
            const IMAGEN = document.createElement("img");
            const PROBABILIDAD = document.createElement("p");
            CONTENEDOR.classList.add("caja_probabilidad_arma");
            if (drop.fase <= FASES.fase_actual) {
                PROBABILIDAD.textContent = (drop.prob + parseFloat(drop.suerte)).toFixed(2) + "%";
                TITULO.textContent = drop.nombre;
                IMAGEN.src = objetos[drop.nombre];
            } else {
                PROBABILIDAD.textContent = "Desbloqueado en fase " + drop.fase;
                TITULO.textContent = "Desconocido";
                IMAGEN.src = "img/desconocido.jpeg";
            }
            CONTENEDOR_CENTRAL.appendChild(IMAGEN);
            CONTENEDOR_CENTRAL.appendChild(PROBABILIDAD);
            CONTENEDOR.appendChild(TITULO);
            CONTENEDOR.appendChild(CONTENEDOR_CENTRAL);
            VENTANA.appendChild(CONTENEDOR);
        }
        ventana_pulsada = true;
    } else {
        VENTANA.innerHTML = "";
        ventana_pulsada = false;
    }
}

// * Funcion encargada de actualizar la ventana de probabilidades si esta abierta
function actualizar_ventana_probabilidades() {
    const VENTANA = document.getElementById("probabilidad_objetos");
    if (ventana_pulsada) {
        VENTANA.innerHTML = "";
        ventana_pulsada = false;
        abrir_ventana_probabilidades();
    }
}

// * Funcion encargada de mostrar mensajes por pantalla segun un tiempo y tipo de mensaje
function mostrar_mensaje(mensaje, tiempo, tipo = "") {
    const MENSAJE = document.createElement("p");
    MENSAJE.textContent = mensaje;
    switch (tipo) {
        case "importante":
            MENSAJE.classList.add("mensaje_importante");
            break;
        case "titulo":
            MENSAJE.classList.add("titulo");
            break;
        case "especial":
            MENSAJE.classList.add("especial");
            break;
        case "sobrevive":
            MENSAJE.classList.add("sobrevive");
            break;
        case "lucky":
            MENSAJE.classList.add("lucky");
            break;
        default:
            MENSAJE.classList.add("normal");
    }
    MENSAJES.appendChild(MENSAJE);
    setTimeout(() => {
        MENSAJE.remove();
    }, tiempo);
}

// * Funcioón encargada de mostrar un mensaje de notificacion cuando el jugador recoge un objeto
function mostrar_mensaje_objeto(nombre, tipo, estado, cantidad = 1) {
    const CONTENEDOR_MENSAJES = document.createElement("div");
    CONTENEDOR_MENSAJES.classList.add("contenedor_mensajes");
    const IMAGEN = document.createElement("img");
    IMAGEN.src = objetos[nombre];
    IMAGEN.classList.add("imagen_mensaje");
    CONTENEDOR_MENSAJES.appendChild(IMAGEN);
    const MENSAJE = document.createElement("p");
    (estado == "recogido") ? MENSAJE.textContent = nombre + " x" + cantidad : MENSAJE.textContent = nombre + " - " + cantidad;
    MENSAJE.classList.add("mensaje_objeto");
    switch (tipo) {
        case "otros":
            MENSAJE.classList.add("otros");
            break;
        case "arma":
            MENSAJE.classList.add("arma");
            break;
        case "lucky":
            MENSAJE.classList.add("lucky");
            break;
    }
    CONTENEDOR_MENSAJES.appendChild(MENSAJE);
    BODY.appendChild(CONTENEDOR_MENSAJES);
    setTimeout(() => {
        CONTENEDOR_MENSAJES.remove();
    }, 2000);
}

// ! Función encargada de aumentar la dificultad al finalizar una fase y crear una nueva fase posterior
function aumento_fase() {
    tiempo_en_curso = false;

    const TIEMPO_ANTERIOR_FASE = FASES["fase" + FASES.fase_actual];

    var array_mejoras_enemigos = [];
    var array_mensajes = [];
    var tiempo_entre_mensajes = 200;
    var tiempo_mensaje_actual = tiempo_entre_mensajes;
    var nuevo_aumento_rasgo = calcular_aumento_rasgo();

    calcular_nuevo_tiempo_fase();

    FASES.fase_actual++;
    const FASE = FASES.fase_actual;

    for (let x = 0; x < 4; x++) {
        const NUMERO = Math.floor(Math.random() * 4);
        if (!array_mejoras_enemigos.includes(NUMERO)) {
            array_mejoras_enemigos.push(NUMERO);
        }
    }
    if (array_mejoras_enemigos.includes(0)) {
        array_mensajes.push("spawn de enemigos + " + nuevo_aumento_rasgo + "%");
        ratio_spawneo *= 1 - (nuevo_aumento_rasgo / 100);
        nuevo_aumento_rasgo = calcular_aumento_rasgo();
    }
    if (array_mejoras_enemigos.includes(1)) {
        array_mensajes.push("velocidad de enemigos + " + nuevo_aumento_rasgo + "%");
        velocidad_enemigo *= 1 - (nuevo_aumento_rasgo / 100);
        nuevo_aumento_rasgo = calcular_aumento_rasgo();
    }
    if (array_mejoras_enemigos.includes(2)) {
        array_mensajes.push("Velocidad de expansión del fuego + " + nuevo_aumento_rasgo + "%");
        velocidad_fuego *= 1 - (nuevo_aumento_rasgo / 100);
        nuevo_aumento_rasgo = calcular_aumento_rasgo();
    }
    if (array_mejoras_enemigos.includes(3)) {
        array_mensajes.push("Velocidad de spawn de fuego en bordes + " + nuevo_aumento_rasgo + "%");
        velocidad_spawn_fuego *= 1 - (nuevo_aumento_rasgo / 100);
        nuevo_aumento_rasgo = calcular_aumento_rasgo();
    }

    for (let x = 0; x <= array_mensajes.length; x++) {
        tiempo_mensaje_actual += tiempo_entre_mensajes;
        setTimeout(() => {
            mostrar_mensaje(array_mensajes[x], 4000);
        }, tiempo_mensaje_actual);
    }

    for (let drop of DROPS) {
        if (drop.fase === FASES.fase_actual) {
            tiempo_mensaje_actual += tiempo_entre_mensajes;
            setTimeout(() => {
                mostrar_mensaje("Nuevo item desbloqueado: " + (drop.nombre).toUpperCase(), 4000, "especial")
            }, tiempo_mensaje_actual);
        }
    }

    var valor = 0;
    for (let x = 0; x < contador_numero_lucky; x ++) {
        tiempo_mensaje_actual += tiempo_entre_mensajes;
        valor = (contador_numero_lucky * 0.1).toFixed(2);
        incremento_suerte += (numero_lucky * 0.1);
    }
    if (valor > 0) {
        setTimeout(() => {
            mostrar_mensaje("Lucky! +"+ valor + " puntos de suerte por enemigo derrotado", 4000, "lucky")
        }, tiempo_mensaje_actual);
    }
    contador_numero_lucky = 0;
    NUMERO_LUCKY.textContent = numero_lucky;

    tiempo_mensaje_actual += 5000;
    mostrar_mensaje("Fase " + (FASES.fase_actual - 1) + " completada", tiempo_mensaje_actual, "importante");
    setTimeout(() => {
        TIEMPO_FASE.textContent = duracion_fase + " seg";
        mostrar_mensaje("Sobrevive durante " + duracion_fase + " segundos", 2000, "sobrevive");
    }, tiempo_mensaje_actual);
    tiempo_mensaje_actual += 2000;
    setTimeout(() => {
        mostrar_mensaje("Comenzando fase " + FASES.fase_actual + " en....", 2000, "importante");
    }, tiempo_mensaje_actual);
    tiempo_mensaje_actual += 2000;
    setTimeout(() => {
        mostrar_mensaje("3", 1000, "titulo");
    }, tiempo_mensaje_actual);
    tiempo_mensaje_actual += 1000;
    setTimeout(() => {
        mostrar_mensaje("2", 1000, "titulo");
    }, tiempo_mensaje_actual);
    tiempo_mensaje_actual += 1000;
    setTimeout(() => {
        mostrar_mensaje("1", 1000, "titulo");
    }, tiempo_mensaje_actual);
    tiempo_mensaje_actual += 1000;
    setTimeout(() => {
        aparecen_enemigos = true;
        el_fuego_crece = true;
        tiempo_en_curso = true;
        tiempo_de_juego++;
        TIEMPO.textContent = tiempo_de_juego;
        spawnear_enemigo();
        spawnear_enemigo_directo();
        esparcir_fuego();
        for (let x = 0; x <= 4; x++)spawnear_fuego();
        for (let x = 0; x <= 4; x++)spawnear_fuego_directo();
    }, tiempo_mensaje_actual);
    TIEMPO.classList.remove("tiempo_cumplido");
    FASES["fase" + FASE] = TIEMPO_ANTERIOR_FASE + duracion_fase;
    actualizar_ventana_probabilidades();
    FASE_ACTUAL.textContent = FASES.fase_actual;
}

// * Funcion de calcula el tiempo que durará la próxima fase
function calcular_nuevo_tiempo_fase() {
    const RANDOM = Math.floor(Math.random() * MAX_TIEMPO_FASE);
    if (RANDOM < MIN_TIEMPO_FASE) return calcular_nuevo_tiempo_fase();
    duracion_fase = RANDOM;
    contador_tiempo_fase = RANDOM;
}

//* Función encargada de calcular el proximo aumento de un rasgo, devuelve el número calculado
function calcular_aumento_rasgo() {
    const NUMERO = Math.floor(Math.random() * MAX_PROB_AUMENTO_RASGO + 1);
    if (NUMERO < MIN_PROB_AUMENTO_RASGO) return calcular_aumento_rasgo();
    return NUMERO;
}


//? Funcion encargada de usar el iman y recoger todos los objetos que esten en el suelo del mapa
function usar_iman() {
    const OBJETOS_ENCONTRADOS = document.querySelectorAll("#id_iman, #id_granada, #id_plasm_canon, #id_escudo, #id_vendas, #id_lucky");
    var mensajes = [];
    if (OBJETOS_ENCONTRADOS.length === 0) return;
    inventario.find(o => o.nombre == "iman").cantidad--;
    mostrar_mensaje_objeto("iman", "otros", "gastado");
    for (let objeto of OBJETOS_ENCONTRADOS) {
        const ID = objeto.id;
        const NOMBRE = ID.slice(3);
        for (let drop of DROPS) {
            if (drop.nombre == NOMBRE) {
                const OBJETO_INVENTARIO = inventario.find(o => o.nombre == NOMBRE);
                if (NOMBRE == "escudo") {
                    escudo++;
                    comprobar_escudos();
                    mensajes.push({ "nombre": "escudo", "tipo": "otros", "estado": "recogido", "cantidad": 1 });
                    continue
                } else if (NOMBRE == "lucky") {
                    numero_lucky++;
                    NUMERO_LUCKY.textContent = numero_lucky;
                    mensajes.push({ "nombre": "lucky", "tipo": "otros", "estado": "recogido", "cantidad": 1 });
                    continue;
                }
                if (OBJETO_INVENTARIO) {
                    switch (NOMBRE) {
                        case ("plasm_canon"):
                        case ("iman"):
                            const TIPO = (NOMBRE == "plasm_canon") ? "arma" : "otros";
                            const RESTANTE = drop.maximo - OBJETO_INVENTARIO.cantidad;
                            OBJETO_INVENTARIO.cantidad = drop.maximo;
                            mensajes.push({ "nombre": NOMBRE, "tipo": TIPO, "estado": "recogido", "cantidad": RESTANTE });
                            break;
                        case ("vendas"):
                            OBJETO_INVENTARIO.cantidad++;
                            mensajes.push({ "nombre": "vendas", "tipo": "otros", "estado": "recogido", "cantidad": 1 });
                            break;
                        case ("granada"):
                            const RESTANTE_GRANADA = drop.maximo - OBJETO_INVENTARIO.cantidad;
                            OBJETO_INVENTARIO.cantidad += RESTANTE_GRANADA;
                            mensajes.push({ "nombre": "granada", "tipo": "arma", "estado": "recogido", "cantidad": RESTANTE_GRANADA });
                            break;
                    }
                } else {
                    var cantidad;
                    var tipo;
                    switch (NOMBRE) {
                        case ("plasm_canon"):
                            cantidad = 20;
                            tipo = "arma";
                            break;
                        case ("vendas"):
                            cantidad = 1;
                            tipo = "otros";
                            break;
                        case ("iman"):
                            cantidad = 3;
                            tipo = "otros";
                            break;
                        case ("granada"):
                            cantidad = 5;
                            tipo = "arma";
                            break;
                    }
                    mensajes.push({ "nombre": NOMBRE, "tipo": tipo, "estado": "recogido", "cantidad": cantidad });
                    inventario.push({ "nombre": NOMBRE, "ruta": objetos[NOMBRE], "cantidad": cantidad, "maximo": drop.maximo });
                }
            }
        }
        const EJE_X = objeto.dataset.ejex;
        const EJE_Y = objeto.dataset.ejey;
        objeto.removeAttribute("id");
        objeto.textContent = TEXTO;
        partida[EJE_Y][EJE_X] = TEXTO;
        cargar();
        cargar_inventario();
        for (let x = 1; x <= mensajes.length; x++) {
            setTimeout(() => {
                mostrar_mensaje_objeto(mensajes[x - 1].nombre, mensajes[x - 1].tipo, mensajes[x - 1].estado, mensajes[x - 1].cantidad);
            }, 500 * x);
        }
    }
}