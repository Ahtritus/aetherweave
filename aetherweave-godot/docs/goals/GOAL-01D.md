# G01-D · Character fidelity and combat feel

Use the isolated skinned Weaver pilot as an evaluation fixture. The normal player and rival use the motion checkpoint rigs for the environmental release. The pilot has a deforming mesh, cloak weights, right-hand staff, weapon and left-hand book attachment conventions, an equipment point and a staff emission origin. Compare it with the existing silhouette at the normal camera before promoting any rig. [Asset library](../../assets/library/README.md)

- [ ] Review full-body motion, face, hands, clothing, hair, cloak separation, attachment alignment and movement at the current game camera.
- [ ] Build an AnimationTree prototype for idle, locomotion, sprint, jump anticipation, flight, landing, dodge, casting, hit, stagger and death. Use in-place clips and keep movement, hit and cast timing in the actor and field systems.
- [ ] Check foot offsets, planted steps, dodge and cast latency, staff crown placement and sustained casting blends on the same input recordings.
- [ ] Compare Duskfang gallop, committed lunge, snap and recovery, then compare rival mage spacing, spell tells, evasion and counterplay in Weavers' Field.
- [ ] Record native and browser frame cost, character and texture budgets, source and export regressions, and player review before promoting a rig.
