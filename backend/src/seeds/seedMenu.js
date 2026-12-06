import '../config/env.js';
import { pathToFileURL } from "node:url";
import sequelize from "../database/init.js";
import { MenuItem, Product, MenuItemIngredient } from "../models/relations.js";
import { PRODUCTS, MENU } from "./menuData.js";
import { lerCardapioTxt } from "./menuTxt.js";

// Cadastra (ou atualiza) os insumos e os pratos no banco.
// Pode ser chamado pelo server.js (seed automático) ou pelo terminal (npm run seed:menu).
// `menu` permite trocar os pratos padrão pelos de um arquivo TXT.
export const seedMenu = async ({ menu = MENU } = {}) => {
  // 1. Insumos (não mexe no estoque dos que já existem)
  const productIds = {};
  for (const [key, data] of Object.entries(PRODUCTS)) {
    const [product] = await Product.findOrCreate({
      where: { name: data.name },
      defaults: data,
    });
    productIds[key] = product.id;
  }

  // 2. Pratos e ficha técnica
  for (const { ingredients, ...dish } of menu) {
    const [menuItem] = await MenuItem.findOrCreate({
      where: { title: dish.title },
      defaults: { ...dish, available: true },
    });
    await menuItem.update(dish);

    // Pratos vindos do TXT não têm ficha técnica: mantém a que já existir
    if (!ingredients) continue;

    // Recria a ficha técnica do prato do zero
    await MenuItemIngredient.destroy({ where: { menuItemId: menuItem.id } });
    await MenuItemIngredient.bulkCreate(
      Object.entries(ingredients).map(([key, qty]) => ({
        menuItemId: menuItem.id,
        productId: productIds[key],
        quantityRequired: qty,
      })),
    );
  }

  return menu.length;
};

// Executado pelo terminal:
//   npm run seed:menu                          -> cardápio padrão (menuData.js)
//   npm run seed:menu -- caminho/cardapio.txt  -> pratos do arquivo TXT
const executadoPeloTerminal =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (executadoPeloTerminal) {
  const arquivoTxt = process.argv[2];

  const rodar = async () => {
    await sequelize.sync();
    const menu = arquivoTxt ? await lerCardapioTxt(arquivoTxt) : MENU;
    const total = await seedMenu({ menu });
    console.log(`✅ Seed do cardápio concluído (${total} pratos).`);
  };

  rodar()
    .catch((error) => {
      console.error("❌ Erro no seed:", error.message);
      process.exitCode = 1;
    })
    .finally(() => sequelize.close());
}
