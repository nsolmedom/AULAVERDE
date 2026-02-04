# Despliegue en Vercel - AulaVerde

## 📦 Archivos Necesarios

Para que el PDF con logo funcione correctamente en Vercel, asegúrate de incluir:

```
pruebarodriguez/
├── index.html
├── app.js
├── styles.css
├── config.js
├── ai-service.js
├── icons.js
├── icon-mapper.js
├── logo.jpg          ← IMPORTANTE: Incluir este archivo
└── vercel.json       ← Configuración de Vercel
```

## ⚙️ Configuración de Vercel

Crea un archivo `vercel.json` en la raíz del proyecto:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "**/*",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/$1"
    }
  ]
}
```

## 🚀 Pasos para Desplegar

1. **Asegúrate de que `logo.jpg` esté en la raíz del proyecto**
2. **Sube todos los archivos a tu repositorio Git**
3. **Conecta tu repositorio a Vercel**
4. **Despliega**

## ✅ Funcionamiento del PDF

El sistema ahora es **robusto** y funciona de dos maneras:

### Con Logo (Recomendado)
Si `logo.jpg` está disponible:
- ✅ Logo en el encabezado del PDF
- ✅ Logo integrado en el QR code
- ✅ Aspecto profesional

### Sin Logo (Fallback)
Si `logo.jpg` NO está disponible:
- ✅ Emoji 🌱 + "AulaVerde" en el encabezado
- ✅ QR code sin logo (pero funcional)
- ✅ PDF se genera correctamente

## 🔧 Solución de Problemas

### Error: "No se puede cargar perfil de usuario"

Este error ya está **SOLUCIONADO**. El problema era que el logo no se cargaba y causaba que la función fallara. Ahora:

1. El logo tiene un **timeout de 2 segundos**
2. Si falla, usa un **fallback** (emoji + texto)
3. El PDF **siempre se genera** correctamente

### Verificar que el Logo se Cargó

Abre la consola del navegador (F12) y busca:
- ✅ **Sin mensajes**: Logo cargado correctamente
- ⚠️ **"Logo could not be loaded"**: Usando fallback (emoji)
- ⚠️ **"QR logo could not be added"**: QR sin logo (pero funcional)

## 📝 Notas Importantes

1. **El logo es opcional**: La app funciona con o sin él
2. **Timeout de 2 segundos**: Evita que la app se quede esperando indefinidamente
3. **Fallback automático**: Siempre hay una alternativa visual
4. **QR code siempre funciona**: Aunque no tenga logo integrado

## 🎯 Recomendación

Para mejor experiencia, **incluye `logo.jpg`** en tu despliegue de Vercel:

1. Coloca `logo.jpg` en la raíz del proyecto
2. Asegúrate de que esté en tu repositorio Git
3. Vercel lo desplegará automáticamente
4. El PDF se verá profesional con el logo oficial

---

**¡Listo!** Ahora puedes generar reportes PDF en Vercel sin errores. 🎉
