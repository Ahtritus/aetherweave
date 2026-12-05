# G01-D · Character fidelity and combat feel

Press **F1** in the new review build to switch the player between the skinned Weaver and the procedural reference in the normal scene. The skinned rig plays in-place clips from actor state and places the existing staff at the visible right-hand grip. The field uses its crown for formation and collision checks. The rival still uses the motion checkpoint rig. [Playable review](../evidence/skinned-weaver-playable/README.md)

- [ ] Review full-body motion, face, hands, clothing, hair, cloak separation, attachment alignment and movement at the current game camera.
- [ ] Build an AnimationTree prototype for idle, locomotion, sprint, jump anticipation, flight, landing, dodge, casting, hit, stagger and death. Use in-place clips and keep movement, hit and cast timing in the actor and field systems.
- [ ] Check foot offsets, planted steps, dodge and cast latency, staff crown placement and sustained casting blends on the same input recordings.
- [ ] Compare Duskfang gallop, committed lunge, snap and recovery, then compare rival mage spacing, spell tells, evasion and counterplay in Weavers' Field.
- [ ] Record native and browser frame cost, character and texture budgets, source and export regressions, and player review before promoting a rig.
