#!/usr/bin/env node

const inquirer = require('inquirer');
const { api, setAuthToken, getAuthToken } = require('./config/api');
const { styles, emojis, getCategoryEmoji } = require('./utils/colors');
const Table = require('cli-table3');
const fs = require('fs');
const path = require('path');

const TOKEN_FILE = path.join(process.env.HOME || process.env.USERPROFILE, '.jandrogen_token');

const clear = () => console.clear();

const showBanner = () => {
  console.log(styles.title(`
╔══════════════════════════════════════════════════════════════╗
║           🛒 JANDROGEN CLI v1.0.0 - Terminal Store           ║
║                    📡 Conectado al Servidor                  ║
╚══════════════════════════════════════════════════════════════════╝
  `));
};

const saveToken = (token) => {
  try {
    fs.writeFileSync(TOKEN_FILE, token, { mode: 0o600 });
  } catch (e) {}
};

const loadToken = () => {
  try {
    if (fs.existsSync(TOKEN_FILE)) {
      return fs.readFileSync(TOKEN_FILE, 'utf8').trim();
    }
  } catch (e) {}
  return null;
};

let productsCache = [];

const loadProducts = async () => {
  try {
    const response = await api.get('/api/products');
    const data = response.data;
    productsCache = data.products || data;
    return productsCache;
  } catch (error) {
    console.log(styles.error(`\n${emojis.cross} ${error.message}`));
    return [];
  }
};

const listProductsMenu = async () => {
  clear();
  showBanner();
  
  const products = await loadProducts();
  
  if (!products || products.length === 0) {
    console.log(styles.warning('\n⚠️ No se encontraron productos.'));
    await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
    return;
  }

  const table = new Table({
    head: ['#', 'Nombre', 'Categoría', 'Precio', 'Stock'],
    colWidths: [3, 40, 12, 12, 8]
  });

  products.forEach((p, i) => {
    const emoji = getCategoryEmoji(p.category);
    table.push([
      i + 1,
      p.name.substring(0, 38),
      `${emoji} ${p.category || 'other'}`,
      `$${p.priceUSD}`,
      p.stock > 0 ? p.stock : styles.error('Agotado')
    ]);
  });

  console.log(styles.success(`\n✅ Se encontraron ${products.length} producto(s)\n`));
  console.log(table.toString());

  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: styles.label('\n📋 ACCIÓN:'),
      choices: [
        { name: `📦 Ver detalles de un producto`, value: 'details' },
        { name: `🔍 Buscar productos`, value: 'search' },
        { name: `⬅️ Volver al menú principal`, value: 'back' }
      ]
    }
  ]);

  if (action === 'details') {
    await viewProductDetails(products);
  } else if (action === 'search') {
    await searchProductsMenu(products);
  }
};

const viewProductDetails = async (products) => {
  if (!products || products.length === 0) {
    console.log(styles.warning('⚠️ No hay productos para mostrar.'));
    return;
  }

  const choices = products.map((p, i) => ({
    name: `${i + 1}. ${p.name} - $${p.priceUSD}`,
    value: p._id
  }));

  const { productId } = await inquirer.prompt([
    {
      type: 'list',
      name: 'productId',
      message: styles.label('📦 Selecciona un producto:'),
      choices: choices
    }
  ]);

  clear();
  showBanner();

  const product = products.find(p => p._id === productId);
  
  if (!product) {
    console.log(styles.error('\n❌ Producto no encontrado.'));
  } else {
    console.log(styles.success('\n✅ Producto encontrado\n'));
    console.log(styles.label('📦 Nombre:'), styles.product(product.name));
    console.log(styles.label('🏷️  Slug:'), product.slug);
    console.log(styles.label('📁 Categoría:'), `${getCategoryEmoji(product.category)} ${product.category || 'other'}`);
    console.log(styles.label('💵 Precio:'), styles.price(`$${product.priceUSD} USD`));
    console.log(styles.label('📊 Stock:'), product.stock > 0 ? styles.stock(product.stock) : styles.error('Agotado'));
    console.log(styles.label('⏱️  Días de fabricación:'), product.manufactureDays);
    console.log(styles.label('✅ Estado:'), product.active ? styles.success('Activo') : styles.error('Inactivo'));
    console.log(styles.label('\n📝 Descripción:'));
    console.log(styles.muted('   ' + product.description));

    if (product.images && product.images.length > 0) {
      console.log(styles.label('\n🖼️  Imágenes:'));
      product.images.forEach((img, i) => {
        console.log(styles.url(`   ${i + 1}. ${img}`));
      });
    }
  }

  await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
};

