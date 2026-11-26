Put local development images in `public/images/product/<product-id>/main.webp`.
Product IDs are defined in `src/data/products.ts`. Production uploads use the
private server-side API and the public Supabase Storage bucket configured by
`SUPABASE_STORAGE_BUCKET`.
