import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";

const parsePrice = (price: unknown) => {
  const parsed = Number(price);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const getNextLegacyId = async () => {
  // legacyId is stored as a string in DB, so we can't safely rely on lexicographic ordering.
  // We compute the next numeric legacyId to avoid collisions.
  const items = await prisma.foodItem.findMany({
    select: { legacyId: true },
  });

  const maxLegacyId = items.reduce((max, item) => {
    const value = Number.parseInt(item.legacyId, 10);
    return Number.isFinite(value) && value > max ? value : max;
  }, 0);

  return (maxLegacyId + 1).toString();
};

const isLegacyIdUniqueViolation = (error: any) => {
  return (
    error?.code === "P2002" &&
    (typeof error?.meta?.target === "string"
      ? error?.meta?.target === "legacyId"
      : Array.isArray(error?.meta?.target) &&
        error?.meta?.target.includes("legacyId"))
  );
};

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

export const addDish = async (req: Request, res: Response) => {
  try {
    const { name, description, price, categoryName, image } = req.body;

    if (!name || !description || !image || !categoryName) {
      return res.status(400).json({
        success: false,
        message: "name, description, image, and categoryName are required",
      });
    }

    const parsedPrice = parsePrice(price);
    if (parsedPrice === null) {
      return res.status(400).json({
        success: false,
        message: "price must be a positive integer",
      });
    }

    let category = await prisma.menuCategory.findUnique({
      where: { name: categoryName },
    });

    if (!category) {
      category = await prisma.menuCategory.create({
        data: { name: categoryName, image: "default.png" },
      });
    }

    // legacyId is unique; if two admins add dishes at the same time,
    // we can collide. We retry a couple times when that specific error happens.
    let lastError: unknown = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const nextLegacyId = await getNextLegacyId();

        const newFood = await prisma.foodItem.create({
          data: {
            name,
            description,
            price: parsedPrice,
            image,
            categoryId: category.id,
            legacyId: nextLegacyId,
          },
        });

        return res.json({
          success: true,
          message: "Dish added successfully",
          data: newFood,
        });
      } catch (error) {
        lastError = error;
        if (isLegacyIdUniqueViolation(error)) {
          continue;
        }
        throw error;
      }
    }

    return res.status(409).json({
      success: false,
      message: "Failed to add dish due to legacyId conflict. Please try again.",
    });
  } catch (error) {
    console.error("Add dish failed:", error);
    res.status(500).json({ success: false, message: "Error adding dish" });
  }
};

export const updateDish = async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Dish id is required",
      });
    }
    const { name, description, price, categoryName, image } = req.body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (image !== undefined) updateData.image = image;

    if (price !== undefined) {
      const parsedPrice = parsePrice(price);
      if (parsedPrice === null) {
        return res.status(400).json({
          success: false,
          message: "price must be a positive integer",
        });
      }
      updateData.price = parsedPrice;
    }

    if (categoryName) {
      let category = await prisma.menuCategory.findUnique({
        where: { name: categoryName },
      });
      if (!category) {
        category = await prisma.menuCategory.create({
          data: { name: categoryName, image: "default.png" },
        });
      }
      updateData.categoryId = category.id;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const updatedFood = await prisma.foodItem.update({
      where: { id },
      data: updateData,
    });

    res.json({ success: true, message: "Dish updated successfully", data: updatedFood });
  } catch (error) {
    console.error("Update dish failed:", error);
    res.status(500).json({ success: false, message: "Error updating dish" });
  }
};

export const deleteDish = async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Dish id is required",
      });
    }
    await prisma.foodItem.delete({
      where: { id },
    });
    res.json({ success: true, message: "Dish deleted successfully" });
  } catch (error) {
    console.error("Delete dish failed:", error);
    res.status(500).json({ success: false, message: "Error deleting dish" });
  }
};