const searchProductsMenu = async (currentProducts) => {
  clear();
  showBanner();

  const { query } = await inquirer.prompt([
    { type: 'input', name: 'query', message: styles.label('🔍 Buscar productos:'), validate: (v) => v.length > 0 }
  ]);

  const searchLower = query.toLowerCase();
  const results = currentProducts.filter(p => 
    p.name.toLowerCase().includes(searchLower) ||
    p.description.toLowerCase().includes(searchLower) ||
    (p.category && p.category.toLowerCase().includes(searchLower))
  );

  if (results.length === 0) {
    console.log(styles.warning(`\n⚠️ No se encontraron resultados para "${query}"`));
    await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
    return;
  }

  console.log(styles.success(`\n✅ ${results.length} resultado(s) encontrado(s)\n`));

  const table = new Table({
    head: ['#', 'Nombre', 'Categoría', 'Precio'],
    colWidths: [3, 45, 15, 12]
  });

  results.forEach((p, i) => {
    const emoji = getCategoryEmoji(p.category);
    table.push([
      i + 1,
      p.name.substring(0, 43),
      `${emoji} ${p.category || 'other'}`,
      `$${p.priceUSD}`
    ]);
  });

  console.log(table.toString());

  const { viewDetail } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'viewDetail',
      message: styles.label('\n¿Deseas ver los detalles de algún producto?'),
      default: false
    }
  ]);

  if (viewDetail) {
    await viewProductDetails(results);
  }
};

const adminLogin = async () => {
  clear();
  showBanner();
  
  console.log(styles.title('\n🔐 PANEL DE ADMINISTRACIÓN - LOGIN\n'));

  const { username, password } = await inquirer.prompt([
    { type: 'input', name: 'username', message: '👤 Usuario admin:', validate: (v) => v.length > 0 },
    { type: 'password', name: 'password', message: '🔑 Contraseña:', mask: '*', validate: (v) => v.length > 0 }
  ]);

  try {
    console.log(styles.info('\n⏳ Verificando credenciales...'));
    const response = await api.post('/api/auth/login', { username, password });
    const authToken = response.data.token;

    setAuthToken(authToken);
    saveToken(authToken);

    console.log(styles.success('\n✅ ¡Login exitoso!'));
    await new Promise(r => setTimeout(r, 1500));
    return true;
  } catch (error) {
    console.log(styles.error(`\n${emojis.cross} ${error.response?.data?.message || error.message}`));
    await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
    return false;
  }
};

const adminLogout = async () => {
  try {
    fs.unlinkSync(TOKEN_FILE);
  } catch (e) {}

  setAuthToken(null);
  console.log(styles.success('\n✅ Sesión cerrada correctamente.'));
  await new Promise(r => setTimeout(r, 1000));
};

const checkAuth = () => {
  const token = getAuthToken() || loadToken();
  if (token) {
    setAuthToken(token);
    return true;
  }
  return false;
};

