'use strict';

const CAMERA_MODE = {
  OVERVIEW: 'overview',
  TRANSITION: 'transition',
  FOCUS: 'focus',
  FOLLOW: 'follow'
};

class CameraController {
  constructor(camera, options = {}) {
    this.camera = camera;
    this.reduceMotion = options.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)');
    this.onModeChange = options.onModeChange || (() => {});
    this.onZoomChange = options.onZoomChange || (() => {});

    this.targets = new Map();
    this.mode = CAMERA_MODE.OVERVIEW;
    this.activeId = 'overview';
    this.savedState = null;

    this.width = options.width || window.innerWidth;
    this.height = options.height || window.innerHeight;
    this.viewHeight = 14.34;
    this.panelTopInset = 0;

    // Live spherical orbit state
    this.target = new THREE.Vector3(0, 1.045, 0);
    this.distance = 24;
    this.azimuth = 0;
    this.polarAngle = 0.33;
    this.fov = 24;

    this.targetGoal = this.target.clone();
    this.distanceGoal = 24;
    this.azimuthGoal = 0;
    this.polarGoal = 0.33;
    this.fovGoal = 24;

    // Follow-mode user orbit offset so dragging still works around the rabbit
    this.followAzimuthOffset = 0;
    this.followPolarOffset = 0;

