import type { RefObject } from "react";
import { shootRays, type MapProps, type ViewProps, type WorldScene } from "./Frame";
import { useUI, type MenuType } from "./context";

const SENSITIVITY = 0.002;
const SPEED = 0.05;

const inputState = new Map<string, boolean>([["w", false], ["a", false], [
    "s",
    false,
], ["d", false]]);

/**
 * Apply movement onto the scene
 * @param props 
 */
export function movement(props: WorldScene) {

    const forward_ray = shootRays(props, 1);
    if (forward_ray[0] !== null) {
        //console.log(forward_ray)
    }

    const angle = props.angle * 2 * Math.PI;

    const forwardX = Math.sin(angle);
    const forwardY = -Math.cos(angle);

    const rightX = Math.cos(angle);
    const rightY = Math.sin(angle);

    let dx = 0;
    let dy = 0;

    if (inputState.get("w")) {
        dx += forwardX;
        dy += forwardY;
    }

    if (inputState.get("s")) {
        dx -= forwardX;
        dy -= forwardY;
    }

    if (inputState.get("d")) {
        dx += rightX;
        dy += rightY;
    }

    if (inputState.get("a")) {
        dx -= rightX;
        dy -= rightY;
    }

    const length = Math.hypot(dx, dy);

    if (length > 0) {
        dx /= length;
        dy /= length;

        props.camera.pos.x += dx * SPEED;
        props.camera.pos.y += dy * SPEED;
    }
}

export function registerKeyHandler(showMenu: () => void) {
    document.addEventListener("keydown", (e) => {
        const { showMenu } = useUI();
        if (inputState.has(e.key)) {
            e.preventDefault();
            inputState.set(e.key, true);
            console.log(inputState);
        } else {
            switch (e.key) {
                case "m":
                    alert("map");
                    
                    break;
            }
        }
    });

    document.addEventListener("keyup", (e) => {
        if (inputState.has(e.key)) {
            e.preventDefault();
            inputState.set(e.key, false);
            console.log(inputState);
        }
    });
}

export function registerAcquireLock(r: RefObject<HTMLCanvasElement>) {
    r.current.addEventListener("click", async (e) => {
        if (!document.pointerLockElement) {
            await r.current.requestPointerLock();
        }
    });
}

export function pointerMove(props: ViewProps, r: RefObject<HTMLCanvasElement>) {
    r.current.addEventListener("mousemove", (e) => {
        props.angle = (
            props.angle + e.movementX * SENSITIVITY / (2 * Math.PI) +
            1
        ) % 1;
    });
}
