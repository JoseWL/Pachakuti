/**
 * Variantes intermedio y avanzado de los 40 acertijos (el nivel básico es PUZZLE_BANK).
 * Cada entrada: [apoyo visual, enunciado, pista, opciones separadas por "|" (la primera es la correcta)].
 * Clave: mundo → zona.
 */
export const PUZZLE_VARIANTS = {
  intermedio: {
    1: {
      1: ['Quipu: 2 millares · 4 centenas · 0 decenas · 8 unidades', 'El quipu tiene 2 nudos de millar, 4 de centena, ninguno de decena y 8 de unidad. ¿Qué número es?', 'El cero ocupa el lugar de las decenas.', '2408|248|2480|2048'],
      2: ['6 colcas × 135 sacos', 'Hay 6 colcas con 135 sacos de maíz cada una. ¿Cuántos sacos hay en total?', 'Multiplica 135 × 6.', '810 sacos|141 sacos|780 sacos|860 sacos'],
      3: ['96 tablones ÷ 8 por hora', 'Se colocan 8 tablones por hora y hacen falta 96. ¿Cuántas horas tardarán?', 'Divide 96 ÷ 8.', '12 horas|14 horas|88 horas|8 horas'],
      4: ['Cuerdas: 3 608 y 3 068', '¿Cuánto más es el número 3 608 que el número 3 068?', 'Resta 3 608 − 3 068.', '540|600|54|640'],
      5: ['Terraza de 10 partes: ▓▓▓▓░░░░░░', 'Una terraza tiene 10 partes iguales y se sembraron 4. ¿Qué fracción queda sin sembrar?', 'Cuenta las partes vacías sobre el total.', '6/10|4/10|6/4|10/6'],
      6: ['5 pozas × 148 kg', 'Cada poza produce 148 kg de sal. ¿Cuánto producen 5 pozas?', 'Multiplica 148 × 5.', '740 kg|700 kg|153 kg|840 kg'],
      7: ['2 500 bloques − 1 365 usados', 'Había 2 500 bloques y se usaron 1 365. ¿Cuántos quedan?', 'Resta por posiciones.', '1135 bloques|1235 bloques|1145 bloques|3865 bloques'],
      8: ['48 litros → 3/4 a la fuente', 'Pasan 48 litros y 3/4 van a la fuente. ¿Cuántos litros son?', 'Halla 1/4 de 48 y multiplica por 3.', '36 litros|12 litros|16 litros|45 litros'],
      9: ['7 murallas × 26 piedras', 'Hay 7 murallas con 26 piedras cada una. ¿Cuántas piedras son?', 'Multiplica 26 × 7.', '182 piedras|33 piedras|142 piedras|189 piedras'],
      10: ['1 468 + 2 357', 'El santuario tenía 1 468 piedras y llegaron 2 357. ¿Cuántas hay ahora?', 'Suma cuidando las llevadas.', '3825 piedras|3715 piedras|3815 piedras|3725 piedras']
    },
    2: {
      1: ['12 tablones: 2/3 puestos', 'El puente necesita 12 tablones y ya están 2/3. ¿Cuántos faltan?', 'Halla 2/3 de 12 y resta.', '4 tablones|8 tablones|3 tablones|6 tablones'],
      2: ['8 · 15 · 22 · 29 · [ ? ]', '¿Qué número sigue en el quipu: 8, 15, 22, 29, …?', 'Halla cuánto aumenta cada vez.', '36|35|37|39'],
      3: ['1 cable = 4 sogas | 28 sogas = [ ? ] cables', '1 cable pesa como 4 sogas. ¿Cuántos cables pesan como 28 sogas?', 'Forma grupos de 4.', '7 cables|8 cables|24 cables|32 cables'],
      4: ['4 · 9 · 14 · 19 · [ ? ] · [ ? ]', 'En la serie 4, 9, 14, 19, … ¿cuál es el sexto número?', 'Suma 5 dos veces a 19.', '29|24|34|28'],
      5: ['T1: 7 · T2: 11 · T3: 15 · T6: [ ? ]', 'Hay 7, 11 y 15 llamas en las tres primeras terrazas. ¿Cuántas habrá en la sexta?', 'Cada terraza suma 4.', '27 llamas|23 llamas|31 llamas|24 llamas'],
      6: ['3/4 = [ ? ]', '¿Qué fracción es equivalente a 3/4?', 'Multiplica numerador y denominador por 3.', '9/12|6/12|6/7|4/3'],
      7: ['G1: 12 · G2: 21 · G3: 30 · G7: [ ? ]', 'Cada grada lleva 9 piedras más: 12, 21, 30, … ¿Cuántas lleva la grada 7?', 'Desde la grada 1 se suma 9 seis veces.', '66 piedras|57 piedras|75 piedras|63 piedras'],
      8: ['[ ? ] + 28 = 63', 'Tenía unas bolsas, recibió 28 y ahora tiene 63. ¿Cuántas tenía?', 'Resta 63 − 28.', '35 bolsas|91 bolsas|45 bolsas|36 bolsas'],
      9: ['2 · 6 · 18 · 54 · [ ? ]', 'Cada monolito pesa el triple que el anterior. ¿Cuál sigue?', 'Multiplica 54 × 3.', '162|108|72|216'],
      10: ['1 llama = 6 mazorcas | [ ? ] mazorcas = 7 llamas', 'Si 1 llama se cambia por 6 mazorcas, ¿cuántas mazorcas valen 7 llamas?', 'Multiplica 7 × 6.', '42 mazorcas|13 mazorcas|36 mazorcas|48 mazorcas']
    },
    3: {
      1: ['Loros 14 · Águilas 9 · Tucanes 17 · Búhos 6', '¿Cuántas aves se anotaron en total?', 'Suma las cuatro cantidades.', '46 aves|40 aves|45 aves|56 aves'],
      2: ['Rojas 23 · Amarillas 16 · Azules 9', '¿Cuántas plumas rojas más que azules hay?', 'Resta 23 − 9.', '14 plumas|7 plumas|32 plumas|16 plumas'],
      3: ['7 · 5 · 8 · 5 · 7 · 5 · 8', '¿Cuál es la moda de los pasajeros por viaje?', 'Cuenta cuántas veces sale cada número.', '5|7|8|3'],
      4: ['🌿 = 5 plantas · A: 6 🌿 · B: 9 🌿', '¿Cuántas plantas más hay en la hilera B que en la A?', 'Halla la diferencia de dibujos y multiplica por 5.', '15 plantas|3 plantas|45 plantas|30 plantas'],
      5: ['4 dorados · 4 plateados', 'Si sacas un pez sin mirar, ¿qué resultado es más probable?', 'Compara las dos cantidades.', 'Ambos son igual de probables|Que sea dorado|Que sea plateado|Es seguro que sea dorado'],
      6: ['A: 12 · B: 8 · C: 15 · D: 9', '¿Cuántos ancestros más hay en la chullpa con más que en la que tiene menos?', 'Resta el menor al mayor.', '7|3|6|23'],
      7: ['Lun 14 · Mar 18 · Mié 23', '¿Cuántas páginas se escribieron en los tres días?', 'Suma 14 + 18 + 23.', '55 páginas|45 páginas|41 páginas|65 páginas'],
      8: ['Lunes 13 · Martes 8 · Miércoles 17', 'En las barras, ¿cuántos monos más se vieron el miércoles que el martes?', 'Resta 17 − 8.', '9 monos|4 monos|25 monos|11 monos'],
      9: ['Dado: 1 · 2 · 3 · 4 · 5 · 6', '¿Cuál de estos sucesos es seguro al lanzar el dado?', 'Seguro es lo que siempre ocurre.', 'Sacar menos de 7|Sacar más de 1|Sacar un número par|Sacar el 6'],
      10: ['Cacao 24 · Coca 17 · Plátano 19', '¿Cuántos niños respondieron la encuesta?', 'Suma las tres cantidades.', '60 niños|50 niños|41 niños|70 niños']
    },
    4: {
      1: ['Largo 14 m · ancho 9 m', '¿Cuál es el perímetro del muro rectangular?', 'Suma largo y ancho y duplica.', '46 m|23 m|126 m|37 m'],
      2: ['Cuadrado de lado 12 cm', '¿Cuál es el área del escudo cuadrado?', 'Lado × lado.', '144 cm²|48 cm²|24 cm²|124 cm²'],
      3: ['Largo 18 m · ancho 4 m', '¿Cuál es el área del suelo del puente?', 'Largo × ancho.', '72 m²|44 m²|22 m²|82 m²'],
      4: ['Perímetro: largo 15 m · ancho 7 m', '¿Cuántos metros de borde tiene un andén de 15 m por 7 m?', 'El borde es el perímetro.', '44 m|105 m|22 m|37 m'],
      5: ['4 ángulos rectos, lados iguales de dos en dos', 'Una ventana tiene 4 ángulos rectos, dos lados largos y dos cortos. ¿Qué figura es?', 'Piensa en una puerta.', 'Rectángulo|Cuadrado|Rombo|Trapecio'],
      6: ['Hexágono + pentágono', 'Se tallan un hexágono y un pentágono. ¿Cuántos lados suman?', 'El hexágono tiene 6 y el pentágono 5.', '11 lados|10 lados|12 lados|30 lados'],
      7: ['Área 48 cm² · largo 8 cm', 'Una lámina rectangular tiene 48 cm² de área y 8 cm de largo. ¿Cuánto mide su ancho?', 'Divide el área entre el largo.', '6 cm|40 cm|16 cm|8 cm'],
      8: ['Prisma rectangular', '¿Cuántas aristas tiene una pila con forma de prisma rectangular?', 'Cuenta 4 arriba, 4 abajo y 4 verticales.', '12 aristas|8 aristas|6 aristas|10 aristas'],
      9: ['Desde (2, 1): 3 a la derecha y 4 arriba', 'Partes de (2, 1), avanzas 3 columnas a la derecha y 4 filas arriba. ¿Dónde quedas?', 'Suma 3 al primer número y 4 al segundo.', '(5, 5)|(6, 4)|(3, 4)|(5, 4)'],
      10: ['Figura: rectángulo no cuadrado', '¿Cuántos ejes de simetría tiene un rectángulo que no es cuadrado?', 'Las diagonales no sirven para doblarlo en mitades que coincidan.', '2 ejes|4 ejes|1 eje|0 ejes']
    }
  },
  avanzado: {
    1: {
      1: ['5 millares · 12 centenas · 3 unidades', 'El quipu tiene 5 millares, 12 centenas y 3 unidades. ¿Qué número es?', '12 centenas son 1 200.', '6203|5123|5203|6023'],
      2: ['4 colcas × 250 − 180 repartidos', 'Hay 4 colcas con 250 sacos cada una y se reparten 180. ¿Cuántos quedan?', 'Multiplica y luego resta.', '820 sacos|1180 sacos|280 sacos|720 sacos'],
      3: ['150 tablones: 60 puestos, 15 por hora', 'Se necesitan 150 tablones, ya hay 60 y se colocan 15 por hora. ¿Cuántas horas faltan?', 'Resta primero y luego divide.', '6 horas|10 horas|4 horas|8 horas'],
      4: ['4 · 0 · 7 · 2', 'Con las cifras 4, 0, 7 y 2, sin repetir, ¿cuál es el mayor número?', 'Ordena las cifras de mayor a menor.', '7420|7402|7240|4720'],
      5: ['2/8 = [ ? ]', 'Se sembraron 2/8 de una terraza. ¿Qué fracción es equivalente?', 'Divide arriba y abajo entre 2.', '1/4|1/6|2/4|1/8'],
      6: ['3 pozas × 236 kg + 125 kg', '3 pozas dan 236 kg cada una y había 125 kg guardados. ¿Cuánta sal hay?', 'Multiplica y luego suma.', '833 kg|708 kg|583 kg|361 kg'],
      7: ['3 000 − 1 250 − 875', 'Había 3 000 bloques; se usaron 1 250 para el templo y 875 para el muro. ¿Cuántos quedan?', 'Resta las dos cantidades usadas.', '875 bloques|1750 bloques|2625 bloques|975 bloques'],
      8: ['Fuente: 3/10 en la mañana y 4/10 en la tarde', 'Se llenaron 3/10 de una fuente en la mañana y 4/10 en la tarde. ¿Qué fracción falta llenar?', 'La fuente completa es 10/10.', '3/10|7/10|1/10|7/20'],
      9: ['3 murallas × 45 + 2 torres × 28', 'Hay 3 murallas de 45 piedras y 2 torres de 28. ¿Cuántas piedras son?', 'Calcula cada grupo y suma.', '191 piedras|135 piedras|163 piedras|181 piedras'],
      10: ['[ ? ] + 1 275 = 4 000', '¿Cuántas piedras faltan para llegar a 4 000 si ya hay 1 275?', 'Resta 4 000 − 1 275.', '2725 piedras|2825 piedras|5275 piedras|3725 piedras']
    },
    2: {
      1: ['24 tablones: 3/8 el lunes, 1/4 el martes', 'De 24 tablones se ponen 3/8 el lunes y 1/4 el martes. ¿Cuántos faltan?', '3/8 de 24 y 1/4 de 24.', '9 tablones|15 tablones|6 tablones|12 tablones'],
      2: ['45 · 90 · 135 · 180 · [ ? ]', '¿Qué número sigue en el quipu: 45, 90, 135, 180, …?', 'Halla cuánto aumenta cada vez.', '225|360|215|270'],
      3: ['1 cable = 3 sogas · 1 soga = 2 lazos', '1 cable pesa como 3 sogas y 1 soga como 2 lazos. ¿Cuántos lazos pesan como 4 cables?', 'Primero pasa los cables a sogas.', '24 lazos|12 lazos|9 lazos|20 lazos'],
      4: ['1 · 3 · 9 · 27 · [ ? ]', '¿Qué número sigue: 1, 3, 9, 27, …?', 'Cada número es el triple del anterior.', '81|54|36|45'],
      5: ['4 · 7 · 10 · … posición 10', 'Las terrazas tienen 4, 7, 10, … llamas. ¿Cuántas habrá en la décima?', 'A 4 súmale 3 nueve veces.', '31 llamas|34 llamas|28 llamas|40 llamas'],
      6: ['¿Cuál es mayor?', '¿Cuál de estas fracciones es mayor que 1/2?', 'Compara el numerador con la mitad del denominador.', '5/8|3/8|2/4|4/10'],
      7: ['100 · 92 · 84 · 76 · [ ? ]', 'Las gradas tienen 100, 92, 84, 76, … piedras. ¿Cuál sigue?', 'La serie disminuye siempre igual.', '68|70|66|84'],
      8: ['3 × [ ? ] + 5 = 32', 'Hay 3 bolsas iguales y 5 mazorcas sueltas: 32 en total. ¿Cuántas hay en cada bolsa?', 'Quita las sueltas y reparte en 3.', '9|11|27|12'],
      9: ['192 · 96 · 48 · 24 · [ ? ]', '¿Qué número sigue: 192, 96, 48, 24, …?', 'Cada número es la mitad del anterior.', '12|0|20|6'],
      10: ['2 llamas = 10 mazorcas', 'Si 2 llamas se cambian por 10 mazorcas, ¿cuántas mazorcas valen 9 llamas?', 'Primero halla el valor de 1 llama.', '45 mazorcas|90 mazorcas|19 mazorcas|50 mazorcas']
    },
    3: {
      1: ['Total 60: Loros 18 · Águilas 12 · Tucanes 21 · Búhos ?', 'Se vieron 60 aves. ¿Cuántos búhos hubo?', 'Suma las conocidas y réstalas de 60.', '9|51|11|19'],
      2: ['Rojas 25 · Amarillas 18 · Azules 11', '¿Cuántas plumas faltan a amarillas y azules juntas para igualar 40?', 'Suma 18 + 11 y resta de 40.', '11|29|15|4'],
      3: ['4 · 6 · 5 · 6 · 4 · 6 · 3 · 6', 'Los balseros anotaron los pasajeros de cada viaje. ¿Cuántas veces aparece la moda?', 'Primero halla el número que más se repite y luego cuéntalo.', '4|6|8|3'],
      4: ['🌿 = 20 plantas · A: 3 🌿 y medio', 'Cada 🌿 son 20 plantas. ¿Cuántas plantas son 3 dibujos y medio?', 'Medio dibujo vale la mitad de 20.', '70 plantas|60 plantas|80 plantas|35 plantas'],
      5: ['5 dorados · 3 plateados · 0 negros', '¿Qué suceso es imposible al sacar un pez?', 'Mira de qué color no hay peces.', 'Sacar uno negro|Sacar uno plateado|Sacar uno dorado|No sacar uno negro'],
      6: ['6 · 10 · 8 · 12', 'Las chullpas tienen 6, 10, 8 y 12 ancestros. ¿Cuántos faltan en total para que cada una tenga 12?', 'Halla cuánto falta en cada una y suma.', '12|36|6|2'],
      7: ['Total 72 · tres días', 'Se escribieron 72 páginas: el lunes 25 y el martes 29. ¿Cuántas el miércoles?', 'Resta del total.', '18 páginas|28 páginas|54 páginas|16 páginas'],
      8: ['L 12 · M 15 · Mi 9', 'Se vieron 12, 15 y 9 monos. ¿Cuántos más se vieron lunes y martes juntos que el miércoles?', 'Suma lunes y martes y resta miércoles.', '18 monos|27 monos|36 monos|6 monos'],
      9: ['Dado: 1 a 6', 'Al lanzar un dado, ¿cuál suceso es más probable?', 'Cuenta las caras que cumplen cada uno.', 'Sacar más de 2|Sacar un número par|Sacar menos de 3|Sacar el 6'],
      10: ['Cacao 35 · Coca 20 · total 80 · Plátano ?', '¿Cuántos niños más eligieron cacao que plátano?', 'Halla primero cuántos eligieron plátano.', '10|25|15|55']
    },
    4: {
      1: ['Perímetro 40 m · largo 13 m', 'Un muro rectangular tiene 40 m de perímetro y 13 m de largo. ¿Cuál es su ancho?', 'La mitad del perímetro es largo + ancho.', '7 m|27 m|14 m|20 m'],
      2: ['Cuadrado de perímetro 36 cm', 'Un escudo cuadrado tiene 36 cm de perímetro. ¿Cuál es su área?', 'Halla primero el lado.', '81 cm²|36 cm²|18 cm²|72 cm²'],
      3: ['Puente 16 × 5 m con hueco 2 × 3 m', 'El suelo mide 16 m por 5 m y falta un hueco de 2 m por 3 m. ¿Qué área queda?', 'Resta el área del hueco.', '74 m²|80 m²|86 m²|75 m²'],
      4: ['Dos andenes: 9 × 6 y 7 × 4', '¿Cuál es el área total de andenes de 9 × 6 m y 7 × 4 m?', 'Calcula cada área y suma.', '82 m²|52 m²|160 m²|54 m²'],
      5: ['4 lados iguales, sin ángulos rectos', 'Una figura tiene 4 lados iguales y ningún ángulo recto. ¿Qué es?', 'Parece un cuadrado inclinado.', 'Rombo|Cuadrado|Rectángulo|Triángulo'],
      6: ['3 hexágonos − 1 octógono', '¿Cuántos lados más tienen 3 hexágonos juntos que 1 octógono?', 'Hexágono 6, octógono 8.', '10|18|2|26'],
      7: ['Perímetro 26 cm · ancho 4 cm', 'Una lámina rectangular tiene 26 cm de perímetro y 4 cm de ancho. ¿Cuál es su área?', 'Halla primero el largo.', '36 cm²|88 cm²|104 cm²|22 cm²'],
      8: ['3 cubos separados', 'Se tallan 3 cubos separados. ¿Cuántas aristas hay en total?', 'Cada cubo tiene 12 aristas.', '36 aristas|24 aristas|18 aristas|12 aristas'],
      9: ['(6, 7): 4 a la izquierda y 5 abajo', 'Desde (6, 7) avanzas 4 a la izquierda y 5 abajo. ¿Dónde quedas?', 'Izquierda y abajo restan.', '(2, 2)|(10, 12)|(1, 3)|(2, 12)'],
      10: ['Triángulo equilátero', '¿Cuántos ejes de simetría tiene un triángulo equilátero?', 'Hay uno desde cada vértice.', '3 ejes|1 eje|2 ejes|6 ejes']
    }
  }
};
