export const ABILITY_CATALOG = {
  mjolnir: {
    id: "mjolnir",
    label: "Mjölnir",
    kind: "melee",
    damage: 2,
    cooldown: 0.95,
    reach: 18,
    spinSpeed: 6.5,
    accent: "#60a5fa",
    projectile: null
  },
  excalibur: {
    id: "excalibur",
    label: "Excalibur",
    kind: "melee",
    damage: 1,
    cooldown: 0.85,
    reach: 20,
    spinSpeed: 7.2,
    accent: "#facc15",
    projectile: null
  },
  lightsaber: {
    id: "lightsaber",
    label: "Světelný meč",
    kind: "melee",
    damage: 1,
    cooldown: 0.7,
    reach: 22,
    spinSpeed: 9.0,
    accent: "#22d3ee",
    projectile: null
  },
  blade_orbit: {
    id: "blade_orbit",
    label: "Kruh dýk",
    kind: "orbit",
    damage: 1,
    cooldown: 0.65,
    reach: 20,
    spinSpeed: 7.8,
    accent: "#cbd5e1",
    projectile: null
  },
  poison_fang: {
    id: "poison_fang",
    label: "Jedovatý hrot",
    kind: "ranged",
    damage: 1,
    cooldown: 1.0,
    reach: 14,
    spinSpeed: 6.8,
    accent: "#4ade80",
    projectile: {
      type: "poison_dart",
      speed: 370,
      radius: 6,
      life: 1.4,
      damage: 1,
      color: "#22c55e"
    }
  },
  web_strings: {
    id: "web_strings",
    label: "Pavučinová vlákna",
    kind: "beam",
    damage: 1,
    cooldown: 1.25,
    reach: 14,
    spinSpeed: 5.2,
    accent: "#e2e8f0",
    projectile: null
  },
  wall_spikes: {
    id: "wall_spikes",
    label: "Bodce arény",
    kind: "spikes",
    damage: 2,
    cooldown: 1.4,
    reach: 14,
    spinSpeed: 6.0,
    accent: "#84cc16",
    projectile: null
  },
  elder_wand: {
    id: "elder_wand",
    label: "Bezová hůlka",
    kind: "ranged",
    damage: 2,
    cooldown: 1.35,
    reach: 14,
    spinSpeed: 5.5,
    accent: "#c084fc",
    projectile: {
      type: "wand_spell",
      speed: 380,
      radius: 7,
      life: 1.45,
      damage: 2
    }
  },
  frostmourne: {
    id: "frostmourne",
    label: "Frostmourne",
    kind: "melee",
    damage: 1,
    cooldown: 0.9,
    reach: 19,
    spinSpeed: 6.8,
    accent: "#38bdf8",
    projectile: null
  },
  one_ring: {
    id: "one_ring",
    label: "Prsten moci",
    kind: "ring",
    damage: 2,
    cooldown: 1.1,
    reach: 14,
    spinSpeed: 7.5,
    accent: "#f59e0b",
    projectile: null
  },
  bfg_9000: {
    id: "bfg_9000",
    label: "BFG 9000",
    kind: "ranged",
    damage: 3,
    cooldown: 2.2,
    reach: 16,
    spinSpeed: 4.2,
    accent: "#4ade80",
    projectile: {
      type: "bfg_orb",
      speed: 250,
      radius: 13,
      life: 1.8,
      damage: 3,
      color: "#22c55e"
    }
  },
  stormbreaker: {
    id: "stormbreaker",
    label: "Stormbreaker",
    kind: "melee",
    damage: 2,
    cooldown: 1.0,
    reach: 21,
    spinSpeed: 7.0,
    accent: "#818cf8",
    projectile: null
  },
  gungnir: {
    id: "gungnir",
    label: "Gungnir",
    kind: "ranged",
    damage: 1,
    cooldown: 1.15,
    reach: 16,
    spinSpeed: 6.6,
    accent: "#fbbf24",
    projectile: {
      type: "gungnir_spear",
      speed: 390,
      radius: 6,
      life: 1.5,
      damage: 1,
      color: "#f59e0b"
    }
  },
  gravity_gun: {
    id: "gravity_gun",
    label: "Gravity Gun",
    kind: "ranged",
    damage: 2,
    cooldown: 1.5,
    reach: 15,
    spinSpeed: 5.8,
    accent: "#fb923c",
    projectile: {
      type: "grav_prop",
      speed: 440,
      radius: 8,
      life: 1.35,
      damage: 2,
      color: "#f97316"
    }
  }
};

