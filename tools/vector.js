/**
 * Represent a vector, immutable
 */
export class Vector {
	/**@type{readonly number[]}*/
	#components;

	/**
	 * Construct a vector from an array of numbers
	 * @param {!number[]} components - The components of the vector
	 */
	constructor(components) {
		//check that components is an array
		if(!Array.isArray(components)) {
			throw new Error('Components must be an array');
		}
		//check that all values are numbers
		if(components.flat().some(e => typeof e !== 'number')) {
			throw new Error('All components must be numbers');
		}
		this.#components = Object.freeze(components);
	}

	get components() {
		return this.#components;
	}

	/**
	 * Check if the vector is equal to another vector
	 * @param {!Vector} vector - Another vector
	 * @returns {!boolean} - True if both vectors are equal
	 */
	equals(vector) {
		return this.getDimension() === vector.getDimension() && this.#components.every((c, i) => c === vector.components[i]);
	}

	/**
	 * Clone the vector
	 * @returns {!Vector} - Another instance of the same vector
	 */
	clone() {
		return new Vector(this.#components.slice());
	}

	/**
	 * Check if the vector is an empty vector, i.e. a vector with a dimension of 0
	 * @returns {!boolean} - True if the vector is an empty vector
	 */
	isEmpty() {
		return this.#components.length === 0;
	}

	/**
	 * Check if the vector is a null vector, i.e. a vector having all its components set to 0
	 * @returns {!boolean} - True if the vector is a null vector
	 */
	isNull() {
		return this.#components.every(c => c === 0);
	}

	/**
	 * @callback modifier
	 * @param {!number} component - The current component of the vector
	 * @param {!number} index - The index of the component of the vector
	 * @returns {!number} - The updated component
	 */

	/**
	 * Apply a callback to each component of the vector, creating a new vector
	 * @param {!modifier} callback - A function that will be applied to all the components of the vector
	 * @returns {!Vector} - A new transformed vector
	 */
	map(callback) {
		return new Vector(this.#components.map(callback));
	}

	/**
	 * Get the dimension of the vector
	 * @returns {!number} - The dimension of the vector
	 */
	getDimension() {
		return this.#components.length;
	}

	/**
	 * Retrieve one of the components of the vector
	 * @param {!number} i - The index of the component, 0 based
	 * @returns {!number} - The component at the index i, 0 based
	 * @throws {Error} - If the index is negative or greater than or equal to the dimension of the vector
	 */
	getComponent(i) {
		if(i < 0) {
			throw new Error('Index must be an integer positive or null');
		}
		if(i >= this.getDimension()) {
			throw new Error('Index of the row must be less than the dimension');
		}
		return this.#components[i];
	}

	/**
	 * Complete the vector to the specified dimension with an optional value
	 * @param {!number} dimension - The dimension of the new vector
	 * @param {!number} value - The optional value for the additional components, default to 0
	 * @returns {!Vector} - The resulting vector
	 */
	complete(dimension, value = 0) {
		const components = this.#components.slice();
		for(let i = this.getDimension(); i < dimension; i++) {
			components[i] = value;
		}
		return new Vector(components);
	}

	/**
	 * Multiply the vector by a scalar, creating a new vector
	 * @param {!number} value - The value used for the scalar product
	 * @returns {!Vector} - The resulting vector
	 */
	scalar(value) {
		return this.map(c => c * value);
	}

	/**
	 * Round all the components of the vector to the specified number of decimal places
	 * @param {!number} decimals - The number of decimal places to round to
	 * @returns {!Vector} - A new vector with rounded components
	 */
	round(decimals = 0) {
		const factor = Math.pow(10, decimals);
		return this.map(c => Math.round(c * factor) / factor);
	}

	/**
	 * Add a vector to the vector, creating a new vector
	 * @param {!Vector} vector - Another vector to add
	 * @returns {!Vector} - The resulting vector
	 * @throws {Error} - If the two vectors do not have the same dimension
	 */
	add(vector) {
		if(this.getDimension() !== vector.getDimension()) {
			throw new Error('You can only add two vectors with the same dimension');
		}
		return this.map((c, i) => c + vector.getComponent(i));
	}

	/**
	 * Apply a dot product with another vector
	 * @param {!Vector} vector - Another vector to apply a dot product
	 * @returns {!number} - The result of the dot product
	 * @throws {Error} - If the two vectors do not have the same dimension
	 */
	dot(vector) {
		if(this.#components.length !== vector.components.length) {
			throw new Error('You can only multiply two vectors with the same dimension');
		}
		let product = 0;
		for(let i = this.#components.length - 1; i >= 0; i--) {
			product += this.#components[i] * vector.components[i];
		}
		return product;
	}

	/**
	 * Calculate the norm of the vector
	 * @returns {!number} - The norm of the vector
	 */
	norm() {
		return Math.sqrt(this.dot(this));
	}

	static EMPTY = new Vector([]);

	/**
	 * Create a null vector with the specified dimension
	 * @param {!number} dimension - The dimension of the null vector to create
	 * @returns {!Vector} - A null vector (with all its components set to 0) with the specified dimension
	 */
	static Null(dimension) {
		const components = [];
		for(let i = 0; i < dimension; i++) {
			components[i] = 0;
		}
		return new Vector(components);
	}
}
