import {spread} from '../helpers.js';
import {COLORS} from '../enums.js';
import {Model} from './model.js';

/**
 * Class representing a regular tetrahedron
 * @class
 * @implements {Model}
 */
export class Tetrahedron extends Model {
	//as only one set of vertices is used for all primitive types, line indices are not using all the vertices
	//this means that providing all the vertices when drawing lines is wasting memory
	static LINE_INDICES = [
		//edge 1
		0, 1,
		//edge 2
		3, 4,
		//edge 3
		6, 7,
		//base
		9, 10, 10, 11, 11, 9
	];

	static SURFACE_INDICES = [
		//face 1
		0, 1, 2,
		//face 2
		3, 4, 5,
		//face 3
		6, 7, 8,
		//base
		9, 10, 11
	];

	//texture coordinates are the same for the 4 faces because they are all defined the same way
	//i.e. using clockwise order
	static TEXTURE_COORDINATES = spread([0, 1, 0.5, 0, 1, 1], 4);

	/**@type{!number[]}*/
	#vertices;
	/**@type{!number[]}*/
	#colors;

	/**
	 * @param {!number} dimension - The dimension of tetrahedron which is the diameter of its circumscribed sphere
	 */
	constructor(dimension) {
		super();

		const radius = dimension / 2;

		//define geometrically the vertices of the tetrahedron (only 4 are required)
		//it is possible to use the tetrahedron that is embedded inside a cube, but the one that stands on its base is nicer
		//apex is put on the y-axis
		const apex = [0, radius, 0];
		const base_y = -radius / 3;
		const base_radius = Math.sqrt(radius * 8 / 9);
		const front_z = base_radius * Math.cos(Math.PI * 2 / 3);
		const offset = base_radius * Math.sin(Math.PI * 2 / 3);
		const base_front_left = [-offset, base_y, front_z];
		const base_front_right = [offset, base_y, front_z];
		const base_back = [0, base_y, base_radius];

		//the naive way is to use these 4 vertices to build the tetrahedron
		//this.#vertices = [...apex, ...base_front_left, ...base_front_right, ...base_back]
		//the line indices would be [0, 1, 0, 2, 0, 3, 1, 2, 2, 3, 3, 1] with the primitive WebGL2RenderingContext.LINES
		//the surface indices would be [0, 1, 2, 3, 0, 1] with the primitive WebGL2RenderingContext.TRIANGLE_STRIP
		//however, this would not allow to have different colors on each face, because a vertex can only have one color attached to it
		//geometric vertices must be duplicated to attach different metadata (such as a color or a normal) to the same location in space
		//having different WebGL vertices for each face of the tetrahedron allows having different colors
		//consequently, each geometric vertex must be duplicated 3 times to have different attributes for each of the 3 faces they are used in
		//arrange the vertices in clockwise order, starting from the leftmost (when facing the face)
		//this makes the calculation of the texture coordinates easier, and the same for each surface
		this.#vertices = [
			//face 1
			...base_front_left, ...apex, ...base_front_right,
			//face 2
			...base_front_right, ...apex, ...base_back,
			//face 3
			...base_back, ...apex, ...base_front_left,
			//base
			...base_front_right, ...base_back, ...base_front_left
		];

		this.#colors = [
			//face 1
			...spread(COLORS.RED.value, 3),
			//face 2
			...spread(COLORS.GREEN.value, 3),
			//face 3
			...spread(COLORS.BLUE.value, 3),
			//base
			...spread(COLORS.YELLOW.value, 3)
		];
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
		return Tetrahedron.LINE_INDICES;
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
		return Tetrahedron.SURFACE_INDICES;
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
		return Tetrahedron.TEXTURE_COORDINATES;
	}
}
