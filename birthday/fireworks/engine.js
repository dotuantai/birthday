'use strict';

// Adapted from Caleb Miller's Fireworks. See birthday/credits.txt.
// Physics, shell recipes, spark effects and pooled particles are local to this scene.
function createBirthdayFireworks(trails, main, options, name, onBurst, playSound) {
  const trailsCtx = trails.getContext('2d');
  const mainCtx = main.getContext('2d');
  const palette = (options.colors || []).filter(c => /^#[a-f\d]{6}$/i.test(c));
  const COLOR = { Red: '#ff4778', Green: '#53ffb4', Blue: '#46bdff', Purple: '#cc74ff',
    Gold: '#ffbf36', White: '#ffffff' };
  const INVISIBLE = '_INVISIBLE_';
  const COLOR_CODES = [...new Set([...Object.values(COLOR), ...palette])];
  const COLOR_CODES_W_INVIS = [...COLOR_CODES, INVISIBLE];
  const PI_2 = Math.PI * 2, PI_HALF = Math.PI * .5, GRAVITY = .9;
  const choose = a => a[Math.floor(Math.random() * a.length)];
  let quality, isLowQuality, isHighQuality, width, height, unit, currentFrame = 0;
  let currentGroup, nextGroup = 0, afterglow = 0;
  const groups = new Set(), flights = [], figures = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Get a random color.
  function randomColorSimple() {
    return COLOR_CODES[(Math.random() * COLOR_CODES.length) | 0];
  }

  // Get a random color, with some customization options available.
  let lastColor;
  function randomColor(options) {
    const notSame = options && options.notSame;
    const notColor = options && options.notColor;
    const limitWhite = options && options.limitWhite;
    let color = randomColorSimple();

    // limit the amount of white chosen randomly
    if (limitWhite && color === COLOR.White && Math.random() < 0.6) {
      color = randomColorSimple();
    }

    if (notSame) {
      while (color === lastColor) {
        color = randomColorSimple();
      }
    } else if (notColor) {
      while (color === notColor) {
        color = randomColorSimple();
      }
    }

    lastColor = color;
    return color;
  }

  function whiteOrGold() {
    return Math.random() < 0.5 ? COLOR.Gold : COLOR.White;
  }

  // Shell helpers
  function makePistilColor(shellColor) {
    return shellColor === COLOR.White || shellColor === COLOR.Gold
      ? randomColor({ notColor: shellColor })
      : whiteOrGold();
  }

  // Unique shell types
  const crysanthemumShell = (size = 1) => {
    const glitter = Math.random() < 0.25;
    const singleColor = Math.random() < 0.72;
    const color = singleColor
      ? randomColor({ limitWhite: true })
      : [randomColor(), randomColor({ notSame: true })];
    const pistil = singleColor && Math.random() < 0.42;
    const pistilColor = pistil && makePistilColor(color);
    const secondColor =
      singleColor && (Math.random() < 0.2 || color === COLOR.White)
        ? pistilColor || randomColor({ notColor: color, limitWhite: true })
        : null;
    const streamers = !pistil && color !== COLOR.White && Math.random() < 0.42;
    let starDensity = glitter ? 1.1 : 1.25;
    if (isLowQuality) starDensity *= 0.8;
    if (isHighQuality) starDensity = 1.2;
    return {
      shellSize: size,
      spreadSize: 300 + size * 100,
      starLife: 900 + size * 200,
      starDensity,
      color,
      secondColor,
      glitter: glitter ? "light" : "",
      glitterColor: whiteOrGold(),
      pistil,
      pistilColor,
      streamers,
    };
  };

  const ghostShell = (size = 1) => {
    // Extend crysanthemum shell
    const shell = crysanthemumShell(size);
    // Ghost effect can be fast, so extend star life
    shell.starLife *= 1.5;
    // Ensure we always have a single color other than white
    let ghostColor = randomColor({ notColor: COLOR.White });
    // Always use streamers, and sometimes a pistil
    shell.streamers = true;
    const pistil = Math.random() < 0.42;
    const pistilColor = pistil && makePistilColor(ghostColor);
    // Ghost effect - transition from invisible to chosen color
    shell.color = INVISIBLE;
    shell.secondColor = ghostColor;
    // We don't want glitter to be spewed by invisible stars, and we don't currently
    // have a way to transition glitter state. So we'll disable it.
    shell.glitter = "";

    return shell;
  };

  const strobeShell = (size = 1) => {
    const color = randomColor({ limitWhite: true });
    return {
      shellSize: size,
      spreadSize: 280 + size * 92,
      starLife: 1100 + size * 200,
      starLifeVariation: 0.4,
      starDensity: 1.1,
      color,
      glitter: "light",
      glitterColor: COLOR.White,
      strobe: true,
      strobeColor: Math.random() < 0.5 ? COLOR.White : null,
      pistil: Math.random() < 0.5,
      pistilColor: makePistilColor(color),
    };
  };

  const palmShell = (size = 1) => {
    const color = randomColor();
    const thick = Math.random() < 0.5;
    return {
      shellSize: size,
      color,
      spreadSize: 250 + size * 75,
      starDensity: thick ? 0.15 : 0.4,
      starLife: 1800 + size * 200,
      glitter: thick ? "thick" : "heavy",
    };
  };

  const ringShell = (size = 1) => {
    const color = randomColor();
    const pistil = Math.random() < 0.75;
    return {
      shellSize: size,
      ring: true,
      color,
      spreadSize: 300 + size * 100,
      starLife: 900 + size * 200,
      starCount: 2.2 * PI_2 * (size + 1),
      pistil,
      pistilColor: makePistilColor(color),
      glitter: !pistil ? "light" : "",
      glitterColor: color === COLOR.Gold ? COLOR.Gold : COLOR.White,
      streamers: Math.random() < 0.3,
    };
  };

  const crossetteShell = (size = 1) => {
    const color = randomColor({ limitWhite: true });
    return {
      shellSize: size,
      spreadSize: 300 + size * 100,
      starLife: 750 + size * 160,
      starLifeVariation: 0.4,
      starDensity: 0.85,
      color,
      crossette: true,
      pistil: Math.random() < 0.5,
      pistilColor: makePistilColor(color),
    };
  };

  const floralShell = (size = 1) => ({
    shellSize: size,
    spreadSize: 300 + size * 120,
    starDensity: 0.12,
    starLife: 500 + size * 50,
    starLifeVariation: 0.5,
    color:
      Math.random() < 0.65
        ? "random"
        : Math.random() < 0.15
        ? randomColor()
        : [randomColor(), randomColor({ notSame: true })],
    floral: true,
  });

  const fallingLeavesShell = (size = 1) => ({
    shellSize: size,
    color: INVISIBLE,
    spreadSize: 300 + size * 120,
    starDensity: 0.12,
    starLife: 500 + size * 50,
    starLifeVariation: 0.5,
    glitter: "medium",
    glitterColor: COLOR.Gold,
    fallingLeaves: true,
  });

  const willowShell = (size = 1) => ({
    shellSize: size,
    spreadSize: 300 + size * 100,
    starDensity: 0.6,
    starLife: 3000 + size * 300,
    glitter: "willow",
    glitterColor: COLOR.Gold,
    color: INVISIBLE,
  });

  const crackleShell = (size = 1) => {
    // favor gold
    const color = Math.random() < 0.75 ? COLOR.Gold : randomColor();
    return {
      shellSize: size,
      spreadSize: 380 + size * 75,
      starDensity: isLowQuality ? 0.65 : 1,
      starLife: 600 + size * 100,
      starLifeVariation: 0.32,
      glitter: "light",
      glitterColor: COLOR.Gold,
      color,
      crackle: true,
      pistil: Math.random() < 0.65,
      pistilColor: makePistilColor(color),
    };
  };

  const horsetailShell = (size = 1) => {
    const color = randomColor();
    return {
      shellSize: size,
      horsetail: true,
      color,
      spreadSize: 250 + size * 38,
      starDensity: 0.9,
      starLife: 2500 + size * 300,
      glitter: "medium",
      glitterColor: Math.random() < 0.5 ? whiteOrGold() : color,
      // Add strobe effect to white horsetails, to make them more interesting
      strobe: color === COLOR.White,
    };
  };

  const shellTypes = {
    Crackle: crackleShell,
    Crossette: crossetteShell,
    Crysanthemum: crysanthemumShell,
    "Falling Leaves": fallingLeavesShell,
    Floral: floralShell,
    Ghost: ghostShell,
    "Horse Tail": horsetailShell,
    Palm: palmShell,
    Ring: ringShell,
    Strobe: strobeShell,
    Willow: willowShell,
  };
  // Values are flexible - `start` and `arcLength` can be negative, and `randomness` is simply a multiplier for random addition.
  function createParticleArc(
    start,
    arcLength,
    count,
    randomness,
    particleFactory
  ) {
    const angleDelta = arcLength / count;
    // Sometimes there is an extra particle at the end, too close to the start. Subtracting half the angleDelta ensures that is skipped.
    // Would be nice to fix this a better way.
    const end = start + arcLength - angleDelta * 0.5;

    if (end > start) {
      // Optimization: `angle=angle+angleDelta` vs. angle+=angleDelta
      // V8 deoptimises with let compound assignment
      for (let angle = start; angle < end; angle = angle + angleDelta) {
        particleFactory(angle + Math.random() * angleDelta * randomness);
      }
    } else {
      for (let angle = start; angle > end; angle = angle + angleDelta) {
        particleFactory(angle + Math.random() * angleDelta * randomness);
      }
    }
  }

  // Helper used to create a spherical burst of particles
  function createBurst(count, particleFactory, startAngle = 0, arcLength = PI_2) {
    // Assuming sphere with surface area of `count`, calculate various
    // properties of said sphere (unit is stars).
    // Radius
    const R = 0.5 * Math.sqrt(count / Math.PI);
    // Circumference
    const C = 2 * R * Math.PI;
    // Half Circumference
    const C_HALF = C / 2;

    // Make a series of rings, sizing them as if they were spaced evenly
    // along the curved surface of a sphere.
    for (let i = 0; i <= C_HALF; i++) {
      const ringAngle = (i / C_HALF) * PI_HALF;
      const ringSize = Math.cos(ringAngle);
      const partsPerFullRing = C * ringSize;
      const partsPerArc = partsPerFullRing * (arcLength / PI_2);

      const angleInc = PI_2 / partsPerFullRing;
      const angleOffset = Math.random() * angleInc + startAngle;
      // Each particle needs a bit of randomness to improve appearance.
      const maxRandomAngleOffset = angleInc * 0.33;

      for (let i = 0; i < partsPerArc; i++) {
        const randomAngleOffset = Math.random() * maxRandomAngleOffset;
        let angle = angleInc * i + angleOffset + randomAngleOffset;
        particleFactory(angle, ringSize);
      }
    }
  }

  // Various star effects.
  // These are designed to be attached to a star's `onDeath` event.

  // Crossette breaks star into four same-color pieces which branch in a cross-like shape.
  function crossetteEffect(star) {
    const startAngle = Math.random() * PI_HALF;
    createParticleArc(startAngle, PI_2, 4, 0.5, (angle) => {
      Star.add(
        star.x,
        star.y,
        star.color,
        angle,
        Math.random() * 0.6 + 0.75,
        600
      );
    });
  }

  // Flower is like a mini shell
  function floralEffect(star) {
    const count = 12 + 6 * quality;
    createBurst(count, (angle, speedMult) => {
      Star.add(
        star.x,
        star.y,
        star.color,
        angle,
        speedMult * 2.4,
        1000 + Math.random() * 300,
        star.speedX,
        star.speedY
      );
    });
    // Queue burst flash render
    BurstFlash.add(star.x, star.y, 46);
    playSound("burstSmall");
  }

  // Floral burst with willow stars
  function fallingLeavesEffect(star) {
    createBurst(7, (angle, speedMult) => {
      const newStar = Star.add(
        star.x,
        star.y,
        INVISIBLE,
        angle,
        speedMult * 2.4,
        2400 + Math.random() * 600,
        star.speedX,
        star.speedY
      );

      newStar.sparkColor = COLOR.Gold;
      newStar.sparkFreq = 144 / quality;
      newStar.sparkSpeed = 0.28;
      newStar.sparkLife = 750;
      newStar.sparkLifeVariation = 3.2;
    });
    // Queue burst flash render
    BurstFlash.add(star.x, star.y, 46);
    playSound("burstSmall");
  }

  // Crackle pops into a small cloud of golden sparks.
  function crackleEffect(star) {
    const count = isHighQuality ? 32 : 16;
    createParticleArc(0, PI_2, count, 1.8, (angle) => {
      Spark.add(
        star.x,
        star.y,
        COLOR.Gold,
        angle,
        // apply near cubic falloff to speed (places more particles towards outside)
        Math.pow(Math.random(), 0.45) * 2.4,
        300 + Math.random() * 200
      );
    });
  }

  /**
   * Shell can be constructed with options:
   *
   * spreadSize:      Size of the burst.
   * starCount: Number of stars to create. This is optional, and will be set to a reasonable quantity for size if omitted.
   * starLife:
   * starLifeVariation:
   * color:
   * glitterColor:
   * glitter: One of: 'light', 'medium', 'heavy', 'streamer', 'willow'
   * pistil:
   * pistilColor:
   * streamers:
   * crossette:
   * floral:
   * crackle:
   */
  class Shell {
    constructor(options) {
      Object.assign(this, options);
      this.starLifeVariation = options.starLifeVariation || 0.125;
      this.color = options.color || randomColor();
      this.glitterColor = options.glitterColor || this.color;

      // Set default starCount if needed, will be based on shell size and scale exponentially, like a sphere's surface area.
      if (!this.starCount) {
        const density = options.starDensity || 1;
        const scaledSize = this.spreadSize / 54;
        this.starCount = Math.max(6, scaledSize * scaledSize * density);
      }
    }

    burst(x, y) {
      const speed = this.spreadSize / (reduce.matches ? 160 : 96);
      let color, onDeath, sparkFreq, sparkSpeed, sparkLife;
      let sparkLifeVariation = 0.25;
      // Some death effects, like crackle, play a sound, but should only be played once.
      let playedDeathSound = false;

      if (this.crossette)
        onDeath = (star) => {
          if (!playedDeathSound) {
            playSound("crackleSmall");
            playedDeathSound = true;
          }
          crossetteEffect(star);
        };
      if (this.crackle)
        onDeath = (star) => {
          if (!playedDeathSound) {
            playSound("crackle");
            playedDeathSound = true;
          }
          crackleEffect(star);
        };
      if (this.floral) onDeath = floralEffect;
      if (this.fallingLeaves) onDeath = fallingLeavesEffect;

      if (this.glitter === "light") {
        sparkFreq = 400;
        sparkSpeed = 0.3;
        sparkLife = 300;
        sparkLifeVariation = 2;
      } else if (this.glitter === "medium") {
        sparkFreq = 200;
        sparkSpeed = 0.44;
        sparkLife = 700;
        sparkLifeVariation = 2;
      } else if (this.glitter === "heavy") {
        sparkFreq = 80;
        sparkSpeed = 0.8;
        sparkLife = 1400;
        sparkLifeVariation = 2;
      } else if (this.glitter === "thick") {
        sparkFreq = 16;
        sparkSpeed = isHighQuality ? 1.65 : 1.5;
        sparkLife = 1400;
        sparkLifeVariation = 3;
      } else if (this.glitter === "streamer") {
        sparkFreq = 32;
        sparkSpeed = 1.05;
        sparkLife = 620;
        sparkLifeVariation = 2;
      } else if (this.glitter === "willow") {
        sparkFreq = 120;
        sparkSpeed = 0.34;
        sparkLife = 1400;
        sparkLifeVariation = 3.8;
      }

      // Apply quality to spark count
      sparkFreq = sparkFreq / quality;

      // Star factory for primary burst, pistils, and streamers.

      const starFactory = (angle, speedMult) => {
        // For non-horsetail shells, compute an initial vertical speed to add to star burst.
        // The magic number comes from testing what looks best. The ideal is that all shell
        // bursts appear visually centered for the majority of the star life (excl. willows etc.)
        const standardInitialSpeed = this.spreadSize / 1800;

        const star = Star.add(
          x,
          y,
          color || randomColor(),
          angle,
          speedMult * speed,
          // add minor variation to star life
          this.starLife + Math.random() * this.starLife * this.starLifeVariation,
          this.horsetail ? this.comet && this.comet.speedX : 0,
          this.horsetail ? this.comet && this.comet.speedY : -standardInitialSpeed
        );

        if (this.secondColor) {
          star.transitionTime = this.starLife * (Math.random() * 0.05 + 0.32);
          star.secondColor = this.secondColor;
        }

        if (this.strobe && !reduce.matches) {
          star.transitionTime = this.starLife * (Math.random() * 0.08 + 0.46);
          star.strobe = true;
          // How many milliseconds between switch of strobe state "tick". Note that the strobe pattern
          // is on:off:off, so this is the "on" duration, while the "off" duration is twice as long.
          star.strobeFreq = Math.random() * 20 + 40;
          if (this.strobeColor) {
            star.secondColor = this.strobeColor;
          }
        }

        star.onDeath = onDeath;

        if (this.glitter) {
          star.sparkFreq = sparkFreq;
          star.sparkSpeed = sparkSpeed;
          star.sparkLife = sparkLife;
          star.sparkLifeVariation = sparkLifeVariation;
          star.sparkColor = this.glitterColor;
          star.sparkTimer = Math.random() * star.sparkFreq;
        }
      };

      if (typeof this.color === "string") {
        if (this.color === "random") {
          color = null; // falsey value creates random color in starFactory
        } else {
          color = this.color;
        }

        // Rings have positional randomness, but are rotated randomly
        if (this.ring) {
          const ringStartAngle = Math.random() * Math.PI;
          const ringSquash = Math.pow(Math.random(), 2) * 0.85 + 0.15;

          createParticleArc(0, PI_2, this.starCount, 0, (angle) => {
            // Create a ring, squashed horizontally
            const initSpeedX = Math.sin(angle) * speed * ringSquash;
            const initSpeedY = Math.cos(angle) * speed;
            // Rotate ring
            const newSpeed = Math.hypot(initSpeedX, initSpeedY);
            const newAngle =
              PI_HALF + Math.atan2(initSpeedY, initSpeedX) + ringStartAngle;
            const star = Star.add(
              x,
              y,
              color,
              newAngle,
              // apply near cubic falloff to speed (places more particles towards outside)
              newSpeed, //speed,
              // add minor variation to star life
              this.starLife +
                Math.random() * this.starLife * this.starLifeVariation
            );

            if (this.glitter) {
              star.sparkFreq = sparkFreq;
              star.sparkSpeed = sparkSpeed;
              star.sparkLife = sparkLife;
              star.sparkLifeVariation = sparkLifeVariation;
              star.sparkColor = this.glitterColor;
              star.sparkTimer = Math.random() * star.sparkFreq;
            }
          });
        }
        // Normal burst
        else {
          createBurst(this.starCount, starFactory);
        }
      } else if (Array.isArray(this.color)) {
        if (Math.random() < 0.5) {
          const start = Math.random() * Math.PI;
          const start2 = start + Math.PI;
          const arc = Math.PI;
          color = this.color[0];
          // Not creating a full arc automatically reduces star count.
          createBurst(this.starCount, starFactory, start, arc);
          color = this.color[1];
          createBurst(this.starCount, starFactory, start2, arc);
        } else {
          color = this.color[0];
          createBurst(this.starCount / 2, starFactory);
          color = this.color[1];
          createBurst(this.starCount / 2, starFactory);
        }
      } else {
        throw new Error(
          "Invalid shell color. Expected string or array of strings, but got: " +
            this.color
        );
      }

      if (this.pistil) {
        const innerShell = new Shell({
          spreadSize: this.spreadSize * 0.5,
          starLife: this.starLife * 0.6,
          starLifeVariation: this.starLifeVariation,
          starDensity: 1.4,
          color: this.pistilColor,
          glitter: "light",
          glitterColor:
            this.pistilColor === COLOR.Gold ? COLOR.Gold : COLOR.White,
        });
        innerShell.burst(x, y);
      }

      if (this.streamers) {
        const innerShell = new Shell({
          spreadSize: this.spreadSize * 0.9,
          starLife: this.starLife * 0.8,
          starLifeVariation: this.starLifeVariation,
          starCount: Math.floor(Math.max(6, this.spreadSize / 45)),
          color: COLOR.White,
          glitter: "streamer",
        });
        innerShell.burst(x, y);
      }

      // Queue burst flash render
      BurstFlash.add(x, y, this.spreadSize / 4);

      // Play sound, but only for "original" shell, the one that was launched.
      // We don't want multiple sounds from pistil or streamer "sub-shells".
      // This can be detected by the presence of a comet.
      if (this.comet) {
        // Scale explosion sound based on current shell size and selected (max) shell size.
        // Shooting selected shell size will always sound the same no matter the selected size,
        // but when smaller shells are auto-fired, they will sound smaller. It doesn't sound great
        // when a value too small is given though, so instead of basing it on proportions, we just
        // look at the difference in size and map it to a range known to sound good.
        const maxDiff = 2;
        const sizeDifferenceFromMaxSize = Math.min(
          maxDiff,
          options.shellSize - this.shellSize
        );
        const soundScale = (1 - sizeDifferenceFromMaxSize / maxDiff) * 0.3 + 0.7;
        playSound("burst", soundScale);
      }
    }
  }

  const BurstFlash = {
    active: [],
    _pool: [],

    _new() {
      return {};
    },

    add(x, y, radius) {
      const instance = this._pool.pop() || this._new();

      instance.x = x;
      instance.y = y;
      instance.radius = radius;

      this.active.push(instance);
      return instance;
    },

    returnInstance(instance) {
      this._pool.push(instance);
    },
  };

  // Helper to generate objects for storing active particles.
  // Particles are stored in arrays keyed by color (code, not name) for improved rendering performance.
  function createParticleCollection() {
    const collection = {};
    COLOR_CODES_W_INVIS.forEach((color) => {
      collection[color] = [];
    });
    return collection;
  }

  const Star = {
    // Visual properties
    drawWidth: 3,
    airDrag: 0.98,
    airDragHeavy: 0.992,

    // Star particles will be keyed by color
    active: createParticleCollection(),
    _pool: [],

    _new() {
      return {};
    },

    add(x, y, color, angle, speed, life, speedOffX, speedOffY) {
      const instance = this._pool.pop() || this._new();

      instance.visible = true;
      instance.heavy = false;
      instance.x = x;
      instance.y = y;
      instance.prevX = x;
      instance.prevY = y;
      instance.color = color;
      instance.speedX = Math.sin(angle) * speed + (speedOffX || 0);
      instance.speedY = Math.cos(angle) * speed + (speedOffY || 0);
      instance.life = life;
      instance.fullLife = life;
      instance.spinAngle = Math.random() * PI_2;
      instance.spinSpeed = 0.8;
      instance.spinRadius = 0;
      instance.sparkFreq = 0; // ms between spark emissions
      instance.sparkSpeed = 1;
      instance.sparkTimer = 0;
      instance.sparkColor = color;
      instance.sparkLife = 750;
      instance.sparkLifeVariation = 0.25;
      instance.strobe = false;

      instance.group = currentGroup;
      this.active[color].push(instance);
      return instance;
    },

    // Public method for cleaning up and returning an instance back to the pool.
    returnInstance(instance) {
      // Call onDeath handler if available (and pass it current star instance)
      instance.onDeath && instance.onDeath(instance);
      // Clean up
      instance.onDeath = null;
      instance.secondColor = null;
      instance.transitionTime = 0;
      instance.colorChanged = false;
      // Add back to the pool.
      this._pool.push(instance);
    },
  };

  const Spark = {
    // Visual properties
    drawWidth: 0, // set in `configDidUpdate()`
    airDrag: 0.9,

    // Star particles will be keyed by color
    active: createParticleCollection(),
    _pool: [],

    _new() {
      return {};
    },

    add(x, y, color, angle, speed, life) {
      const instance = this._pool.pop() || this._new();

      instance.x = x;
      instance.y = y;
      instance.prevX = x;
      instance.prevY = y;
      instance.color = color;
      instance.speedX = Math.sin(angle) * speed;
      instance.speedY = Math.cos(angle) * speed;
      instance.life = life;

      instance.group = currentGroup;
      this.active[color].push(instance);
      return instance;
    },

    // Public method for cleaning up and returning an instance back to the pool.
    returnInstance(instance) {
      // Add back to the pool.
      this._pool.push(instance);
    },
  };
  function updateParticles(timeStep, speed) {

    const starDrag = 1 - (1 - Star.airDrag) * speed;
    const starDragHeavy = 1 - (1 - Star.airDragHeavy) * speed;
    const sparkDrag = 1 - (1 - Spark.airDrag) * speed;
    const gAcc = (timeStep / 1000) * GRAVITY;
    COLOR_CODES_W_INVIS.forEach((color) => {
      // Stars
      const stars = Star.active[color];
      for (let i = stars.length - 1; i >= 0; i = i - 1) {
        const star = stars[i];
        // Only update each star once per frame. Since color can change, it's possible a star could update twice without this, leading to a "jump".
        if (star.updateFrame === currentFrame) {
          continue;
        }
        star.updateFrame = currentFrame;

        currentGroup = star.group;
        star.life -= timeStep;
        if (star.life <= 0) {
          stars.splice(i, 1);
          Star.returnInstance(star);
        } else {
          const burnRate = Math.pow(star.life / star.fullLife, 0.5);
          const burnRateInverse = 1 - burnRate;

          star.prevX = star.x;
          star.prevY = star.y;
          star.x += star.speedX * speed;
          star.y += star.speedY * speed;
          // Apply air drag if star isn't "heavy". The heavy property is used for the shell comets.
          if (!star.heavy) {
            star.speedX *= starDrag;
            star.speedY *= starDrag;
          } else {
            star.speedX *= starDragHeavy;
            star.speedY *= starDragHeavy;
          }
          star.speedY += gAcc;

          if (star.spinRadius) {
            star.spinAngle += star.spinSpeed * speed;
            star.x += Math.sin(star.spinAngle) * star.spinRadius * speed;
            star.y += Math.cos(star.spinAngle) * star.spinRadius * speed;
          }

          if (star.sparkFreq) {
            star.sparkTimer -= timeStep;
            while (star.sparkTimer < 0) {
              star.sparkTimer +=
                star.sparkFreq * 0.75 + star.sparkFreq * burnRateInverse * 4;
              Spark.add(
                star.x,
                star.y,
                star.sparkColor,
                Math.random() * PI_2,
                Math.random() * star.sparkSpeed * burnRate,
                star.sparkLife * 0.8 +
                  Math.random() * star.sparkLifeVariation * star.sparkLife
              );
            }
          }

          // Handle star transitions
          if (star.life < star.transitionTime) {
            if (star.secondColor && !star.colorChanged) {
              star.colorChanged = true;
              star.color = star.secondColor;
              stars.splice(i, 1);
              Star.active[star.secondColor].push(star);
              if (star.secondColor === INVISIBLE) {
                star.sparkFreq = 0;
              }
            }

            if (star.strobe) {
              // Strobes in the following pattern: on:off:off:on:off:off in increments of `strobeFreq` ms.
              star.visible = Math.floor(star.life / star.strobeFreq) % 3 === 0;
            }
          }
        }
      }

      // Sparks
      const sparks = Spark.active[color];
      for (let i = sparks.length - 1; i >= 0; i = i - 1) {
        const spark = sparks[i];
        spark.life -= timeStep;
        if (spark.life <= 0) {
          sparks.splice(i, 1);
          Spark.returnInstance(spark);
        } else {
          spark.prevX = spark.x;
          spark.prevY = spark.y;
          spark.x += spark.speedX * speed;
          spark.y += spark.speedY * speed;
          spark.speedX *= sparkDrag;
          spark.speedY *= sparkDrag;
          spark.speedY += gAcc;
        }
      }
    });
  }
  function render(speed) {

    trailsCtx.globalCompositeOperation = 'destination-out';
    trailsCtx.fillStyle = 'rgba(0,0,0,' + Math.min(1,(options.longExposure ? .035 : .175)*speed) + ')';
    trailsCtx.fillRect(0,0,width,height);
    trailsCtx.globalCompositeOperation = 'source-over';

    mainCtx.clearRect(0, 0, width, height);

    // Draw queued burst flashes
    // These must also be drawn using source-over due to Safari. Seems rendering the gradients using lighten draws large black boxes instead.
    // Thankfully, these burst flashes look pretty much the same either way.
    while (BurstFlash.active.length) {
      const bf = BurstFlash.active.pop();

      const burstGradient = trailsCtx.createRadialGradient(
        bf.x,
        bf.y,
        0,
        bf.x,
        bf.y,
        bf.radius
      );
      burstGradient.addColorStop(0.024, "rgba(255, 255, 255, 1)");
      burstGradient.addColorStop(0.125, "rgba(255, 160, 20, 0.2)");
      burstGradient.addColorStop(0.32, "rgba(255, 140, 20, 0.11)");
      burstGradient.addColorStop(1, "rgba(255, 120, 20, 0)");
      trailsCtx.fillStyle = burstGradient;
      trailsCtx.fillRect(
        bf.x - bf.radius,
        bf.y - bf.radius,
        bf.radius * 2,
        bf.radius * 2
      );

      BurstFlash.returnInstance(bf);
    }

    // Add light where two trails cross.
    trailsCtx.globalCompositeOperation = "lighter";

    // Draw stars
    trailsCtx.lineWidth = Star.drawWidth;
    trailsCtx.lineCap = isLowQuality ? "square" : "round";
    mainCtx.strokeStyle = "#fff";
    mainCtx.lineWidth = 1.05;
    mainCtx.shadowColor = '#ffe1ac';
    mainCtx.shadowBlur = isLowQuality ? 0 : 4;
    mainCtx.beginPath();
    COLOR_CODES.forEach((color) => {
      const stars = Star.active[color];
      trailsCtx.strokeStyle = color;
      trailsCtx.beginPath();
      stars.forEach((star) => {
        if (star.visible) {
          trailsCtx.moveTo(star.x, star.y);
          trailsCtx.lineTo(star.prevX, star.prevY);
          mainCtx.moveTo(star.x, star.y);
          mainCtx.lineTo(star.x - star.speedX * 1.6, star.y - star.speedY * 1.6);
        }
      });
      trailsCtx.stroke();
    });
    mainCtx.stroke();
    mainCtx.shadowBlur = 0;

    // Draw sparks
    trailsCtx.lineWidth = Spark.drawWidth;
    trailsCtx.lineCap = "butt";
    COLOR_CODES.forEach((color) => {
      const sparks = Spark.active[color];
      trailsCtx.strokeStyle = color;
      trailsCtx.beginPath();
      sparks.forEach((spark) => {
        trailsCtx.moveTo(spark.x, spark.y);
        trailsCtx.lineTo(spark.prevX, spark.prevY);
      });
      trailsCtx.stroke();
    });
  }

  function clear() {
    for (const type of [Star, Spark]) {
      for (const key of COLOR_CODES_W_INVIS) type.active[key].length = 0;
    }
    groups.clear();
    figures.length = flights.length = BurstFlash.active.length = 0;
    afterglow = 0;
    for (const canvas of [main, trails]) {
      const ctx = canvas.getContext('2d');
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
    }
  }

  // Simulate in design units so the same shell fits a phone and a desktop.
  function resize() {
    clear();
    const w = innerWidth, h = innerHeight;
    const automatic = w < 700 || navigator.hardwareConcurrency < 5 ? 1 : 2;
    quality = reduce.matches ? 1 : Number(options.quality) || automatic;
    isLowQuality = quality === 1;
    isHighQuality = quality === 3;
    unit = Math.max(.46, Math.min(1.35, w / 810, h / 830));
    width = w / unit;
    height = h / unit;
    Star.drawWidth = Math.max(3, 1.95 / unit);
    Spark.drawWidth = Math.max(.9, .8 / unit);
    const ratio = Math.min(devicePixelRatio, isLowQuality ? 1.25 : 2, Math.sqrt(3200000 / (w*h)));
    for (const canvas of [main, trails]) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      canvas.getContext('2d').setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    }
  }

  // Children inherit the parent burst's id. Evicting a burst must not trigger
  // onDeath callbacks that would immediately emit more particles.
  function removeOldest() {
    const id = groups.values().next().value;
    groups.delete(id);
    for (const list of [flights, figures, ...Object.values(Star.active), ...Object.values(Spark.active)]) {
      for (let i=list.length-1; i>=0; i--) if (list[i].group===id) list.splice(i,1);
    }
  }

  function launch(px, py, type = 'Random', size = options.shellSize, tint, layers = false) {
    const allowed = options.birthdayPatterns.filter(key => BirthdayPatterns.names.includes(key));
    if (!Object.hasOwn(shellTypes,type) && !BirthdayPatterns.names.includes(type)) type='Random';
    if (type === 'Random') {
      type = allowed.length && Math.random() < .25 ? choose(allowed) : choose(Object.keys(shellTypes));
    }
    if (reduce.matches && type === 'Strobe') type = 'Ring';
    const max = Math.max(1, Math.floor(options.maxActiveBursts || 8));
    while (groups.size >= max) removeOldest();
    const group = ++nextGroup;
    groups.add(group);
    const x=px/unit, y=py/unit;
    const shell = Object.hasOwn(shellTypes,type) ? new Shell(shellTypes[type](size)) : null;
    const color = tint || (shell && COLOR_CODES.includes(shell.color) ? shell.color : choose(palette.length ? palette : COLOR_CODES));
    if (shell && tint && shell.color !== INVISIBLE && COLOR_CODES.includes(tint)) shell.color = tint;
    const startY = height * .96;
    const startX = x * .76 + width * .12;
    flights.push({group, type, size, shell, color, layers, x, y, startX, startY,
      age:0, duration:reduce.matches ? 1 : Math.min(950, 440 + (startY-y)*.45)});
    playSound('lift', .7);
  }

  function advanceFlights(ms) {
    for (let i=flights.length-1; i>=0; i--) {
      const f=flights[i];
      currentGroup=f.group;
      const old=f.age/f.duration;
      f.age=Math.min(f.duration,f.age+ms);
      const t=f.age/f.duration;
      // Sample the ascent along the entire travelled segment, even on slow frames.
      if (!reduce.matches) {
        const count=Math.max(1,Math.ceil((t-old)*f.duration/6));
        for (let j=1;j<=count;j++) {
          const u=old+(t-old)*j/count;
          const x=f.startX+(f.x-f.startX)*u;
          const y=f.y+(f.startY-f.y)*(1-u)*(1-u*.6);
          Spark.add(x,y,Math.random()<.55 ? COLOR.Gold : f.color,Math.random()*PI_2,
            Math.random()*.72,120+Math.random()*410);
        }
      }
      if (t<1) continue;
      flights.splice(i,1);
      if (f.shell) {
        f.shell.comet={speedX:(f.x-f.startX)*16/f.duration,speedY:-1.6};
        f.shell.burst(f.x,f.y);
      } else {
        figures.push(BirthdayPatterns.create(f, width, height, name, quality, reduce.matches));
        BurstFlash.add(f.x,f.y,80);
        playSound('burst', .9);
      }
      if (f.layers) new Shell(ringShell(1.3)).burst(f.x,f.y);
      onBurst(f.x*unit,f.y*unit,f.color,f.type);
    }
  }

  function drawFlights() {
    mainCtx.save();
    mainCtx.globalCompositeOperation='lighter';
    for (const f of flights) {
      const t=f.age/f.duration;
      const x=u=>f.startX+(f.x-f.startX)*u;
      const y=u=>f.y+(f.startY-f.y)*(1-u)*(1-u*.6);
      const tail=Math.max(0,t-.16);
      const line=mainCtx.createLinearGradient(x(tail),y(tail),x(t),y(t));
      line.addColorStop(0,'transparent');
      line.addColorStop(.75,f.color);
      line.addColorStop(1,'#fff6ce');
      mainCtx.strokeStyle=line;
      mainCtx.lineWidth=Math.max(1.6,1.2/unit);
      mainCtx.beginPath();
      mainCtx.moveTo(x(tail),y(tail));
      mainCtx.lineTo(x(t),y(t));
      mainCtx.stroke();
      const light=mainCtx.createRadialGradient(x(t),y(t),0,x(t),y(t),18);
      light.addColorStop(0,'white');
      light.addColorStop(.2,'#ffda7a');
      light.addColorStop(1,'transparent');
      mainCtx.fillStyle=light;
      mainCtx.fillRect(x(t)-18,y(t)-18,36,36);
    }
    mainCtx.restore();
  }

  function step(ms) {
    if (!groups.size && !afterglow) return;
    advanceFlights(ms);
    const speed = ms * .06;
    currentFrame++;
    updateParticles(ms,speed);
    render(speed);
    drawFlights();
    for (let i=figures.length-1;i>=0;i--) {
      if (!BirthdayPatterns.draw(mainCtx, figures[i], ms)) figures.splice(i,1);
    }
    groups.clear();
    const live = new Set();
    for (const list of [flights, figures, ...Object.values(Star.active), ...Object.values(Spark.active)]) {
      for (const p of list) live.add(p.group);
    }
    for (const id of Array.from(live).sort((a,b)=>a-b)) groups.add(id);
    if (groups.size) afterglow = options.longExposure ? 4600 : 950;
    else if ((afterglow-=ms)<=0) clearAndRestore();
  }

  function clearAndRestore() {
    clear();
    for (const canvas of [main,trails]) {
      canvas.getContext('2d').setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    }
  }
  return {resize, clear, launch, step, types:Object.keys(shellTypes)};
}