const createProduct = async () => {
  clear();
  showBanner();
  console.log(styles.title('\n✨ CREAR NUEVO PRODUCTO\n'));

  const answers = await inquirer.prompt([
    { type: 'input', name: 'name', message: '📦 Nombre del producto:', validate: (v) => v.length > 0 },
    { type: 'input', name: 'description', message: '📝 Descripción:', validate: (v) => v.length > 0 },
    { 
      type: 'list', 
      name: 'category', 
      message: '📁 Categoría:', 
      choices: ['pem', 'storage', 'components', 'infra', 'mobile', 'other'],
      default: 'other'
    },
    { type: 'number', name: 'priceUSD', message: '💵 Precio (USD):', validate: (v) => v >= 0 },
    { type: 'number', name: 'stock', message: '📊 Stock:', default: 0 },
    { type: 'number', name: 'manufactureDays', message: '⏱️ Días de fabricación:', default: 7 },
    { type: 'input', name: 'images', message: '🖼️ URLs de imágenes (separadas por coma):', validate: (v) => v.length > 0 }
  ]);

  const productData = {
    name: answers.name,
    slug: answers.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    description: answers.description,
    category: answers.category,
    priceUSD: answers.priceUSD,
    stock: answers.stock,
    manufactureDays: answers.manufactureDays,
    images: answers.images.split(',').map(i => i.trim()).filter(i => i)
  };

  if (productData.images.length === 0) {
    console.log(styles.error('\n❌ Debes proporcionar al menos una imagen.'));
    await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
    return;
  }

  try {
    console.log(styles.info('\n⏳ Creando producto...'));
    const response = await api.post('/api/products/create', productData);
    console.log(styles.success('\n✅ Producto creado exitosamente!'));
    console.log(styles.muted(`📦 ID: ${response.data._id}`));
  } catch (error) {
    console.log(styles.error(`\n${emojis.cross} ${error.response?.data?.message || error.message}`));
  }

  await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
};

const updateProduct = async () => {
  const products = await loadProducts();
  
  if (!products || products.length === 0) {
    console.log(styles.warning('⚠️ No hay productos para actualizar.'));
    await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
    return;
  }

  const choices = products.map((p, i) => ({
    name: `${i + 1}. ${p.name} - $${p.priceUSD}`,
    value: p._id
  }));

  const { productId } = await inquirer.prompt([
    {
      type: 'list',
      name: 'productId',
      message: styles.label('📝 Selecciona el producto a actualizar:'),
      choices: choices
    }
  ]);

  const current = products.find(p => p._id === productId);

  const answers = await inquirer.prompt([
    { type: 'input', name: 'name', message: `📦 Nombre (${current.name}):`, default: current.name },
    { type: 'input', name: 'description', message: `📝 Descripción:`, default: current.description },
    { 
      type: 'list', 
      name: 'category', 
      message: `📁 Categoría (${current.category}):`, 
      choices: ['pem', 'storage', 'components', 'infra', 'mobile', 'other'],
      default: current.category
    },
    { type: 'number', name: 'priceUSD', message: `💵 Precio (${current.priceUSD}):`, default: current.priceUSD },
    { type: 'number', name: 'stock', message: `📊 Stock (${current.stock}):`, default: current.stock },
    { type: 'number', name: 'manufactureDays', message: `⏱️ Días (${current.manufactureDays}):`, default: current.manufactureDays },
    { type: 'input', name: 'images', message: `🖼️ Imágenes:`, default: current.images.join(', ') },
    { type: 'confirm', name: 'active', message: `✅ Activo:`, default: current.active }
  ]);

  const productData = {
    name: answers.name,
    description: answers.description,
    category: answers.category,
    priceUSD: answers.priceUSD,
    stock: answers.stock,
    manufactureDays: answers.manufactureDays,
    images: answers.images.split(',').map(i => i.trim()).filter(i => i),
    active: answers.active
  };

  try {
    console.log(styles.info('\n⏳ Actualizando producto...'));
    await api.put(`/api/products/${productId}`, productData);
    console.log(styles.success('\n✅ Producto actualizado exitosamente!'));
  } catch (error) {
    console.log(styles.error(`\n${emojis.cross} ${error.response?.data?.message || error.message}`));
  }

  await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
};

