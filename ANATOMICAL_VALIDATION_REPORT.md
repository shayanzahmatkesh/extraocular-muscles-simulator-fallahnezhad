# Anatomical Validation Report

**Subject:** Human Right Orbit (OD) Extraocular Muscles & Cranial Nerves  
**Prepared By:** Shayan Zahmatkesh  
**Supervisor:** Dr. Somaye Fallahnezhad  
**Expert Sign-Off Status:** **Pending formal review** (automated programmatic checks do not substitute for professor-level anatomical verification).

## Checklist
1. **Number of muscles (7):** 4 recti (SR, IR, MR, LR), 2 obliques (SO, IO), 1 eyelid elevator (LPS). — *Verified by unit test.*
2. **Origins:** Four recti originate at Annulus of Zinn; SO superomedial to optic canal; IO anteromedial maxillary floor; LPS lesser wing of sphenoid. — *Implemented in `src/anatomy/constants.ts`.*
3. **Insertions & Spiral of Tillaux:** MR 5.5 mm, IR 6.5 mm, LR 6.9 mm, SR 7.7 mm from limbus. — *Verified ascending order & outside sclera radius by unit test.*
4. **SO tendon & Trochlea:** Belly runs anteriorly to fixed superomedial trochlea pulley; tendon reflects posterolaterally beneath SR to posterosuperolateral sclera. — *Implemented & visually verified in Superior View.*
5. **Annulus of Zinn:** Encircling optic canal & medial superior orbital fissure; CN III & VI pass inside, CN IV passes outside. — *Implemented.*
6. **LPS vs. Globe Rotation:** LPS animates upper eyelid & superior tarsal plate independently; does not rotate eyeball. — *Verified by unit test.*
7. **Innervation:** LR6, SO4, CN III Superior Division (SR, LPS), CN III Inferior Division (MR, IR, IO + parasympathetic ciliary ganglion). — *Verified by unit test.*
8. **Position-Dependent Actions:** SR/IR vertical leverage peaks in abduction; IO/SO vertical leverage peaks in adduction. — *Verified by unit test.*
9. **Gaze Orientation (OD Anterior View):** Abduction (`−X`), Adduction (`+X`), Elevation (`+Y`), Depression (`−Y`), Intorsion (12 o'clock `+X`), Extorsion (12 o'clock `−X`). — *Verified by unit test.*
10. **Dynamic Wrapping:** Geodesic spherical wrap keeps muscle paths outside sclera radius `R`. — *Verified by unit test.*
