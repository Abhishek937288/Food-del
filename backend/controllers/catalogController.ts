import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getCatalog = async (_req: Request, res: Response) => {
  try {
    const [menus, foods] = await Promise.all([
      prisma.menuCategory.findMany({
        orderBy: { sortOrder: "asc" },
      }),
      prisma.foodItem.findMany({
        include: { category: true },
      }),
    ]);

    return res.json({
      success: true,
      data: {
        menu_list: menus.map((menu) => ({
          id: menu.id,
          menu_name: menu.name,
          menu_name_display: menu.displayName,
          menu_image: menu.image,
        })),
        food_list: foods
          .sort((first, second) => Number(first.legacyId) - Number(second.legacyId))
          .map((food) => ({
          _id: food.legacyId,
          id: food.id,
          name: food.name,
          image: food.image,
          price: food.price,
          description: food.description,
          category: food.category.name,
        })),
      },
    });
  } catch (error) {
    console.error("Catalog fetch failed:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch catalog data",
    });
  }
};