const deleteProduct = async () => {
  const products = await loadProducts();
  
  if (!products || products.length === 0) {
    console.log(styles.warning('⚠️ No hay productos para eliminar.'));
    await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
    return;
  }

  const choices = products.map((p, i) => ({
    name: `${i + 1}. ${p.name} - $${p.priceUSD}`,
    value: p._id
  }));

  const { productId } = await inquirer.prompt([
    {
      type: 'list',
      name: 'productId',
      message: styles.label('🗑️ Selecciona el producto a eliminar:'),
      choices: choices
    }
  ]);

  const { confirm } = await inquirer.prompt([
    { type: 'confirm', name: 'confirm', message: styles.warning('⚠️ ¿Estás seguro de eliminar este producto?'), default: false }
  ]);

  if (!confirm) {
    console.log(styles.info('Operación cancelada.'));
    await new Promise(r => setTimeout(r, 1000));
    return;
  }

  try {
    console.log(styles.info('\n⏳ Eliminando producto...'));
    await api.delete(`/api/products/${productId}`);
    console.log(styles.success('\n✅ Producto eliminado exitosamente!'));
  } catch (error) {
    console.log(styles.error(`\n${emojis.cross} ${error.response?.data?.message || error.message}`));
  }

  await inquirer.prompt([{ type: 'input', name: 'enter', message: styles.muted('\n📤 Presiona Enter para volver...') }]);
};

const adminMenu = async () => {
  while (true) {
    clear();
    showBanner();

    const isLoggedIn = checkAuth();
    const statusText = isLoggedIn 
      ? styles.success('✅ Sesión activa') 
      : styles.warning('⚠️ No has iniciado sesión');

    console.log(styles.label('\n⚙️  PANEL DE ADMINISTRACIÓN\n'));
    console.log(styles.muted(`   Estado: ${statusText}\n`));

    const choices = isLoggedIn 
      ? [
          { name: `✨ Crear nuevo producto`, value: 'create' },
          { name: `📝 Actualizar producto`, value: 'update' },
          { name: `🗑️ Eliminar producto`, value: 'delete' },
          { name: `📋 Ver todos los productos`, value: 'list' },
          new inquirer.Separator(),
          { name: `🚪 Cerrar sesión`, value: 'logout' },
          { name: `⬅️ Volver al menú principal`, value: 'back' }
        ]
      : [
          { name: `🔑 Iniciar sesión`, value: 'login' },
          new inquirer.Separator(),
          { name: `⬅️ Volver al menú principal`, value: 'back' }
        ];

    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: styles.label('📋 ACCIÓN:'),
        choices: choices
      }
    ]);

    if (action === 'back') {
      return;
    } else if (action === 'login') {
      const success = await adminLogin();
      if (!success) continue;
    } else if (action === 'logout') {
      await adminLogout();
    } else if (action === 'create') {
      await createProduct();
    } else if (action === 'update') {
      await updateProduct();
    } else if (action === 'delete') {
      await deleteProduct();
    } else if (action === 'list') {
      await listProductsMenu();
    }
  }
};

const mainMenu = async () => {
  const token = loadToken();
  if (token) {
    setAuthToken(token);
  }

  while (true) {
    clear();
    showBanner();

    const isAdmin = checkAuth();
    const adminText = isAdmin 
      ? styles.success('🔑 Modo Administrador') 
      : styles.muted('🔓 Usuario Público');

    console.log(styles.muted(`\n   ${adminText} • ${new Date().toLocaleString()}\n`));

    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: styles.label('📋 SELECCIONA UNA OPCIÓN:'),
        choices: [
          { name: `📋 Ver Catálogo Completo`, value: 'list' },
          { name: `🔍 Buscar Productos`, value: 'search' },
          { name: `📦 Ver Detalles de Producto`, value: 'details' },
          new inquirer.Separator(),
          { name: `⚙️ Panel de Administración`, value: 'admin' },
          new inquirer.Separator(),
          { name: `❌ Salir`, value: 'exit' }
        ]
      }
    ]);

    if (action === 'list') {
      await listProductsMenu();
    } else if (action === 'search') {
      const products = await loadProducts();
      await searchProductsMenu(products);
    } else if (action === 'details') {
      const products = await loadProducts();
      await viewProductDetails(products);
    } else if (action === 'admin') {
      await adminMenu();
    } else if (action === 'exit') {
      clear();
      console.log(styles.title('\n🛒 ¡Gracias por usar JANDROGEN CLI! Hasta pronto.\n'));
      process.exit(0);
    }
  }
};

mainMenu().catch(err => {
  console.error(styles.error('\n💥 Error crítico:'), err.message);
  process.exit(1);
});
