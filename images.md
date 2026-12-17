# Images: regeneration prompts

Every image in `public/images/` with a prompt to make a replacement (AI generation or a stock search brief). Keep the size and aspect ratio, export WebP at quality ~75 and ≤ ~200 KB, and update `docs/CREDITS.md`. Photos currently come from Pexels (see credits).

Style for the whole set: clean, bright, documentary corporate photography; cool neutral light with a slight blue cast; no visible brand names, logos or readable labels; people in proper PPE where shown; no text overlays.

| File | Size | Used on | Prompt |
| --- | --- | --- | --- |
| `hero-plant.webp` | 1200x900 (4:3) | Home hero | Wide shot inside a modern pharmaceutical manufacturing hall, stainless-steel filling line with glass isolators, two operators in blue cleanroom suits, bright even lighting, shallow depth, room on the left for no text (image sits to the right of the headline). |
| `about-campus.webp` | 1200x800 (3:2) | About story, about header | Exterior of a modern pharmaceutical plant campus in western India at golden hour, clean white and glass buildings, landscaped entrance, clear sky, eye-level, no signage text. |
| `quality-lab.webp` | 1200x800 | Quality page policy block | Quality-control laboratory, analyst in lab coat and gloves working at an HPLC instrument, sample vials in a rack, bright clinical light. |
| `careers-team.webp` | 1200x800 | Careers perks | Diverse young team of Indian professionals in a bright office/lab meeting room, smiling, natural discussion, business casual with lab coats, candid. |
| `facilities/osd-block.webp` | 1200x800 | Infrastructure, home facilities | Oral solid dosage area: tablet compression machine in a cleanroom, operator in coverall, stainless steel, blister packs in the foreground. |
| `facilities/sterile-block.webp` | 1200x800 | Infrastructure | Aseptic injectable filling suite with isolator gloves and vials on a conveyor, cleanroom grade A lighting. |
| `facilities/qc-lab.webp` | 1200x800 | Infrastructure | Rows of analytical instruments in a QC lab with technicians, long perspective, white benches. |
| `facilities/warehouse.webp` | 1200x800 | Infrastructure | Temperature-controlled pharmaceutical warehouse, tall racking with palletised shrink-wrapped cartons, reach truck, cool even light. |
| `facilities/rnd-centre.webp` | 1200x800 | Infrastructure | Formulation R&D scientist working with glassware and a small granulator in a modern lab, close-medium shot. |
| `products/paracetamol-tablets.webp` | 960x720 (4:3) | Product card + detail | White round tablets and an unbranded blister strip on a light grey background, soft studio light, top-down. |
| `products/pantoprazole-tablets.webp` | 960x720 | Product | Yellow enteric-coated oval tablets in a blister strip, plain light background, studio. |
| `products/amoxicillin-capsules.webp` | 960x720 | Product | Two-tone hard gelatin capsules spilling from a plain white bottle on a light background. |
| `products/omeprazole-capsules.webp` | 960x720 | Product | Pink/purple capsules arranged neatly on a pale surface, macro, soft shadow. |
| `products/cough-syrup.webp` | 960x720 | Product | Amber glass syrup bottle (no label text) with a dosing cup, light background. |
| `products/ceftriaxone-injection.webp` | 960x720 | Product | Glass vial of white powder with a flip-off cap and a syringe, clinical blue-white light. |
| `products/ondansetron-injection.webp` | 960x720 | Product | Row of clear glass ampoules on a white surface, macro, cool light. |
| `products/diclofenac-gel.webp` | 960x720 | Product | Plain white aluminium gel tube with a small amount of clear gel squeezed out, light background. |
| `world-dots.svg` | viewBox 360x142 | Presence map mask | Not a photo: generated dot grid of world land (Natural Earth, 2.25° grid, lat 84 to -58, equirectangular). Keep the same projection if regenerated, or the markers (`data/locations.json` geo) will be misplaced. |

Category cards, industries, team and client wall use icons or text wordmarks, so they need no images.
