import {spread} from '../helpers.js';
import {COLORS} from '../enums.js';
import {Model} from './model.js';

/**
 * Class representing a sphere
 * @class
 * @implements {Model}
 */
export class Sphere extends Model {
	//the sphere is made of layers of vertices, each layer being a circle-like polygon
	//the precision is the number of layers as well as the number of sides to the polygon for each layer
	static PRECISION = 16;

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
	 * @param {!number} radius - The radius of the sphere
	 */
	constructor(radius) {
		super();

		this.#vertices = [];
		this.#lineIndices = [];
		this.#surfaceIndices = [];
		this.#colors = [];
		this.#textureCoordinates = [];

		const available_colors = [
			COLORS.RED.value,
			COLORS.BLUE.value,
			COLORS.GREEN.value
		];

		//the first step is to calculate the coordinates of the interesting points, layer by layer, from the back to the front
		//the points variables contains all the points of the sphere, layer by layer
		const points = [];

		//start with the front-most pole (the one on the negative part of the z-axis, with the lowest z-coordinate)
		points.push([[0, 0, -radius]]);

		//exclude first and last layer, which are the poles
		//we have only PRECISION - 2 layers in between
		for(let i = 1; i < Sphere.PRECISION; i++) {
			const z_angle = Math.PI * (1 - i / Sphere.PRECISION);
			//calculate the z-coordinate and the radius of the current layer
			const z = radius * Math.cos(z_angle);
			const r = radius * Math.sin(z_angle);

			const layer_points = [];
			//add all the vertices on the current layer
			//the number of vertices on the layer is equal to the precision
			for(let j = 0; j < Sphere.PRECISION; j++) {
				const x_angle = 2 * Math.PI * j / Sphere.PRECISION;
				layer_points.push([r * Math.cos(x_angle), r * Math.sin(x_angle), z]);
			}
			points.push(layer_points);
		}

		//end with the back-most pole (the one on the positive part of the z-axis, with the highest z-coordinate)
		points.push([[0, 0, radius]]);

		//the second step is to generates the list of vertices based of the points
		//always remember that points must be added multiple times, one for each triangle attached to it
		//the goal is to allow having different colors on each face, because a vertex can only have one color attached to it

		let vertices_index = 0;

		//push vertices triangle by triangle from the first layer
		for(let i = 1; i <= Sphere.PRECISION; i++) {
			for(let j = 0; j < Sphere.PRECISION; j++) {
				//next point index is the following index or the first point for the last point of the layer
				const next_point_index = (j + 1) % Sphere.PRECISION;

				//store the number of triangles displayed
				let triangles = 1;

				//for the first layer, there is only one triangle to draw per point
				//all triangles are drawn from the pole to the current point and the next point
				if(i === 1) {
					const current_point = points[i][j];
					const next_point = points[i][next_point_index];
					const pole = points[0][0];

					this.#vertices.push(...pole);
					this.#vertices.push(...current_point);
					this.#vertices.push(...next_point);
					//manage line indices
					this.#lineIndices.push(vertices_index, vertices_index + 1);
					this.#lineIndices.push(vertices_index + 1, vertices_index + 2);
					this.#lineIndices.push(vertices_index, vertices_index + 3);
				}
				//for intermediate layers, there are 2 triangles to draw per point
				else if(i < Sphere.PRECISION) {
					const current_point = points[i][j];
					const next_point = points[i][next_point_index];

					const previous_layer_point = points[i - 1][j];
					const previous_layer_next_point = points[i - 1][next_point_index];
					//first triangle
					this.#vertices.push(...current_point);
					this.#vertices.push(...previous_layer_point);
					this.#vertices.push(...previous_layer_next_point);
					//second triangle
					this.#vertices.push(...current_point);
					this.#vertices.push(...previous_layer_next_point);
					this.#vertices.push(...next_point);
					//manage line indices
					this.#lineIndices.push(vertices_index, vertices_index + 1);
					this.#lineIndices.push(vertices_index, vertices_index + 2);
					this.#lineIndices.push(vertices_index, vertices_index + 5);
					triangles = 2;
				}
				//for the last layer, there is only one triangle to draw per point
				//all triangles are drawn from the pole to the current point and the next point
				else {
					const pole = points[i][0];
					const previous_layer_point = points[i - 1][j];
					const previous_layer_next_point = points[i - 1][next_point_index];

					this.#vertices.push(...pole);
					this.#vertices.push(...previous_layer_point);
					this.#vertices.push(...previous_layer_next_point);
					//manage line indices
					this.#lineIndices.push(vertices_index, vertices_index + 1);
				}

				//increase the current vertex index depending on the number of triangles drawn
				vertices_index += triangles * 3;

				//manage the color of the layer
				const layer_color = available_colors[i % available_colors.length];
				this.#colors.push(...spread(layer_color, triangles * 3));
			}
		}

		this.#surfaceIndices = [...Array(this.#vertices.length / 3).keys()];

		//mapping the texture to the whole sphere does not work well with the rectangular texture provided and used for all the models
		//instead, apply the texture on each of the 2 hemispheres along the z-axis
		//one hemisphere is in the negative part of the z-axis
		//the other is in the positive part of the z-axis
		this.#textureCoordinates = [];

		for(let i = 0; i < this.#vertices.length; i += 3) {
			//extract vertex coordinates
			//as the texture is applied separately on the 2 hemispheres , the z coordinate is useless in the following calculation
			const [x, y] = this.#vertices.slice(i, i + 2);

			//calculate the angle between the x-axis and the vector (x, y) in the range [-π, π]
			const theta = Math.atan2(y, x);

			//calculate how far this vertex is from the z-axis
			const z_distance = Math.sqrt(x ** 2 + y ** 2);
			//normalize this distance in the range [0, 1] (0 at pole, 1 at equator), using the sphere radius
			const r_norm = z_distance / radius;

			//make the pole the center of the texture, i.e. the (0.5, 0.5) point in texture space
			//use the texture coordinates with radius 0.5 at equator
			const radius_uv = 0.5 * r_norm;
			const s = 0.5 + radius_uv * Math.cos(theta);
			const t = 0.5 + radius_uv * Math.sin(theta);

			//the texture located in the positive part of the z-axis should be mirrored
			//this can be done using the following texture coordinates:
			//this.#textureCoordinates.push(z <= 0 ? s : 1 - s, 1 - t);
			//unfortunately, this makes additional instances of the texture appear on the sides near z=0, because the seam is located in this plan
			//that's because the vertices located on the circle located at z=0 are shared by both hemispheres so they must have the same texture coordinates
			//solving that would require duplicating the vertices located at z=0
			//having a mirrored texture on the other side in an acceptable solution
			this.#textureCoordinates.push(s, 1 - t);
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
