// fight.js — the tension fight: hold to reel, release to give line. Keep the
// needle in the green band while the fish runs; red snaps, slack throws the hook.
export function createFight(species, kg, distanceM, gear) {
  return {
    species, kg,
    distance: distanceM,
    tension: 0.45, // 0 slack .. 1 snapped
    greenLo: gear.line ? 0.34 : 0.42,
    greenHi: gear.line ? 0.78 : 0.7,
    strain: 0, // accumulated time in the red
    slack: 0, // accumulated time near slack
    runPhase: Math.random() * Math.PI * 2,
    landed: false, lost: null,
  };
}

export function updateFight(fight, dt, holding, t) {
  if (fight.landed || fight.lost) return fight;
  const power = fight.species.fight * (0.55 + fight.kg / 6);
  // The fish surges in runs; holding reels it closer but loads the line.
  const surge = Math.max(0, Math.sin(t * 1.7 + fight.runPhase)) * power;
  const reel = holding ? 0.62 : -0.3;
  fight.tension += (reel * 0.55 + surge * 0.5 - 0.16) * dt;
  fight.tension = Math.max(0, Math.min(1.05, fight.tension));

  const inGreen = fight.tension >= fight.greenLo && fight.tension <= fight.greenHi;
  if (inGreen) fight.distance -= dt * (2.6 + (holding ? 1.6 : 0));
  else if (fight.tension < fight.greenLo) fight.distance += dt * surge * 2.2; // it takes line back
  else fight.distance -= dt * 0.7; // winning, but the line is screaming

  fight.strain = fight.tension > 0.88 ? fight.strain + dt : Math.max(0, fight.strain - dt * 2);
  fight.slack = fight.tension < 0.1 ? fight.slack + dt : Math.max(0, fight.slack - dt * 2);
  if (fight.strain > 0.9) fight.lost = 'the line snapped at the knot';
  if (fight.slack > 1.4) fight.lost = 'slack line — the hook fell out';
  if (fight.distance <= 1.2) { fight.distance = 0; fight.landed = true; }
  return fight;
}

export function tensionLabel(fight) {
  if (fight.tension > 0.88) return 'LINE SCREAMING';
  if (fight.tension >= fight.greenLo && fight.tension <= fight.greenHi) return 'in the green — gaining';
  if (fight.tension < 0.12) return 'SLACK — reel!';
  return fight.tension > fight.greenHi ? 'too tight — ease off' : 'give it a turn of reel';
}
