import '../config/env.js';
import { pathToFileURL } from "node:url";
import { Op } from "sequelize";
import sequelize from "../database/init.js";
import Table from "../models/Table.model.js";
import { createTableData } from "./tableData.js";

// Cria as mesas do restaurante. Pode ser chamado pelo server.js (seed automático)
// ou pelo terminal (npm run seed:tables).
export const seedTables = async () => {
  const TABLES = createTableData();

  for (const table of TABLES) {
    await Table.findOrCreate({
      where: { number: table.number },
      defaults: { status: table.status },
    });
  }

  await Table.destroy({
    where: { number: { [Op.gt]: TABLES[TABLES.length - 1].number } },
  });

  return TABLES.length;
};

const executadoPeloTerminal =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (executadoPeloTerminal) {
  sequelize
    .sync()
    .then(seedTables)
    .then((total) => console.log(`✅ Seed de mesas concluído (${total} mesas).`))
    .catch((e) => {
      console.error(`❌ Erro no seed de mesas: ${e.message}`);
      process.exitCode = 1;
    })
    .finally(() => sequelize.close());
}
