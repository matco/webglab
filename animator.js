import {Scene} from './scene.js';

/**
 * Listener function
 * @typedef {function(number): void} Listener
 */

/**
 * Refresh a scene as fast as possible
 * Providing the current FPS to a list of listeners
 */
export class Animator {
	/**
	 * Keep a reference to the scene to animate
	 * @type {Scene}
	 */
	#scene;

	/**
	 * List of listeners to call when a refresh happens
	 * @type {Listener[]}
	 */
	#listeners = [];

	/**
	 * Keep the current state of the animation, true if the scene is currently animated
	 * @type {boolean}
	 */
	#animating = true;

	/**
	 * Retain the current animation frame id, if available
	 * @type {number}
	 */
	#animationId;

	/**
	 * An anchor in time used to perform the calculation of fps
	 * @type {number}
	 */
	#timestampAnchor;

	/**
	 * Retain the number of frame from the time anchor
	 * @type {!number}
	 */
	#frameCount = 0;

	/**
	 * Store the current number of frame per second, may be undefined if the animation is not running
	 * @type {number}
	 */
	#fps = 0;

	/**
	 * Construct an animator for a scene
	 * @param {!Scene} scene - A scene to animate
	 */
	constructor(scene) {
		this.#scene = scene;
	}

	/**
	 * Add a listener to the list of listeners
	 * @param {!Listener} listener - The listener to add
	 */
	addListener(listener) {
		this.#listeners.push(listener);
	}

	/**
	 * Refresh the scene at the current time
	 * @param {!number} timestamp - The current time
	 */
	refresh(timestamp) {
		if(this.#animating) {
			//initialize time anchor if necessary
			this.#timestampAnchor = this.#timestampAnchor ?? timestamp;
			this.#frameCount++;
			const elapsed_time = timestamp - this.#timestampAnchor;
			if(elapsed_time > 1000) {
				//calculate the current FPS
				this.#fps = Math.round(this.#frameCount / (elapsed_time / 1000));
				//reset the time anchor and the frame count to start a new calculation
				this.#timestampAnchor = timestamp;
				this.#frameCount = 0;
			}
			//perform the refresh
			this.#scene.draw();
			this.#animationId = requestAnimationFrame(t => this.refresh(t));
			//call the listeners with the FPS as a parameter
			this.#listeners.forEach(l => l.call(undefined, this.#fps));
		}
	}

	start() {
		this.#animating = true;
		requestAnimationFrame(t => this.refresh(t));
	}

	stop() {
		this.#animating = false;
		if(this.#animationId) {
			cancelAnimationFrame(this.#animationId);
			this.#animationId = undefined;
		}
	}
}
