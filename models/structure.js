import {Matrix} from '../tools/matrix.js';
import {Vector} from '../tools/vector.js';
import {Model} from './model.js';

/**
 * Represent a structure, i.e. the combination of a geometric model and its position and orientation in space
 * Structures are immutable
 */
export class Structure {
	/**@type{Model}*/
	#model;
	/**@type{Vector}*/
	#translation;
	/**@type{Matrix}*/
	#position;
	/**@type{Matrix}*/
	#rotation;

	/**
	 * Construct a structure
	 * @param {!Model} model - The model of the structure
	 * @param {[number, number, number]} coordinates - The position coordinates of the structure
	 * @param {[number, number, number]} angles - The rotation angles of the structure
	 */
	constructor(model, coordinates, angles) {
		this.#model = model;
		this.#translation = new Vector(coordinates);
		this.#position = Matrix.Translation(...coordinates);
		this.#rotation = Matrix.Rotation(...angles);
	}

	/**
	 * Get the translation vector of the structure
	 * @returns {!Vector} - The translation vector of the structure
	 */
	get translation() {
		return this.#translation;
	}

	/**
	 * Get the model of the structure
	 * @returns {!Model} - The model of the structure
	 */
	get model() {
		return this.#model;
	}

	/**
	 * Get the position matrix of the structure
	 * @returns {!Matrix} - The position matrix of the structure
	 */
	get position() {
		return this.#position;
	}

	/**
	 * Get the rotation matrix of the structure
	 * @returns {!Matrix} - The rotation matrix of the structure
	 */
	get rotation() {
		return this.#rotation;
	}
}
