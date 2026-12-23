import * as THREE from 'three';
import type { PortalDoorInstance } from './createGalleryPortalDoors';

export interface WalkthroughStartOptions {
  door: PortalDoorInstance;
  allDoors: PortalDoorInstance[];
  camera: THREE.PerspectiveCamera;
  openDirectionSign?: number; // +1 or -1 matching the existing hover opening direction
  durationMs?: number;
  overlayEl: HTMLDivElement | null;
  onComplete: (route: string) => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function easeInCubic(t: number): number {
  return t * t * t;
}

export class DoorWalkthroughController {
  private active = false;
  private finished = false;
  private elapsedMs = 0;
  private durationMs = 1050;

  private door: PortalDoorInstance | null = null;
  private otherDoors: PortalDoorInstance[] = [];
  private camera: THREE.PerspectiveCamera | null = null;
  private overlayEl: HTMLDivElement | null = null;
  private onComplete: ((route: string) => void) | null = null;

  private startPos = new THREE.Vector3();
  private endPos = new THREE.Vector3();
  private startLook = new THREE.Vector3();
  private endLook = new THREE.Vector3();
  private tempLook = new THREE.Vector3();

  private startFov = 50;
  private targetFov = 62;
  private startDoorAngle = 0;
  private wideOpenAngle = 1.52;

  public isActive(): boolean {
    return this.active;
  }

  public start(opts: WalkthroughStartOptions): void {
    if (this.active) return;

    const {
      door,
      allDoors,
      camera,
      durationMs = 1050,
      overlayEl,
      onComplete,
    } = opts;

    this.active = true;
    this.finished = false;
    this.elapsedMs = 0;
    this.durationMs = durationMs;
    this.door = door;
    this.otherDoors = allDoors.filter((d) => d !== door);
    this.camera = camera;
    this.overlayEl = overlayEl;
    this.onComplete = onComplete;

    // Snapshot exact current camera pose & FOV (zero React re-renders)
    camera.updateMatrixWorld(true);
    this.startPos.copy(camera.position);
    this.startFov = camera.fov;
    this.targetFov = Math.min(68, camera.fov + 11);

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    this.startLook.copy(this.startPos).addScaledVector(forward, 6);

    // Compute exact doorway world coordinates automatically (scale & axis-sign safe)
    door.group.updateWorldMatrix(true, false);
    const doorOrigin = new THREE.Vector3();
    door.group.getWorldPosition(doorOrigin);

    const leafBox = new THREE.Box3().setFromObject(door.pivot);
    const eyeHeight =
      isFinite(leafBox.min.y) && isFinite(leafBox.max.y) && leafBox.max.y > leafBox.min.y
        ? THREE.MathUtils.lerp(leafBox.min.y, leafBox.max.y, 0.48)
        : this.startPos.y;

    // Detect which Z side the camera approaches from so it works in any coordinate setup
    const approachSign = Math.sign(this.startPos.z - doorOrigin.z) || 1;

    // Glide right up to the glowing doorway threshold (~0.45 in front of door origin)
    // From startPos.z ~ -53.5 to doorOrigin.z (~ -62) + approachSign * 0.45 ≈ 8 units forward
    this.endPos.set(
      doorOrigin.x,
      eyeHeight,
      doorOrigin.z + approachSign * 0.45
    );

    // Aim camera straight through the open doorway into the illuminated exhibition room
    this.endLook.set(
      doorOrigin.x,
      eyeHeight,
      doorOrigin.z - approachSign * 5.0
    );

    // Preserve exact existing door opening direction sign
    const inferredSign =
      opts.openDirectionSign ??
      (Math.abs(door.targetAngle) > 0.01
        ? Math.sign(door.targetAngle)
        : Math.abs(door.currentAngle) > 0.01
        ? Math.sign(door.currentAngle)
        : 1);

    this.startDoorAngle = door.currentAngle;
    this.wideOpenAngle = inferredSign * 1.52; // ~87 degrees wide open

    // Ensure other doors gently close
    for (const other of this.otherDoors) {
      other.targetAngle = 0;
      other.targetGlow = 0.2;
    }

    // Prepare warm gallery-white dissolve overlay via direct DOM style (zero React re-render)
    if (this.overlayEl) {
      this.overlayEl.style.backgroundColor = '#F4F3EF';
      this.overlayEl.style.opacity = '0';
      this.overlayEl.style.display = 'block';
    }

  }

