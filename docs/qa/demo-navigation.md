# BeyondOrbit preview check

From the repository root, run `npm ci`, then `npm run build` and `npm run preview`. Open the local URL printed by Vite.

1. Navigate from Home to Console, Pipeline and Metrics. Check that each view replaces the previous one and remains accessible through the navigation.
2. Visit Applications and Governance, then return to Home. Look for stale content from the previous view.
3. Repeat at 390 px width. Check that opening the menu and choosing an item leaves the destination usable.
4. Inspect the Network panel for missing images in the production preview. Record the view, viewport width and failing asset path for each error.

Compare the same route under `npm run dev` to isolate failures that occur only in the built preview.
