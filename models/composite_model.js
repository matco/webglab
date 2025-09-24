import {PRIMITIVE_TYPES} from '../enums.js';
import {Vector} from '../tools/vector.js';
import {Structure} from './structure.js';
import {Model} from './model.js';

/**
 * Class representing an F letter cube
 * @class
 * @implements {Model}
 */
export class CompositeModel extends Model {
	/**@type{!number[]}*/
	#vertices;
	/**@type{!number[]}*/
	#lineIndices;
	/**@type{!number[]}*/
	#surfaceIndices;
	/**@type{!number[]}*/
	#colors;
	/**@type{!number[]}*/
	#textureCoordinates;

	/**
	 * @param {!Structure[]} parts - The parts of the model
	 */
	constructor(parts) {
		super();

		//build the different arrays based on the parts
		this.#vertices = [];
		this.#lineIndices = [];
		this.#surfaceIndices = [];
		this.#colors = [];
		this.#textureCoordinates = [];

		let vertices_index = 0;
		for(const part of Object.values(parts)) {
			const vertices = part.model.getVertices();
			for(let i = 0; i < vertices.length; i += 3) {
				const vertex = new Vector(vertices.slice(i, i + 3));
				this.#vertices.push(...vertex.add(part.translation).components);
			}
			this.#lineIndices.push(...part.model.getIndices(PRIMITIVE_TYPES.LINES.name).map(i => i + vertices_index));
			this.#surfaceIndices.push(...part.model.getIndices(PRIMITIVE_TYPES.SURFACES.name).map(i => i + vertices_index));
			this.#colors.push(...part.model.getColors());
			this.#textureCoordinates.push(...part.model.getTextureCoordinates());

			//update the index for the next part
			vertices_index += vertices.length / 3;
		}
	}

	/**
	 * @override
	 */
	getVertices() {
		return this.#vertices;
	}

	/**
	 * @override
	 */
	getLineIndicesPrimitive() {
		return WebGL2RenderingContext.LINES;
	}

	/**
	 * @override
	 */
	getLineIndices() {
		return this.#lineIndices;
	}

	/**
	 * @override
	 */
	getSurfaceIndicesPrimitive() {
		return WebGL2RenderingContext.TRIANGLES;
	}

	/**
	 * @override
	 */
	getSurfaceIndices() {
		return this.#surfaceIndices;
	}

	/**
	 * @override
	 */
	getColors() {
		return this.#colors;
	}

	/**
	 * @override
	 */
	getTextureCoordinates() {
		return this.#textureCoordinates;
	}
}