  // Call inside Three.js requestAnimationFrame BEFORE renderer.render(scene, camera)
  public update(dtSeconds: number): boolean {
    if (!this.active || !this.camera || !this.door) return false;

    const dt = Math.min(Math.max(dtSeconds, 0.001), 0.05);
    this.elapsedMs += dt * 1000;
    const t = Math.min(1, this.elapsedMs / this.durationMs);

    // 1. Swing clicked door wide open fast in the first 45% so the doorway clears before camera arrives
    const doorT = easeOutQuart(Math.min(1, t / 0.45));
    const angle = THREE.MathUtils.lerp(this.startDoorAngle, this.wideOpenAngle, doorT);
    this.door.currentAngle = angle;
    this.door.targetAngle = angle;
    this.door.pivot.rotation.y = angle;

    // Bloom warm radiant interior light behind the open door
    const glow = THREE.MathUtils.lerp(this.door.currentGlow, 1.0, Math.min(1, t * 2.6));
    this.door.currentGlow = glow;
    this.door.targetGlow = 1.0;
    this.door.glowMat.opacity = glow;

    // Smoothly close non-clicked doors
    const closeEase = 1 - Math.exp(-8 * dt);
    for (const other of this.otherDoors) {
      other.currentAngle += (0 - other.currentAngle) * closeEase;
      other.pivot.rotation.y = other.currentAngle;
      other.currentGlow += (0.2 - other.currentGlow) * closeEase;
      other.glowMat.opacity = other.currentGlow;
    }

    // 2. Smooth cinematic camera walk-through toward and into the open doorway
    const lateralT = easeInOutCubic(Math.min(1, t / 0.62));
    const forwardT = easeInOutCubic(Math.max(0, (t - 0.08) / 0.92));

    this.camera.position.x = THREE.MathUtils.lerp(this.startPos.x, this.endPos.x, lateralT);
    this.camera.position.y = THREE.MathUtils.lerp(this.startPos.y, this.endPos.y, lateralT);
    this.camera.position.z = THREE.MathUtils.lerp(this.startPos.z, this.endPos.z, forwardT);

    // Subtle FOV widening as the camera steps across the wooden door frame
    const fovT = easeInCubic(Math.max(0, (t - 0.14) / 0.86));
    this.camera.fov = THREE.MathUtils.lerp(this.startFov, this.targetFov, fovT);
    this.camera.updateProjectionMatrix();

    // Keep gaze locked cleanly through the doorway center
    this.tempLook.lerpVectors(this.startLook, this.endLook, lateralT);
    this.camera.lookAt(this.tempLook);

    // 3. Warm gallery-white dissolve starts late (t > 0.65) so the open Tauari door
    // and threshold glow remain visible before the dissolve finishes.
    if (this.overlayEl) {
      const fadeRaw = Math.max(0, (t - 0.65) / 0.35);
      const fadeAlpha = easeInOutCubic(fadeRaw);
      this.overlayEl.style.opacity = fadeAlpha.toFixed(4);
    }

    // 4. Navigate cleanly once the luminous dissolve completes
    if (t >= 1 && !this.finished) {
      this.finished = true;
      const route = this.door.config.route;
      const cb = this.onComplete;
      cb?.(route);
    }

    return true;
  }

  public reset(camera?: THREE.PerspectiveCamera | null): void {
    this.active = false;
    this.finished = false;
    this.elapsedMs = 0;

    if (camera && this.startFov) {
      camera.fov = this.startFov;
      camera.updateProjectionMatrix();
    }

    if (this.overlayEl) {
      this.overlayEl.style.opacity = '0';
      this.overlayEl.style.display = 'none';
    }

    this.door = null;
    this.otherDoors = [];
    this.camera = null;
    this.onComplete = null;
  }
}
