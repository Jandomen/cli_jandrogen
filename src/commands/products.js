const { api } = require('../config/api');
const { styles, emojis, getCategoryEmoji } = require('../utils/colors');
const Table = require('cli-table3');

const listProducts = async (args) => {
  try {
    const category = args.category || args.c;
    const active = args.active !== 'false';
    
    const params = {};
    if (category) params.category = category;
    if (!active || args.all) params.active = true;

    console.log(emojis.list, styles.title('Cargando productos...'));
    
    const response = await api.get('/api/products', { params });
    const data = response.data;
    const products = data.products || data;

    if (!products || products.length === 0) {
      console.log(styles.warning('⚠️ No se encontraron productos.'));
      return;
    }

    console.log(styles.success(`\n✅ Se encontraron ${products.length} producto(s)\n`));

    const table = new Table({
      head: ['#', 'Nombre', 'Categoría', 'Precio', 'Stock'],
      colWidths: [3, 35, 12, 12, 8]
    });

    products.forEach((p, i) => {
      const emoji = getCategoryEmoji(p.category);
      table.push([
        i + 1,
        p.name.substring(0, 33),
        `${emoji} ${p.category || 'other'}`,
        `$${p.priceUSD}`,
        p.stock > 0 ? p.stock : styles.error('Agotado')
      ]);
    });

    console.log(table.toString());
    console.log(styles.muted(`\n💡 Usa "jandrogen details <id>" para ver más detalles`));
    console.log(styles.muted(`💡 Usa "jandrogen search <termino>" para buscar`));
    
  } catch (error) {
    console.log(styles.error(`\n${emojis.cross} ${error.message}`));
    process.exit(1);
  }
};

const searchProducts = async (query) => {
  if (!query) {
    console.log(styles.warning('⚠️ Debes proporcionar un término de búsqueda.'));
    console.log(styles.info('💡 Uso: jandrogen search <termino>'));
    return;
  }

  try {
    console.log(emojis.search, styles.title(`Buscando "${query}"...`));
    
    const response = await api.get('/api/products');
    const data = response.data;
    const products = data.products || data;
    
    const searchLower = query.toLowerCase();
    const results = products.filter(p => 
      p.name.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower) ||
      (p.category && p.category.toLowerCase().includes(searchLower))
    );

    if (results.length === 0) {
      console.log(styles.warning(`\n⚠️ No se encontraron productos para "${query}"`));
      return;
    }

    console.log(styles.success(`\n✅ Se encontraron ${results.length} resultado(s)\n`));

    const table = new Table({
      head: ['#', 'Nombre', 'Categoría', 'Precio'],
      colWidths: [3, 40, 15, 12]
    });

    results.forEach((p, i) => {
      const emoji = getCategoryEmoji(p.category);
      table.push([
        i + 1,
        p.name.substring(0, 38),
        `${emoji} ${p.category || 'other'}`,
        `$${p.priceUSD}`
      ]);
    });

    console.log(table.toString());
    console.log(styles.muted(`\n💡 Usa "jandrogen details <id>" para ver los detalles`));
    
  } catch (error) {
    console.log(styles.error(`\n${emojis.cross} ${error.message}`));
    process.exit(1);
  }
};

const getProductDetails = async (productId) => {
  if (!productId) {
    console.log(styles.warning('⚠️ Debes proporcionar el ID del producto.'));
    console.log(styles.info('💡 Uso: jandrogen details <id>'));
    return;
  }

  try {
    console.log(emojis.details, styles.title('Cargando detalles...'));
    
    const response = await api.get(`/api/products/${productId}`);
    const product = response.data;

    console.log(styles.success('\n✅ Producto encontrado\n'));
    console.log(styles.label('📦 Nombre:'), styles.product(product.name));
    console.log(styles.label('🏷️  Slug:'), product.slug);
    console.log(styles.label('📁 Categoría:'), `${getCategoryEmoji(product.category)} ${product.category || 'other'}`);
    console.log(styles.label('💵 Precio:'), styles.price(`$${product.priceUSD} USD`));
    console.log(styles.label('📊 Stock:'), product.stock > 0 ? styles.stock(product.stock) : styles.error('Agotado'));
    console.log(styles.label('⏱️  Días de fabricación:'), product.manufactureDays);
    console.log(styles.label('✅ Estado:'), product.active ? styles.success('Activo') : styles.error('Inactivo'));
    console.log(styles.label('📝 Descripción:'));
    console.log(styles.muted('   ' + product.description));

    if (product.images && product.images.length > 0) {
      console.log(styles.label('\n🖼️  Imágenes:'));
      product.images.forEach((img, i) => {
        console.log(styles.url(`   ${i + 1}. ${img}`));
      });
    }

    console.log(styles.muted(`\n📅 Creado: ${new Date(product.createdAt).toLocaleString()}`));
    console.log(styles.muted(`🔄 Actualizado: ${new Date(product.updatedAt).toLocaleString()}`));
    
  } catch (error) {
    if (error.message.includes('404')) {
      console.log(styles.error(`\n${emojis.cross} Producto no encontrado. Verifica el ID.`));
    } else {
      console.log(styles.error(`\n${emojis.cross} ${error.message}`));
    }
    process.exit(1);
  }
};

module.exports = { listProducts, searchProducts, getProductDetails };
