import {Vector} from './vector.js';

/**
 * Create a deep copy of an array of arrays and freeze it recursively
 * @param {!number[][]} elements - An array of array to copy and freeze recursively
 * JSDoc does not support the readonly type in the returns annotation
 * @returns {number[][]} - The frozen array of arrays
 */
function copy_and_freeze(elements) {
	return /**@type{number[][]}*/ (Object.freeze([...elements].map(e => Object.freeze([...e]))));
}

/**
 * Represent a matrix, immutable
 * Remember that in computer sciences, matrix elements are stored row by row
 */
export class Matrix {
	/**@type{readonly number[][]}*/
	#elements;

	/**
	 * Construct a matrix from an array of number arrays
	 * @param {!number[][]} elements - The elements of the matrix, row by row
	 */
	constructor(elements) {
		//check that elements is an array of arrays
		if(!Array.isArray(elements) || !elements.every(e => Array.isArray(e))) {
			throw new Error('Elements must be an array of arrays');
		}
		//check that all values are numbers
		if(elements.flat(2).some(e => typeof e !== 'number')) {
			throw new Error('All elements must be numbers');
		}
		//check that all rows have the same size
		const rows_size = elements.map(r => r.length);
		if(!rows_size.every(n => n === rows_size[0])) {
			throw new Error('All rows must have the same size');
		}
		this.#elements = copy_and_freeze(elements);
	}

	get elements() {
		return this.#elements;
	}

