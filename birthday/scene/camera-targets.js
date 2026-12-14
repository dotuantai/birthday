'use strict';

// Centralized camera target definitions for every interactive object on the island.
// Anchors are computed from real 3D geometry / bounding boxes before InstancedMesh batching.
function createCameraTargets(anchors) {
  const T = THREE;

  function overviewTarget() {
    return new T.Vector3(0, 1.045, 0);
  }

  return {
    overview: {
      id: 'overview',
      mode: 'overview',
      getTargetPosition: overviewTarget,
      camera: {
        distance: 24,
        azimuth: 0,
        polarAngle: 0.33,
        fov: 24,
        minDistance: 11.6,
        maxDistance: 28.5,
        minPolar: 0.055,
        maxPolar: 1.12
      },
      actionLabel: null,
      event: null
    },

    letter: {
      id: 'letter',
      mode: 'focus',
      getTargetPosition: () => anchors.letter.clone(),
      camera: {
        distance: 5.4,
        azimuth: 0.56,
        polarAngle: 0.34,
        fov: 25,
        minDistance: 3.1,
        maxDistance: 10.5,
        minPolar: 0.12,
        maxPolar: 1.05
      },
      actionLabel: 'Mở lời chúc',
      actionEmoji: '💌',
      event: 'letter'
    },

    bouquet: {
      id: 'bouquet',
      mode: 'focus',
      getTargetPosition: () => anchors.bouquet.clone(),
      camera: {
        distance: 6.0,
        azimuth: 0.22,
        polarAngle: 0.28,
        fov: 24,
        minDistance: 2.8,
        maxDistance: 10.5,
        minPolar: 0.1,
        maxPolar: 1.05
      },
      actionLabel: 'Khám phá bó hoa',
      actionEmoji: '💐',
      event: 'bouquet'
    },

    cake: {
      id: 'cake',
      mode: 'focus',
      getTargetPosition: () => anchors.cake.clone(),
      camera: {
        distance: 14.5,
        azimuth: 0.18,
        polarAngle: 0.28,
        fov: 24,
        minDistance: 8.5,
        maxDistance: 22,
        minPolar: 0.08,
        maxPolar: 1.08
      },
      actionLabel: 'Thổi nến',
      actionEmoji: '🔥',
      event: 'cake'
    },

    balloons: {
      id: 'balloons',
      mode: 'focus',
      getTargetPosition: () => anchors.balloons.clone(),
      camera: {
        distance: 10.6,
        azimuth: 1.25,
        polarAngle: -0.06,
        fov: 26,
        minDistance: 6.0,
        maxDistance: 17,
        minPolar: -0.24,
        maxPolar: 0.85
      },
      actionLabel: 'Chơi bóng bay',
      actionEmoji: '🎈',
      event: 'balloons'
    },

    album: {
      id: 'album',
      mode: 'focus',
      getTargetPosition: () => anchors.album.clone(),
      camera: {
        distance: 11.4,
        azimuth: -0.58,
        polarAngle: 0.22,
        fov: 26,
        minDistance: 6.5,
        maxDistance: 18,
        minPolar: 0.08,
        maxPolar: 1.02
      },
      actionLabel: 'Xem album',
      actionEmoji: '📷',
      event: 'album'
    },

    rabbit: {
      id: 'rabbit',
      mode: 'follow',
      getTargetPosition: () => {
        const p = anchors.courierBase.position;
        return new T.Vector3(p.x, 0.82, p.z);
      },
      getDesiredAzimuth: () => {
        const p = anchors.courierBase.position;
        // Look from outside the island inward toward the rabbit's front/side.
        return Math.atan2(p.x, p.z) + 0.42;
      },
      camera: {
        distance: 5.8,
        azimuth: 0,
        polarAngle: 0.21,
        fov: 25,
        minDistance: 3.4,
        maxDistance: 10.5,
        minPolar: 0.08,
        maxPolar: 0.92
      },
      actionLabel: 'Mở quà',
      actionEmoji: '🎁',
      event: 'delivery'
    },

    fireworks: {
      id: 'fireworks',
      mode: 'focus',
      getTargetPosition: () => new T.Vector3(0, innerHeight < 505 ? 5.2 : innerHeight > innerWidth && innerHeight > 740 ? 7.1 : 5.65, 0),
      camera: {
        distance: 42,
        azimuth: 0,
        polarAngle: .29,
        fov: 32,
        minDistance: 39,
        maxDistance: 72,
        minPolar: .13,
        maxPolar: .46
      },
      actionLabel: null,
      event: null
    },

    galaxy: {
      id: 'galaxy',
      mode: 'focus',
      getTargetPosition: () => anchors.leftStar.position.clone(),
      camera: {
        distance: 7.4,
        azimuth: -1.18,
        polarAngle: 0.14,
        fov: 25,
        minDistance: 3.6,
        maxDistance: 12,
        minPolar: -0.15,
        maxPolar: 0.95
      },
      actionLabel: 'Vào ngân hà',
      actionEmoji: '🌌',
      event: 'galaxy'
    }
  };
}
