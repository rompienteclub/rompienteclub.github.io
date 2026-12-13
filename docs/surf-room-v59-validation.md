# The Surf Room V59 — validation baseline

Status: NOT approved for production. Base main commit: `be4159846cbd6ab1359494efc5d983ffe6542ed2`.

Original HTML SHA-256: `27d30484333c6e36580420e044377961b4b50363043af3d0c27121f25470efc8`. Size: 37,200,638 bytes. All 60 unique embedded images decoded; all three inline JavaScript blocks passed Node syntax checks. No visual or geometry changes authorized. The second integration archive was not attached.

## Integration contract
- Separate `/surf-room/` route; normal catalog remains authoritative. No preload, prefetch, iframe or 3D scripts on the main page.
- Add only an optional ordinary link after validation. Preserve all existing scripts and content.
- Catalog IDs verified in main index: r01, r04, r05, r06, r08, r09, r11, r15, r18, r19, r20, r21, r22, r23. Blue Tide and Grey Coast remain in main catalog.
- Remove or isolate residual demo commerce. Return to official catalog for all purchases.

## Open technical issues
- Embedded asset transfer size; extract original bytes without lossy re-encoding if runtime tests support it.
- Direct product switch can retain previous HD textures; clear previous active product before assigning next.
- Fallback removes DOM without explicit complete observer/GPU lifecycle cleanup.

## Release gates
- Browser navigation was blocked by environment policy for file and localhost; no WebGL runtime pass claimed. Public URL also unavailable from this environment; source review is not deployment verification.
- Test original assets with WebGL and Canvas, all 14 products, 360 rotation, six departments, context loss, repeated product changes, keyboard/touch, viewport widths 320/390/768/1440; measure real mid-range phone performance.
- Confirm deep links and actual catalog stock/reservations, music, counter, campaigns, animations and mobile regression against baseline. No real reservation submissions during tests.
- Confirm deployment source before any merge. No merge or production publication without owner approval.
