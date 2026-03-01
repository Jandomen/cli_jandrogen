# 🛒 JANDROGEN CLI

CLI interactivo de línea de comandos para gestionar productos de JANDROGEN desde la terminal.

## 🚀 Instalación

```bash
cd jandrogen-cli
npm install
npm link
```

## 📖 Uso

Simplemente ejecuta:

```bash
jandrogen
```

Esto abrirá un **menú interactivo** donde podrás navegar sin necesidad de escribir comandos.

## 🎮 Menú Principal

```
╔══════════════════════════════════════════════════════════════╗
║           🛒 JANDROGEN CLI v1.0.0 - Terminal Store           ║
║                    📡 Conectado al Servidor                  ║
╚══════════════════════════════════════════════════════════════╝
  
   🔓 Usuario Público

? 📋 SELECCIONA UNA OPCIÓN:
   📋 Ver Catálogo Completo      - Lista todos los productos
   🔍 Buscar Productos          - Busca por nombre, descripción o categoría
   📦 Ver Detalles de Producto  - Ve información completa + imágenes
   ──────────────
   ⚙️ Panel de Administración   - Login, crear, actualizar, eliminar productos
   ──────────────
   ❌ Salir
```

## 📋 Funcionalidades

### 👤 Usuario Público
- **Ver Catálogo**: Lista todos los productos en formato tabla
- **Buscar**: Busca productos por nombre, descripción o categoría
- **Detalles**: Ver información completa de un producto incluyendo imágenes

### ⚙️ Panel de Administración
Requiere iniciar sesión con credenciales de admin.

- **Login**: Iniciar sesión como administrador
- **Crear**: Agregar nuevos productos
- **Actualizar**: Modificar productos existentes
- **Eliminar**: Desactivar productos
- **Logout**: Cerrar sesión

## 💡 Características

- ✅ Menú interactivo con navegación por flechas
- ✅ Sistema de autenticación (token guardado automáticamente)
- ✅ Manejo de errores amigable
- ✅ Emojis y colores para mejor experiencia
- ✅ Conexión al backend: https://jandrogen-backend.onrender.com

## 🔧 Configuración

El CLI se conecta por defecto a: `https://jandrogen-backend.onrender.com`

Para usar una URL diferente:
```bash
API_URL=http://localhost:3000 jandrogen
```

## 📝 Notas

- El token de sesión se guarda en `~/.jandrogen_token`
- Las imágenes se muestran como URLs (puedes abrirlas en tu navegador)
- Los comandos de administración requieren autenticación válida