	/**
	 * Check if the matrix is equal to another matrix
	 * @param {!Matrix} matrix - Another matrix
	 * @returns {!boolean} - True if both matrices are equal
	 */
	equals(matrix) {
		return this.#elements.length === matrix.elements.length && this.#elements.every((row, index) => {
			const other_row = matrix.elements[index];
			return row.length === other_row.length && row.every((e, i) => e === other_row[i]);
		});
	}

	/**
	 * Clone the matrix
	 * @returns {!Matrix} - Another instance of the same matrix
	 */
	clone() {
		return new Matrix([...this.#elements.map(r => r.slice())]);
	}

	/**
	 * Get the number of rows of the matrix
	 * @returns {!number} - The number of rows of the matrix
	 */
	getRowCount() {
		//warning, this is not as easy as it may seem
		//the empty matrix is a special case because it is stored with the following elements: [[]]
		if(this.#elements[0].length === 0) {
			return 0;
		}
		return this.#elements.length;
	}

	/**
	 * Get the number of columns of the matrix
	 * @returns {!number} - The number of columns of the matrix
	 */
	getColumnCount() {
		return this.#elements[0].length;
	}

	/**
	 * Get the dimension of the matrix
	 * @returns {!{rows: !number, columns: !number}} - The dimension of the matrix as an object
	 */
	getDimension() {
		return {
			rows: this.getRowCount(),
			columns: this.getColumnCount()
		};
	}

	/**
	 * Build a vector a specified column
	 * @param {!number} index - The index of the column to retrieve
	 * @returns {!Vector} - The columns at the provided in dex, as a vector
	 * @throws {Error} - If the index is negative or greater than or equal to the number of columns of the matrix
	 */
	getColumn(index) {
		if(index < 0) {
			throw new Error('Index of the column must be an integer positive or null');
		}
		if(index >= this.getColumnCount()) {
			throw new Error('Column index must be less than the number of columns');
		}
		return new Vector(this.#elements.map(e => e[index]));
	}

	/**
	 * Retrieve one of the elements of the matrix
	 * @param {!number} m - The index of the row containing the element, 0 based
	 * @param {!number} n - The index of the column containing the element, 0 based
	 * @returns {!number} - The element at the coordinate m and n, 0 based
	 * @throws {Error} - If one of the indices is negative or greater than or equal to the number of rows or columns of the matrix
	 */
	getElement(m, n) {
		if(m < 0 || n < 0) {
			throw new Error('Indices must be an integer positive or null');
		}
		if(m >= this.getRowCount()) {
			throw new Error('Row index must be less than the number of rows');
		}
		if(n >= this.getColumnCount()) {
			throw new Error('Column index must be less than the number of columns');
		}
		return this.#elements[m][n];
	}

	/**
	 * Flatten the matrix as a list of numbers
	 * @returns {!number[]} - The matrix flattened column by column
	 */
	flatten() {
		//do not use this.elements.flat() because it would flatten the matrix row by row
		const result = [];
		const m = this.#elements.length, n = this.#elements[0].length;
		for(let j = 0; j < n; j++) {
			for(let i = 0; i < m; i++) {
				result.push(this.#elements[i][j]);
			}
		}
		return result;
	}

	/**
	 * Transform the matrix in a legible string
	 * @returns {!string} - The string representation of the matrix
	 */
	toString() {
		return this.flatten().join(',');
	}

	/**
	 * Check if the matrix is an empty matrix, i.e. a matrix with 0 rows and 0 columns
	 * @returns {!boolean} - True if the matrix is an empty matrix
	 */
	isEmpty() {
		return this.#elements[0].length === 0;
	}

	/**
	 * Check if the matrix is a square matrix
	 * @returns {!boolean} - True if the matrix is square, false otherwise
	 */
	isSquare() {
		return this.getRowCount() === this.getColumnCount();
	}

	/**
	 * Check if the matrix is an identity matrix
	 * @returns {!boolean} - True if the matrix is an identity matrix, false otherwise
	 */
	isIdentity() {
		if(this.isEmpty() || !this.isSquare()) {
			return false;
		}
		const m = this.getRowCount(), n = this.getColumnCount();
		for(let i = 0; i < m; i++) {
			for(let j = 0; j < n; j++) {
				if((i === j && this.#elements[i][j] !== 1) || (i !== j && this.#elements[i][j] !== 0)) {
					return false;
				}
			}
		}
		return true;
	}

	/**
	 * Check if the matrix is orthogonal
	 * @returns {!boolean} - True if the matrix is orthogonal, false otherwise
	 */
	isOrthogonal() {
		if(this.isEmpty() || !this.isSquare()) {
			return false;
		}
		return this.transpose().multiply(this).isIdentity();
	}

	/**
	 * Complete a square matrix to match the specified dimension with the identity matrix
	 * @param {!number} dimension - The dimension of the new matrix
	 * @returns {!Matrix} - The resulting matrix
	 * @throws {Error} - If the matrix is not square
	 */
	complete(dimension) {
		if(!this.isSquare()) {
			throw new Error('Unable to complete a non square matrix');
		}
		const elements = [...this.#elements.map(r => r.slice())];
		const m = elements.length;
		if(m < dimension) {
			for(let i = 0; i < dimension; i++) {
				if(i >= m) {
					const line = [];
					for(let j = 0; j < dimension; j++) {
						line.push(i === j ? 1 : 0);
					}
					elements.push(line);
				}
				else {
					const line = elements[i];
					for(let j = m; j < dimension; j++) {
						line.push(i === j ? 1 : 0);
					}
				}
			}
		}
		return new Matrix(elements);
	}

	/**
	 * @callback modifier
	 * @param {!number} component - The current component of the matrix
	 * @returns {!number} - The updated element
	 */

	/**
	 * Apply a callback to each element of the matrix, creating a new matrix
	 * @param {!modifier} callback - A function that will be applied to all the elements of the matrix
	 * @returns {!Matrix} - A new transformed matrix
	 */
	map(callback) {
		const m = this.#elements.length, n = this.#elements[0].length;
		const elements = /**@type{number[][]}*/([[]]);
		for(let i = 0; i < m; i++) {
			elements[i] = [];
			for(let j = 0; j < n; j++) {
				elements[i][j] = callback.call(undefined, this.#elements[i][j]);
			}
		}
		return new Matrix(elements);
	}

	/**
	 * Multiply the matrix by a scalar, creating a new matrix
	 * @param {!number} value - The value used for the scalar product
	 * @returns {!Matrix} - The resulting matrix
	 */
	scalar(value) {
		return this.map(e => e * value);
	}

	/**
	 * Round all the components of the matrix to the specified number of decimal places
	 * @param {!number} decimals - The number of decimal places to round to
	 * @returns {!Matrix} - A new matrix with rounded components
	 */
	round(decimals = 0) {
		const factor = Math.pow(10, decimals);
		return this.map(e => Math.round(e * factor) / factor);
	}

	/**
	 * Multiply the matrix with another matrix object
	 * @param {!Matrix} matrix - Another matrix to multiply the matrix with
	 * @returns {!Matrix} - The resulting matrix
	 * @throws {Error} - If the number of columns of this matrix does not match the number of rows of the other matrix
	 */
	multiply(matrix) {
		if(this.getColumnCount() !== matrix.getRowCount()) {
			throw new Error(`Matrix sizes don't match: the ${this.getColumnCount()} columns of this matrix does not match the ${matrix.getRowCount()} rows of the other matrix`);
		}
		const elements = /**@type{number[][]}*/([[]]);
		const m = this.getRowCount(), n = this.getColumnCount(), new_n = matrix.getColumnCount();
		for(let i = 0; i < m; i++) {
			elements[i] = [];
			for(let j = 0; j < new_n; j++) {
				let sum = 0;
				for(let k = 0; k < n; k++) {
					sum += this.#elements[i][k] * matrix.elements[k][j];
				}
				elements[i][j] = sum;
			}
		}
		return new Matrix(elements);
	}

	/**
	 * Multiply the provided vector by the matrix
	 * @param {!Vector} vector - Another matrix to multiply the matrix with
	 * @returns {!Vector} - The resulting vector
	 */
	apply(vector) {
		return this.multiply(Matrix.Vector(vector)).getColumn(0);
	}

	/**
	 * Calculate the determinant of the matrix
	 * @returns {!number} - The determinant of the matrix
	 * @throws {Error} - If the matrix is not square or if its dimension is greater than 3
	 */
	getDeterminant() {
		if(!this.isSquare()) {
			throw new Error('Determinant cannot be calculated for non square matrices');
		}
		switch(this.getRowCount()) {
			case 0:
				return 1;
			case 1:
				return this.#elements[0][0];
			case 2: {
				const a = this.#elements[0][0];
				const b = this.#elements[0][1];
				const c = this.#elements[1][0];
				const d = this.#elements[1][1];
				return a * d - b * c;
			}
			case 3: {
				const a = this.#elements[0][0];
				const b = this.#elements[0][1];
				const c = this.#elements[0][2];
				const d = this.#elements[1][0];
				const e = this.#elements[1][1];
				const f = this.#elements[1][2];
				const g = this.#elements[2][0];
				const h = this.#elements[2][1];
				const i = this.#elements[2][2];
				return a * e * i + b * f * g + c * d * h - a * f * h - b * d * i - c * e * g;
			}
		}
		throw new Error('Determinant is implemented only for 3 dimensions or less');
	}

	/**
	 * Inverse the matrix
	 * @returns {!Matrix} - The inverse matrix
	 * @throws {Error} - If the matrix is not square or if its dimension is greater than 3
	 */
	inverse() {
		if(!this.isSquare()) {
			throw new Error('Inverse cannot be calculated for non square matrices');
		}
		switch(this.getRowCount()) {
			case 0: {
				return new Matrix([[]]);
			}
			case 1: {
				const a = this.#elements[0][0];
				return new Matrix([[1 / a]]);
			}
			case 2: {
				const a = this.#elements[0][0];
				const b = this.#elements[0][1];
				const c = this.#elements[1][0];
				const d = this.#elements[1][1];
				const elements = [
					[d, -b],
					[-c, a]
				];
				const determinant_inverse = 1 / this.getDeterminant();
				return new Matrix(elements).map(e => e * determinant_inverse);
			}
			case 3: {
				const a = this.#elements[0][0];
				const b = this.#elements[0][1];
				const c = this.#elements[0][2];
				const d = this.#elements[1][0];
				const e = this.#elements[1][1];
				const f = this.#elements[1][2];
				const g = this.#elements[2][0];
				const h = this.#elements[2][1];
				const i = this.#elements[2][2];
				const elements = [
					[e * i - f * h, c * h - b * i, b * f - c * e],
					[f * g - d * i, a * i - c * g, c * d - a * f],
					[d * h - e * g, b * g - a * h, a * e - b * d]
				];
				const determinant_inverse = 1 / this.getDeterminant();
				return new Matrix(elements).map(e => e * determinant_inverse);
			}
		}
		throw new Error('Inverse is implemented only for 3 dimensions or less');
	}

	/**
	 * Transpose the matrix
	 * @returns {!Matrix} - The transposed matrix
	 */
	transpose() {
		const elements = /**@type{number[][]}*/([[]]);
		const m = this.#elements.length, n = this.#elements[0].length;
		for(let j = 0; j < n; j++) {
			elements[j] = [];
			for(let i = 0; i < m; i++) {
				elements[j][i] = this.#elements[i][j];
			}
		}
		return new Matrix(elements);
	}

	static EMPTY = new Matrix([[]]);

	/**
	 * Create a null matrix with the specified dimension
	 * @param {!number} m - The number of rows
	 * @param {!number} n - The number of columns
	 * @returns {!Matrix} - A null matrix (with all its elements set to 0) with the specified dimension
	 */
	static Null(m, n = m) {
		const elements = /**@type{number[][]}*/([[]]);
		for(let i = 0; i < m; i++) {
			elements[i] = [];
			for(let j = 0; j < (n || m); j++) {
				elements[i][j] = 0;
			}
		}
		return new Matrix(elements);
	}

	/**
	 * Create a matrix from a vector
	 * @param {!Vector} vector - The vector used to create the matrix
	 * @returns {!Matrix} - A matrix with the same dimension as the vector
	 */
	static Vector(vector) {
		return new Matrix(vector.components.map(c => [c]));
	}

	/**
	 * Create an identity matrix
	 * @param {!number} dimension - The dimension of the matrix
	 * @returns {!Matrix} - The identity matrix with the specified dimension
	 */
	static Identity(dimension) {
		const elements = /**@type{number[][]}*/([[]]);
		for(let i = 0; i < dimension; i++) {
			elements[i] = [];
			for(let j = 0; j < dimension; j++) {
				elements[i][j] = i === j ? 1 : 0;
			}
		}
		return new Matrix(elements);
	}

	/**
	 * Create a homogeneous translation matrix in 3D environment
	 * @param {!number} x - The translation against the x-axis
	 * @param {!number} y - The translation against the y-axis
	 * @param {!number} z - The translation against the z-axis
	 * @returns {!Matrix} - The resulting translation matrix
	 */
	static Translation(x, y, z) {
		return new Matrix([
			[1, 0, 0, x],
			[0, 1, 0, y],
			[0, 0, 1, z],
			[0, 0, 0, 1]
		]);
	}

	/**
	 * Create a homogeneous scaling matrix in 3D environment
	 * @param {!number} width - The scale to apply on the x-axis
	 * @param {!number} height - The scale to apply on the y-axis
	 * @param {!number} depth - The scale to apply on the z-axis
	 * @returns {!Matrix} - The resulting scaling matrix
	 */
	static Scale(width, height, depth) {
		return new Matrix([
			[width, 0, 0, 0],
			[0, height, 0, 0],
			[0, 0, depth, 0],
			[0, 0, 0, 1]
		]);
	}

	/**
	 * Create a non-homogeneous rotation matrix in a 3D environment
	 * Do not create an homogeneous matrix here, it's useless
	 * It can easily be transformed into an homogeneous matrix when required
	 * @param {!number} x_angle - The rotation angle from the x-axis
	 * @param {!number} y_angle - The rotation angle from the y-axis
	 * @param {!number} z_angle - The rotation angle from the z-axis
	 * @returns {!Matrix} - The resulting rotation matrix
	 */
	static Rotation(x_angle, y_angle, z_angle) {
		const cos_x = Math.cos(x_angle);
		const cos_y = Math.cos(y_angle);
		const cos_z = Math.cos(z_angle);
		const sin_x = Math.sin(x_angle);
		const sin_y = Math.sin(y_angle);
		const sin_z = Math.sin(z_angle);
		return new Matrix([
			[cos_z * cos_y, cos_z * sin_y * sin_x - sin_z * cos_x, cos_z * sin_y * cos_x + sin_z * sin_x],
			[sin_z * cos_y, sin_z * sin_y * sin_x + cos_z * cos_x, sin_z * sin_y * cos_x - cos_z * sin_x],
			[-sin_y, cos_y * sin_x, cos_y * cos_x]
		]);
	}

	/**
	 * Create a non-homogeneous rotation matrix in a 3D environment
	 * Do not create an homogeneous matrix here, it's useless
	 * It can easily be transformed into an homogeneous matrix when required
	 * @param {!number} angle - The rotation angle
	 * @param {!Vector} axis - The axis
	 * @returns {!Matrix} - The resulting rotation matrix
	 * @throws {Error} - If the dimension of the rotation axis is not 3 or if its norm is 0
	 */
	static RotationAxis(angle, axis) {
		if(axis.components.length !== 3) {
			throw new Error('Rotation matrix is implemented only in 3 dimensions');
		}
		const norm = axis.norm();
		if(norm === 0) {
			throw new Error('Rotation axis cannot be the null vector');
		}
		const x = axis.components[0] / norm;
		const y = axis.components[1] / norm;
		const z = axis.components[2] / norm;
		const s = Math.sin(angle);
		const c = Math.cos(angle);
		const t = 1 - c;

		//maybe better to simplify this by returning a matrix depending on the axis
		return new Matrix([
			[t * x * x + c, t * x * y - s * z, t * x * z + s * y],
			[t * x * y + s * z, t * y * y + c, t * y * z - s * x],
			[t * x * z - s * y, t * y * z + s * x, t * z * z + c]
		]);
	}

	/**
	 * Compose multiple matrices into a single matrix, multiplying them together in reverse order
	 * @param {...!Matrix} matrices - The matrices to compose
	 * @returns {!Matrix} The resulting composed matrix
	 */
	static Compose(...matrices) {
		if(matrices.length === 0) {
			return Matrix.Identity(4);
		}
		//do not mutate the original array passed by caller
		return [...matrices].reverse().reduce((m1, m2) => m1.multiply(m2));
	}
}