    this.transition = null;
    this.takeOffStart = -Infinity;
    this.isTakingOff = false;
  }

  registerTarget(id, config) {
    this.targets.set(id, config);
  }

  getActiveConfig() {
    return this.targets.get(this.activeId) || this.targets.get('overview');
  }

  setPanelInset(topPx) {
    this.panelTopInset = Math.max(0, topPx || 0);
  }

  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    const ratio = this.width / this.height;
    this.camera.aspect = ratio;
    const margin = this.width <= 980 && this.height > 550 ? 16.1 : this.height < 400 ? 14.8 : 13.8;
    this.viewHeight = Math.max(margin, (this.width <= 750 ? 12.38 : 14.34) / ratio);
    if (this.mode === CAMERA_MODE.OVERVIEW && !this.transition) {
      this._syncOverviewFov();
    }
    if (this.activeId === 'fireworks') {
      this.distanceGoal = this._computeResponsiveDistance(this.getActiveConfig());
      if (this.transition) this.transition.endDist = this.distanceGoal;
    }
    this._applyViewOffset();
  }

  _syncOverviewFov() {
    const comp = 1 + Math.max(0, this.polarAngle - 0.33) * 0.19;
    const zoom = 24 / Math.max(this.distance, 1);
    this.fov = 2 * Math.atan(this.viewHeight * comp / (2 * 24 * zoom)) * 180 / Math.PI;
    this.fovGoal = this.fov;
  }

  _overviewFovFor(polar, dist) {
    const comp = 1 + Math.max(0, polar - 0.33) * 0.19;
    const zoom = 24 / Math.max(dist, 1);
    return 2 * Math.atan(this.viewHeight * comp / (2 * 24 * zoom)) * 180 / Math.PI;
  }

  _applyViewOffset() {
    const mobilePortrait = this.width <= 750 && this.height > this.width;
    const shiftY = (this.activeId !== 'fireworks' && this.mode !== CAMERA_MODE.OVERVIEW && mobilePortrait && this.panelTopInset > 0)
      ? -Math.min(this.height * 0.11, this.panelTopInset * 0.32)
      : 0;
    if (Math.abs(shiftY) > 1) {
      this.camera.setViewOffset(this.width, this.height, 0, shiftY, this.width, this.height);
    } else {
      this.camera.clearViewOffset();
    }
  }

  _shortestAngleDelta(from, to) {
    return Math.atan2(Math.sin(to - from), Math.cos(to - from));
  }

  _easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  _sphericalToPosition(target, distance, azimuth, polarAngle) {
    const flat = distance * Math.cos(polarAngle);
    return new THREE.Vector3(
      target.x + Math.sin(azimuth) * flat,
      target.y + distance * Math.sin(polarAngle),
      target.z + Math.cos(azimuth) * flat
    );
  }

  _computeResponsiveDistance(cfg) {
    const ratio = this.width / this.height;
    if (cfg.id === 'overview') return cfg.camera.distance;
    if (cfg.id === 'fireworks') {
      // Leave space below the floating base for the controls, even in landscape.
      const baseline = this.height < 505 ? 49 : this.height < 740 ? 43 : 41;
      return Math.min(68, Math.max(baseline, 22.4/ratio));
    }
    // Narrow portrait screens need slightly more distance so wide objects fit cleanly
    const portraitBoost = ratio < 0.8 ? THREE.MathUtils.clamp(0.95 / Math.max(ratio, 0.45), 1, 1.38) : 1;
    return THREE.MathUtils.clamp(
      cfg.camera.distance * portraitBoost,
      cfg.camera.minDistance,
      cfg.camera.maxDistance
    );
  }

  focusOn(id) {
    const cfg = this.targets.get(id);
    if (!cfg) return;
    if (id === 'overview') {
      this.returnToOverview();
      return;
    }
    if (cfg.mode === 'follow') {
      this.follow(id);
      return;
    }
    this.transitionTo(cfg);
  }

  follow(id) {
    const cfg = this.targets.get(id);
    if (!cfg) return;
    this.followAzimuthOffset = 0;
    this.followPolarOffset = 0;
    this.transitionTo(cfg);
  }

  returnToOverview() {
    const cfg = this.targets.get('overview');
    if (!cfg) return;
    this.transitionTo(cfg);
  }

  transitionTo(cfg) {
    this.cancelTransition();

    const startPos = this.camera.position.clone();
    const startTarget = this.target.clone();
    const startDist = this.distance;
    const startAzimuth = this.azimuth;
    const startPolar = this.polarAngle;
    const startFov = this.fov;

    const endTarget = cfg.getTargetPosition();
    const endDist = this._computeResponsiveDistance(cfg);
    let endAzimuth = cfg.getDesiredAzimuth ? cfg.getDesiredAzimuth() : cfg.camera.azimuth;
    if (cfg.id === 'overview') {
      // Snap overview azimuth to nearest multiple of 2*PI so it doesn't unwind
      endAzimuth = Math.round(startAzimuth / (Math.PI * 2)) * (Math.PI * 2);
    }
    const endPolar = cfg.camera.polarAngle;
    const endFov = cfg.id === 'overview' ? this._overviewFovFor(endPolar, endDist) : cfg.camera.fov;

    const azDelta = Math.abs(this._shortestAngleDelta(startAzimuth, endAzimuth));
    const spatialDist = startPos.distanceTo(this._sphericalToPosition(endTarget, endDist, endAzimuth, endPolar));

    let duration = 760;
    if (this.activeId === 'overview' && cfg.id !== 'overview') {
      duration = THREE.MathUtils.clamp(620 + spatialDist * 14, 620, 880);
    } else if (cfg.id === 'overview') {
      duration = THREE.MathUtils.clamp(700 + spatialDist * 12, 700, 960);
    } else if (cfg.mode === 'follow') {
      duration = 780;
    } else if (azDelta > Math.PI * 0.55) {
      duration = THREE.MathUtils.clamp(780 + azDelta * 120, 800, 1120);
    } else {
      duration = THREE.MathUtils.clamp(480 + spatialDist * 22, 480, 700);
    }

    const endPos = this._sphericalToPosition(endTarget, endDist, endAzimuth, endPolar);
    const mid = startPos.clone().lerp(endPos, 0.5);
    const midR = Math.hypot(mid.x, mid.z);

    // Avoid passing straight through the central 3-tier cake
    let curve = null;
    if (midR < 3.4 && mid.y < 4.8 && startPos.distanceTo(endPos) > 2.2) {
      const ctrl = mid.clone();
      const outDir = new THREE.Vector2(ctrl.x, ctrl.z);
      if (outDir.lengthSq() < 0.01) outDir.set(Math.sin(startAzimuth + 0.6), Math.cos(startAzimuth + 0.6));
      outDir.normalize().multiplyScalar(5.8);
      ctrl.x = outDir.x;
      ctrl.z = outDir.y;
      ctrl.y = Math.max(mid.y + 1.4, 4.4);
      curve = new THREE.QuadraticBezierCurve3(startPos, ctrl, endPos);
    }

    this.activeId = cfg.id;
    this.mode = CAMERA_MODE.TRANSITION;
    this._applyViewOffset();
    this.onModeChange(this.mode, this.activeId, false);

    if (this.reduceMotion.matches) {
      this._finishTransition(cfg, endTarget, endDist, endAzimuth, endPolar, endFov);
      return;
    }

    this.transition = {
      cfg,
      startTime: performance.now(),
      duration,
      startPos,
      startTarget,
      startDist,
      startAzimuth,
      startPolar,
      startFov,
      endTarget,
      endDist,
      endAzimuth,
      endPolar,
      endFov,
      curve
    };
  }

  _finishTransition(cfg, endTarget, endDist, endAzimuth, endPolar, endFov) {
    this.transition = null;
    this.target.copy(endTarget);
    this.targetGoal.copy(endTarget);
    this.distance = endDist;
    this.distanceGoal = endDist;
    this.azimuth = endAzimuth;
    this.azimuthGoal = endAzimuth;
    this.polarAngle = endPolar;
    this.polarGoal = endPolar;
    this.fov = endFov;
    this.fovGoal = endFov;
    this.mode = cfg.mode === 'follow'
      ? CAMERA_MODE.FOLLOW
      : cfg.id === 'overview'
        ? CAMERA_MODE.OVERVIEW
        : CAMERA_MODE.FOCUS;
    this._applyViewOffset();
    this._emitZoomState();
    this.onModeChange(this.mode, this.activeId, true);
  }

  cancelTransition() {
    this.transition = null;
  }

  saveState() {
    this.savedState = {
      activeId: this.activeId,
      mode: this.mode,
      target: this.targetGoal.clone(),
      distance: this.distanceGoal,
      azimuth: this.azimuthGoal,
      polarAngle: this.polarGoal,
      fov: this.fovGoal,
      followAzimuthOffset: this.followAzimuthOffset,
      followPolarOffset: this.followPolarOffset
    };
  }

  restoreState() {
    if (!this.savedState) return;
    const s = this.savedState;
    this.savedState = null;
    this.cancelTransition();
    if (s.mode === CAMERA_MODE.TRANSITION) {
      this.focusOn(s.activeId);
      return;
    }
    this.activeId = s.activeId;
    this.mode = s.mode;
    this.targetGoal.copy(s.target);
    this.distanceGoal = s.distance;
    this.azimuthGoal = this.azimuth + this._shortestAngleDelta(this.azimuth,s.azimuth);
    this.polarGoal = s.polarAngle;
    this.fovGoal = s.fov;
    this.followAzimuthOffset = s.followAzimuthOffset;
    this.followPolarOffset = s.followPolarOffset;
    this._applyViewOffset();
    this._emitZoomState();
    this.onModeChange(this.mode, this.activeId, true);
  }

  handleDrag(dx, dy) {
    if (this.transition) {
      // Allow user drag to take over smoothly from current position
      this.transition = null;
      const cfg = this.getActiveConfig();
      this.mode = cfg.mode === 'follow'
        ? CAMERA_MODE.FOLLOW
        : cfg.id === 'overview'
          ? CAMERA_MODE.OVERVIEW
          : CAMERA_MODE.FOCUS;
      this.onModeChange(this.mode, this.activeId, true);
    }

    const cfg = this.getActiveConfig();
    const dAz = -dx * 5.9 / Math.min(980, this.width);
    const dPol = dy * 0.004;

    if (this.mode === CAMERA_MODE.FOLLOW) {
      this.followAzimuthOffset += dAz;
      this.followPolarOffset = THREE.MathUtils.clamp(
        this.followPolarOffset + dPol,
        cfg.camera.minPolar - cfg.camera.polarAngle,
        cfg.camera.maxPolar - cfg.camera.polarAngle
      );
    } else {
      this.azimuthGoal += dAz;
      this.polarGoal = THREE.MathUtils.clamp(
        this.polarGoal + dPol,
        cfg.camera.minPolar,
        cfg.camera.maxPolar
      );
    }
  }

  handleZoom(factor) {
    const cfg = this.getActiveConfig();
    if (!cfg) return;
    const next = THREE.MathUtils.clamp(
      this.distanceGoal / factor,
      cfg.id === 'fireworks' ? this._computeResponsiveDistance(cfg) * .96 : cfg.camera.minDistance,
      cfg.camera.maxDistance
    );
    this.distanceGoal = next;
    if (this.transition) {
      this.transition.endDist = next;
    }
    this._emitZoomState();
  }

  _emitZoomState() {
    const cfg = this.getActiveConfig();
    if (!cfg) return;
    const canZoomOut = this.distanceGoal < cfg.camera.maxDistance - 0.05;
    const canZoomIn = this.distanceGoal > cfg.camera.minDistance + 0.05;
    const zoomRatio = 24 / Math.max(this.distanceGoal, 1);
    this.onZoomChange({ canZoomIn, canZoomOut, zoomRatio, isOverview: this.activeId === 'overview' });
  }

  resetOverview() {
    if (this.activeId !== 'overview') {
      this.returnToOverview();
      return;
    }
    const cfg = this.targets.get('overview');
    this.azimuthGoal = Math.round(this.azimuth / (Math.PI * 2)) * (Math.PI * 2);
    this.polarGoal = cfg.camera.polarAngle;
    this.distanceGoal = cfg.camera.distance;
    this._emitZoomState();
  }

  startTakeOff() {
    this.takeOffStart = performance.now();
    this.isTakingOff = true;
  }

  update(dt, now) {
    if (this.mode === CAMERA_MODE.TRANSITION && this.transition) {
      const tr = this.transition;
      const t = THREE.MathUtils.clamp((now - tr.startTime) / tr.duration, 0, 1);
      const e = this._easeInOutCubic(t);

      const liveEndTarget = tr.cfg.getTargetPosition();
      const liveEndAz = tr.cfg.getDesiredAzimuth ? tr.cfg.getDesiredAzimuth() : tr.endAzimuth;

      this.target.copy(tr.startTarget).lerp(liveEndTarget, e);
      this.targetGoal.copy(this.target);

      const azDelta = this._shortestAngleDelta(tr.startAzimuth, liveEndAz);
      this.azimuth = tr.startAzimuth + azDelta * e;
      this.azimuthGoal = this.azimuth;

      this.polarAngle = THREE.MathUtils.lerp(tr.startPolar, tr.endPolar, e);
      this.polarGoal = this.polarAngle;

      this.distance = THREE.MathUtils.lerp(tr.startDist, tr.endDist, e);
      this.distanceGoal = this.distance;

      this.fov = THREE.MathUtils.lerp(tr.startFov, tr.endFov, e);
      this.fovGoal = this.fov;

      let pos;
      if (tr.curve) {
        // Update curve endpoint if target moved (e.g. rabbit)
        tr.curve.v2.copy(this._sphericalToPosition(liveEndTarget, tr.endDist, liveEndAz, tr.endPolar));
        pos = tr.curve.getPoint(e);
      } else {
        pos = this._sphericalToPosition(this.target, this.distance, this.azimuth, this.polarAngle);
      }

      this.camera.position.copy(pos);
      this.camera.fov = this.fov;
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(this.target);

      if (t >= 1) {
        this._finishTransition(tr.cfg, liveEndTarget, tr.endDist, liveEndAz, tr.endPolar, tr.endFov);
      }
      return;
    }

    const cfg = this.getActiveConfig();
    const blend = this.reduceMotion.matches ? 1 : 1 - Math.exp(-12 * dt);

    if (this.mode === CAMERA_MODE.FOLLOW && cfg) {
      const followAlpha = this.reduceMotion.matches ? 1 : 1 - Math.exp(-5 * dt);
      const desiredTarget = cfg.getTargetPosition();
      const desiredAz = cfg.getDesiredAzimuth() + this.followAzimuthOffset;
      const desiredPol = THREE.MathUtils.clamp(
        cfg.camera.polarAngle + this.followPolarOffset,
        cfg.camera.minPolar,
        cfg.camera.maxPolar
      );

      this.targetGoal.lerp(desiredTarget, followAlpha);
      this.target.copy(this.targetGoal);

      const azDelta = this._shortestAngleDelta(this.azimuth, desiredAz);
      this.azimuth += azDelta * followAlpha;
      this.azimuthGoal = this.azimuth;

      this.polarGoal = desiredPol;
      this.polarAngle += (this.polarGoal - this.polarAngle) * blend;
      this.distance += (this.distanceGoal - this.distance) * blend;
      this.fov += (cfg.camera.fov - this.fov) * blend;

      const desiredPos = this._sphericalToPosition(this.target, this.distance, this.azimuth, this.polarAngle);
      // Keep camera above ground and outside the central cake
      desiredPos.y = Math.max(desiredPos.y, 0.55);
      const r = Math.hypot(desiredPos.x, desiredPos.z);
      if (r < 2.85 && desiredPos.y < 4.5) {
        const push = 2.85 / Math.max(r, 0.01);
        desiredPos.x *= push;
        desiredPos.z *= push;
      }

      this.camera.position.lerp(desiredPos, followAlpha);
      this.camera.fov = this.fov;
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(this.target);
      return;
    }

    // OVERVIEW or FOCUS
    this.azimuth += (this.azimuthGoal - this.azimuth) * blend;
    this.polarAngle += (this.polarGoal - this.polarAngle) * blend;
    this.distance += (this.distanceGoal - this.distance) * blend;

    if (this.mode === CAMERA_MODE.OVERVIEW) {
      const aimY = THREE.MathUtils.clamp(1.045 - (this.polarAngle - 0.33) * 2.25, 0.05, 1.7);
      this.target.set(0, aimY, 0);
      this.targetGoal.copy(this.target);
      this.fov = this._overviewFovFor(this.polarAngle, this.distance);
    } else {
      const liveTarget = cfg ? cfg.getTargetPosition() : this.targetGoal;
      this.targetGoal.copy(liveTarget);
      this.target.lerp(this.targetGoal, blend);
      this.fov += ((cfg ? cfg.camera.fov : 24) - this.fov) * blend;
    }

    const pos = this._sphericalToPosition(this.target, this.distance, this.azimuth, this.polarAngle);
    const rise = this.isTakingOff && !this.reduceMotion.matches
      ? THREE.MathUtils.smoothstep(now - this.takeOffStart, 0, 1300)
      : 0;
    if (this.isTakingOff && now - this.takeOffStart >= 1300) {
      this.isTakingOff = false;
    }

    this.camera.position.set(pos.x, pos.y + rise * 22, pos.z);
    this.camera.fov = this.fov + rise * 21;
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(this.target.x, this.target.y + rise * 16, this.target.z);
  }
}
