import "dotenv/config";
import { prisma } from "../lib/prisma";
import { foodSeed, menuSeed } from "../data/menuSeed";

for (const menu of menuSeed) {
  await prisma.menuCategory.upsert({
    where: { name: menu.name },
    update: menu,
    create: menu,
  });
}

for (const food of foodSeed) {
  const category = await prisma.menuCategory.findUniqueOrThrow({
    where: { name: food.category },
  });

  await prisma.foodItem.upsert({
    where: { legacyId: food.legacyId },
    update: {
      name: food.name,
      image: food.image,
      price: food.price,
      description: food.description,
      categoryId: category.id,
    },
    create: {
      legacyId: food.legacyId,
      name: food.name,
      image: food.image,
      price: food.price,
      description: food.description,
      categoryId: category.id,
    },
  });
}

console.log(`Seeded ${menuSeed.length} menu categories and ${foodSeed.length} foods.`);
await prisma.$disconnect();