export const ABILITY_LIST = Object.values(ABILITY_CATALOG);

export function getAbility(id) {
  return ABILITY_CATALOG[id] || ABILITY_CATALOG.mjolnir;
}

export function pickRandomAbilityId(excludeId = null) {
  const pool = excludeId
    ? ABILITY_LIST.filter((a) => a.id !== excludeId)
    : ABILITY_LIST;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

export function drawHeldAbility(ctx, bubble) {
  const ab = getAbility(bubble.ability);

  if (ab.id === "blade_orbit") {
    for (let k = 0; k < 3; k++) {
      const ang = bubble.weaponAngle + (k * Math.PI * 2) / 3;
      const dist = bubble.radius + 11;
      const dx = bubble.x + Math.cos(ang) * dist;
      const dy = bubble.y + Math.sin(ang) * dist;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(ang);
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(-4, -3.5);
      ctx.lineTo(11, 0);
      ctx.lineTo(-4, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  const dist = bubble.radius + 10;
  const wx = bubble.x + Math.cos(bubble.weaponAngle) * dist;
  const wy = bubble.y + Math.sin(bubble.weaponAngle) * dist;

  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(bubble.weaponAngle);

  switch (ab.id) {
    case "mjolnir": {
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(5, -7, 10, 14);
      ctx.strokeStyle = "#60a5fa";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(5, -7, 10, 14);
      break;
    }
    case "excalibur": {
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 6);
      ctx.stroke();
      break;
    }
    case "lightsaber": {
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(1, 0);
      ctx.stroke();
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1, 0);
      ctx.lineTo(20, 0);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(19, 0);
      ctx.stroke();
      break;
    }
    case "poison_fang": {
      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.arc(15, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "web_strings": {
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.lineTo(12, 0);
      ctx.lineTo(-2, 6);
      ctx.stroke();
      break;
    }
    case "wall_spikes": {
      ctx.fillStyle = "#84cc16";
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(13, 0);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "elder_wand": {
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(15, 0);
      ctx.stroke();
      ctx.fillStyle = "#c084fc";
      ctx.beginPath();
      ctx.arc(16, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "frostmourne": {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, -5);
      ctx.lineTo(2, 5);
      ctx.stroke();
      break;
    }
    case "one_ring": {
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(4, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "bfg_9000": {
      ctx.fillStyle = "#475569";
      ctx.fillRect(-4, -6, 16, 12);
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(13, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "stormbreaker": {
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
      ctx.fillStyle = "#818cf8";
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(17, -11);
      ctx.lineTo(17, 11);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "gungnir": {
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(14, -4);
      ctx.lineTo(23, 0);
      ctx.lineTo(14, 4);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "gravity_gun": {
      ctx.fillStyle = "#64748b";
      ctx.fillRect(-4, -5, 13, 10);
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(9, -6);
      ctx.lineTo(16, -3);
      ctx.moveTo(9, 6);
      ctx.lineTo(16, 3);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function drawAbilityProjectile(ctx, proj) {
  if (proj.trail && proj.trail.length > 1) {
    ctx.save();
    for (let i = 0; i < proj.trail.length; i++) {
      const t = proj.trail[i];
      const ratio = (i + 1) / proj.trail.length;
      ctx.globalAlpha = ratio * 0.35;
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.arc(t.x, t.y, proj.radius * ratio * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(proj.x, proj.y);
  ctx.rotate(proj.angle);

  if (proj.type === "bfg_orb" || proj.type === "wand_spell" || proj.type === "poison_dart") {
    ctx.fillStyle = proj.color;
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (proj.type === "grav_prop") {
    ctx.fillStyle = "#f97316";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.strokeRect(-7, -7, 14, 14);
  } else {
    ctx.strokeStyle = proj.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(7, -3.5);
    ctx.lineTo(15, 0);
    ctx.lineTo(7, 3.5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}