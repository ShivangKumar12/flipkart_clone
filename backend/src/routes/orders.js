const express = require('express');
const prisma = require('../prisma');
const { authMiddleware } = require('../middleware/auth');
const { sendOrderConfirmationEmail } = require('../services/email');
const router = express.Router();

// Auth middleware
router.use(authMiddleware);

// Place an order (Checkout)
router.post('/', async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ error: 'Shipping address is required' });
    }

    // 1. Fetch user's cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // 2. Calculate total amount
    let totalAmount = 0;
    const orderItemsData = cartItems.map(item => {
      totalAmount += item.product.price * item.quantity;
      return {
        productId: item.productId,
        quantity: item.quantity,
        priceAtPurchase: item.product.price,
      };
    });

    // 3. Create the order and transfer items in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create new order
      const newOrder = await tx.order.create({
        data: {
          userId: req.userId,
          totalAmount,
          shippingAddress,
          orderItems: {
            create: orderItemsData
          }
        },
        include: {
          orderItems: {
            include: { product: true }
          }
        }
      });

      // Clear the user's cart
      await tx.cartItem.deleteMany({
        where: { userId: req.userId }
      });

      return newOrder;
    });

    // 4. Send confirmation email (non-blocking)
    try {
      const user = await prisma.user.findUnique({ where: { id: req.userId } });
      if (user?.email) {
        sendOrderConfirmationEmail(order, user.email, user.name);
      }
    } catch (emailErr) {
      console.error('Email send failed (non-critical):', emailErr.message);
    }

    res.status(201).json(order);
  } catch (error) {
    console.error('Error placing order:', error);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// Get order details by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id, userId: req.userId },
      include: {
        orderItems: {
          include: { product: true }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
});

// Get all orders for the user (Order history)
router.get('/', async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        orderItems: {
          include: { product: true }
        }
      }
    });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

module.exports = router;
