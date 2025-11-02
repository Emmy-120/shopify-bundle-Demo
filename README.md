# Shopify Custom Product Bundle — Demo

Demo code for a Shopify theme section that allows customers to build product bundles with live price updates.

## Features
- Up to 4 products in a bundle
- Quantity controls per item
- Client-side discount demo: 10% off when total quantity >= 3
- Two add-to-cart modes:
  - Multiple line items (default)
  - Single bundle product (create a product in the admin and set it in the section settings)

## Install
1. In your Shopify development store duplicate a theme or create a new unpublished theme.
2. Copy `sections/product-bundle.liquid` and `snippets/bundle-form.liquid` into your theme files.
3. Upload `assets/bundle.js` and `assets/bundle.css`.
4. In Theme Editor, add the "Product bundle" section to a product or page and select the products to include.
5. (Optional) Create a hidden "Bundle" product in Shopify admin and set it in section settings to use the single-line bundle behavior.

## Notes
- This demo uses Liquid's `all_products` object for simplicity. For very large catalogs use metafields or the Storefront API.
- The discount logic is client-side demo only and should be complemented with server-side discounts or Shopify Scripts/Discounts for production.

## License
MIT
