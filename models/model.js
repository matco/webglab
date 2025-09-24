import {PRIMITIVE_TYPES} from '../enums.js';

/**
 * Interface for classes that represent a model
 * Models are immutable
 * Models are meant to be viewed from the negative part of the z-axis
 * @interface
 */
export class Model {
	/**
	 * The list of vertices is shared for all primitive types
	 * this means that there may be a lot of extra vertices when rendering only the points or the lines
	 * this is not optimal but avoid having to deal with different lists of vertices
	 * @returns {!number[]} - The vertices of the model
	 * @throws {Error} - Must be implemented
	 */
	getVertices() {
		throw new Error('Not implemented');
	}

	/**
	 * By default, consider that every vertex is a point even if some vertices are duplicated on the same location
	 * this is not optimal but avoid having to deal with different lists of vertices
	 * @returns {!number[]} - The indices of the points
	 */
	getPointIndices() {
		return [...Array(this.getVertices().length).keys()];
	}

	/**
	 * Return the actual primitive type to draw lines
	 * see here here for details https://learnwebgl.brown37.net/model_data/model_lines.html
	 * @returns {number!} - The WebGL primitive type to draw lines
	 * @throws {Error} - Must be implemented
	 */
	getLineIndicesPrimitive() {
		throw new Error('Not implemented');
	}

	/**
	 * Return the indices used to draw lines
	 * @returns {!number[]} - The indices to draw lines
	 * @throws {Error} - Must be implemented
	 */
	getLineIndices() {
		throw new Error('Not implemented');
	}

	/**
	 * Return the actual primitive type to draw surfaces
	 * see here for details https://learnwebgl.brown37.net/model_data/model_volume.html#webgl-triangle-rendering-modes
	 * @returns {number!} - The WebGL primitive type to draw surfaces
	 * @throws {Error} - Must be implemented
	 */
	getSurfaceIndicesPrimitive() {
		throw new Error('Not implemented');
	}

	/**
	 * Return the indices used to draw surfaces
	 * @returns {!number[]} - The indices to draw surfaces
	 * @throws {Error} - Must be implemented
	 */
	getSurfaceIndices() {
		throw new Error('Not implemented');
	}

	/**
	 * Get the actual primitive type to draw the specified primitive type
	 * @param {!string} primitive_type - The type of primitive
	 * @returns {!number} - The actual primitive type
	 * @throws {Error} - If the primitive type is unknown
	 */
	getIndicesPrimitive(primitive_type) {
		switch(primitive_type) {
			case PRIMITIVE_TYPES.POINTS.name:
				return WebGL2RenderingContext.POINTS;
			case PRIMITIVE_TYPES.LINES.name:
				return this.getLineIndicesPrimitive();
			case PRIMITIVE_TYPES.SURFACES.name:
				return this.getSurfaceIndicesPrimitive();
			default:
				throw new Error('Unknown primitive type');
		}
	}

	/**
	 * Get the indices used to draw the specified primitive type
	 * @param {!string} primitive_type - The type of primitive
	 * @returns {!number[]} - The indices matching the specified primitive type
	 * @throws {Error} - If the primitive type is unknown
	 */
	getIndices(primitive_type) {
		switch(primitive_type) {
			case PRIMITIVE_TYPES.POINTS.name:
				return this.getPointIndices();
			case PRIMITIVE_TYPES.LINES.name:
				return this.getLineIndices();
			case PRIMITIVE_TYPES.SURFACES.name:
				return this.getSurfaceIndices();
			default:
				throw new Error('Unknown primitive type');
		}
	}

	/**
	 * The color is shared for all vertices
	 * @returns {!number[]} - The color for each vertices
	 * @throws {Error} - Must be implemented
	 */
	getColors() {
		throw new Error('Not implemented');
	}

	/**
	 * A texture coordinate is two fractions that represent a location in an image
	 * the first fraction, called s, is the percentage from the left side of the image
	 * the second fraction, called t, is the percentage from the bottom of the image
	 * the coordinate system for an image in WebGL has its origin in the lower-left corner
	 * there are one texture coordinate for each vertex
	 * @returns {!number[]} - The texture coordinates
	 * @throws {Error} - Must be implemented
	 */
	getTextureCoordinates() {
		throw new Error('Not implemented');
	}
}
