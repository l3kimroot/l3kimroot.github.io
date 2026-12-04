---
tags:
  - OSCP
  - SQLi
  - webshell
  - RCE
  - File upload
---

# PrisionBreak

Write-up de un CTF con temática carcelaria. El objetivo es comprometer la
aplicación web de la prisión y acabar liberando a los internos.

**Resumen de la cadena:** SQLi en `?producto=` (SQLite) → dump de credenciales
vía `UNION SELECT` → acceso al panel → bypass de subida de archivo (`.php`) a RCE
→ bypass de `X-Forwarded-For` para el panel del alcaide → flag.

![[Pasted image 20261202015949.png]]

# Credenciales iniciales

El reto nos da un usuario de partida:

`interno0660` → `sopa66`

# Reconocimiento con Burp

Navego con el navegador de BurpSuite para trabajar cómodo con el tráfico.
Como de costumbre, hago clic en todo y relleno todos los formularios mientras
capturo las peticiones:

![[Pasted image 20261202020553.png]]

Encontramos un endpoint que filtra un parámetro interesante:

`http://127.0.0.1:8080/economato/resenas?producto=1`

# SQLi

## Detección

Metemos una comilla para ver si se rompe la query:

![[Pasted image 20261202140731.png]]

Ahora probamos `1 AND 1=1` (condición siempre verdadera):

![[Pasted image 20261202140916.png]]

## Confirmación con fuzzing (Burp Intruder)

Para confirmarlo, hacemos fuzzing con una wordlist de payloads de SQLi en
Intruder (también valdría `ffuf`). Wordlist usada:
`https://github.com/xmendez/wfuzz/blob/master/wordlist/Injections/SQL.txt`

Mandamos la petición del endpoint vulnerable a Intruder, marcamos la parte a
fuzzear, elegimos *Simple list* y cargamos la wordlist:

![[Pasted image 20261202142556.png]]

Lanzamos el ataque: los payloads de tipo booleano devuelven **200 OK**, señal de
que la consulta se procesa correctamente:

![[Pasted image 20261202143315.png]]

## Averiguar el número de columnas

Vamos probando con `ORDER BY N` incrementando `N` hasta que salte el error; el
último valor que funciona es el número de columnas:

![[Pasted image 20261202143639.png]]

Hay que mandarlo URL-encodeado:

![[Pasted image 20261202143746.png]]

![[Pasted image 20261202143823.png]]

Con `ORDER BY 4` ya salta el error, así que hay **3 columnas**.

## Extracción de datos (UNION)

Como son 3 columnas, usamos `UNION SELECT` para sacar datos. En SQLite, la tabla
de sistema `sqlite_master` contiene todas las tablas de la base de datos y su
esquema (`sql`), así que la usamos para listar qué tablas existen:

`0 UNION SELECT 1, name, sql FROM sqlite_master WHERE type='table'`

![[Pasted image 20261202144115.png]]

![[Pasted image 20261202182043.png]]

Nos llaman la atención `personal` y `alcaide`, porque sus columnas incluyen
`usuario` y `password`. Pero primero sacamos la flag:

`0 UNION SELECT 1, nombre, valor FROM flags`

![[Pasted image 20261202144722.png]]

Ahora vamos a por la tabla `personal`:

`?producto=1 UNION SELECT 1, usuario, password FROM personal`

![[Pasted image 20261202145138.png]]

Obtenemos 3 usuarios con sus contraseñas:
- ==a.morales --> C4rc3l3r0-2026#==
- ==j.pinto --> P4tr0ll4_99!==
- ==r.delgado --> Al4med4_77==

Y por último la tabla `alcaide`:

`?producto=0 UNION SELECT id,usuario,password FROM alcaide`

![[Pasted image 20261202182141.png]]

==alcaide.jefe --> R0t4r_P3nd13nt3#!==

# Acceso al panel

Con credenciales en mano, buscamos subdirectorios con `ffuf`:

```bash
ffuf -u http://127.0.0.1:8080/FUZZ -w /usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt -ac
```

![[Pasted image 20261202181038.png]]

Encuentra la ruta `/login`, e iniciamos sesión con las credenciales anteriores:

![[Pasted image 20261202181121.png]]

# De upload a RCE: webshell

Dentro hay un sitio donde se puede subir una foto:

![[Pasted image 20261202181209.png]]

Primero subo un `.png` normal para tener una petición cómoda con la que trabajar
en el Repeater:

![[Pasted image 20261202181313.png]]

Nos dice que la imagen se guardó en `/fotos/interno0660/payload.png`.

En la petición de subida, en el campo `filename=` cambio la extensión a `.php` y
subo una webshell como `interno0660`. El servidor confía en la extensión del
`filename` y no valida el contenido real del archivo, así que al renombrar a
`.php` se ejecuta como código en el servidor:

![[Pasted image 20261202183108.png]]

Como el guardia no puede abrirla, nos logueamos como `interno0660` y accedemos a
la webshell ejecutando comandos vía el parámetro `cmd`:

`/fotos/interno0660/payload.php?cmd=id`

![[Pasted image 20261202183351.png]]

# Enumeración del sistema

`ls -la /var/www`:

![[Pasted image 20261202184015.png]]

`ls -la /var/www/tmp` → encontramos un archivo llamado `notas`:

![[Pasted image 20261202184058.png]]

`cat /var/www/tmp/notas`:

![[Pasted image 20261202184214.png]]

Las notas revelan dos cosas: existe la ruta `admin_secret_path15d313`, y para
acceder hay que hacer un **bypass con `X-Forwarded-For`**. Una vez en el login,
usamos las credenciales del alcaide: `alcaide.jefe` / `R0t4r_P3nd13nt3#!`.

# Bypass de red (X-Forwarded-For)

El panel solo acepta conexiones "locales", y lo decide por la cabecera
`X-Forwarded-For`. Falsificándola hacemos que el servidor crea que la petición
viene de sí mismo.

Accedemos al subdirectorio:

![[Pasted image 20261202184718.png]]

Mandamos la petición al Repeater y añadimos la cabecera `X-Forwarded-For: 127.0.0.1`:

![[Pasted image 20261202185040.png]]

![[Pasted image 20261202185057.png]]

Nos logueamos como `alcaide.jefe`:

![[Pasted image 20261202185135.png]]

Al entrar al panel vuelve a dar **403**, así que hay que reinyectar la cabecera.
Para no tener que añadirla a mano cada vez, definimos una regla en
*Match and Replace* de Burp:

![[Pasted image 20261202185319.png]]

Y por último, liberamos a los internos:

![[Pasted image 20261202185410.png]]