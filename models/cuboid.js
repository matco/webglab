import {spread} from '../helpers.js';
import {COLORS} from '../enums.js';
import {Model} from './model.js';

/**
 * Class representing a rectangular cuboid
 * @class
 * @implements {Model}
 */
export class RectangularCuboid extends Model {
	static LINE_INDICES = [
		//front face
		0, 1, 1, 2, 2, 3, 3, 0,
		//back face
		4, 5, 5, 6, 6, 7, 7, 4,
		//top face
		8, 9, 9, 10, 10, 11, 11, 8,
		//bottom face
		12, 13, 13, 14, 14, 15, 15, 12,
		//right face
		16, 17, 17, 18, 18, 19, 19, 16,
		//left face
		20, 21, 21, 22, 22, 23, 23, 20
	];

	static SURFACE_INDICES = [
		/*eslint-disable @stylistic/no-multi-spaces*/
		//front face
		0,  1,  2,   0,  2,  3,
		//back face
		4,  5,  6,   4,  6,  7,
		//top face
		8,  9, 10,   8,  10, 11,
		//bottom face
		12, 13, 14,  12, 14, 15,
		//right face
		16, 17, 18,  16, 18, 19,
		//left face
		20, 21, 22,  20, 22, 23
		/*eslint-enable @stylistic/no-multi-spaces*/
	];

	//texture coordinates are the same for the 6 faces because they are all defined the same way
	//i.e. using clockwise order
	static TEXTURE_COORDINATES = spread([0, 0, 1, 0, 1, 1, 0, 1], 6);

	/**@type{!number[]}*/
	#vertices;
	/**@type{!number[]}*/
	#colors;

	/**
	 * @param {!number} width - The width of the cuboid
	 * @param {!number} height - The height of the cuboid
	 * @param {!number} depth - The depth of the cuboid
	 */
	constructor(width, height, depth) {
		super();

		const half_width = width / 2;
		const half_height = height / 2;
		const half_depth = depth / 2;

		//define geometrically the vertices of the cuboid (only 8 are required)
		const front_top_left = [-half_width, half_height, -half_depth];
		const front_top_right = [half_width, half_height, -half_depth];
		const front_bottom_right = [half_width, -half_height, -half_depth];
		const front_bottom_left = [-half_width, -half_height, -half_depth];
		const back_top_left = [-half_width, half_height, half_depth];
		const back_top_right = [half_width, half_height, half_depth];
		const back_bottom_right = [half_width, -half_height, half_depth];
		const back_bottom_left = [-half_width, -half_height, half_depth];

		//vertices must be duplicated to allow different colors on each face (for a total of 24 WebGL vertices although 8 geometric vertices would be enough)
		//each geometric vertex must be duplicated 3 times to have different attributes for each of the 3 faces they are used in
		//arrange the vertices in clockwise order, starting from the upper left (when facing the face)
		//this makes the calculation of the texture coordinates easier, and the same for each surface
		this.#vertices = [
			//front face
			...front_top_left, ...front_top_right, ...front_bottom_right, ...front_bottom_left,
			//back face
			...back_top_right, ...back_top_left, ...back_bottom_left, ...back_bottom_right,
			//top face
			...back_top_left, ...back_top_right, ...front_top_right, ...front_top_left,
			//bottom face
			...front_bottom_left, ...front_bottom_right, ...back_bottom_right, ...back_bottom_left,
			//right face
			...front_top_right, ...back_top_right, ...back_bottom_right, ...front_bottom_right,
			//left face
			...back_top_left, ...front_top_left, ...front_bottom_left, ...back_bottom_left
		];

		this.#colors = [
			//front face
			...spread(COLORS.RED.value, 4),
			//back face
			...spread(COLORS.GREEN.value, 4),
			//top face
			...spread(COLORS.BLUE.value, 4),
			//bottom face
			...spread(COLORS.YELLOW.value, 4),
			//right face
			...spread(COLORS.AQUA.value, 4),
			//left face
			...spread(COLORS.FUCHSIA.value, 4)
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
		return RectangularCuboid.LINE_INDICES;
	}

	/**
	 * @override
	 */
	getSurfaceIndicesPrimitive() {
		//WebGL2RenderingContext.QUADS would be perfect here, but is not available in WebGL
		return WebGL2RenderingContext.TRIANGLES;
	}

	/**
	 * @override
	 */
	getSurfaceIndices() {
		return RectangularCuboid.SURFACE_INDICES;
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
		return RectangularCuboid.TEXTURE_COORDINATES;
	}
}

/**
 * Class representing a cube
 * @class
 * @implements {Model}
 */
export class Cube extends RectangularCuboid {
	/**
	 * @param {!number} dimension - The dimension of the cube
	 */
	constructor(dimension) {
		super(dimension, dimension, dimension);
	}
}
