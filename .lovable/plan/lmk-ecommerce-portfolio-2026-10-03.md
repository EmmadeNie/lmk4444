# LMK ecommerce portfolio

## Goal
Build a dark, multi-page portfolio and shop for LMK that clearly separates tattoo work, installations, general projects, and products while keeping one compact visual identity.

## Pages and experience
- **Home:** Recreate the selected Systematic Brutalism composition with the underlined LMK logo, broken-grid tattoo lead, discipline split, project index, and premium shop preview.
- **LMKtattoo:** Image-led, asymmetric gallery using all supplied tattoo photographs, with simple categories and large artwork viewing.
- **LMKinstallations:** A distinct spatial-art page prepared for future installation imagery and project details without inventing finished works.
- **Projects:** A general indexed portfolio that can combine every discipline and clearly identifies each project type.
- **Shop:** A premium dark storefront with product browsing, product details, and a working local cart experience. Products and prices will be clearly presented as sample content until real inventory is provided.
- **Shared navigation:** Compact LMK identity with discipline-specific names, mobile navigation, active states, and direct access to the cart.

## Visual system
- Archivo Black for severe display typography; Hind for supporting text.
- Near-black base and soft-white copy.
- `#2D3F54` for structural surfaces and rules.
- `#028183` for discipline/navigation identity.
- `#00D4C6` for interactive, selected, and focus states.
- `#3C93FA` for project metadata and cool highlights.
- `#F26716` only for commerce actions, prices, editions, and rare emphasis.
- Centralize every role as a semantic token so the palette can be changed later in one place.
- Keep edges sharp or subtly rounded, with clipped reveals and restrained motion.

## Content and assets
- Upload the ten supplied tattoo photographs into the project asset flow and use them as the real gallery content.
- Avoid fabricated biography, location, availability, installation titles, or contact details.
- Label any temporary shop catalogue content as sample inventory.

## Technical details
- Add separate TanStack routes for `/tattoo`, `/installations`, `/projects`, and `/shop`, each with unique sharing metadata.
- Build reusable site navigation, LMK logo, project index, gallery, product card, cart drawer, and footer pieces.
- Keep the cart in browser state for this version; no checkout provider or permanent stock system is included.
- Verify desktop and mobile layouts, image rendering, navigation, gallery interaction, and cart behavior in the running preview.
