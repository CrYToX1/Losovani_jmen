import {
  drawAbilityProjectile,
  drawHeldAbility,
  getAbility
} from "./abilities.js";

const INITIAL_HP = 5;
const IDLE_THRESHOLD_SEC = 4;

function randomFloat(min, max) {
  return min + Math.random() * (max - min);
}

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

export class Arena {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onWinner = typeof callbacks === "function" ? callbacks : callbacks.onWinner;
    this.onEliminate = typeof callbacks === "object" ? callbacks.onEliminate : null;
    this.bubbles = [];
    this.projectiles = [];
    this.sparks = [];
    this.shockwaves = [];
    this.lightningArcs = [];
    this.webThreads = [];
    this.wallSpikes = [];
    this.damagePopups = [];
    this.running = false;
    this.rafId = null;
    this.lastTime = 0;
    this.idleTimer = 0;
    this.speedMultiplier = 1;
  }

  loadStudents(students) {
    this.stop();
    this.projectiles = [];
    this.sparks = [];
    this.shockwaves = [];
    this.lightningArcs = [];
    this.webThreads = [];
    this.wallSpikes = [];
    this.damagePopups = [];
    this.idleTimer = 0;
    this.speedMultiplier = 1;

    const w = this.canvas.width;
    const h = this.canvas.height;
    const radius = students.length > 16 ? 21 : students.length > 10 ? 25 : 29;
    const cols = Math.max(1, Math.ceil(Math.sqrt(students.length)));
    const rows = Math.max(1, Math.ceil(students.length / cols));
    const cellW = (w - 140) / cols;
    const cellH = (h - 140) / rows;

    this.bubbles = students.map((student, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = 70 + cellW * (col + 0.5) + randomFloat(-14, 14);
      const y = 70 + cellH * (row + 0.5) + randomFloat(-14, 14);
      const angle = randomFloat(0, Math.PI * 2);
      const speed = randomFloat(135, 200);
      const ab = getAbility(student.ability);
      const dir = Math.random() < 0.5 ? -1 : 1;

      return {
        id: student.id,
        name: student.name,
        initials: student.initials,
        color: student.color,
        ability: ab.id,
        radius,
        x: Math.min(w - radius - 14, Math.max(radius + 14, x)),
        y: Math.min(h - radius - 14, Math.max(radius + 14, y)),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        hp: INITIAL_HP,
        maxHp: INITIAL_HP,
        regenAccum: 0,
        alive: true,
        cooldown: 0,
        shieldTimer: 0,
        slowTimer: 0,
        poisonTimer: 0,
        poisonTick: 0,
        poisonOwner: null,
        stealthTimer: 0,
        stealthCooldown: randomFloat(1.0, 2.5),
        muzzleFlash: 0,
        weaponAngle: randomFloat(0, Math.PI * 2),
        spinSpeed: ab.spinSpeed * dir,
        attackTimer: randomFloat(0.25, ab.cooldown)
      };
    });

    this.draw();
  }

  start() {
    if (this.running || this.bubbles.filter((b) => b.alive).length < 2) return;
    this.running = true;
    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  tick(now) {
    if (!this.running) return;
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.update(rawDt);
    this.draw();

    const alive = this.bubbles.filter((b) => b.alive);
    if (alive.length <= 1) {
      this.running = false;
      this.onWinner?.(alive[0] || null);
      return;
    }

    this.rafId = requestAnimationFrame((t) => this.tick(t));
  }

  addDamagePopup(x, y, amount, color = "#ef4444") {
    this.damagePopups.push({
      x: x + randomFloat(-10, 10),
      y: y - 16,
      vy: -42,
      text: `-${amount}`,
      color,
      life: 0.7,
      maxLife: 0.7
    });
  }

  spawnSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = randomFloat(0, Math.PI * 2);
      const spd = randomFloat(70, 240);
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: randomFloat(0.18, 0.42),
        maxLife: 0.42,
        color,
        size: randomFloat(2.5, 5)
      });
    }
  }

  spawnShockwave(x, y, color, maxRadius = 46) {
    this.shockwaves.push({
      x,
      y,
      radius: 8,
      maxRadius,
      life: 0.32,
      maxLife: 0.32,
      color
    });
  }

  addLightning(x1, y1, x2, y2, color = "#60a5fa") {
    this.lightningArcs.push({ x1, y1, x2, y2, color, life: 0.22, maxLife: 0.22 });
  }

  spawnWebThread(x1, y1, x2, y2) {
    this.webThreads.push({ x1, y1, x2, y2, life: 0.55, maxLife: 0.55 });
  }

  spawnArenaSpikes(ownerId) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const sides = ["top", "bottom", "left", "right"];
    const side = sides[randomInt(sides.length)];
    for (let k = 0; k < 2; k++) {
      if (side === "top") {
        this.wallSpikes.push({ ownerId, x: randomFloat(60, w - 60), y: 12, angle: Math.PI / 2, life: 4.5 });
      } else if (side === "bottom") {
        this.wallSpikes.push({ ownerId, x: randomFloat(60, w - 60), y: h - 12, angle: -Math.PI / 2, life: 4.5 });
      } else if (side === "left") {
        this.wallSpikes.push({ ownerId, x: 12, y: randomFloat(60, h - 60), angle: 0, life: 4.5 });
      } else {
        this.wallSpikes.push({ ownerId, x: w - 12, y: randomFloat(60, h - 60), angle: Math.PI, life: 4.5 });
      }
    }
  }

  triggerSingleLightning(sourceBubble, hitBubble, alive) {
    const others = alive.filter((b) => b.id !== sourceBubble.id && b.id !== hitBubble.id);
    if (others.length === 0) return;
    const next = others[randomInt(others.length)];
    this.addLightning(hitBubble.x, hitBubble.y, next.x, next.y, "#60a5fa");
    this.applyDamage(next, sourceBubble, 1, { ignoreShield: true, fromLightning: true });
  }

  teleportBubble(bubble) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    this.spawnShockwave(bubble.x, bubble.y, "#818cf8", 48);
    bubble.x = randomFloat(bubble.radius + 20, w - bubble.radius - 20);
    bubble.y = randomFloat(bubble.radius + 20, h - bubble.radius - 20);
    this.spawnShockwave(bubble.x, bubble.y, "#818cf8", 48);
    this.spawnSparks(bubble.x, bubble.y, "#818cf8", 12);
  }

  applyDamage(target, attacker, damage = 1, opts = {}) {
    if (!target.alive) return;
    if (!opts.ignoreCooldown && target.cooldown > 0) return;

    if (target.shieldTimer > 0 && !opts.ignoreShield) {
      this.spawnSparks(target.x, target.y, "#facc15", 6);
      return;
    }

    const bonusFromRing = attacker && attacker.ability === "one_ring" ? 1 : 0;
    const finalDamage = damage + bonusFromRing;

    target.hp -= finalDamage;
    target.cooldown = 0.26;
    this.idleTimer = 0;
    this.speedMultiplier = 1;

    const popupColor = opts.poison ? "#4ade80" : finalDamage > 1 ? "#ef4444" : "#facc15";
    this.addDamagePopup(target.x, target.y, finalDamage, popupColor);
    this.spawnShockwave(target.x, target.y, popupColor, finalDamage > 1 ? 56 : 38);
    this.spawnSparks(target.x, target.y, popupColor, finalDamage > 1 ? 16 : 9);

    if (attacker && !opts.poison) {
      const dx = target.x - attacker.x;
      const dy = target.y - attacker.y;
      const len = Math.hypot(dx, dy) || 1;
      target.vx += (dx / len) * 205;
      target.vy += (dy / len) * 205;

      if (attacker.ability === "excalibur") {
        attacker.shieldTimer = 0.9;
      }

      if (attacker.ability === "frostmourne") {
        target.slowTimer = 1.8;
      }

      if (attacker.ability === "mjolnir" && !opts.fromLightning) {
        const alive = this.bubbles.filter((b) => b.alive);
        this.triggerSingleLightning(attacker, target, alive);
      }

      if (attacker.ability === "stormbreaker" && Math.random() < 0.35) {
        this.teleportBubble(attacker);
      }
    }

    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      this.spawnShockwave(target.x, target.y, target.color, 72);
      this.spawnSparks(target.x, target.y, target.color, 26);
      this.onEliminate?.(target);
    }
  }

  fireCurrentAngle(bubble, alive) {
    const ab = getAbility(bubble.ability);
    const angle = bubble.weaponAngle;
    bubble.muzzleFlash = 0.14;

    if (ab.id === "web_strings") {
      const targets = alive.filter((b) => b.id !== bubble.id);
      if (targets.length > 0) {
        const target = targets[randomInt(targets.length)];
        this.spawnWebThread(bubble.x, bubble.y, target.x, target.y);
        this.applyDamage(target, bubble, ab.damage);
      }
      return;
    }

    if (ab.id === "wall_spikes") {
      this.spawnArenaSpikes(bubble.id);
      return;
    }

    if (ab.kind === "ranged" && ab.projectile) {
      const p = ab.projectile;
      const startX = bubble.x + Math.cos(angle) * (bubble.radius + 14);
      const startY = bubble.y + Math.sin(angle) * (bubble.radius + 14);
      this.spawnSparks(startX, startY, ab.accent, 6);

      if (p.type === "wand_spell") {
        const spellKind = ["lightning", "slow", "heavy"][randomInt(3)];
        const spellColor = spellKind === "lightning" ? "#60a5fa" : spellKind === "slow" ? "#22d3ee" : "#c084fc";
        this.projectiles.push({
          ownerId: bubble.id,
          type: "wand_spell",
          spellKind,
          color: spellColor,
          damage: spellKind === "heavy" ? 3 : 2,
          x: startX,
          y: startY,
          vx: Math.cos(angle) * p.speed,
          vy: Math.sin(angle) * p.speed,
          angle,
          radius: p.radius,
          life: p.life,
          trail: []
        });
      } else if (p.type === "grav_prop") {
        const pullAngle = randomFloat(0, Math.PI * 2);
        const pullX = bubble.x + Math.cos(pullAngle) * 140;
        const pullY = bubble.y + Math.sin(pullAngle) * 140;
        this.addLightning(bubble.x, bubble.y, pullX, pullY, "#fb923c");
        this.projectiles.push({
          ownerId: bubble.id,
          type: p.type,
          color: p.color,
          damage: p.damage,
          x: startX,
          y: startY,
          vx: Math.cos(angle) * p.speed,
          vy: Math.sin(angle) * p.speed,
          angle,
          radius: p.radius,
          life: p.life,
          trail: []
        });
      } else {
        this.projectiles.push({
          ownerId: bubble.id,
          type: p.type,
          color: p.color,
          damage: p.damage,
          x: startX,
          y: startY,
          vx: Math.cos(angle) * p.speed,
          vy: Math.sin(angle) * p.speed,
          angle,
          radius: p.radius,
          life: p.life,
          trail: []
        });
      }
    } else {
      const tip = this.getAbilityTip(bubble);
      this.spawnSparks(tip.x, tip.y, ab.accent, 3);
    }
  }

  getAbilityTip(b) {
    const ab = getAbility(b.ability);
    const reach = b.radius + ab.reach;
    return {
      x: b.x + Math.cos(b.weaponAngle) * reach,
      y: b.y + Math.sin(b.weaponAngle) * reach
    };
  }

  update(rawDt) {
    this.idleTimer += rawDt;
    if (this.idleTimer >= IDLE_THRESHOLD_SEC) {
      this.speedMultiplier = 2;
    }

    const dt = rawDt * this.speedMultiplier;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const alive = this.bubbles.filter((b) => b.alive);

    for (const b of alive) {
      const ab = getAbility(b.ability);
      if (b.cooldown > 0) b.cooldown = Math.max(0, b.cooldown - dt);
      if (b.shieldTimer > 0) b.shieldTimer = Math.max(0, b.shieldTimer - dt);
      if (b.slowTimer > 0) b.slowTimer = Math.max(0, b.slowTimer - dt);
      if (b.muzzleFlash > 0) b.muzzleFlash = Math.max(0, b.muzzleFlash - dt);

      if (ab.regenRate > 0 && b.hp < b.maxHp) {
        b.regenAccum += ab.regenRate * dt;
        if (b.regenAccum >= 1) {
          const heal = Math.floor(b.regenAccum);
          b.regenAccum -= heal;
          b.hp = Math.min(b.maxHp, b.hp + heal);
        }
      }

      if (b.poisonTimer > 0) {
        b.poisonTimer = Math.max(0, b.poisonTimer - dt);
        b.poisonTick -= dt;
        if (b.poisonTick <= 0) {
          b.poisonTick = 0.85;
          const poisonAttacker = alive.find((o) => o.id === b.poisonOwner) || null;
          this.applyDamage(b, poisonAttacker, 1, { ignoreCooldown: true, poison: true });
          if (!b.alive) continue;
        }
      }

      if (b.ability === "one_ring") {
        if (b.stealthTimer > 0) {
          b.stealthTimer = Math.max(0, b.stealthTimer - dt);
        } else {
          b.stealthCooldown -= dt;
          if (b.stealthCooldown <= 0) {
            b.stealthTimer = 1.5;
            b.stealthCooldown = 3.2;
          }
        }
      }

      b.weaponAngle += b.spinSpeed * dt;

      b.attackTimer -= dt;
      if (b.attackTimer <= 0) {
        this.fireCurrentAngle(b, alive);
        b.attackTimer = ab.cooldown;
      }

      const speedScale = b.slowTimer > 0 ? 0.55 : 1.0;
      const spd = Math.hypot(b.vx, b.vy);
      if (spd < 115) {
        const ang = Math.atan2(b.vy, b.vx) || randomFloat(0, Math.PI * 2);
        b.vx = Math.cos(ang) * 145;
        b.vy = Math.sin(ang) * 145;
      } else if (spd > 265) {
        b.vx = (b.vx / spd) * 265;
        b.vy = (b.vy / spd) * 265;
      }

      b.x += b.vx * speedScale * dt;
      b.y += b.vy * speedScale * dt;

      if (b.x - b.radius < 10) {
        b.x = 10 + b.radius;
        b.vx = Math.abs(b.vx);
      } else if (b.x + b.radius > w - 10) {
        b.x = w - 10 - b.radius;
        b.vx = -Math.abs(b.vx);
      }

      if (b.y - b.radius < 10) {
        b.y = 10 + b.radius;
        b.vy = Math.abs(b.vy);
      } else if (b.y + b.radius > h - 10) {
        b.y = h - 10 - b.radius;
        b.vy = -Math.abs(b.vy);
      }
    }

    for (let i = this.wallSpikes.length - 1; i >= 0; i--) {
      const sp = this.wallSpikes[i];
      sp.life -= dt;
      for (const b of alive) {
        if (b.id === sp.ownerId) continue;
        if (Math.hypot(b.x - sp.x, b.y - sp.y) <= b.radius + 14) {
          const owner = alive.find((o) => o.id === sp.ownerId) || null;
          this.applyDamage(b, owner, 2);
          sp.life = 0;
          break;
        }
      }
      if (sp.life <= 0) this.wallSpikes.splice(i, 1);
    }

    for (let i = 0; i < alive.length; i++) {
      for (let j = i + 1; j < alive.length; j++) {
        const a = alive[i];
        const b = alive[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius;

        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const velAlongNormal = rvx * nx + rvy * ny;
          if (velAlongNormal < 0) {
            const impulse = -velAlongNormal;
            a.vx -= impulse * nx;
            a.vy -= impulse * ny;
            b.vx += impulse * nx;
            b.vy += impulse * ny;
          }

          this.spawnSparks((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, "#ffffff", 4);
        }

        const abA = getAbility(a.ability);
        const abB = getAbility(b.ability);

        if (abA.id === "blade_orbit") {
          for (let k = 0; k < 3; k++) {
            const ang = a.weaponAngle + (k * Math.PI * 2) / 3;
            const bx = a.x + Math.cos(ang) * (a.radius + 11);
            const by = a.y + Math.sin(ang) * (a.radius + 11);
            if (Math.hypot(bx - b.x, by - b.y) <= b.radius + 7) {
              this.applyDamage(b, a, abA.damage);
            }
          }
        } else if (abA.kind === "melee") {
          const tipA = this.getAbilityTip(a);
          if (Math.hypot(tipA.x - b.x, tipA.y - b.y) <= b.radius + 6) {
            this.applyDamage(b, a, abA.damage, { ignoreShield: a.ability === "excalibur" });
          }
        }

        if (abB.id === "blade_orbit") {
          for (let k = 0; k < 3; k++) {
            const ang = b.weaponAngle + (k * Math.PI * 2) / 3;
            const bx = b.x + Math.cos(ang) * (b.radius + 11);
            const by = b.y + Math.sin(ang) * (b.radius + 11);
            if (Math.hypot(bx - a.x, by - a.y) <= a.radius + 7) {
              this.applyDamage(a, b, abB.damage);
            }
          }
        } else if (abB.kind === "melee") {
          const tipB = this.getAbilityTip(b);
          if (Math.hypot(tipB.x - a.x, tipB.y - a.y) <= a.radius + 6) {
            this.applyDamage(a, b, abB.damage, { ignoreShield: b.ability === "excalibur" });
          }
        }
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 8) p.trail.shift();
      p.life -= dt;

      if (p.type === "bfg_orb") {
        for (const target of alive) {
          if (target.id === p.ownerId) continue;
          if (Math.hypot(target.x - p.x, target.y - p.y) <= target.radius + 48) {
            this.addLightning(p.x, p.y, target.x, target.y, "#4ade80");
          }
        }
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle = Math.atan2(p.vy, p.vx);

      let deflected = false;
      for (const defender of alive) {
        if (defender.id === p.ownerId || defender.ability !== "lightsaber") continue;
        const tip = this.getAbilityTip(defender);
        if (Math.hypot(tip.x - p.x, tip.y - p.y) <= p.radius + 12) {
          p.ownerId = defender.id;
          p.vx = -p.vx * 1.15;
          p.vy = -p.vy * 1.15;
          p.life = 1.2;
          deflected = true;
          this.spawnSparks(p.x, p.y, "#22d3ee", 10);
          break;
        }
      }
      if (deflected) continue;

      let hitTarget = null;
      for (const target of alive) {
        if (target.id === p.ownerId) continue;
        if (Math.hypot(target.x - p.x, target.y - p.y) <= target.radius + p.radius) {
          hitTarget = target;
          break;
        }
      }

      if (hitTarget) {
        const owner = alive.find((o) => o.id === p.ownerId) || null;
        if (p.type === "bfg_orb") {
          this.spawnShockwave(p.x, p.y, "#22c55e", 95);
          for (const target of alive) {
            if (target.id === p.ownerId) continue;
            if (Math.hypot(target.x - p.x, target.y - p.y) <= target.radius + 85) {
              this.applyDamage(target, owner, p.damage);
            }
          }
        } else {
          this.applyDamage(hitTarget, owner, p.damage);
          if (p.type === "poison_dart") {
            hitTarget.poisonTimer = 3.2;
            hitTarget.poisonTick = 0.85;
            hitTarget.poisonOwner = p.ownerId;
          }
          if (p.type === "wand_spell" && p.spellKind === "slow") {
            hitTarget.slowTimer = 2.0;
          }
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.life <= 0 || p.x < 0 || p.x > w || p.y < 0 || p.y > h) {
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      const progress = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.radius = 8 + (sw.maxRadius - 8) * progress;
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].life -= dt;
      if (this.lightningArcs[i].life <= 0) this.lightningArcs.splice(i, 1);
    }

    for (let i = this.webThreads.length - 1; i >= 0; i--) {
      this.webThreads[i].life -= dt;
      if (this.webThreads[i].life <= 0) this.webThreads[i].splice(i, 1);
    }

    for (let i = this.damagePopups.length - 1; i >= 0; i--) {
      const pop = this.damagePopups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      if (pop.life <= 0) this.damagePopups.splice(i, 1);
    }
  }

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "#243554";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.45, 0, Math.PI * 2);
    ctx.stroke();

    if (this.speedMultiplier > 1) {
      ctx.fillStyle = "#f87171";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("2× RYCHLOST", w - 16, 14);
    }

    for (const sp of this.wallSpikes) {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);
      ctx.fillStyle = "#84cc16";
      ctx.beginPath();
      ctx.moveTo(-6, -7);
      ctx.lineTo(13, 0);
      ctx.lineTo(-6, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (const wt of this.webThreads) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, wt.life / wt.maxLife) * 0.75;
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wt.x1, wt.y1);
      ctx.lineTo(wt.x2, wt.y2);
      ctx.stroke();
      ctx.restore();
    }

    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife) * 0.7;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const arc of this.lightningArcs) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, arc.life / arc.maxLife);
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      const midX = (arc.x1 + arc.x2) * 0.5 + randomFloat(-14, 14);
      const midY = (arc.y1 + arc.y2) * 0.5 + randomFloat(-14, 14);
      ctx.lineTo(midX, midY);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.projectiles) {
      drawAbilityProjectile(ctx, p);
    }

    for (const b of this.bubbles) {
      if (!b.alive) continue;

      const ab = getAbility(b.ability);
      const isStealthed = b.stealthTimer > 0;

      ctx.save();
      if (isStealthed) {
        ctx.globalAlpha = 0.22;
      }

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.weaponAngle * 0.5);
      ctx.strokeStyle = b.poisonTimer > 0 ? "#4ade80" : ab.accent;
      ctx.globalAlpha = isStealthed ? 0.15 : 0.45;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      drawHeldAbility(ctx, b);

      if (b.muzzleFlash > 0) {
        const fx = b.x + Math.cos(b.weaponAngle) * (b.radius + 14);
        const fy = b.y + Math.sin(b.weaponAngle) * (b.radius + 14);
        ctx.fillStyle = ab.accent;
        ctx.beginPath();
        ctx.arc(fx, fy, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      const grad = ctx.createRadialGradient(
        b.x - b.radius * 0.35,
        b.y - b.radius * 0.35,
        b.radius * 0.1,
        b.x,
        b.y,
        b.radius
      );
      grad.addColorStop(0, "#ffffffaa");
      grad.addColorStop(0.25, b.poisonTimer > 0 ? "#16a34a" : b.color);
      grad.addColorStop(1, "#020617aa");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      if (b.shieldTimer > 0) {
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.lineWidth = 2.5;
      ctx.strokeStyle = b.cooldown > 0
        ? "#ef4444"
        : b.poisonTimer > 0
          ? "#4ade80"
          : b.slowTimer > 0
            ? "#38bdf8"
            : "#ffffff";
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = `800 ${Math.round(b.radius * 0.58)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.initials, b.x, b.y + 1);

      const barW = b.radius * 1.45;
      const barH = 6;
      const bx = b.x - barW / 2;
      const by = b.y - b.radius - 12;
      const ratio = b.hp / b.maxHp;

      ctx.fillStyle = "rgba(2, 6, 23, 0.55)";
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = b.poisonTimer > 0
        ? "#4ade80"
        : ratio > 0.5
          ? "#22c55e"
          : ratio > 0.25
            ? "#eab308"
            : "#ef4444";
      ctx.fillRect(bx, by, barW * ratio, barH);

      ctx.restore();
    }

    for (const pop of this.damagePopups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.font = "900 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 4;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}