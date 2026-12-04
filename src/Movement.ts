import { type GameState, type MapProps, type WorldScene, shootRays } from "./Frame";
import type { KeyDownEvent, KeyUpEvent } from "./worker/status";

const SENSITIVITY = 0.002;
const SPEED = 0.05;

export class WorkerMovementController {
    private inputState = new Map<string, boolean>([
        ["w", false],
        ["a", false],
        ["s", false],
        ["d", false]
    ]);

    processMovementUpdate(msg: KeyDownEvent | KeyUpEvent) {
        if (this.inputState.has(msg.payload)) {

            switch (msg.msg) {
                case "keyup":
                    this.inputState.set(msg.payload, false);
                    break;
                case "keydown":
                    this.inputState.set(msg.payload, true);
                    break;
            }
        }
    }

    applyMovement(state: GameState, map: MapProps) {
        const forward_ray = shootRays({
            ...state,
            ...map
        }, 1);
        if (forward_ray[0] !== null) {
            //console.log(forward_ray)
        }

        const angle = state.angle * 2 * Math.PI;
        const forwardX = Math.sin(angle);
        const forwardY = -Math.cos(angle);
        const rightX = Math.cos(angle);
        const rightY = Math.sin(angle);

        let dx = 0;
        let dy = 0;

        if (this.inputState.get("w")) {
            dx += forwardX;
            dy += forwardY;
        }

        if (this.inputState.get("s")) {
            dx -= forwardX;
            dy -= forwardY;
        }

        if (this.inputState.get("d")) {
            dx += rightX;
            dy += rightY;
        }

        if (this.inputState.get("a")) {
            dx -= rightX;
            dy -= rightY;
        }

        const length = Math.hypot(dx, dy);
        
        if (length > 0) {
            dx /= length;
            dy /= length;

            state.camera.pos.x += dx * SPEED;
            state.camera.pos.y += dy * SPEED;
        }
    }
}