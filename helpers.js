import {Matrix} from './tools/matrix.js';

/**
 * Set a perspective projection matrix based on limits of a frustum (glFrustum)
 * @param {!number} left - Farthest left on the x-axis
 * @param {!number} right - Farthest right on the x-axis
 * @param {!number} bottom - Farthest down on the y-axis
 * @param {!number} top - Farthest up on the y-axis
 * @param {!number} near - Distance to the near clipping plane along the z-axis
 * @param {!number} far - Distance to the far clipping plane along the z-axis
 * @returns {!Matrix} - The perspective transformation matrix
 * @throws {Error} - If left and right, bottom and top or near and far are equal
 */
function make_frustum(left, right, bottom, top, near, far) {
	if(left === right || bottom === top || near === far) {
		throw new Error(`Invalid frustum parameters: ${left}, ${right}, ${bottom}, ${top}, ${near}, ${far}`);
	}

	const width_ratio = 1 / (right - left);
	const height_ratio = 1 / (top - bottom);
	const depth_ratio = 1 / (near - far);

	const x_scale = 2 * near * width_ratio;
	const x_offset = (right + left) * width_ratio;
	const y_scale = 2 * near * height_ratio;
	const y_offset = (top + bottom) * height_ratio;
	const z_scale = (far + near) * depth_ratio;
	const z_offset = 2 * far * near * depth_ratio;

	return new Matrix([
		[x_scale, 0, x_offset, 0],
		[0, y_scale, y_offset, 0],
		[0, 0, z_scale, z_offset],
		[0, 0, -1, 0]
	]);
}

/**
 * Create a perspective projection matrix using a field-of-view and an aspect ratio (glPerspective)
 * @param {!number} fov - The angle between the upper and lower sides of the viewing frustum, in radians
 * @param {!number} aspect - The aspect ratio of the viewing window (width/height)
 * @param {!number} near - Distance to the near clipping plane along the z-axis
 * @param {!number} far - Distance to the far clipping plane along the z-axis
 * @returns {!Matrix} - The perspective transformation matrix
 * @throws {Error} - If near and far are equal
 */
function make_perspective(fov, aspect, near, far) {
	if(near === far) {
		throw new Error(`Invalid perspective parameters: ${near}, ${far}`);
	}
	const top = near * Math.tan(fov / 2);
	const bottom = -top;
	const right = top * aspect;
	const left = -right;

	return make_frustum(left, right, bottom, top, near, far);
}

/**
 * Convert an angle from degrees to radians
 * @param {!number} angle - The angle in degrees
 * @returns {number} - The angle in radians
 */
function degrees_to_radians(angle) {
	return angle * Math.PI / 180;
}

/**
 * Convert an angle from radians to degrees
 * @param {!number} angle - The angle in radians
 * @returns {number} - The angle in degrees
 */
function radians_to_degrees(angle) {
	return angle * 180 / Math.PI;
}

/**
 * Transform a color array using the 0...1 range to the same color array with the 0...255 range
 * @param {number[]} color - The source color array
 * @returns {number[]} - The transformed color array
 */
function transform_color(color) {
	return color.map(c => Math.round(c * 255));
}

/**
 * Spread an array multiple times
 * @template T
 * @param {T[]} array - The array to spread
 * @param {number} times - The number of times to spread the array
 * @returns {T[]} - The spread array
 */
function spread(array, times) {
	const result = [];
	for(let i = 0; i < times; i++) {
		result.push(...array);
	}
	return result;
}

export {make_perspective, degrees_to_radians, radians_to_degrees, transform_color, spread};
