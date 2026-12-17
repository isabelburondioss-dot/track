// Ampliación de la tabla de alimentos. Mismo formato que alimentos.js:
// nombre ; sinónimos separados por coma | kcal por 100 g (o 100 ml) | gramos de una unidad | nombre de la unidad
// Valores medios aproximados (ESTIMACIONES a partir de tablas de composición de alimentos de uso común); la app los marca como estimados y deja editarlos.
export const EXTRA = `
Pan de centeno|250|30|rebanada
Queso cheddar|400|30|loncha
Queso gouda|355|30|porción
Queso edam|350|30|porción
Queso gruyère|410|30|porción
Pavo picado;carne de pavo|150|150|ración
Kale;col rizada|35|50|puñado
Pan de pita;pan árabe|275|60|unidad
Pan de hamburguesa;pan de perrito|270|60|unidad
Bocadillo de jamón;bocata de jamón|300|200|unidad
Bocadillo de tortilla;bocata de tortilla|240|250|unidad
Bocadillo de queso;bocata de queso|320|180|unidad
Bocadillo de lomo con queso|290|220|unidad
Bocadillo de atún;bocata de atún|250|200|unidad
Tostada con aceite|290|40|tostada
Tostada con mantequilla y mermelada|330|50|tostada
Tostada con aguacate|230|80|tostada
Biscotes;pan tostado en rebanadas|390|8|unidad
Tortitas de arroz|385|9|unidad
Tortitas de maíz|380|9|unidad
Tortilla de trigo;wrap,tortilla mexicana,fajita|300|45|unidad
Tortilla de maíz;taco|220|25|unidad
Picos;rosquilletas,regañás|400|5|unidad
Palitos de pan;grisines|390|5|unidad
Muesli|370|40|cuenco
Granola|440|40|cuenco
Cereales integrales;all bran|330|30|bol
Cereales de chocolate;choco krispies,chocapic|380|30|bol
Gachas de avena;porridge|75|250|bol
Galletas integrales|430|8|galleta
Galletas de chocolate;galleta de chocolate,oreo|480|12|galleta
Galletas rellenas|470|12|galleta
Galletas tipo digestive|470|13|galleta
Galletas saladas;crackers|430|5|unidad
Galletas de mantequilla|480|8|galleta
Napolitana de chocolate;napolitana|420|90|unidad
Ensaimada|420|70|unidad
Palmera de chocolate;palmera|500|90|unidad
Churros|400|40|unidad
Porra|350|100|unidad
Chocolate a la taza|140|200|taza
Cacao en polvo soluble;cola cao,nesquik|380|15|cucharada
Cacao puro en polvo|230|10|cucharada
Tarta de queso;cheesecake|320|120|trozo
Tarta de chocolate|390|110|trozo
Tarta de manzana|240|120|trozo
Tarta de zanahoria;carrot cake|370|110|trozo
Brownie|420|60|unidad
Cookie;galleta americana|480|50|unidad
Flan|130|110|unidad
Natillas|120|125|unidad
Arroz con leche|130|125|unidad
Cuajada|90|125|unidad
Gelatina|60|125|unidad
Mousse de chocolate|220|100|unidad
Tiramisú|300|120|trozo
Crepe dulce;crepe|230|80|unidad
Tortitas americanas;pancakes|230|50|unidad
Gofre;waffle|290|75|unidad
Helado de vainilla|200|60|bola
Helado de chocolate|215|60|bola
Helado de fresa|190|60|bola
Polo de hielo;polo|70|60|unidad
Sorbete de limón|130|60|bola
Helado de cucurucho;cono de helado|180|90|unidad
Turrón duro;turrón de almendra|480|25|porción
Turrón blando;turrón de Jijona|490|25|porción
Mazapán|470|30|unidad
Polvorón|500|35|unidad
Roscón de Reyes|350|100|trozo
Torrija|280|80|unidad
Pestiños|450|30|unidad
Bombón de chocolate;bombón|520|12|unidad
Chocolate blanco|550|25|onza
Chocolate 85%;chocolate negro 85%|580|20|onza
Chocolate con almendras|540|25|onza
Caramelos;gominolas,chuches|350|5|unidad
Regaliz|340|15|unidad
Chicle sin azúcar|10|2|unidad
Barrita de chocolate;kit kat,twix,snickers|490|45|unidad
Tableta de chocolate con leche|535|20|onza
Palomitas de maíz;palomitas|400|30|puñado
Palomitas de microondas|480|30|puñado
Patatas fritas onduladas|535|30|puñado
Doritos;nachos|490|30|puñado
Cheetos;gusanitos|530|30|puñado
Frutos secos fritos|600|30|puñado
Cacahuetes fritos con sal|610|30|puñado
Pipas de girasol|590|30|puñado
Pipas de calabaza|560|30|puñado
Semillas de chía;chía|490|10|cucharada
Semillas de lino;linaza|530|10|cucharada
Semillas de sésamo;sésamo|575|10|cucharada
Coco rallado|620|10|cucharada
Nueces de macadamia|720|30|puñado
Nueces pecanas;pecanas|690|30|puñado
Piñones|670|20|puñado
Castañas|210|30|unidad
Higos secos|250|20|unidad
Orejones;albaricoque seco|240|10|unidad
Ciruelas pasas|240|10|unidad
Arándanos secos|310|20|puñado
Frutos rojos;frutos del bosque|45|100|puñado
Arándanos|50|100|puñado
Frambuesas|50|100|puñado
Moras|45|100|puñado
Granada|80|200|unidad
Higos|75|50|unidad
Albaricoque|45|50|unidad
Ciruela|45|60|unidad
Nectarina|45|150|unidad
Paraguayo|50|100|unidad
Limón|30|80|unidad
Lima|30|60|unidad
Pomelo|40|250|unidad
Clementina|45|70|unidad
Caqui|70|150|unidad
Chirimoya|75|200|unidad
Papaya|45|300|unidad
Fruta de la pasión;maracuyá|95|40|unidad
Lichi|65|10|unidad
Coco fresco|350|40|trozo
Plátano macho|120|150|unidad
Ensalada de frutas;macedonia|60|200|cuenco
Fruta en almíbar|75|100|porción
Zumo de manzana|45|200|vaso
Zumo de piña|50|200|vaso
Zumo multifrutas;zumo|48|200|vaso
Zumo de tomate|20|200|vaso
Zumo de naranja natural exprimido|45|200|vaso
Smoothie de frutas;batido de frutas|55|250|vaso
Batido de chocolate;batido de cacao|75|200|vaso
Batido de fresa|70|200|vaso
Batido de proteínas|60|300|vaso
Leche condensada|330|20|cucharada
Leche evaporada|135|20|cucharada
Leche de coco|190|100|porción
Leche sin lactosa|47|200|vaso
Leche de almendras;bebida de almendra|25|200|vaso
Bebida de arroz|50|200|vaso
Bebida de coco|20|200|vaso
Horchata|80|200|vaso
Kéfir|60|125|vaso
Yogur líquido;yogur para beber|65|200|botella
Yogur de soja|50|125|unidad
Yogur proteico;skyr|60|150|unidad
Yogur con frutas;yogur con trozos de fruta|100|125|unidad
Yogur con cereales|120|125|unidad
Yogur con chocolate|130|125|unidad
Queso de untar;philadelphia,queso crema|240|20|cucharada
Queso feta|265|30|porción
Queso parmesano;parmesano rallado|400|10|cucharada
Queso rallado|330|10|cucharada
Queso azul;roquefort,gorgonzola,cabrales|350|30|porción
Queso de cabra|300|30|porción
Queso brie;camembert|300|30|porción
Queso emmental|380|30|loncha
Queso tierno|330|30|porción
Queso semicurado|370|30|porción
Queso burgos;queso fresco batido|90|60|porción
Queso light en lonchas|200|20|loncha
Queso provolone|350|30|porción
Queso halloumi|320|30|porción
Mozzarella fresca;bolitas de mozzarella|240|30|bola
Ricotta|170|30|cucharada
Mascarpone|430|30|cucharada
Nata montada|300|15|cucharada
Nata líquida|340|15|cucharada
Margarina|720|10|cucharada
Aceite de girasol|900|10|cucharada
Aceite de coco|900|10|cucharada
Aceite de oliva virgen extra;aove|900|10|cucharada
Aceite en spray|20|1|pulverización
Manteca de cerdo|900|10|cucharada
Huevo a la plancha|190|60|unidad
Huevo revuelto;revuelto de huevos|190|120|ración
Huevo cocido|145|60|unidad
Huevos fritos con patatas|190|300|plato
Tortilla francesa|190|100|unidad
Tortilla de jamón y queso|230|150|unidad
Tortilla de espinacas|150|150|unidad
Tortilla de calabacín|140|150|unidad
Tortilla de atún|180|150|unidad
Tortilla de chorizo|240|150|unidad
Huevo de codorniz|160|10|unidad
Pechuga de pavo;pavo a la plancha|110|150|filete
Pechuga de pollo empanada;pollo empanado|230|150|filete
Pollo asado|190|150|ración
Alitas de pollo|215|50|unidad
Contramuslo de pollo|200|100|unidad
Pollo al ajillo|180|200|ración
Pollo al curry|150|250|ración
Pollo frito;pollo kfc|260|100|pieza
Nuggets de pollo;nuggets|250|20|unidad
Fingers de pollo|240|30|unidad
Hígado de pollo|135|100|ración
Pato|200|150|ración
Conejo|135|150|ración
Cordero|230|150|ración
Chuletas de cordero;chuletillas|260|100|unidad
Cabrito|145|150|ración
Ternera picada;carne picada|220|150|ración
Carne picada mixta|250|150|ración
Carne picada de pollo|150|150|ración
Carne picada de pavo|140|150|ración
Solomillo de ternera|150|150|filete
Entrecot|250|250|filete
Chuletón|270|400|unidad
Filete de ternera empanado;San Jacobo|260|120|unidad
Filete ruso|220|100|unidad
Albóndigas|220|30|unidad
Albóndigas en salsa|180|200|ración
Hamburguesa de pollo|180|100|unidad
Hamburguesa de pavo|150|100|unidad
Hamburguesa vegetal|200|100|unidad
Hamburguesa de McDonald's;hamburguesa con queso|250|120|unidad
Burger completa con patatas|260|350|menú
Estofado de ternera;carne guisada|130|250|ración
Cocido;cocido madrileño|120|450|plato
Callos|130|250|ración
Rabo de toro|190|200|ración
Costillas de cerdo;costillas|290|150|ración
Costillas a la barbacoa|300|200|ración
Panceta de cerdo|400|100|ración
Secreto ibérico;presa ibérica|260|150|ración
Solomillo de cerdo|140|150|filete
Chuleta de cerdo|220|150|unidad
Cinta de lomo;lomo adobado|210|100|ración
Lomo embuchado|380|10|loncha
Jamón ibérico;jamón de bellota|370|10|loncha
Paletilla ibérica|340|10|loncha
Jamón cocido extra|110|15|loncha
Jamón de pavo|95|15|loncha
Pechuga de pavo en lonchas;fiambre de pollo|95|15|loncha
Mortadela|300|15|loncha
Salchichón|440|8|loncha
Fuet|430|10|rodaja
Longaniza|390|50|unidad
Morcilla|370|50|unidad
Sobrasada|470|15|cucharada
Butifarra|300|100|unidad
Salchichas de Frankfurt;perrito caliente|270|50|unidad
Salchichas de pollo|200|50|unidad
Paté;paté de hígado|330|20|cucharada
Foie gras|460|30|porción
Pastel de carne;pastel de jamón|200|100|trozo
Pizza margarita;pizza de queso|250|130|porción
Pizza de jamón y queso;pizza cuatro quesos|270|130|porción
Pizza barbacoa|265|140|porción
Pizza pepperoni|290|130|porción
Pizza congelada|240|350|unidad
Pizza casera|230|130|porción
Calzone|260|250|unidad
Pasta carbonara|180|300|plato
Pasta boloñesa;espaguetis a la boloñesa|140|350|plato
Pasta con pesto|190|300|plato
Pasta con atún y tomate|150|300|plato
Pasta con verduras|120|300|plato
Pasta integral cocida|140|200|plato
Pasta integral cruda|340|80|ración
Pasta de legumbres cocida|135|180|plato
Ñoquis|130|200|ración
Ravioli;tortelini,tortellini|170|200|ración
Canelones|150|250|ración
Lasaña de carne|165|300|porción
Lasaña de verduras|120|300|porción
Macarrones gratinados|170|300|plato
Noodles instantáneos;fideos instantáneos,yatekomo|440|85|paquete
Fideos chinos cocidos;noodles|130|200|plato
Fideos de arroz cocidos|110|200|plato
Arroz integral cocido|125|180|plato
Arroz integral crudo|350|70|ración
Arroz basmati cocido|130|180|plato
Arroz blanco hervido|130|180|plato
Arroz tres delicias|170|250|plato
Arroz a la cubana|170|350|plato
Arroz con tomate|150|200|ración
Arroz con verduras|130|250|ración
Arroz con pollo|150|300|plato
Arroz con leche casero|130|150|ración
Arroz negro|140|300|plato
Arroz al horno|160|300|ración
Risotto|150|250|ración
Sushi;sushi variado|150|30|pieza
Maki|140|25|pieza
Nigiri|150|30|pieza
Sashimi de salmón|130|20|pieza
Gyozas|200|25|unidad
Rollitos de primavera|210|60|unidad
Pollo agridulce|180|250|ración
Ternera con verduras al wok;wok de verduras|120|250|ración
Cuscús con verduras|120|250|plato
Cuscús crudo|365|60|ración
Bulgur cocido|85|180|plato
Quinoa cruda|370|60|ración
Mijo cocido|120|180|plato
Polenta|70|200|ración
Pan rallado|395|10|cucharada
Harina de trigo|350|10|cucharada
Harina integral|340|10|cucharada
Harina de maíz;maicena|355|10|cucharada
Harina de avena|370|10|cucharada
Harina de garbanzo|365|10|cucharada
Levadura de panadero|110|5|cucharadita
Masa de pizza|270|100|ración
Masa de hojaldre|550|50|porción
Masa de empanada|300|50|porción
Lentejas guisadas;lentejas estofadas|110|300|plato
Lentejas con chorizo|150|300|plato
Lentejas con verduras|100|300|plato
Garbanzos con espinacas|120|300|plato
Garbanzos guisados|130|300|plato
Fabada|160|350|plato
Alubias con chorizo|140|300|plato
Alubias blancas con verduras|100|300|plato
Judías pintas;alubias pintas|125|180|plato
Alubias negras|130|180|plato
Soja cocida|140|180|plato
Edamame|120|100|ración
Habas;habas cocidas|90|150|ración
Habas con jamón|110|250|ración
Guisantes con jamón|110|250|ración
Lenteja roja cocida;dal|115|200|ración
Falafel|330|25|unidad
Hummus de remolacha|150|30|cucharada
Guacamole|150|30|cucharada
Tzatziki|80|30|cucharada
Baba ganoush|120|30|cucharada
Tempeh|190|100|porción
Seitán|120|100|porción
Tofu ahumado|170|100|porción
Tofu sedoso|55|100|porción
Proteína de guisante en polvo|380|30|cacito
Caseína en polvo|360|30|cacito
Creatina|0|5|cucharadita
Bebida isotónica;aquarius,powerade|25|330|botella
Bebida energética;red bull,monster|45|250|lata
Barrita de cereales con chocolate|400|25|unidad
Barrita de fruta|350|30|unidad
Gel energético|250|40|unidad
Proteína en barrita;barra de proteínas|350|60|unidad
Pan proteico|230|40|rebanada
Atún claro en aceite escurrido|190|50|lata
Atún en aceite de oliva|200|50|lata
Atún en escabeche|200|50|lata
Bonito del norte|200|50|lata
Caballa en lata|180|50|lata
Caballa;verdel|200|150|filete
Sardinas en aceite|220|50|lata
Sardinas en tomate|180|50|lata
Anchoas en aceite;boquerones en salazón|200|5|unidad
Boquerones fritos|260|100|ración
Boquerones en vinagre|150|5|unidad
Mejillones en escabeche|110|50|lata
Mejillones al vapor|85|100|ración
Berberechos en lata|80|50|lata
Almejas|80|100|ración
Almejas a la marinera|90|200|ración
Navajas|90|100|ración
Pulpo cocido;pulpo a feira|90|150|ración
Pulpo a la gallega|110|200|ración
Calamares a la romana|240|150|ración
Calamares en su tinta|120|200|ración
Sepia a la plancha;choco|85|150|ración
Chipirones|90|150|ración
Gambas a la plancha|100|150|ración
Gambas al ajillo|180|150|ración
Langostinos cocidos|90|100|ración
Cigalas|85|100|ración
Cangrejo;surimi|95|20|barrita
Palitos de cangrejo;palitos de surimi|95|20|unidad
Gulas|120|50|ración
Merluza a la plancha|90|150|filete
Merluza rebozada;merluza a la romana|200|150|filete
Merluza en salsa verde|120|200|ración
Bacalao al pil pil|180|200|ración
Bacalao con tomate|110|200|ración
Bacalao desalado|100|150|filete
Lubina;dorada|100|200|unidad
Dorada al horno|110|200|unidad
Rape|80|150|filete
Rodaballo|95|150|filete
Lenguado|85|150|filete
Pescadilla|80|150|filete
Palometa;jurel,chicharro|130|150|ración
Trucha|120|200|unidad
Salmón a la plancha|200|150|filete
Salmón ahumado|180|20|loncha
Atún fresco;bonito a la plancha|140|150|filete
Pez espada|125|150|filete
Palitos de merluza;varitas de merluza|200|30|unidad
Croquetas de jamón|230|30|unidad
Croquetas de pollo|220|30|unidad
Croquetas de bacalao|200|30|unidad
Croquetas congeladas|220|30|unidad
Empanadillas fritas;empanadilla|300|40|unidad
Empanada gallega|240|150|porción
Bolas de queso|300|20|unidad
Patatas bravas|180|200|ración
Ensaladilla rusa|160|150|ración
Ensalada de pasta|140|250|plato
Ensalada césar|150|250|plato
Ensalada de tomate con atún|90|250|plato
Ensalada de lechuga y tomate|25|200|plato
Ensalada de arroz|140|250|plato
Ensalada de legumbres|130|250|plato
Ensalada de pollo|110|250|plato
Ensalada caprese|160|150|plato
Ensalada de queso de cabra|180|250|plato
Ensalada de aguacate y gambas|150|250|plato
Ensalada de patata|120|200|ración
Aliño de aceite y vinagre|450|10|cucharada
Vinagreta|300|15|cucharada
Salsa césar|400|15|cucharada
Salsa de yogur|100|15|cucharada
Salsa de queso|250|30|cucharada
Salsa barbacoa|140|15|cucharada
Salsa boloñesa|90|100|ración
Salsa de tomate natural;tomate triturado|35|100|cucharón
Tomate frito casero|90|100|cucharón
Salsa carbonara|200|100|ración
Salsa pesto|450|15|cucharada
Salsa alioli;allioli|600|15|cucharada
Salsa brava|120|30|cucharada
Salsa rosa|390|15|cucharada
Mostaza|65|10|cucharada
Vinagre|20|10|cucharada
Vinagre balsámico|90|10|cucharada
Salsa picante;tabasco|10|5|cucharadita
Sal|0|5|cucharadita
Caldo de pollo;caldo de verduras|10|250|taza
Caldo de carne|15|250|taza
Cubito de caldo|220|10|unidad
Sopa de fideos|50|250|plato
Sopa de verduras|35|250|plato
Sopa de ajo|90|250|plato
Sopa de pescado|60|250|plato
Crema de verduras|60|250|plato
Crema de calabaza|55|250|plato
Crema de calabacín|50|250|plato
Crema de champiñones|70|250|plato
Crema de puerros|60|250|plato
Puré de patatas|90|200|ración
Puré de verduras|55|250|plato
Salmorejo|120|250|plato
Gazpacho andaluz|50|250|vaso
Ajoblanco|130|250|plato
Menestra de verduras|65|250|ración
Pisto|70|200|ración
Pisto con huevo|110|250|ración
Verduras a la plancha|50|200|ración
Verduras al vapor|35|200|ración
Verduras salteadas|70|200|ración
Verduras al horno|55|200|ración
Revuelto de setas|120|150|ración
Revuelto de gambas|150|150|ración
Espinacas a la crema|90|150|ración
Espinacas salteadas con ajo|60|150|ración
Acelgas|20|200|ración
Acelgas con patatas|55|250|ración
Cardo|20|200|ración
Alcachofas|50|100|ración
Alcachofas a la plancha|70|150|ración
Berenjena rebozada|180|100|ración
Berenjena rellena|120|200|unidad
Calabacín relleno|110|200|unidad
Pimientos rellenos|130|250|unidad
Pimientos del padrón|60|100|ración
Pimientos asados|35|100|ración
Pimiento verde|25|100|unidad
Pimiento rojo|30|150|unidad
Tomate cherry|20|15|unidad
Tomate rallado|25|50|cucharada
Tomate seco|260|10|unidad
Rábano|15|10|unidad
Remolacha cocida|45|100|ración
Nabo|25|100|ración
Apio|15|40|tallo
Hinojo|30|100|ración
Col;repollo|25|100|ración
Col lombarda|30|100|ración
Coles de Bruselas|45|100|ración
Brócoli al vapor|35|150|ración
Coliflor rebozada|150|100|ración
Judías verdes con patata|60|250|ración
Judías verdes con jamón|90|250|ración
Lechuga iceberg|14|100|ración
Rúcula|25|20|puñado
Canónigos|20|20|puñado
Escarola|20|100|ración
Endibias|17|40|unidad
Pepinillos;pepinillos en vinagre|15|10|unidad
Encurtidos;cebolletas en vinagre|20|10|unidad
Aceitunas rellenas|150|4|unidad
Aceitunas negras|120|4|unidad
Alcaparras|25|5|cucharadita
Cebolla caramelizada|110|50|ración
Cebolla frita|550|10|cucharada
Cebolleta;cebolla tierna|30|30|unidad
Champiñones laminados|25|100|ración
Champiñones al ajillo|90|150|ración
Setas de cardo;boletus|30|100|ración
Maíz en lata|90|50|cucharada
Patata asada|90|200|unidad
Patata al horno|95|200|ración
Patata hervida con piel|75|150|unidad
Patatas fritas congeladas|150|150|ración
Patatas a lo pobre|140|250|ración
Patatas panadera|130|250|ración
Patatas con chorizo|140|300|plato
Patatas guisadas con carne|120|300|plato
Patatas con huevo|190|250|ración
Patata rellena|150|250|unidad
Boniato asado|90|200|unidad
Yuca;mandioca|160|100|ración
Mazorca de maíz|90|150|unidad
Verdura congelada;menestra congelada|40|150|ración
Gazpacho de bote|45|250|vaso
Vino blanco|70|100|copa
Vino rosado|75|100|copa
Cava;champán|75|100|copa
Sidra|45|200|vaso
Sangría|90|200|vaso
Tinto de verano|60|200|vaso
Vermut|130|60|copa
Ginebra;vodka,whisky,ron,licor fuerte|240|45|chupito
Gin tonic|110|250|copa
Cubata;ron con cola,whisky con cola|150|250|copa
Mojito|150|250|copa
Margarita|150|120|copa
Cerveza sin alcohol|20|330|botella
Cerveza sin alcohol 0,0|15|330|botella
Cerveza de barril;caña|45|200|caña
Cerveza grande;litrona|43|1000|litro
Cerveza lata|43|330|lata
Cerveza negra;cerveza tostada|50|330|botella
Clara;cerveza con limón|35|330|vaso
Café con leche descafeinado|35|200|taza
Café cortado|30|100|taza
Café con leche de avena|40|200|taza
Café americano|2|200|taza
Café con hielo|3|200|vaso
Capuchino|45|200|taza
Café bombón|130|60|taza
Café con azúcar|20|100|taza
Latte;café latte|50|250|taza
Chocolate caliente|120|200|taza
Té verde|1|200|taza
Té con leche|20|200|taza
Té helado|30|330|lata
Manzanilla|1|200|taza
Infusión con azúcar|20|200|taza
Cola de lata;coca cola|42|330|lata
Cola zero|0|330|lata
Fanta;naranjada|45|330|lata
Limonada|40|330|lata
Tónica|35|200|botella
Tónica zero|0|200|botella
Agua con gas|0|250|vaso
Agua con sabor|5|250|vaso
Gaseosa|20|250|vaso
Kombucha|20|250|vaso
Granizado|60|250|vaso
Mosto|60|200|vaso
Azúcar moreno|385|10|cucharada
Sacarina;edulcorante|0|1|sobre
Sirope de agave|310|20|cucharada
Sirope de arce|260|20|cucharada
Mermelada sin azúcar|130|20|cucharada
Membrillo|250|30|trozo
Dulce de leche|320|20|cucharada
Crema de avellanas|540|20|cucharada
Crema de almendras|610|20|cucharada
Mantequilla de cacahuete natural|600|20|cucharada
Tahini;pasta de sésamo|595|15|cucharada
Nutella ligera|480|15|cucharada
Hummus clásico|230|30|cucharada
Arepa|220|120|unidad
Empanada argentina|250|100|unidad
Tacos de carne|220|90|unidad
Burrito|210|250|unidad
Nachos con queso|320|100|ración
Quesadilla|290|120|unidad
Pad thai|180|300|plato
Curry de verduras|110|300|plato
Kebab;döner|220|350|unidad
Pan de ajo|350|30|rebanada
Bocadillo de calamares|290|200|unidad
Sándwich mixto;sándwich de jamón y queso|290|130|unidad
Sándwich vegetal|220|200|unidad
Sándwich de pavo|200|150|unidad
Pan de leche|290|30|unidad
Brioche|370|50|unidad
Bollo de leche;bollo|340|70|unidad
Pan de cereales|260|30|rebanada
Pan de espelta|250|30|rebanada
Pan sin gluten|250|30|rebanada
Pan de maíz|250|30|rebanada
Pan de semillas|270|30|rebanada
Barra de pan integral|245|40|trozo
Hogaza;pan de pueblo|250|50|trozo
Torta de aceite|450|30|unidad
Mantecados|480|25|unidad
Tostas de arroz con aguacate|180|60|unidad
Barquillo|390|10|unidad
Cruasán de chocolate|430|75|unidad
Cruasán relleno|420|70|unidad
Donut glaseado|410|60|unidad
Berlina de crema;berlinesa|370|90|unidad
Muffin|390|80|unidad
Cupcake|350|70|unidad
Sacher|390|100|trozo
Profiteroles|330|40|unidad
Éclair|290|70|unidad
Milhojas|350|100|unidad
Pastas de té|470|15|unidad
`.trim();
