# TIDELEDGER

One dawn, one estuary, every cast priced by the tide.

A complete fishing game in plain static files: three spots (Reed Shallows,
Old Pier, Deep Channel), a tide clock that moves six species between them,
three readable bite patterns, a tension fight where you hold and release to
keep the needle in the green, and a day ledger that counts, weighs and
prices every catch — plus a tackle shop whose gear changes cast reach, bait
depth and the width of the green band.

Play: serve `game/` with any static server and open `index.html`.
Keys: 1/2/3 spots, SPACE cast / strike / hold to reel, S sell, K keep,
L ledger & shop, 4/5/6 buy gear, R new dawn. Mouse works too.

Source layout: `game/src/` holds one module per job — tide, spots, species,
cast, bite, fight, ledger, shop, render-water, render-fish, hud, input,
main. No network requests, no libraries.
