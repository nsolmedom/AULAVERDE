# 🚀 Guía para Subir AulaVerde a GitHub

## ✅ Paso 1: Repositorio Local Inicializado

Ya se ha inicializado Git y se ha creado el primer commit con todos los cambios:

```
✅ Git inicializado
✅ Archivos agregados (git add .)
✅ Commit creado: "feat: Responsive design, hamburger menu, enhanced PDF with logo and QR code"
```

---

## 📦 Paso 2: Conectar con GitHub

### Opción A: Si YA TIENES un repositorio en GitHub

1. **Copia la URL de tu repositorio** (ejemplo: `https://github.com/tu-usuario/aulaverde.git`)

2. **Ejecuta estos comandos** en la terminal:

```bash
# Agregar el repositorio remoto
git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git

# Cambiar a la rama main (si es necesario)
git branch -M main

# Subir los cambios
git push -u origin main
```

### Opción B: Si NO TIENES un repositorio en GitHub

1. **Ve a GitHub** (https://github.com)
2. **Haz clic en "New repository"** (botón verde)
3. **Configura el repositorio**:
   - **Nombre**: `aulaverde` (o el que prefieras)
   - **Descripción**: "Plataforma educativa de agronomía gamificada"
   - **Público o Privado**: Elige según tu preferencia
   - ⚠️ **NO marques** "Add a README file"
   - ⚠️ **NO marques** "Add .gitignore"
   - ⚠️ **NO marques** "Choose a license"

4. **Haz clic en "Create repository"**

5. **Copia los comandos** que GitHub te muestra (sección "...or push an existing repository from the command line")

6. **Ejecuta esos comandos** en tu terminal

---

## 🔄 Paso 3: Comandos para Ejecutar

Abre una terminal en `C:\Users\OLMETECH\Downloads\pruebarodriguez` y ejecuta:

```bash
# 1. Agregar el repositorio remoto (reemplaza con tu URL)
git remote add origin https://github.com/TU-USUARIO/aulaverde.git

# 2. Cambiar a rama main
git branch -M main

# 3. Subir los cambios
git push -u origin main
```

---

## 📝 Paso 4: Configurar Git (Si es la primera vez)

Si Git te pide configurar tu identidad, ejecuta:

```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu-email@ejemplo.com"
```

---

## 🔐 Autenticación

Si GitHub te pide autenticación:

### Opción 1: Personal Access Token (Recomendado)
1. Ve a GitHub → Settings → Developer settings → Personal access tokens
2. Genera un nuevo token con permisos de `repo`
3. Usa el token como contraseña cuando Git te lo pida

### Opción 2: GitHub CLI
```bash
gh auth login
```

---

## ✅ Verificar que Funcionó

Después de hacer `git push`, verifica:

1. **Ve a tu repositorio en GitHub**
2. **Deberías ver todos los archivos**:
   - ✅ index.html
   - ✅ app.js
   - ✅ styles.css
   - ✅ logo.jpg
   - ✅ icon-mapper.js
   - ✅ Y todos los demás archivos

---

## 🚀 Desplegar en Vercel desde GitHub

Una vez que esté en GitHub:

1. **Ve a Vercel** (https://vercel.com)
2. **Haz clic en "New Project"**
3. **Importa tu repositorio de GitHub**
4. **Configura**:
   - Framework Preset: **Other**
   - Root Directory: `./`
5. **Haz clic en "Deploy"**

¡Listo! Vercel desplegará automáticamente tu aplicación.

---

## 📌 Comandos Útiles para el Futuro

```bash
# Ver estado de los archivos
git status

# Agregar cambios
git add .

# Crear commit
git commit -m "descripción de los cambios"

# Subir a GitHub
git push

# Ver historial
git log --oneline

# Ver repositorios remotos
git remote -v
```

---

## 🆘 Solución de Problemas

### Error: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
```

### Error: "failed to push some refs"
```bash
git pull origin main --allow-unrelated-histories
git push -u origin main
```

### Error: "Permission denied"
- Verifica tu autenticación (token o SSH)
- Asegúrate de tener permisos en el repositorio

---

## 📞 ¿Necesitas Ayuda?

Si tienes algún error, copia el mensaje de error completo y te ayudaré a resolverlo.

---

**¡Éxito!** 🎉
