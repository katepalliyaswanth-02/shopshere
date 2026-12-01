# ShopSphere Shopping Cart Architecture

## Objective

Build a reusable, persistent and responsive shopping cart
using Next.js, React and TypeScript.

## Technology

- React Context API
- React useReducer
- Custom React hooks
- Browser localStorage
- TypeScript
- Tailwind CSS
- Node.js automated testing

## Architecture

Presentation:
- Header
- ProductCard
- Cart Page
- CartItem
- CartSummary
- CartEmptyState
- QuantityControl

State management:
- CartContext
- CartProvider
- useCart
- cartReducer

Business logic:
- cartUtils
- Cart configuration
- TypeScript cart models

Persistence:
- cartStorage
- Browser localStorage

## Cart Data Model

Persist only:
- Product ID
- Quantity

Resolve product details from the current product catalog.

## Business Rules

1. Each product ID appears once in the cart.
2. Adding an existing product increases its quantity.
3. Minimum quantity is 1.
4. Maximum quantity is 10.
5. Out-of-stock products cannot be added.
6. Invalid product IDs are rejected.
7. Invalid quantities are rejected.
8. Removing a product deletes its cart entry.
9. Clearing the cart removes every item.
10. Cart totals use current product catalog prices.
11. Invalid or corrupted storage is handled safely.
12. Cart data is restored after browser refresh.
13. Saved products are reconciled with the current catalog.

## Storage

Key: shopsphere-cart
Schema version: 1

## Security and Limitations

Browser storage is not a trusted source for payments,
inventory validation or final order pricing.

The current cart is a frontend implementation.
Backend validation will be introduced in a future phase.

## Testing

- Cart reducer tests
- Quantity validation tests
- Price calculation tests
- Storage validation tests
- Browser interaction tests
- Responsive layout tests
- Production build tests
