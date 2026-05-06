import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const addToCart = async (req: Request, res: Response) => {
  try {
    const { foodItemId, quantity = 1 } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!foodItemId) {
      return res.status(400).json({
        success: false,
        message: "foodItemId is required",
      });
    }

    // Find or create cart
    let cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }

    // Check if item already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_foodItemId: {
          cartId: cart.id,
          foodItemId,
        },
      },
    });

    if (existingItem) {
      // Update quantity
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      // Create new item
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          foodItemId,
          quantity,
        },
      });
    }

    return res.json({
      success: true,
      message: "Item added to cart",
    });
  } catch (error) {
    console.error("Add to cart failed:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add item to cart",
    });
  }
};

export const removeFromCart = async (req: Request, res: Response) => {
  try {
    const { foodItemId, quantity = 1 } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!foodItemId) {
      return res.status(400).json({
        success: false,
        message: "foodItemId is required",
      });
    }

    // Find cart
    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    // Find item
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_foodItemId: {
          cartId: cart.id,
          foodItemId,
        },
      },
    });

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not in cart",
      });
    }

    const newQuantity = existingItem.quantity - quantity;

    if (newQuantity <= 0) {
      // Remove item
      await prisma.cartItem.delete({
        where: { id: existingItem.id },
      });
    } else {
      // Update quantity
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    }

    return res.json({
      success: true,
      message: "Item removed from cart",
    });
  } catch (error) {
    console.error("Remove from cart failed:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove item from cart",
    });
  }
};

export const getCart = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            foodItem: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    if (!cart) {
      return res.json({
        success: true,
        data: [],
      });
    }

    const cartItems = cart.items.map((item) => ({
      id: item.id,
      foodItemId: item.foodItemId,
      name: item.foodItem.name,
      image: item.foodItem.image,
      price: item.foodItem.price,
      description: item.foodItem.description,
      category: item.foodItem.category.name,
      quantity: item.quantity,
      total: item.quantity * item.foodItem.price,
    }));

    return res.json({
      success: true,
      data: cartItems,
    });
  } catch (error) {
    console.error("Get cart failed:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart",
    });
  }
};
